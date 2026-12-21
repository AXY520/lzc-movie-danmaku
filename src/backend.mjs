import {
  appendQueryParam,
  buildAuthHeaders,
  detectEffectiveApiMode,
  extractYear,
  fileBaseName,
  interpolateTemplateUrl,
  isHttpUrl,
  normalizeCommentsPayload,
  parseAnimeCandidate,
  pickEpisode,
  rankAnimeCandidates,
  resolveApiBase,
} from "./match.mjs"

const DEFAULT_SERVICE_URL = "https://danmaku.axy.asia/lazycat"
const EMPTY_RESPONSE_BODY = JSON.stringify({ count: 0, comments: [] })
const SEARCH_CACHE_TTL_SEC = 24 * 60 * 60
const EMPTY_MATCH_CACHE_TTL_SEC = 5 * 60
const MIN_MATCH_SCORE = 55

function jsonResponse(payload, opts = {}) {
  const status = opts.status || 200
  const resp = {
    kind: "body",
    status,
    contentType: "application/json; charset=utf-8",
    body: typeof payload === "string" ? payload : JSON.stringify(payload),
  }
  if (status === 200 && Number(opts.cacheTtlSec) > 0) {
    resp.cacheTtlSec = Number(opts.cacheTtlSec)
  }
  return resp
}

function errorResponse(status, message) {
  return jsonResponse({ error: String(message || "upstream danmaku error"), count: 0, comments: [] }, { status })
}

function getCacheJson(key) {
  try {
    const res = host.cache.get(key)
    if (!res || !res.found || !res.value) return null
    return JSON.parse(res.value)
  } catch {
    return null
  }
}

function putCacheJson(key, value, ttlSec = SEARCH_CACHE_TTL_SEC) {
  try {
    host.cache.put(key, JSON.stringify(value), { ttlSec })
  } catch {
    // cache write is best-effort
  }
}

async function fetchJson(url, settings, init = {}) {
  const headers = { ...buildAuthHeaders(settings), ...(init.headers || {}) }
  if (init.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json"
  }
  const res = await fetch(url, {
    method: init.method || "GET",
    headers,
    body: init.body ? (typeof init.body === "string" ? init.body : JSON.stringify(init.body)) : undefined,
    timeoutMs: init.timeoutMs || 12000,
  })
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  return res.json()
}

async function fetchText(url, settings, timeoutMs = 15000) {
  const res = await fetch(url, {
    method: "GET",
    headers: buildAuthHeaders(settings),
    timeoutMs,
  })
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  return res.text()
}

function logInfo(message, fields) {
  try {
    host?.log?.info?.(message, fields)
  } catch {
    // ignore logger errors
  }
}

function logWarn(message, fields) {
  try {
    host?.log?.warn?.(message, fields)
  } catch {
    // ignore logger errors
  }
}

function extractAnimesList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.animes)) return payload.animes
  if (Array.isArray(payload?.data?.animes)) return payload.data.animes
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.results)) return payload.results
  return []
}

function matchesToCandidates(payload, serviceBase) {
  const list = Array.isArray(payload?.matches)
    ? payload.matches
    : Array.isArray(payload?.data?.matches)
      ? payload.data.matches
      : []
  const byAnime = new Map()
  for (const m of list) {
    const aid = String(m?.animeId ?? m?.episodeId ?? "")
    if (!aid) continue
    if (!byAnime.has(aid)) {
      byAnime.set(aid, {
        animeId: aid,
        animeTitle: m.animeTitle || m.title || "匹配结果",
        typeDescription: m.typeDescription || m.type || "",
        source: m.source || m.provider || "",
        serviceBase,
        matchBonus: payload?.isMatched ? 25 : 10,
        episodes: [],
      })
    }
    byAnime.get(aid).episodes.push({
      episodeId: m.episodeId,
      episodeTitle: m.episodeTitle || "匹配剧集",
      url: m.url || "",
    })
  }
  return [...byAnime.values()].map((raw) => parseAnimeCandidate(raw))
}

async function hydrateAnimesViaBangumi(apiBase, rawAnimes, settings) {
  const out = []
  for (const anime of rawAnimes.slice(0, 5)) {
    const id = anime?.bangumiId ?? anime?.animeId ?? anime?.id
    if (id === undefined || id === null || id === "") continue
    try {
      const detail = await fetchJson(`${apiBase}/bangumi/${encodeURIComponent(String(id))}`, settings, { timeoutMs: 8000 })
      const bangumi = detail?.bangumi || detail?.data?.bangumi || detail?.data || detail
      const episodes = Array.isArray(bangumi?.episodes) ? bangumi.episodes : []
      if (!episodes.length) continue
      out.push(
        parseAnimeCandidate({
          ...anime,
          ...bangumi,
          animeTitle: bangumi?.animeTitle || anime?.animeTitle,
          serviceBase: apiBase,
          episodes,
        })
      )
    } catch {
      // ignore single bangumi failure
    }
  }
  return out
}

async function searchSingleV2Endpoint(serviceUrl, settings, target) {
  const apiBase = resolveApiBase(serviceUrl)
  if (!apiBase) return { candidates: [], hadUpstreamError: false }

  const keyword = String(target.title || target.originalTitle || "").trim()
  const collected = []
  let hadUpstreamError = false

  if (keyword) {
    let needBangumiFallback = false
    try {
      // Give primary /search/episodes most of the 30s QuickJS budget so cold upstream queries succeed on first try.
      const data = await fetchJson(`${apiBase}/search/episodes?anime=${encodeURIComponent(keyword)}`, settings, {
        timeoutMs: 22000,
      })
      const animes = extractAnimesList(data)
      if (animes.length && animes.every((a) => !Array.isArray(a?.episodes) || !a.episodes.length)) {
        collected.push(...(await hydrateAnimesViaBangumi(apiBase, animes, settings)))
      } else {
        for (const a of animes) {
          const parsed = parseAnimeCandidate({ ...a, serviceBase: apiBase })
          if (parsed.episodes.length) collected.push(parsed)
        }
      }
      if (!collected.length) needBangumiFallback = true
    } catch (err) {
      logWarn("danmaku search/episodes failed", {
        mediaId: target.mediaId,
        apiBase,
        keyword,
        error: String(err?.message || err),
      })
      const status = Number(err?.status || 0)
      if (status === 404 || status === 405) {
        needBangumiFallback = true
      } else {
        // Network timeout or 5xx on the primary endpoint: skip serial fallbacks so we don't hit the 30s ceiling.
        hadUpstreamError = true
      }
    }

    if (needBangumiFallback && !collected.length && !hadUpstreamError) {
      try {
        const animeData = await fetchJson(`${apiBase}/search/anime?keyword=${encodeURIComponent(keyword)}`, settings, {
          timeoutMs: 8000,
        })
        const rawAnimes = extractAnimesList(animeData)
        if (rawAnimes.length) {
          collected.push(...(await hydrateAnimesViaBangumi(apiBase, rawAnimes, settings)))
        }
      } catch (err) {
        hadUpstreamError = true
        logWarn("danmaku search/anime failed", {
          mediaId: target.mediaId,
          apiBase,
          keyword,
          error: String(err?.message || err),
        })
      }
    }
  }

  if (!collected.length && !hadUpstreamError && target.fileName) {
    try {
      const matchData = await fetchJson(`${apiBase}/match`, settings, {
        method: "POST",
        body: {
          fileName: target.fileName,
          fileHash: "00000000000000000000000000000000",
          fileSize: 0,
          videoDuration: target.durationSeconds || 0,
          matchMode: "hashAndFileName",
        },
        timeoutMs: 6000,
      })
      collected.push(...matchesToCandidates(matchData, apiBase))
    } catch (err) {
      hadUpstreamError = true
      logWarn("danmaku match failed", {
        mediaId: target.mediaId,
        apiBase,
        fileName: target.fileName,
        error: String(err?.message || err),
      })
    }
  }

  return { candidates: collected, hadUpstreamError }
}

async function resolveTarget(mediaId) {
  const item = host.ext.media.get(mediaId)
  if (!item) return null

  let series = null
  if (item.itemType === "Episode" && item.seriesId) {
    try {
      series = host.ext.media.get(item.seriesId)
    } catch {
      // fallback to fields already on item
    }
  }

  const title = item.itemType === "Episode"
    ? String(series?.title || item.seriesTitle || item.title || "").trim()
    : String(item.title || "").trim()
  const originalTitle = item.itemType === "Episode"
    ? String(series?.originalTitle || item.originalTitle || "").trim()
    : String(item.originalTitle || "").trim()

  return {
    mediaId: Number(item.id) || mediaId,
    seriesId: Number(item.seriesId) || 0,
    itemType: String(item.itemType || "Movie"),
    title,
    originalTitle,
    year: extractYear(series || item),
    seasonNumber: Number(item.seasonNumber) || 0,
    episodeNumber: Number(item.episodeNumber) || 0,
    episodeCount: Number(item.seasonEpisodeCount) || 0,
    tmdbId: String(item.topTmdbId || series?.tmdbId || item.tmdbId || ""),
    fileName: fileBaseName(item.path),
    durationSeconds: Number(item.durationSeconds) || 0,
  }
}

async function fetchDirectProtocolComments(mode, settings, target) {
  let url = ""
  if (mode === "template") {
    url = interpolateTemplateUrl(settings.serviceUrl, target)
  } else if (mode === "dplayer") {
    const id = target.tmdbId
      ? `${target.tmdbId}${target.seasonNumber ? `-s${target.seasonNumber}e${target.episodeNumber}` : ""}`
      : `${target.title}${target.episodeNumber ? `-${target.episodeNumber}` : ""}`
    url = appendQueryParam(settings.serviceUrl, "id", id)
  } else if (mode === "dmku") {
    const id = `${target.title}${target.episodeNumber ? ` 第${target.episodeNumber}集` : ""}`
    url = appendQueryParam(settings.serviceUrl, "id", id)
    if (!/[?&]ac=dm(?:&|$)/i.test(url)) {
      url = appendQueryParam(url, "ac", "dm")
    }
  }
  if (!isHttpUrl(url)) return null
  const text = await fetchText(url, settings)
  return normalizeCommentsPayload(text)
}

async function resolveV2Candidate(settings, target) {
  const rev = Number(host.context?.settingsRevision) || 1
  const scopeKey = target.seriesId > 0
    ? `s${target.seriesId}:season${target.seasonNumber}`
    : `m${target.mediaId}`
  const cacheKey = `dm:search:rev${rev}:${scopeKey}`

  const cached = getCacheJson(cacheKey)
  if (cached && Array.isArray(cached.episodes)) {
    return { candidate: cached, upstreamFailed: false }
  }

  let { candidates, hadUpstreamError } = await searchSingleV2Endpoint(settings.serviceUrl, settings, target)
  if (!candidates.length && isHttpUrl(settings.fallbackServiceUrl)) {
    const fb = await searchSingleV2Endpoint(settings.fallbackServiceUrl, settings, target)
    candidates = fb.candidates
    hadUpstreamError = hadUpstreamError && fb.hadUpstreamError
  }
  if (!candidates.length) {
    logWarn("danmaku no candidates", {
      mediaId: target.mediaId,
      title: target.title,
      originalTitle: target.originalTitle,
      year: target.year,
      serviceUrl: settings.serviceUrl,
      upstreamFailed: hadUpstreamError,
    })
    return { candidate: null, upstreamFailed: hadUpstreamError }
  }

  const ranked = rankAnimeCandidates(candidates, target, {
    preferredPlatform: settings.preferredPlatform,
  })
  const best = ranked.find((c) => {
    const seasonMismatch = target.seasonNumber > 0 && c.seasonNumber > 0 && c.seasonNumber !== target.seasonNumber
    return c.score >= MIN_MATCH_SCORE && !seasonMismatch
  })
  if (!best) {
    const top = ranked[0]
    logWarn("danmaku candidate below threshold", {
      mediaId: target.mediaId,
      title: target.title,
      seasonNumber: target.seasonNumber,
      candidateCount: ranked.length,
      topTitle: top?.cleanTitle || top?.rawTitle || "",
      topScore: top?.score ?? 0,
      topSeason: top?.seasonNumber ?? 0,
      minScore: MIN_MATCH_SCORE,
    })
    return { candidate: null, upstreamFailed: false }
  }

  putCacheJson(cacheKey, best, SEARCH_CACHE_TTL_SEC)
  return { candidate: best, upstreamFailed: false }
}

const COMMENT_CACHE_TTL_SEC = 6 * 60 * 60
const MAX_LARGE_DANMAKU_BYTES = 64 * 1024 * 1024

function buildRawCommentCacheKey(episodeId) {
  const rev = Number(host.context?.settingsRevision) || 1
  const safeEp = String(episodeId || "").replace(/[^a-zA-Z0-9._-]/g, "_")
  return `dm:raw:rev${rev}:ep${safeEp}`
}

function remainingBudgetMs(reserveMs = 1500) {
  const deadline = Number(host?.context?.deadlineMs || 0)
  if (!deadline) return 45000
  return Math.max(0, deadline - Date.now() - reserveMs)
}

function tryFetchLargeToCache(url, episodeId, settings, timeoutMs = 20000) {
  if (typeof host?.cache?.fetchToCache !== "function" || !episodeId) return null
  const key = buildRawCommentCacheKey(episodeId)
  const res = host.cache.fetchToCache({
    url,
    method: "GET",
    headers: buildAuthHeaders(settings),
    key,
    ttlSec: COMMENT_CACHE_TTL_SEC,
    maxBytes: MAX_LARGE_DANMAKU_BYTES,
    timeoutMs,
    contentType: "application/json; charset=utf-8",
  })
  try {
    host.kv.set(key, { size: Number(res?.size || 0), cachedAt: Date.now() }, {
      scope: "user",
      ttlSec: COMMENT_CACHE_TTL_SEC - 300,
    })
  } catch {
    // non-fatal
  }
  return {
    kind: "cacheFile",
    key,
    contentType: "application/json; charset=utf-8",
    _size: Number(res?.size || 0),
  }
}

function isTransientNetworkError(msg) {
  return /tls handshake timeout|context deadline exceeded|client\.timeout|eof|connection reset|broken pipe|i\/o timeout|upstream returned http 50[234]/i.test(
    String(msg || "")
  )
}

async function fetchEpisodeComments(candidate, episode, settings) {
  const epKey = episode.episodeId || ""
  const canStreamToCache = Boolean(epKey && typeof host?.cache?.fetchToCache === "function")
  if (canStreamToCache) {
    try {
      const rawKey = buildRawCommentCacheKey(epKey)
      const hit = host.kv.get(rawKey, { scope: "user" })
      if (hit?.found) {
        return {
          kind: "cacheFile",
          key: rawKey,
          contentType: "application/json; charset=utf-8",
          _size: Number(hit.value?.size || 0),
          _cached: true,
        }
      }
    } catch {
      // ignore kv lookup failure
    }
  }

  const urls = []
  const primaryBase = candidate.serviceBase || resolveApiBase(settings.serviceUrl)
  const fallbackBase = resolveApiBase(settings.fallbackServiceUrl)

  if (episode.directUrl) {
    urls.push(episode.directUrl)
  }
  if (episode.episodeId && primaryBase) {
    urls.push(`${primaryBase}/comment/${encodeURIComponent(episode.episodeId)}?withRelated=true`)
  } else if (episode.url && primaryBase) {
    urls.push(`${primaryBase}/extcomment?url=${encodeURIComponent(episode.url)}`)
  }
  if (fallbackBase && fallbackBase !== primaryBase) {
    if (episode.episodeId) {
      urls.push(`${fallbackBase}/comment/${encodeURIComponent(episode.episodeId)}?withRelated=true`)
    } else if (episode.url) {
      urls.push(`${fallbackBase}/extcomment?url=${encodeURIComponent(episode.url)}`)
    }
  }

  for (let urlIdx = 0; urlIdx < urls.length; urlIdx++) {
    const url = urls[urlIdx]
    const hasNextUrl = urlIdx + 1 < urls.length
    if (canStreamToCache) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        const budget = remainingBudgetMs()
        if (budget < 2500) break
        const timeoutMs = hasNextUrl
          ? Math.min(15000, Math.max(4000, Math.floor(budget * 0.55)))
          : Math.min(20000, budget)
        try {
          const cached = tryFetchLargeToCache(url, epKey, settings, timeoutMs)
          if (cached) return cached
        } catch (err) {
          const msg = String(err?.message || err)
          logWarn("danmaku comment fetchToCache failed", {
            episodeId: epKey,
            url,
            attempt,
            timeoutMs,
            error: msg,
          })
          if (attempt < 2 && isTransientNetworkError(msg) && remainingBudgetMs() >= (hasNextUrl ? 12000 : 5000)) {
            continue
          }
          break
        }
      }
      continue
    }

    const budget = remainingBudgetMs()
    if (budget < 2500) break
    try {
      const text = await fetchText(url, settings, Math.min(15000, budget))
      return normalizeCommentsPayload(text)
    } catch (err) {
      logWarn("danmaku comment url failed", {
        episodeId: epKey,
        url,
        error: String(err?.message || err),
      })
    }
  }
  return null
}

export default {
  serve: {
    async comments(req) {
      const mediaId = Number(req?.query?.mediaId)
      if (!Number.isInteger(mediaId) || mediaId <= 0) {
        return jsonResponse(EMPTY_RESPONSE_BODY)
      }

      const rawSettings = host.settings.all() || {}
      const settings = {
        ...rawSettings,
        serviceUrl: isHttpUrl(rawSettings.serviceUrl) ? rawSettings.serviceUrl : DEFAULT_SERVICE_URL,
      }

      const startedAt = Date.now()
      const target = await resolveTarget(mediaId)
      if (!target || (!target.title && !target.fileName)) {
        logWarn("danmaku target unresolved", { mediaId })
        return jsonResponse(EMPTY_RESPONSE_BODY)
      }

      const mode = detectEffectiveApiMode(settings)
      try {
        if (mode !== "dandan_v2") {
          const direct = await fetchDirectProtocolComments(mode, settings, target)
          logInfo("danmaku served direct", {
            mediaId,
            mode,
            title: target.title,
            count: direct?.count ?? 0,
            elapsedMs: Date.now() - startedAt,
          })
          return jsonResponse(direct || EMPTY_RESPONSE_BODY)
        }

        const { candidate, upstreamFailed } = await resolveV2Candidate(settings, target)
        if (!candidate) {
          if (upstreamFailed) {
            return errorResponse(504, "danmaku upstream timeout or error")
          }
          return jsonResponse(EMPTY_RESPONSE_BODY, { cacheTtlSec: EMPTY_MATCH_CACHE_TTL_SEC })
        }

        const animeTitle = candidate.cleanTitle || candidate.rawTitle || ""
        const episode = pickEpisode(candidate, target)
        if (!episode) {
          logWarn("danmaku episode not found", {
            mediaId,
            title: target.title,
            animeTitle,
            episodeNumber: target.episodeNumber,
            availableEpisodes: Array.isArray(candidate.episodes) ? candidate.episodes.length : 0,
          })
          return jsonResponse(EMPTY_RESPONSE_BODY, { cacheTtlSec: EMPTY_MATCH_CACHE_TTL_SEC })
        }

        const payload = await fetchEpisodeComments(candidate, episode, settings)
        if (!payload) {
          logWarn("danmaku comment fetch empty", {
            mediaId,
            title: target.title,
            animeTitle,
            episodeId: episode.episodeId || "",
            elapsedMs: Date.now() - startedAt,
          })
          return errorResponse(504, "danmaku comment fetch failed")
        }
        if (payload.kind === "cacheFile") {
          logInfo("danmaku served cacheFile", {
            mediaId,
            title: target.title,
            animeTitle,
            episodeId: episode.episodeId || "",
            sizeBytes: payload._size || 0,
            cached: Boolean(payload._cached),
            elapsedMs: Date.now() - startedAt,
          })
          return {
            kind: "cacheFile",
            key: payload.key,
            contentType: payload.contentType,
          }
        }
        logInfo("danmaku served", {
          mediaId,
          title: target.title,
          animeTitle,
          episodeId: episode.episodeId || "",
          count: payload.count ?? 0,
          elapsedMs: Date.now() - startedAt,
        })
        return jsonResponse(payload)
      } catch (err) {
        logWarn("danmaku fetch failed", {
          mediaId,
          title: target.title,
          error: String(err?.message || err),
          elapsedMs: Date.now() - startedAt,
        })
        return errorResponse(504, err?.message || "danmaku fetch failed")
      }
    },
  },
}
