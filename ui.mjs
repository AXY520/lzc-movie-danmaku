const PLUGIN_ID = "danmaku"
export const DEFAULT_SERVICE_URL = ""
const STORAGE_KEY = "lzc-movie.danmaku.v3"
const LEGACY_STORAGE_KEY = "lzc-movie.danmaku.v2"
const SCRAPE_TIMEOUT_MS = 25_000
const PATROL_INTERVAL_MS = 10 * 60 * 1000
const RATE_LIMIT_COOLDOWN_MS = 45_000
const LOCAL_STORAGE_QUOTA_BYTES = 5 * 1024 * 1024
const PAGE_SIZE = 48

// Display-name dictionary ONLY for translating recognized source IDs to readable Chinese labels.
// It NEVER restricts which platforms exist: any unknown/custom source ID from a server is preserved dynamically.
const KNOWN_PLATFORM_META = Object.freeze({
  bilibili: { label: "哔哩哔哩", badge: "B站", quality: 18 },
  local: { label: "本地弹幕库", badge: "本地", quality: 17 },
  dandan: { label: "弹弹play", badge: "弹弹", quality: 16 },
  tencent: { label: "腾讯视频", badge: "腾讯", quality: 15 },
  bahamut: { label: "巴哈姆特", badge: "巴哈", quality: 15 },
  youku: { label: "优酷", badge: "优酷", quality: 12 },
  animeko: { label: "Animeko", badge: "Animeko", quality: 12 },
  nicovideo: { label: "Niconico", badge: "Nico", quality: 11 },
  mgtv: { label: "芒果TV", badge: "芒果", quality: 10 },
  xigua: { label: "西瓜视频", badge: "西瓜", quality: 10 },
  acfun: { label: "AcFun", badge: "A站", quality: 10 },
  "5dm": { label: "5DM弹幕", badge: "5DM", quality: 9 },
  lanerc: { label: "懒人动漫", badge: "懒人", quality: 9 },
  custom: { label: "自定义源", badge: "自定义", quality: 9 },
  renren: { label: "人人视频", badge: "人人", quality: 8 },
  hanjutv: { label: "韩剧TV", badge: "韩剧TV", quality: 8 },
  douban: { label: "豆瓣", badge: "豆瓣", quality: 8 },
  hongguo: { label: "红果短剧", badge: "红果", quality: 7 },
  maiduidui: { label: "麦堆堆", badge: "麦堆堆", quality: 7 },
  aiyifan: { label: "爱壹帆", badge: "爱壹帆", quality: 7 },
  sohu: { label: "搜狐视频", badge: "搜狐", quality: 7 },
  migu: { label: "咪咕视频", badge: "咪咕", quality: 7 },
  leshi: { label: "乐视视频", badge: "乐视", quality: 6 },
  "360": { label: "360影视", badge: "360", quality: 6 },
  vod: { label: "VOD站点", badge: "VOD", quality: 5 },
  tmdb: { label: "TMDB索引", badge: "TMDB", quality: 5 },
  iqiyi: { label: "爱奇艺", badge: "爱奇艺", quality: 4 },
})

const PLATFORM_ALIASES = Object.freeze({
  bilibili: "bilibili",
  bili: "bilibili",
  b站: "bilibili",
  "哔哩哔哩": "bilibili",
  tencent: "tencent",
  qq: "tencent",
  "腾讯": "tencent",
  "腾讯视频": "tencent",
  youku: "youku",
  "优酷": "youku",
  mgtv: "mgtv",
  mango: "mgtv",
  imgo: "mgtv",
  "芒果": "mgtv",
  "芒果tv": "mgtv",
  iqiyi: "iqiyi",
  qiyi: "iqiyi",
  "爱奇艺": "iqiyi",
  xigua: "xigua",
  ixigua: "xigua",
  "西瓜": "xigua",
  "西瓜视频": "xigua",
  hongguo: "hongguo",
  "红果": "hongguo",
  "红果短剧": "hongguo",
  renren: "renren",
  rrtv: "renren",
  "人人": "renren",
  "人人视频": "renren",
  bahamut: "bahamut",
  baha: "bahamut",
  gamer: "bahamut",
  "巴哈": "bahamut",
  "巴哈姆特": "bahamut",
  dandan: "dandan",
  dandanplay: "dandan",
  "弹弹": "dandan",
  "弹弹play": "dandan",
  leshi: "leshi",
  letv: "leshi",
  le: "leshi",
  "乐视": "leshi",
  sohu: "sohu",
  "搜狐": "sohu",
  migu: "migu",
  miguvideo: "migu",
  "咪咕": "migu",
  hanjutv: "hanjutv",
  "韩剧tv": "hanjutv",
  douban: "douban",
  "豆瓣": "douban",
  "360": "360",
  "360kan": "360",
  lanerc: "lanerc",
  maiduidui: "maiduidui",
  aiyifan: "aiyifan",
  iyf: "aiyifan",
  animeko: "animeko",
  "5dm": "5dm",
  acfun: "acfun",
  nicovideo: "nicovideo",
  niconico: "nicovideo",
  nico: "nicovideo",
  vod: "vod",
  tmdb: "tmdb",
  local: "local",
  custom: "custom",
})

const DOMAIN_PLATFORM_RULES = [
  ["bilibili.com", "bilibili"],
  ["b23.tv", "bilibili"],
  ["qq.com", "tencent"],
  ["youku.com", "youku"],
  ["mgtv.com", "mgtv"],
  ["imgo.tv", "mgtv"],
  ["iqiyi.com", "iqiyi"],
  ["pps.tv", "iqiyi"],
  ["ixigua.com", "xigua"],
  ["gamer.com.tw", "bahamut"],
  ["sohu.com", "sohu"],
  ["le.com", "leshi"],
  ["letv.com", "leshi"],
  ["miguvideo.com", "migu"],
  ["acfun.cn", "acfun"],
  ["nicovideo.jp", "nicovideo"],
  ["douban.com", "douban"],
  ["360kan.com", "360"],
  ["iyf.tv", "aiyifan"],
  ["5dm.", "5dm"],
  ["lanerc.", "lanerc"],
]

const NON_PLATFORM_TAG_RE =
  /^(?:\d{3,4}p|4k|8k|hdr\d*|dolby|hevc|av1|h\.?26[45]|x26[45]|aac|flac|mp4|mkv|bd|web-?dl|第?\s*\d+\s*[集话話期季回篇]|s\d{1,2}e\d{1,4}|ep?\s*\d+|国语.*|粤语.*|日语.*|英语.*|韩语.*|台配.*|普通话.*|中配.*|原声.*|中字.*|双语.*|简[体中].*|繁[体中].*|未删减.*|无修.*|完整版|导演剪辑.*|特别[篇版]|剧场版|总集篇|预告.*|花絮.*|特辑|彩蛋|pv\d*|cm\d*|op\d*|ed\d*|ova|oad)$/i

const MULTI_LABEL_TLDS = new Set(["com", "net", "org", "gov", "edu", "co", "ac", "ne", "or"])
const CN_NUMS = Object.freeze({ 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 })
const EXTRA_RE = /(?:预告|花絮|特辑|彩蛋|幕后|片花|抢先|采访|宣传|PV|CM|OP|ED)\b/i
const SPINOFF_RE = /(?:再次冒险|纪录片|幕后|特辑|花絮|特别版|特别篇|总集篇|剧场版|OVA|OAD)/i
const DUB_RE = /(?:普通话|国语|粤语|台配|中文配音|中配|译制)/i
const TITLE_PUNCT_RE = /[\s·•:：,，.。!！?？'’"“”\-_/\\()[\]【】<>《》~～]+/g
const TEMPLATE_TOKEN_RE = /\{(title|originalTitle|year|season|seasonPad|episode|episodePad|tmdbId|imdbId|mediaId|fileName)\}/
const TEMPLATE_TOKEN_GLOBAL_RE = /\{(title|originalTitle|year|season|seasonPad|episode|episodePad|tmdbId|imdbId|mediaId|fileName)\}/g
const DIAGNOSTIC_ENDPOINT_RE = /\/(api\/config|api\/v2\/(?:search\/(?:anime|episodes)|match|bangumi|comment|extcomment))(?:\/[^/]+)?\/?$/i
const XML_D_TAG_RE = /<d\b[^>]*>([\s\S]*?)<\/d>/gi
const TMDB_IMAGE_HOSTS = new Set(["image.tmdb.org", "tmdb.services.lazycat.cloud"])
const utf8Encoder = new TextEncoder()

export const DEFAULT_SETTINGS = Object.freeze({
  apiMode: "auto",
  serviceUrl: DEFAULT_SERVICE_URL,
  fallbackServiceUrl: "",
  commentResolveMode: "auto",
  apiToken: "",
  appendTokenQuery: false,
  commentFormat: "auto",
  withRelated: false,
  chConvert: "0",
  matchTiming: "on_play",
  autoMatchScope: "all",
  playWaitPolicy: "wait_4s",
  searchStrategy: "auto",
  requestIntervalMs: 3500,
  prefetchSeasonOnPlay: true,
  preferredPlatform: "auto",
  blockedPlatforms: [],
  editionPref: "original",
  strictness: "balanced",
  excludeExtras: true,
  cacheMaxEntries: 60,
  cacheTtlHours: 168,
  negativeTtlHours: 6,
})

function formatDynamicPlatformLabel(id) {
  const clean = String(id || "").trim()
  if (!clean) return "弹幕源"
  if (/^[a-z][a-z0-9_-]*$/i.test(clean)) {
    return clean
      .split(/[_-]+/)
      .filter(Boolean)
      .map((part) => (part.length <= 3 && /\d/.test(part) ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
      .join(" ")
  }
  return clean
}

export function normalizePlatformId(raw) {
  const cleaned = String(raw ?? "")
    .trim()
    .replace(/^[【\[(@\s]+|[】\])\s]+$/g, "")
    .toLowerCase()
  if (!cleaned || cleaned === "auto" || cleaned === "all" || cleaned === "other" || cleaned === "unknown") {
    return ""
  }
  if (PLATFORM_ALIASES[cleaned]) return PLATFORM_ALIASES[cleaned]
  if (KNOWN_PLATFORM_META[cleaned]) return cleaned
  // Normalize numbered shard tags like "bilibili1" -> "bilibili" while keeping pure numeric/alphanumeric IDs like "360" or "5dm".
  const strippedShard = cleaned.replace(/^([a-z]{3,})\d{1,2}$/, "$1")
  if (strippedShard !== cleaned && (PLATFORM_ALIASES[strippedShard] || KNOWN_PLATFORM_META[strippedShard])) {
    return PLATFORM_ALIASES[strippedShard] || strippedShard
  }
  if (NON_PLATFORM_TAG_RE.test(cleaned)) return ""
  if (/^[a-z0-9][a-z0-9_.-]{0,31}$/i.test(cleaned) || /^[\u4e00-\u9fa5a-z0-9_-]{2,16}$/i.test(cleaned)) {
    return cleaned
  }
  return ""
}

export function resolvePlatformMeta(rawId, explicitLabel = "") {
  const id = normalizePlatformId(rawId)
  if (!id) {
    return { id: "other", label: "聚合源", badge: "已关联", rank: 5 }
  }
  const known = KNOWN_PLATFORM_META[id]
  if (known) {
    return {
      id,
      label: String(explicitLabel || "").trim() || known.label,
      badge: known.badge,
      rank: known.quality,
    }
  }
  const dynamicLabel = String(explicitLabel || "").trim() || formatDynamicPlatformLabel(id)
  return {
    id,
    label: dynamicLabel,
    badge: dynamicLabel.slice(0, 8),
    rank: 8,
  }
}

function platformIdFromVideoUrl(rawUrl) {
  const text = String(rawUrl || "").trim().toLowerCase()
  if (!text) return ""
  for (const [needle, id] of DOMAIN_PLATFORM_RULES) {
    if (text.includes(needle)) return id
  }
  try {
    const host = new URL(text).hostname.toLowerCase().replace(/^www\./, "")
    const parts = host.split(".").filter(Boolean)
    if (parts.length >= 3 && MULTI_LABEL_TLDS.has(parts[parts.length - 2])) {
      return normalizePlatformId(parts[parts.length - 3])
    }
    if (parts.length >= 2) {
      return normalizePlatformId(parts[parts.length - 2])
    }
  } catch {
    // Non-URL string.
  }
  return ""
}

export function detectPlatform(rawTitle = "", firstEpisode = null, sourceHint = "") {
  for (const hint of [sourceHint, firstEpisode?.source, firstEpisode?.provider, firstEpisode?.platform]) {
    const direct = normalizePlatformId(hint)
    if (direct) return resolvePlatformMeta(direct)
  }

  for (const text of [String(sourceHint || "").trim(), String(rawTitle || "").trim()]) {
    if (!text) continue
    const fromMatch = /\bfrom\s+([a-z0-9_.-]+)\s*$/i.exec(text) || /@([a-z0-9_.-]+)\s*$/i.exec(text)
    if (fromMatch) {
      const parsed = normalizePlatformId(fromMatch[1])
      if (parsed) return resolvePlatformMeta(parsed)
    }
  }

  const epTitle = String(firstEpisode?.episodeTitle || firstEpisode?.title || "").trim()
  const tagMatch = /^[【\[]([^】\]]{1,24})[】\]]/.exec(epTitle)
  if (tagMatch) {
    const tagRaw = tagMatch[1].trim()
    if (!NON_PLATFORM_TAG_RE.test(tagRaw)) {
      const parsed = normalizePlatformId(tagRaw)
      if (parsed) return resolvePlatformMeta(parsed)
    }
  }

  const fromUrl = platformIdFromVideoUrl(firstEpisode?.url)
  if (fromUrl) return resolvePlatformMeta(fromUrl)

  return resolvePlatformMeta("")
}

function parsePlatformListValue(rawVal) {
  if (Array.isArray(rawVal)) {
    return rawVal
      .flatMap((entry) => {
        if (typeof entry === "string") return entry.split(/[,&\s]+/)
        if (entry && typeof entry === "object") {
          if (entry.enabled === false || entry.disabled === true) return []
          const id = normalizePlatformId(entry.id ?? entry.key ?? entry.source ?? entry.platform ?? entry.name ?? entry.value)
          return id ? [{ id, label: String(entry.label || entry.title || "").trim() }] : []
        }
        return []
      })
      .map((item) => {
        if (item && typeof item === "object" && item.id) return resolvePlatformMeta(item.id, item.label)
        const id = normalizePlatformId(item)
        return id ? resolvePlatformMeta(id) : null
      })
      .filter(Boolean)
  }
  if (typeof rawVal === "string" && rawVal.trim()) {
    return rawVal
      .split(/[,&\s]+/)
      .map((token) => normalizePlatformId(token))
      .filter(Boolean)
      .map((id) => resolvePlatformMeta(id))
  }
  return []
}

export function extractPlatformsFromConfigPayload(payload) {
  if (!payload || typeof payload !== "object") return null

  const activeMap = new Map()
  const addItems = (list) => {
    for (const meta of list) {
      if (meta?.id && meta.id !== "other" && !activeMap.has(meta.id)) {
        activeMap.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
      }
    }
  }

  // 1. LogVar danmu_api (/api/config)
  if (payload.envs && typeof payload.envs === "object") {
    addItems(parsePlatformListValue(payload.envs.PLATFORM_ORDER))
    addItems(parsePlatformListValue(payload.envs.SOURCE_ORDER))
  }
  const catSources = payload.categorizedEnvVars?.source
  if (Array.isArray(catSources)) {
    const sourceOrderEntry = catSources.find((item) => item?.key === "SOURCE_ORDER")
    if (sourceOrderEntry) {
      addItems(parsePlatformListValue(sourceOrderEntry.value))
      if (!activeMap.size) addItems(parsePlatformListValue(sourceOrderEntry.options))
    }
  }

  // 2. Generic /sources, /platforms, /providers endpoints (misaka_danmu_server & custom gateways)
  for (const field of [
    payload,
    payload.sources,
    payload.platforms,
    payload.providers,
    payload.enabledSources,
    payload.data?.sources,
    payload.data?.platforms,
    Array.isArray(payload.data) ? payload.data : null,
  ]) {
    if (Array.isArray(field)) addItems(parsePlatformListValue(field))
  }

  if (!activeMap.size) return null

  let serverName = ""
  const msg = String(payload.message || payload.name || payload.server || "").trim()
  if (/logvar\s+danmu/i.test(msg)) serverName = "LogVar Danmu API"
  else if (/misaka/i.test(msg)) serverName = "Misaka Danmu Server"
  else if (msg && msg.length <= 42) serverName = msg
  const version = String(payload.version || payload.data?.version || "").trim()
  const serverInfo = [serverName, version ? `v${version.replace(/^v/i, "")}` : ""].filter(Boolean).join(" ")
  const rateLimitPerMin =
    Number(payload.envs?.RATE_LIMIT_MAX_REQUESTS ?? payload.rateLimit ?? payload.data?.rateLimit) || 0

  return {
    serverInfo,
    rateLimitPerMin: Math.max(0, rateLimitPerMin),
    platforms: [...activeMap.values()],
  }
}

export function extractCommentPlatforms(rawText) {
  const trimmed = String(rawText || "").trim()
  if (!trimmed || trimmed.startsWith("<")) return []
  try {
    const data = JSON.parse(trimmed)
    const list = Array.isArray(data) ? data : Array.isArray(data?.comments) ? data.comments : []
    const found = new Map()
    for (const item of list.slice(0, 200)) {
      const p = String(item?.p || "")
      const segs = p.split(",")
      if (segs.length >= 4) {
        const tag = segs[3].trim()
        const m = /^\[([a-z0-9_.-]+)\]$/i.exec(tag)
        const id = normalizePlatformId(m ? m[1] : "")
        if (id && !found.has(id)) found.set(id, resolvePlatformMeta(id))
      }
    }
    return [...found.values()]
  } catch {
    return []
  }
}

export function utf8ByteLength(value) {
  if (value === undefined || value === null) return 0
  const text = typeof value === "string" ? value : JSON.stringify(value)
  return utf8Encoder.encode(text).length
}

export function formatByteSize(bytes) {
  const n = Math.max(0, Number(bytes) || 0)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 2 : 1)} KB`
  return `${(n / (1024 * 1024)).toFixed(2)} MB`
}

export function computeStorageStats(data = {}) {
  const mediaBindings = data.mediaBindings || {}
  const seriesSeasons = data.seriesSeasons || {}
  const mutedMedia = data.mutedMedia || {}
  const candidateCache = data.candidateCache || {}
  const negativeCache = data.negativeCache || {}
  const recentLogs = data.recentLogs || []

  const bindingsBytes =
    utf8ByteLength(mediaBindings) + utf8ByteLength(seriesSeasons) + utf8ByteLength(mutedMedia)
  const cacheBytes = utf8ByteLength(candidateCache)
  const cooldownBytes = utf8ByteLength(negativeCache) + utf8ByteLength(recentLogs)
  const settingsBytes = utf8ByteLength(data.settings || {}) + utf8ByteLength(data.serverProfile || {})
  const totalBytes = bindingsBytes + cacheBytes + cooldownBytes + settingsBytes

  const bindingEntries = Object.values(mediaBindings)
  const boundEpisodeCount = bindingEntries.filter((b) => b && b.kind !== "series-summary").length
  const boundSeriesCount = bindingEntries.filter((b) => b && b.kind === "series-summary").length

  return {
    totalBytes,
    totalText: formatByteSize(totalBytes),
    bindingsBytes,
    bindingsText: formatByteSize(bindingsBytes),
    cacheBytes,
    cacheText: formatByteSize(cacheBytes),
    cooldownBytes,
    cooldownText: formatByteSize(cooldownBytes),
    quotaPercent: Math.min(100, (totalBytes / LOCAL_STORAGE_QUOTA_BYTES) * 100),
    boundSeriesCount,
    boundEpisodeCount,
    mutedCount: Object.keys(mutedMedia).length,
    cachedQueryCount: Object.keys(candidateCache).length,
    cooldownCount: Object.keys(negativeCache).length,
  }
}

function validateHttpUrl(raw) {
  const text = String(raw || "").trim()
  if (!text) return null
  try {
    const parsed = new URL(text)
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) return null
    return parsed
  } catch {
    return null
  }
}

export function detectEffectiveApiMode(settings = {}) {
  const explicit = String(settings.apiMode || "auto").trim()
  if (explicit && explicit !== "auto") return explicit
  const url = String(settings.serviceUrl || "").trim()
  if (TEMPLATE_TOKEN_RE.test(url)) return "template"
  if (/[?&]ac=dm\b/i.test(url)) return "dmku"
  if (/\/v3\/?(?:\?|$)/i.test(url)) return "dplayer"
  return "dandan_v2"
}

export function resolveServiceRoot(serviceUrl) {
  const parsed = validateHttpUrl(serviceUrl)
  if (!parsed) return ""
  return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "").replace(/\/api\/v2$/i, "")
}

export function resolveApiBase(serviceUrl) {
  const root = resolveServiceRoot(serviceUrl)
  return root ? `${root}/api/v2` : ""
}

function searchSourceKey(settings) {
  return [
    detectEffectiveApiMode(settings),
    resolveServiceRoot(settings.serviceUrl),
    resolveServiceRoot(settings.fallbackServiceUrl),
  ].join("\n")
}

function usesEpisodeIds(binding) {
  return binding?.kind === "episode" || binding?.kind === "series-summary"
}

function supportsBindingShift(binding) {
  return usesEpisodeIds(binding) || binding?.kind === "ext"
}

function isBindingSourceCurrent(binding, settings) {
  if (!usesEpisodeIds(binding)) return true
  const source = resolveServiceRoot(binding.serviceOrigin || settings.serviceUrl)
  return Boolean(source) && detectEffectiveApiMode(settings) === "dandan_v2" &&
    [settings.serviceUrl, settings.fallbackServiceUrl].some((url) => resolveServiceRoot(url) === source)
}

function removeStaleEpisodeBindings(bindings, previousSettings, settings) {
  for (const [key, binding] of Object.entries(bindings)) {
    if (!binding || typeof binding !== "object") continue
    const primaryChanged = !binding.serviceOrigin &&
      resolveServiceRoot(previousSettings.serviceUrl) !== resolveServiceRoot(settings.serviceUrl)
    if (usesEpisodeIds(binding) && (primaryChanged || !isBindingSourceCurrent(binding, settings))) {
      delete bindings[key]
    } else if (binding.episodes && typeof binding.episodes === "object") {
      removeStaleEpisodeBindings(binding.episodes, previousSettings, settings)
    }
  }
}

export function normalizeTitle(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(TITLE_PUNCT_RE, "")
}

function parseCnOrDigits(raw) {
  if (!raw) return 0
  if (/^\d+$/.test(raw)) return Number(raw)
  if (raw === "十") return 10
  if (raw.length === 2 && raw[0] === "十") return 10 + (CN_NUMS[raw[1]] || 0)
  if (raw.length === 2 && raw[1] === "十") return (CN_NUMS[raw[0]] || 0) * 10
  return CN_NUMS[raw] || 0
}

function parseEpisodeNumber(rawEp, cleanTitle, fallbackNumber) {
  const explicit = Number(rawEp?.episodeNumber ?? rawEp?.episode ?? rawEp?.ep ?? rawEp?.sort)
  if (Number.isInteger(explicit) && explicit > 0) return explicit
  const cnMatch = /第\s*(\d{1,4}|[一二三四五六七八九十]{1,2})\s*[集话話期回篇]/.exec(cleanTitle)
  if (cnMatch) return parseCnOrDigits(cnMatch[1]) || fallbackNumber
  const epMatch = /(?:S\d{1,2}E|EP?)\s*(\d{1,4})\b/i.exec(cleanTitle)
  if (epMatch) return Number(epMatch[1])
  const trailMatch = /(?:^|\s|#)(\d{1,3})(?:\s|$)/.exec(cleanTitle)
  if (trailMatch) return Number(trailMatch[1])
  return fallbackNumber
}

export function parseAnimeCandidate(raw) {
  const rawTitle = String(raw?.animeTitle ?? raw?.title ?? raw?.name ?? "").trim()
  const rawEpisodes = Array.isArray(raw?.episodes)
    ? raw.episodes
    : Array.isArray(raw?.episodeList)
      ? raw.episodeList
      : []
  const platform = detectPlatform(
    rawTitle,
    rawEpisodes[0],
    raw?.source || raw?.provider || raw?.platform || raw?.site || ""
  )

  let working = rawTitle
    .replace(/\s*\bfrom\s+[a-z0-9_.-]+\s*$/i, "")
    .replace(/\s*@[a-z0-9_.-]+\s*$/i, "")
    .trim()
  let category = String(raw?.typeDescription || raw?.type || raw?.category || "").trim()
  const catMatch = /【([^】]+)】\s*$/.exec(working)
  if (catMatch) {
    category = catMatch[1].trim() || category
    working = working.slice(0, catMatch.index).trim()
  }

  let year = Number(raw?.year) || 0
  if (!year && raw?.startDate) {
    const ym = /^(\d{4})/.exec(String(raw.startDate))
    if (ym) year = Number(ym[1])
  }
  const yearMatch = /\((\d{4})\)\s*$/.exec(working)
  if (yearMatch) {
    year = Number(yearMatch[1]) || year
    working = working.slice(0, yearMatch.index).trim()
  }

  const editions = []
  working = working.replace(/\[([^\]]+)\]/g, (_, tag) => {
    const t = String(tag).trim()
    if (t) editions.push(t)
    return " "
  })
  working = working.replace(/\s+第\s*\d+\s*[集话話期].*$/, "").trim()
  const trailingDub = /\s+(普通话版?|国语版?|粤语版?|日语版?|台配版?)$/.exec(working)
  if (trailingDub) {
    editions.push(trailingDub[1])
    working = working.slice(0, trailingDub.index).trim()
  }
  const edition = [...new Set(editions)].join(" / ")

  let seasonNumber = Number(raw?.seasonNumber ?? raw?.season) || 0
  const seasonMatch = /(?:第\s*(\d{1,2}|[一二三四五六七八九十]{1,2})\s*季|Season\s*(\d{1,2})|\bS(\d{1,2})\b)/i.exec(working)
  if (seasonMatch) {
    seasonNumber = parseCnOrDigits(seasonMatch[1] || seasonMatch[2] || seasonMatch[3]) || seasonNumber
  }

  const cleanTitle = working.replace(/\s+/g, " ").trim() || rawTitle
  const baseTitle = cleanTitle
    .replace(/\s*(?:第\s*(?:\d{1,2}|[一二三四五六七八九十]{1,2})\s*季|Season\s*\d{1,2}|\bS\d{1,2}\b)\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim() || cleanTitle

  let seq = 0
  const episodes = rawEpisodes
    .map((ep) => {
      const episodeId = ep?.episodeId ?? ep?.commentId ?? ep?.cid ?? ep?.id
      const directEpUrl = ep?.danmakuUrl || ep?.commentUrl || ""
      const videoPageUrl = validateHttpUrl(ep?.url) ? String(ep.url).trim() : ""
      if ((episodeId === undefined || episodeId === null || episodeId === "") && !directEpUrl && !videoPageUrl) {
        return null
      }
      const epRawTitle = String(ep?.episodeTitle ?? ep?.title ?? ep?.name ?? "").trim()
      const title = epRawTitle.replace(/^[【\[][^】\]]+[】\]]\s*/, "").trim() || `第 ${seq + 1} 集`
      const isExtra = EXTRA_RE.test(title)
      if (!isExtra) seq += 1
      const episodeNumber = parseEpisodeNumber(ep, title, isExtra ? 0 : seq)
      return {
        episodeId: episodeId !== undefined && episodeId !== null ? String(episodeId) : "",
        directUrl: String(directEpUrl || ""),
        url: videoPageUrl,
        episodeNumber,
        title,
        rawTitle: epRawTitle,
        isExtra,
      }
    })
    .filter(Boolean)

  const animeId = String(raw?.animeId ?? raw?.bangumiId ?? raw?.id ?? cleanTitle)
  return {
    animeId,
    bangumiId: String(raw?.bangumiId ?? raw?.animeId ?? ""),
    rawTitle,
    cleanTitle,
    baseTitle,
    platform: platform.id,
    platformLabel: platform.label,
    platformBadge: platform.badge,
    platformRank: platform.rank,
    serviceOrigin: String(raw?.serviceOrigin || ""),
    category,
    year,
    edition,
    seasonNumber,
    episodeCount: episodes.filter((e) => !e.isExtra).length || Number(raw?.episodeCount) || episodes.length,
    episodes,
  }
}

function minScoreForStrictness(strictness) {
  if (strictness === "strict") return 85
  if (strictness === "loose") return 35
  return 55
}

function canAutoMatchCandidate(candidate, seasonNumber, minScore) {
  const candidateSeason = Number(candidate.seasonNumber)
  return candidate.score >= minScore && candidate.episodes.length > 0 &&
    !(seasonNumber > 0 && candidateSeason > 0 && candidateSeason !== seasonNumber)
}

export function rankAnimeCandidates(rawList, target = {}, options = {}) {
  const rawPreferred = typeof options === "string" ? options : options.preferredPlatform || "auto"
  const preferredPlatform = rawPreferred === "auto" ? "auto" : normalizePlatformId(rawPreferred) || rawPreferred
  const editionPref = typeof options === "object" ? options.editionPref || "original" : "original"
  const strictness = typeof options === "object" ? options.strictness || "balanced" : "balanced"
  const blockedSet = new Set(
    (typeof options === "object" && Array.isArray(options.blockedPlatforms) ? options.blockedPlatforms : [])
      .map((id) => normalizePlatformId(id) || String(id || "").trim())
      .filter(Boolean)
  )
  const orderList =
    typeof options === "object" && Array.isArray(options.platformOrder)
      ? options.platformOrder.map((id) => normalizePlatformId(id)).filter(Boolean)
      : []
  const orderIndexMap = new Map(orderList.map((id, idx) => [id, idx]))
  const minScore = minScoreForStrictness(strictness)

  const candidates = (Array.isArray(rawList) ? rawList : [])
    .map((item) => (item?.cleanTitle && Array.isArray(item?.episodes) ? item : parseAnimeCandidate(item)))
    .filter((item) => (item.animeId || item.episodes.length) && !blockedSet.has(item.platform))

  const targetTitles = [target.title, target.originalTitle]
    .map((v) => normalizeTitle(v))
    .filter(Boolean)
  const rawTargetText = `${target.title || ""} ${target.originalTitle || ""}`
  const targetYear = Number(target.year) || 0
  const targetSeason = Number(target.seasonNumber) || 0
  const targetEpCount = Number(target.episodeCount) || 0
  const isMovie = target.itemType === "Movie"

  const scored = candidates.map((cand) => {
    let score = (cand.platformRank ?? 8) + (cand.matchBonus || 0)
    if (orderIndexMap.has(cand.platform)) {
      const idx = orderIndexMap.get(cand.platform)
      const orderBonus = Math.max(1, Math.round(10 * (1 - idx / Math.max(orderList.length, 1))))
      score += orderBonus
    }
    if (preferredPlatform && preferredPlatform !== "auto" && cand.platform === preferredPlatform) {
      score += 30
    }

    const normBase = normalizeTitle(cand.baseTitle)
    const normClean = normalizeTitle(cand.cleanTitle)
    let titleScore = 0
    for (const t of targetTitles) {
      if (normBase === t || normClean === t) {
        titleScore = Math.max(titleScore, 120)
      } else if (normBase.startsWith(t) || t.startsWith(normBase)) {
        const diff = Math.abs(normBase.length - t.length)
        titleScore = Math.max(titleScore, Math.max(28, 74 - diff * 5))
      } else if (normClean.includes(t) || t.includes(normBase)) {
        titleScore = Math.max(titleScore, 36)
      }
    }
    score += titleScore

    if (SPINOFF_RE.test(cand.cleanTitle) && !SPINOFF_RE.test(rawTargetText)) {
      score -= 65
    }
    const isDub = DUB_RE.test(cand.edition) || DUB_RE.test(cand.rawTitle)
    if (editionPref === "original" && isDub && !DUB_RE.test(rawTargetText)) {
      score -= 14
    } else if (editionPref === "dub" && isDub) {
      score += 16
    }

    if (targetYear > 0 && cand.year > 0) {
      const diff = Math.abs(cand.year - targetYear)
      if (diff === 0) score += 45
      else if (diff === 1) score += 12
      else score -= strictness === "strict" ? 55 : 32
    }

    if (targetSeason > 0 && cand.seasonNumber > 0) {
      score += cand.seasonNumber === targetSeason ? 35 : -45
    } else if (targetSeason > 1 && cand.seasonNumber === 0 && !cand.cleanTitle.includes(String(targetSeason))) {
      score -= 18
    }

    const isCandMovie = cand.category.includes("电影") || cand.category.toLowerCase() === "movie"
    if (isMovie) {
      if (isCandMovie) score += 30
      if (cand.episodeCount === 1) score += 20
      else if (cand.episodeCount > 3) score -= 55
    } else {
      if (isCandMovie && targetEpCount !== 1) score -= 45
      if (targetEpCount > 0 && cand.episodeCount > 0) {
        const diff = Math.abs(cand.episodeCount - targetEpCount)
        if (diff <= 2) score += 28
        else if (cand.episodeCount >= targetEpCount) score += 14
        else score -= Math.min(26, diff)
      }
    }

    return { ...cand, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const recommended = scored.find((item) => canAutoMatchCandidate(item, targetSeason, minScore))
  return scored.map((item) => ({
    ...item,
    recommended: item === recommended,
  }))
}

function createEpisodeBinding(candidate, ep, shiftSeconds = 0) {
  const common = {
    animeId: candidate.animeId,
    animeTitle: candidate.cleanTitle,
    episodeTitle: ep.title,
    platform: candidate.platform,
    platformLabel: candidate.platformLabel,
    platformBadge: candidate.platformBadge,
    ...(candidate.serviceOrigin ? { serviceOrigin: candidate.serviceOrigin } : {}),
    ...(shiftSeconds ? { shiftSeconds } : {}),
  }
  return ep.directUrl
    ? { kind: "direct", url: ep.directUrl, format: "auto", ...common }
    : {
        kind: "episode",
        episodeId: ep.episodeId,
        ...(ep.url ? { videoUrl: ep.url } : {}),
        ...common,
      }
}

function createSeriesSummaryBinding(candidate, boundCount, totalEpisodes, shiftSeconds = 0) {
  return {
    kind: "series-summary",
    animeId: candidate.animeId,
    animeTitle: candidate.cleanTitle,
    platform: candidate.platform,
    platformLabel: candidate.platformLabel,
    platformBadge: candidate.platformBadge,
    ...(candidate.serviceOrigin ? { serviceOrigin: candidate.serviceOrigin } : {}),
    ...(shiftSeconds ? { shiftSeconds } : {}),
    boundCount,
    totalEpisodes,
  }
}

export function mapSeasonEpisodes(localEpisodes, candidate, options = {}) {
  const excludeExtras = options.excludeExtras !== false
  const shiftSeconds = Number(options.shiftSeconds) || 0
  const mainEps = excludeExtras ? candidate.episodes.filter((ep) => !ep.isExtra) : candidate.episodes
  const pool = mainEps.length ? mainEps : candidate.episodes
  const byNumber = new Map()
  for (const ep of pool) {
    if (ep.episodeNumber > 0 && !byNumber.has(ep.episodeNumber)) {
      byNumber.set(ep.episodeNumber, ep)
    }
  }

  const byMediaId = {}
  const byEpisodeNumber = {}
  for (const [epNum, ep] of byNumber.entries()) {
    byEpisodeNumber[epNum] = createEpisodeBinding(candidate, ep, shiftSeconds)
  }

  localEpisodes.forEach((local) => {
    const matched = byNumber.get(Number(local.episodeNumber))
    if (!matched) return
    byMediaId[String(local.id)] = createEpisodeBinding(candidate, matched, shiftSeconds)
  })

  return { byMediaId, byEpisodeNumber }
}

export function buildPoolId(context = {}) {
  const base = context.tmdbId
    ? `tmdb-${context.tmdbId}`
    : normalizeTitle(context.seriesTitle || context.title || context.fileName || context.mediaId)
  if (!base) return String(context.mediaId || "")
  const ep = Number(context.episodeNumber) || 0
  const sn = Number(context.seasonNumber) || 1
  return ep > 0
    ? `${base}-s${String(sn).padStart(2, "0")}e${String(ep).padStart(2, "0")}`
    : base
}

export function interpolateTemplateUrl(template, context = {}) {
  const sn = Number(context.seasonNumber) || 1
  const ep = Number(context.episodeNumber) || 1
  const vars = {
    title: context.seriesTitle || context.title || "",
    originalTitle: context.originalTitle || "",
    year: context.year ? String(context.year) : "",
    season: String(sn),
    seasonPad: String(sn).padStart(2, "0"),
    episode: String(ep),
    episodePad: String(ep).padStart(2, "0"),
    tmdbId: String(context.tmdbId || ""),
    imdbId: String(context.imdbId || ""),
    mediaId: String(context.mediaId || ""),
    fileName: String(context.fileName || ""),
  }
  const built = String(template || "").replace(
    TEMPLATE_TOKEN_GLOBAL_RE,
    (_, key) => encodeURIComponent(String(vars[key] ?? ""))
  )
  return validateHttpUrl(built) ? built : ""
}

function appendOptionalQueryToken(rawUrl, settings) {
  if (!settings?.appendTokenQuery || !settings?.apiToken) return rawUrl
  const parsed = validateHttpUrl(rawUrl)
  if (!parsed) return rawUrl
  if (!parsed.searchParams.has("token")) {
    parsed.searchParams.set("token", String(settings.apiToken).trim())
  }
  return parsed.toString()
}

function inferFormat(rawUrl, hint = "auto") {
  if (hint && hint !== "auto") return hint
  if (/\.xml(?:$|\?)|[?&]format=xml\b/i.test(rawUrl)) return "xml"
  if (/\.ndjson(?:$|\?)/i.test(rawUrl)) return "ndjson"
  return "json"
}

export function buildDanmakuTarget(binding, settings = {}, mediaContext = {}) {
  if (!binding || binding.disabled || !isBindingSourceCurrent(binding, settings)) return null

  if (binding.kind === "direct") {
    const valid = validateHttpUrl(binding.url)
    if (!valid) return null
    const url = appendOptionalQueryToken(valid.toString(), settings)
    return { url, format: inferFormat(url, binding.format) }
  }

  const effectiveServiceUrl = binding.serviceOrigin || settings.serviceUrl || DEFAULT_SERVICE_URL

  if (binding.kind === "pool") {
    const mode = binding.protocol || detectEffectiveApiMode(settings)
    const parsed = validateHttpUrl(effectiveServiceUrl)
    if (!parsed) return null
    const poolId = String(binding.poolId || buildPoolId(mediaContext)).trim()
    if (!poolId) return null
    if (mode === "dmku") {
      parsed.searchParams.set("ac", "dm")
      parsed.searchParams.set("id", poolId)
    } else {
      const cleanPath = parsed.pathname.replace(/\/+$/, "")
      parsed.pathname = /\/v3$/i.test(cleanPath) ? `${cleanPath}/` : `${cleanPath}/v3/`
      parsed.searchParams.set("id", poolId)
    }
    const url = appendOptionalQueryToken(parsed.toString(), settings)
    return { url, format: "json" }
  }

  if (binding.kind === "template") {
    const tpl = binding.template || effectiveServiceUrl
    const built = interpolateTemplateUrl(tpl, mediaContext)
    if (!built) return null
    const url = appendOptionalQueryToken(built, settings)
    return { url, format: inferFormat(url, settings.commentFormat) }
  }

  const apiBase = resolveApiBase(effectiveServiceUrl)
  if (!apiBase) return null
  const params = new URLSearchParams()
  const chConvert = String(settings.chConvert || "0")
  if (chConvert === "1" || chConvert === "2") params.set("chConvert", chConvert)
  if (settings.withRelated) params.set("withRelated", "true")
  if (settings.commentFormat === "xml") params.set("format", "xml")
  const shift = Number(binding.shiftSeconds) || 0
  if (shift !== 0) params.set("shift", String(shift))

  const resolveMode = settings.commentResolveMode || "auto"
  const validVideoUrl = validateHttpUrl(binding.videoUrl) ? String(binding.videoUrl).trim() : ""
  const preferExt =
    binding.kind === "ext" ||
    (validVideoUrl && (resolveMode === "auto" || resolveMode === "ext_url" || !binding.episodeId))

  if (preferExt && validVideoUrl) {
    params.set("url", validVideoUrl)
    const url = appendOptionalQueryToken(`${apiBase}/extcomment?${params.toString()}`, settings)
    const fmt = settings.commentFormat === "xml"
      ? "xml"
      : binding.kind === "ext" || settings.commentFormat === "dandanplay"
        ? "dandanplay"
        : "json"
    return { url, format: fmt }
  }

  if (binding.episodeId) {
    const qs = params.toString()
    const url = appendOptionalQueryToken(
      `${apiBase}/comment/${encodeURIComponent(String(binding.episodeId))}${qs ? `?${qs}` : ""}`,
      settings
    )
    const fmt = settings.commentFormat === "xml"
      ? "xml"
      : settings.commentFormat === "dandanplay"
        ? "dandanplay"
        : "json"
    return { url, format: fmt }
  }
  return null
}

export function parsePlaylistHint(item) {
  const mediaId = String(item?.id ?? "").trim()
  const rawName = String(item?.name ?? "").trim()
  let fileName = ""
  let rawFileName = ""
  try {
    const u = new URL(String(item?.file || ""), "https://movie.local")
    const seg = u.pathname.split("/").filter(Boolean).pop() || ""
    rawFileName = decodeURIComponent(seg)
    fileName = rawFileName.replace(/\.[a-z0-9]{2,5}$/i, "")
  } catch {
    fileName = ""
  }

  const source = `${rawName} ${fileName}`
  let seasonNumber = Number(item?.seasonNumber) || 0
  let episodeNumber = Number(item?.episodeNumber) || 0
  const seMatch = /\bS(\d{1,2})\s*E(\d{1,4})\b/i.exec(source)
  if (seMatch) {
    if (!seasonNumber) seasonNumber = Number(seMatch[1])
    if (!episodeNumber) episodeNumber = Number(seMatch[2])
  } else {
    const epMatch = /(?:第\s*(\d{1,4})\s*[集话話期]|\bEP?\s*(\d{1,4})\b)/i.exec(source)
    if (epMatch && !episodeNumber) episodeNumber = Number(epMatch[1] || epMatch[2])
  }

  const cleanName = (rawName || fileName)
    .replace(/\bS\d{1,2}\s*E\d{1,4}\b.*$/i, "")
    .replace(/^\s*第\s*\d{1,4}\s*[集话話期]\s*/, "")
    .replace(/第\s*\d{1,4}\s*[集话話期].*$/, "")
    .replace(/\b(?:2160p|1080p|720p|4k|x264|x265|hevc|aac|web-dl|bluray)\b.*$/i, "")
    .replace(/[._]+/g, " ")
    .trim()

  return {
    mediaId,
    title: cleanName || rawName || fileName,
    fileName: rawFileName || fileName,
    durationSeconds: Number(item?.duration) || 0,
    seasonNumber,
    episodeNumber,
  }
}

function buildAuthHeaders(settings = {}, extra = {}) {
  const headers = { Accept: "application/json, application/xml, text/xml, */*", ...extra }
  const token = String(settings.apiToken || "").trim()
  if (token) {
    headers.Authorization = /^Bearer\s+/i.test(token) ? token : `Bearer ${token}`
    headers["X-Auth-Token"] = token.replace(/^Bearer\s+/i, "")
  }
  return headers
}

async function requestDanmu(url, { method = "GET", body, settings = {}, signal, timeoutMs = SCRAPE_TIMEOUT_MS, asText = false, onLog } = {}) {
  const ctrl = new AbortController()
  const onAbort = () => ctrl.abort()
  signal?.addEventListener("abort", onAbort, { once: true })
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  const startedAt = Date.now()
  try {
    const headers = buildAuthHeaders(
      settings,
      body !== undefined ? { "Content-Type": "application/json" } : {}
    )
    const res = await fetch(url, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: ctrl.signal,
    })
    const dt = Date.now() - startedAt
    if (!res.ok) {
      let errMsg = `HTTP ${res.status}`
      try {
        const errText = await res.text()
        if (errText.trim().startsWith("{")) {
          const parsedErr = JSON.parse(errText)
          const srvMsg = parsedErr?.errorMessage || parsedErr?.message || parsedErr?.error
          if (srvMsg) errMsg = `HTTP ${res.status}: ${srvMsg}`
        }
      } catch {
        // Ignore non-text body read errors.
      }
      onLog?.({ ok: false, status: res.status, durationMs: dt, url, message: errMsg })
      const err = new Error(errMsg)
      err.status = res.status
      throw err
    }
    const result = asText ? await res.text() : await res.json()
    if (!asText && result?.success === false) {
      const srvMsg = result?.errorMessage || "服务端返回 success=false"
      const code = Number(result?.errorCode) || 200
      onLog?.({ ok: false, status: code, durationMs: dt, url, message: srvMsg })
      const err = new Error(srvMsg)
      err.status = code
      throw err
    }
    onLog?.({ ok: true, status: res.status, durationMs: dt, url, message: "OK" })
    return result
  } catch (err) {
    if (!err?.status) {
      const dt = Date.now() - startedAt
      onLog?.({
        ok: false,
        status: 0,
        durationMs: dt,
        url,
        message: err?.name === "AbortError" ? `请求超时 (${dt}ms)` : err?.message || "网络异常",
      })
    }
    throw err
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener("abort", onAbort)
  }
}

function extractAnimesList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.animes)) return payload.animes
  if (Array.isArray(payload?.data?.animes)) return payload.data.animes
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.results)) return payload.results
  if (Array.isArray(payload?.items)) return payload.items
  return []
}

function matchesToCandidates(payload, serviceOrigin = "") {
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
        imageUrl: m.imageUrl || "",
        source: m.source || m.provider || "",
        serviceOrigin,
        episodes: [],
        matchBonus: payload?.isMatched ? 25 : 10,
      })
    }
    byAnime.get(aid).episodes.push({
      episodeId: m.episodeId,
      episodeTitle: m.episodeTitle || "匹配剧集",
      url: m.url || "",
    })
  }
  return [...byAnime.values()].map((raw) => ({
    ...parseAnimeCandidate(raw),
    matchBonus: raw.matchBonus,
  }))
}

async function hydrateAnimesViaBangumi(apiBase, rawAnimes, settings, signal, serviceOrigin, onLog) {
  const slice = rawAnimes.slice(0, 6)
  const hydrated = await Promise.all(
    slice.map(async (anime) => {
      const id = anime?.bangumiId ?? anime?.animeId ?? anime?.id
      if (id === undefined || id === null || id === "") return null
      try {
        const detail = await requestDanmu(`${apiBase}/bangumi/${encodeURIComponent(String(id))}`, {
          settings,
          signal,
          timeoutMs: 15_000,
          onLog,
        })
        const bangumi = detail?.bangumi || detail?.data?.bangumi || detail?.data || detail
        const episodes = Array.isArray(bangumi?.episodes) ? bangumi.episodes : []
        if (!episodes.length) return null
        return parseAnimeCandidate({
          ...anime,
          ...bangumi,
          serviceOrigin,
          animeTitle: bangumi?.animeTitle || anime?.animeTitle,
          episodes,
        })
      } catch {
        return null
      }
    })
  )
  return hydrated.filter(Boolean)
}

async function searchSingleV2Endpoint(serviceUrl, settings, keyword, options = {}) {
  const apiBase = resolveApiBase(serviceUrl)
  if (!apiBase) throw new Error("请先配置合法的 HTTP(S) 弹幕服务地址")

  const q = String(keyword || "").trim()
  const fileName = String(options.fileName || options.target?.fileName || "").trim()
  const duration = Math.max(0, Math.floor(Number(options.durationSeconds || options.target?.durationSeconds) || 0))
  const strategy = options.searchStrategy || settings.searchStrategy || "auto"
  const collected = []
  const originTag = serviceUrl !== settings.serviceUrl ? resolveServiceRoot(serviceUrl) : ""

  const tryFileMatch = async () => {
    if (!fileName) return []
    try {
      const matchData = await requestDanmu(`${apiBase}/match`, {
        method: "POST",
        body: {
          fileName,
          fileHash: "00000000000000000000000000000000",
          fileSize: 0,
          videoDuration: duration,
          matchMode: "hashAndFileName",
        },
        settings,
        signal: options.signal,
        timeoutMs: Math.min(options.timeoutMs || 12_000, 15_000),
        onLog: options.onLog,
      })
      return matchesToCandidates(matchData, originTag)
    } catch (err) {
      if (err?.status === 429) throw err
      return []
    }
  }

  if (strategy === "filename_first" && fileName) {
    collected.push(...(await tryFileMatch()))
  }

  if (q && (!collected.length || !options.stopOnFirstHit)) {
    let fromEpisodes = []
    let needBangumiFallback = false
    let lastErr = null
    try {
      const data = await requestDanmu(
        `${apiBase}/search/episodes?anime=${encodeURIComponent(q)}`,
        { settings, signal: options.signal, timeoutMs: options.timeoutMs, onLog: options.onLog }
      )
      const animes = extractAnimesList(data)
      if (animes.length && animes.every((a) => !Array.isArray(a?.episodes) || !a.episodes.length)) {
        fromEpisodes = await hydrateAnimesViaBangumi(apiBase, animes, settings, options.signal, originTag, options.onLog)
      } else {
        fromEpisodes = animes
          .map((a) => parseAnimeCandidate({ ...a, serviceOrigin: originTag }))
          .filter((c) => c.episodes.length)
      }
      if (!fromEpisodes.length && !animes.length) needBangumiFallback = true
    } catch (err) {
      if (err?.name === "AbortError" || err?.status === 429) throw err
      lastErr = err
      needBangumiFallback = true
    }

    if (needBangumiFallback && !fromEpisodes.length) {
      try {
        const animeData = await requestDanmu(
          `${apiBase}/search/anime?keyword=${encodeURIComponent(q)}`,
          { settings, signal: options.signal, timeoutMs: options.timeoutMs, onLog: options.onLog }
        )
        const rawAnimes = extractAnimesList(animeData)
        if (rawAnimes.length) {
          fromEpisodes = await hydrateAnimesViaBangumi(apiBase, rawAnimes, settings, options.signal, originTag, options.onLog)
        }
      } catch (err) {
        if (err?.name === "AbortError") throw err
        if (!collected.length) throw lastErr || err
      }
    }
    collected.push(...fromEpisodes)
  }

  if (!collected.length && strategy === "auto" && fileName) {
    collected.push(...(await tryFileMatch()))
  }
  return collected
}

export async function probeServerPlatforms(serviceUrl, settings = {}, options = {}) {
  const root = resolveServiceRoot(serviceUrl)
  const apiBase = resolveApiBase(serviceUrl)
  if (!root || !apiBase) return null

  const probeEndpoints = [`${root}/api/config`]
  if (options.probeAltEndpoints !== false) {
    probeEndpoints.push(`${root}/api/v1/sources`, `${apiBase}/sources`)
  }

  for (const endpoint of probeEndpoints) {
    try {
      const payload = await requestDanmu(endpoint, {
        settings,
        signal: options.signal,
        timeoutMs: options.timeoutMs || 8_000,
        onLog: options.quiet ? undefined : options.onLog,
      })
      const extracted = extractPlatformsFromConfigPayload(payload)
      if (extracted?.platforms?.length) {
        return {
          ...extracted,
          discoveryMode: endpoint.endsWith("/api/config") ? "config" : "sources_api",
        }
      }
    } catch (err) {
      if (err?.name === "AbortError" && options.signal?.aborted) throw err
      // Continue trying fallback discovery methods.
    }
  }

  if (options.allowSearchFallback) {
    const sampleList = await searchSingleV2Endpoint(
      serviceUrl,
      settings,
      options.sampleKeyword || "凡人修仙传",
      {
        signal: options.signal,
        timeoutMs: options.searchTimeoutMs || SCRAPE_TIMEOUT_MS,
        onLog: options.onLog,
      }
    )
    const map = new Map()
    for (const item of sampleList) {
      if (item.platform && item.platform !== "other" && !map.has(item.platform)) {
        map.set(item.platform, {
          id: item.platform,
          label: item.platformLabel,
          badge: item.platformBadge,
        })
      }
    }
    return {
      serverInfo: "",
      rateLimitPerMin: 0,
      discoveryMode: "search_sample",
      platforms: [...map.values()],
    }
  }

  return null
}

export async function searchDanmuCandidates(serviceOrSettings, keyword, options = {}) {
  const settings =
    typeof serviceOrSettings === "string"
      ? { ...DEFAULT_SETTINGS, serviceUrl: serviceOrSettings }
      : { ...DEFAULT_SETTINGS, ...(serviceOrSettings || {}) }
  const mode = detectEffectiveApiMode(settings)
  if (mode !== "dandan_v2") return []

  let collected = []
  let primaryErr = null
  try {
    collected = await searchSingleV2Endpoint(settings.serviceUrl, settings, keyword, options)
  } catch (err) {
    if (err?.name === "AbortError") throw err
    primaryErr = err
  }

  const fallbackUrl = String(settings.fallbackServiceUrl || "").trim()
  if (!collected.length && fallbackUrl && validateHttpUrl(fallbackUrl) && fallbackUrl !== settings.serviceUrl) {
    try {
      collected = await searchSingleV2Endpoint(fallbackUrl, settings, keyword, options)
    } catch (fbErr) {
      if (!primaryErr) primaryErr = fbErr
    }
  }

  if (!collected.length && primaryErr) throw primaryErr

  const dedup = new Map()
  for (const item of collected) {
    const key = `${item.serviceOrigin}:${item.platform}:${item.animeId}`
    if (!dedup.has(key) || item.episodes.length > dedup.get(key).episodes.length) {
      dedup.set(key, item)
    }
  }

  const rawCandidates = [...dedup.values()]
  options.onPlatformsDiscovered?.(rawCandidates)

  return rankAnimeCandidates(rawCandidates, options.target, {
    preferredPlatform: options.preferredPlatform ?? settings.preferredPlatform,
    blockedPlatforms: options.blockedPlatforms ?? settings.blockedPlatforms,
    platformOrder: options.platformOrder ?? settings.platformOrder,
    editionPref: options.editionPref ?? settings.editionPref,
    strictness: options.strictness ?? settings.strictness,
  })
}

export function summarizeCommentPayload(rawText) {
  const trimmed = String(rawText || "").trim()
  if (!trimmed) return { count: 0, samples: [] }
  if (trimmed.startsWith("<")) {
    let count = 0
    const samples = []
    for (const match of trimmed.matchAll(XML_D_TAG_RE)) {
      count += 1
      if (samples.length < 4) {
        const text = match[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim()
        if (text) samples.push(text)
      }
    }
    return { count, samples }
  }
  const data = JSON.parse(trimmed)
  if (data?.success === false && data?.errorMessage) {
    throw new Error(String(data.errorMessage))
  }
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.comments)
      ? data.comments
      : Array.isArray(data?.danmaku)
        ? data.danmaku
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.danmuku)
            ? data.danmuku
            : []
  const samples = list
    .slice(0, 4)
    .map((item) => {
      if (Array.isArray(item)) return String(item[item.length >= 5 ? 4 : 3] || "").trim()
      return String(item?.m || item?.text || item?.content || "").trim()
    })
    .filter(Boolean)
  return { count: Number(data?.count) || list.length, samples }
}

export async function previewDanmakuUrl(url, settings = {}, signal, onLog, onPlatforms) {
  const text = await requestDanmu(url, {
    settings,
    signal,
    timeoutMs: SCRAPE_TIMEOUT_MS,
    asText: true,
    onLog,
  })
  const commentPlatforms = extractCommentPlatforms(text)
  if (commentPlatforms.length) onPlatforms?.(commentPlatforms)
  return summarizeCommentPayload(text)
}

function resolvePosterUrls(media, baseUrl = "/api") {
  const rawSource = media?.poster || media?.backdrop || ""
  let primary = ""
  if (rawSource) {
    let resolved = rawSource
    try {
      const parsed = new URL(rawSource)
      if (TMDB_IMAGE_HOSTS.has(parsed.hostname)) {
        const segs = parsed.pathname.split("/").filter(Boolean)
        if (segs.length >= 4 && segs[0] === "t" && segs[1] === "p") {
          segs[2] = "w342"
          parsed.pathname = `/${segs.join("/")}`
          resolved = parsed.toString()
        }
      }
    } catch {
      resolved = rawSource
    }
    primary = `${baseUrl.replace(/\/+$/, "")}/media/image?${new URLSearchParams({ url: resolved }).toString()}`
  }

  let fallback = ""
  const mediaPath = String(media?.path || "").trim().replace(/^\/+/, "")
  if (mediaPath && /[^/]+\.[^/]+$/.test(mediaPath) && ["Movie", "Episode", "Video"].includes(media?.itemType)) {
    const qs = new URLSearchParams({ size: "400", cover: "true" })
    if (media?.userId) qs.set("X_LZCAPI_UID", String(media.userId))
    fallback = `/_lzc/thumbnail/home/${encodeURIComponent(mediaPath)}?${qs.toString()}`
  }
  return { primary: primary || fallback, fallback: primary ? fallback : "" }
}

function emptyServerProfile() {
  return {
    serviceRoot: "",
    serverInfo: "",
    discoveryMode: "",
    rateLimitPerMin: 0,
    probedAt: 0,
    platforms: [],
  }
}

function diagnosticUrl(rawUrl) {
  const url = validateHttpUrl(rawUrl)
  if (!url) return ""
  const endpoint = DIAGNOSTIC_ENDPOINT_RE.exec(url.pathname)?.[1] || ""
  return endpoint ? `${url.origin}/${endpoint.toLowerCase()}` : url.origin
}

function diagnosticMessage(entry) {
  if (entry.ok) return "OK"
  if (entry.status) return `HTTP ${Number(entry.status) || 0}`
  return String(entry.message || "").startsWith("请求超时") ? "请求超时" : "网络异常"
}

function loadPersisted() {
  const empty = {
    settings: { ...DEFAULT_SETTINGS },
    serverProfile: emptyServerProfile(),
    mediaBindings: {},
    seriesSeasons: {},
    mutedMedia: {},
    negativeCache: {},
    candidateCache: {},
    recentLogs: [],
    patrolOffset: 0,
  }
  try {
    const currentRaw = localStorage.getItem(STORAGE_KEY)
    const raw = currentRaw || localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw)
    const legacyAuto = parsed?.settings?.autoMatch
    const migratedSettings = {
      ...DEFAULT_SETTINGS,
      ...(parsed?.settings || {}),
      blockedPlatforms: Array.isArray(parsed?.settings?.blockedPlatforms)
        ? parsed.settings.blockedPlatforms.map((id) => normalizePlatformId(id) || String(id || "").trim()).filter(Boolean)
        : [],
      ...(legacyAuto === false && !parsed?.settings?.matchTiming ? { matchTiming: "manual" } : {}),
    }
    const rawProfile = parsed?.serverProfile && typeof parsed.serverProfile === "object" ? parsed.serverProfile : {}
    const recentLogs = Array.isArray(parsed?.recentLogs)
      ? parsed.recentLogs.filter((entry) => entry && typeof entry === "object").slice(0, 15).map((entry) => ({
          ...entry,
          url: diagnosticUrl(entry.url),
          message: diagnosticMessage(entry),
        }))
      : []
    if (Array.isArray(parsed?.recentLogs) && JSON.stringify(parsed.recentLogs) !== JSON.stringify(recentLogs)) {
      try {
        localStorage.setItem(currentRaw ? STORAGE_KEY : LEGACY_STORAGE_KEY, JSON.stringify({ ...parsed, recentLogs }))
      } catch {
        // The sanitized logs remain available in memory.
      }
    }
    return {
      settings: migratedSettings,
      serverProfile: {
        ...emptyServerProfile(),
        ...rawProfile,
        platforms: Array.isArray(rawProfile.platforms) ? rawProfile.platforms : [],
      },
      mediaBindings: parsed?.mediaBindings && typeof parsed.mediaBindings === "object" ? parsed.mediaBindings : {},
      seriesSeasons: parsed?.seriesSeasons && typeof parsed.seriesSeasons === "object" ? parsed.seriesSeasons : {},
      mutedMedia: parsed?.mutedMedia && typeof parsed.mutedMedia === "object" ? parsed.mutedMedia : {},
      negativeCache: parsed?.negativeCache && typeof parsed.negativeCache === "object" ? parsed.negativeCache : {},
      candidateCache: parsed?.candidateCache && typeof parsed.candidateCache === "object" ? parsed.candidateCache : {},
      recentLogs,
      patrolOffset: Number.isSafeInteger(parsed?.patrolOffset) && parsed.patrolOffset > 0 ? parsed.patrolOffset : 0,
    }
  } catch {
    return empty
  }
}

function seriesKey(title, seasonNumber = 1) {
  const norm = normalizeTitle(title)
  return norm ? `${norm}::s${Number(seasonNumber) || 1}` : ""
}

function candidateCacheKey(mediaId, seasonNumber = 1) {
  return `${mediaId}:s${Number(seasonNumber) || 1}`
}

function extractYear(media) {
  const py = Number(media?.productionYear)
  if (py > 1900) return py
  const m = /^(\d{4})/.exec(String(media?.releaseDate || media?.airDate || ""))
  return m ? Number(m[1]) : 0
}

function fileBaseName(pathStr) {
  return String(pathStr || "").split("/").filter(Boolean).pop() || ""
}

function mediaContextFromDetail(detail, hint = {}) {
  return {
    mediaId: detail?.id ?? hint.mediaId ?? "",
    title: detail?.title || hint.title || "",
    seriesTitle: detail?.seriesTitle || (detail?.itemType === "Series" ? detail?.title : "") || "",
    originalTitle: detail?.originalTitle || "",
    year: extractYear(detail),
    seasonNumber: Number(detail?.seasonNumber) || hint.seasonNumber || 1,
    episodeNumber: Number(detail?.episodeNumber) || hint.episodeNumber || 0,
    tmdbId: detail?.tmdbId || "",
    imdbId: detail?.imdbId || "",
    fileName: fileBaseName(detail?.path) || hint.fileName || "",
    durationSeconds: Number(detail?.durationSeconds || detail?.state?.durationSeconds || hint.durationSeconds) || 0,
  }
}

function sleepAbortable(ms, signal) {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(t)
        resolve()
      },
      { once: true }
    )
  })
}

export function register(host) {
  const {
    computed,
    defineComponent,
    h,
    nextTick,
    onBeforeUnmount,
    onMounted,
    reactive,
    ref,
  } = host.vue
  const {
    AppEmptyState,
    Loading,
    MediaSortDropdown,
    PageHeader,
    PluginDialogFrame,
    PluginSwitch,
    SvgIcon,
  } = host.components

  const apiBaseUrl = String(host.api?.backendApi?.defaults?.baseURL || "/api")
  const persisted = loadPersisted()
  const state = reactive({
    settings: persisted.settings,
    serverProfile: persisted.serverProfile,
    mediaBindings: persisted.mediaBindings,
    seriesSeasons: persisted.seriesSeasons,
    mutedMedia: persisted.mutedMedia,
    negativeCache: persisted.negativeCache,
    candidateCache: persisted.candidateCache,
    recentLogs: persisted.recentLogs,
    patrolOffset: persisted.patrolOffset,
    rateLimitedUntil: 0,
    storageRevision: 0,
    canManagePlugin: false,
    syncing: false,
    syncDone: 0,
    syncTotal: 0,
  })

  let disposed = false
  let settingsRevision = 0
  let searchSourceRevision = 0
  let activeWarmPass = false
  let lastBgRequestAt = 0
  let closeActiveSelect = null
  let rateLimitClearTimer = null
  const lifecycleAbort = new AbortController()
  const inflightMatches = new Map()
  const mediaDetailMemo = new Map()
  const seriesSeasonsMemo = new Map()
  let inflightPlatformProbe = null

  // Native-aligned custom dropdown menu replacing raw <select> inside dialogs.
  const DanmakuSelect = defineComponent({
    name: "DanmakuSelect",
    props: {
      modelValue: { type: [String, Number], default: "" },
      options: { type: Array, required: true },
      placeholder: { type: String, default: "请选择" },
      compact: { type: Boolean, default: false },
      disabled: { type: Boolean, default: false },
      ariaLabel: { type: String, default: "" },
    },
    emits: ["update:modelValue", "change"],
    setup(selectProps, { emit }) {
      const open = ref(false)
      const rootRef = ref(null)
      const menuStyle = ref({})

      const selectedOption = computed(() =>
        selectProps.options.find((opt) => String(opt.value) === String(selectProps.modelValue))
      )

      function updatePosition() {
        const el = rootRef.value
        if (!el || typeof window === "undefined") return
        const rect = el.getBoundingClientRect()
        if (!rect.width && !rect.height) {
          menuStyle.value = {
            position: "absolute",
            top: "calc(100% + 6px)",
            left: "0",
            minWidth: "100%",
            maxHeight: "256px",
          }
          return
        }
        const vw = window.innerWidth || 1024
        const vh = window.innerHeight || 768
        const width = Math.min(Math.max(rect.width, selectProps.compact ? 210 : 220), vw - 24)
        const left = Math.max(12, Math.min(rect.left, vw - width - 12))
        const spaceBelow = vh - rect.bottom - 12
        const spaceAbove = rect.top - 12
        const openUp = spaceBelow < 200 && spaceAbove > spaceBelow
        const maxH = Math.max(120, Math.min(264, (openUp ? spaceAbove : spaceBelow) - 8))
        menuStyle.value = openUp
          ? {
              position: "fixed",
              left: `${Math.round(left)}px`,
              bottom: `${Math.round(vh - rect.top + 6)}px`,
              width: `${Math.round(width)}px`,
              maxHeight: `${Math.round(maxH)}px`,
            }
          : {
              position: "fixed",
              left: `${Math.round(left)}px`,
              top: `${Math.round(rect.bottom + 6)}px`,
              width: `${Math.round(width)}px`,
              maxHeight: `${Math.round(maxH)}px`,
            }
      }

      function onOutsidePointer(event) {
        if (!open.value) return
        if (rootRef.value && !rootRef.value.contains(event.target)) {
          close()
        }
      }

      function onWindowKeydown(event) {
        if (!open.value) return
        if (event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      }

      function detachGlobalListeners() {
        if (typeof window === "undefined") return
        document.removeEventListener("pointerdown", onOutsidePointer, true)
        document.removeEventListener("mousedown", onOutsidePointer, true)
        window.removeEventListener("scroll", updatePosition, true)
        window.removeEventListener("resize", updatePosition)
        window.removeEventListener("keydown", onWindowKeydown, true)
      }

      function close() {
        if (!open.value) return
        open.value = false
        detachGlobalListeners()
        if (closeActiveSelect === close) closeActiveSelect = null
      }

      function toggle() {
        if (selectProps.disabled) return
        if (open.value) {
          close()
          return
        }
        if (closeActiveSelect && closeActiveSelect !== close) closeActiveSelect()
        closeActiveSelect = close
        open.value = true
        updatePosition()
        if (typeof window !== "undefined") {
          document.addEventListener("pointerdown", onOutsidePointer, true)
          document.addEventListener("mousedown", onOutsidePointer, true)
          window.addEventListener("scroll", updatePosition, true)
          window.addEventListener("resize", updatePosition)
          window.addEventListener("keydown", onWindowKeydown, true)
        }
      }

      function choose(val) {
        emit("update:modelValue", val)
        emit("change", val)
        close()
      }

      onBeforeUnmount(close)

      return () => {
        const displayLabel = selectedOption.value?.label || selectProps.placeholder
        return h(
          "div",
          {
            ref: rootRef,
            class: ["dm-select", selectProps.compact ? "is-compact" : "", open.value ? "is-open" : ""],
          },
          [
            h(
              "button",
              {
                type: "button",
                role: "combobox",
                class: "dm-select-trigger",
                disabled: selectProps.disabled,
                "aria-expanded": String(open.value),
                "aria-haspopup": "listbox",
                ...(selectProps.ariaLabel ? { "aria-label": selectProps.ariaLabel } : {}),
                title: displayLabel,
                onClick: toggle,
              },
              [
                h("span", { class: "dm-select-label" }, displayLabel),
                h("span", { class: "dm-select-arrow", "aria-hidden": "true" }, [
                  h(SvgIcon, { name: "media-chevron-down", width: 16, height: 16, color: "" }),
                ]),
              ]
            ),
            open.value
              ? h(
                  "div",
                  {
                    class: "dm-select-menu",
                    role: "listbox",
                    style: menuStyle.value,
                  },
                  selectProps.options.map((opt) => {
                    const isSelected = String(opt.value) === String(selectProps.modelValue)
                    return h(
                      "button",
                      {
                        key: String(opt.value),
                        type: "button",
                        role: "option",
                        class: ["dm-select-option", isSelected ? "is-selected" : ""],
                        "data-value": String(opt.value),
                        "aria-selected": String(isSelected),
                        onClick: (e) => {
                          e.stopPropagation()
                          choose(opt.value)
                        },
                      },
                      [
                        h("span", { class: "dm-select-opt-main" }, [
                          h("span", { class: "dm-select-opt-label" }, opt.label),
                          opt.hint ? h("span", { class: "dm-select-opt-hint" }, opt.hint) : null,
                        ]),
                        isSelected
                          ? h(SvgIcon, {
                              name: "media-track-selected",
                              width: 16,
                              height: 16,
                              color: "var(--primary)",
                              class: "dm-select-check",
                            })
                          : null,
                      ]
                    )
                  })
                )
              : null,
          ]
        )
      }
    },
  })

  function clearRateLimitCooldown() {
    clearTimeout(rateLimitClearTimer)
    rateLimitClearTimer = null
    state.rateLimitedUntil = 0
  }

  function recordDiagnosticLog(entry) {
    if (entry.status === 429) {
      state.rateLimitedUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS
      clearTimeout(rateLimitClearTimer)
      rateLimitClearTimer = setTimeout(() => {
        if (!disposed && Date.now() >= state.rateLimitedUntil) {
          state.rateLimitedUntil = 0
        }
      }, RATE_LIMIT_COOLDOWN_MS + 50)
    }
    const now = new Date()
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
    state.recentLogs = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: timeStr,
        ok: Boolean(entry.ok),
        status: entry.status || 0,
        durationMs: entry.durationMs || 0,
        message: diagnosticMessage(entry),
        url: diagnosticUrl(entry.url),
      },
      ...state.recentLogs.slice(0, 14),
    ]
  }

  function mergeDiscoveredPlatforms(items, targetServiceUrl = state.settings.serviceUrl, replaceOrder = false) {
    const root = resolveServiceRoot(targetServiceUrl)
    if (!root) return false
    const sameRoot = state.serverProfile.serviceRoot === root
    const map = new Map()
    if (!replaceOrder && sameRoot) {
      for (const existing of state.serverProfile.platforms) {
        if (existing?.id && existing.id !== "other") map.set(existing.id, existing)
      }
    }
    let changed = !sameRoot || replaceOrder
    for (const item of Array.isArray(items) ? items : []) {
      const rawId = typeof item === "string" ? item : item?.platform || item?.id
      const rawLabel = typeof item === "object" ? item?.platformLabel || item?.label || "" : ""
      const meta = resolvePlatformMeta(rawId, rawLabel)
      if (!meta.id || meta.id === "other") continue
      if (!map.has(meta.id)) {
        map.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
        changed = true
      }
    }
    if (!sameRoot && !replaceOrder && state.serverProfile.platforms.length) {
      for (const existing of state.serverProfile.platforms) {
        if (existing?.id && existing.id !== "other" && !map.has(existing.id)) {
          map.set(existing.id, existing)
        }
      }
    }
    if (changed) {
      state.serverProfile.serviceRoot = root
      state.serverProfile.platforms = [...map.values()]
      if (!state.serverProfile.discoveryMode) state.serverProfile.discoveryMode = "learned"
    }
    return changed
  }

  function harvestPlatformsFromLocalRecords(targetServiceUrl = state.settings.serviceUrl) {
    const collected = []
    for (const bind of Object.values(state.mediaBindings)) {
      if (bind?.platform && bind.platform !== "other") {
        collected.push({ id: bind.platform, label: bind.platformLabel })
      }
    }
    for (const entry of Object.values(state.candidateCache)) {
      for (const cand of entry?.candidates || []) {
        if (cand?.platform && cand.platform !== "other") {
          collected.push({ id: cand.platform, label: cand.platformLabel })
        }
      }
    }
    if (collected.length) mergeDiscoveredPlatforms(collected, targetServiceUrl, false)
  }

  harvestPlatformsFromLocalRecords()

  function activePlatformOrderIds(targetServiceUrl = state.settings.serviceUrl) {
    const root = resolveServiceRoot(targetServiceUrl)
    if (root && state.serverProfile.serviceRoot === root && state.serverProfile.platforms.length) {
      return state.serverProfile.platforms.map((p) => p.id)
    }
    return []
  }

  function applyProbedServerProfile(targetServiceUrl, result) {
    if (!result?.platforms?.length) return false
    const root = resolveServiceRoot(targetServiceUrl)
    if (!root) return false
    state.serverProfile = {
      serviceRoot: root,
      serverInfo: result.serverInfo || "",
      discoveryMode: result.discoveryMode || "config",
      rateLimitPerMin: Number(result.rateLimitPerMin) || 0,
      probedAt: Date.now(),
      platforms: result.platforms,
    }
    harvestPlatformsFromLocalRecords(targetServiceUrl)
    return true
  }

  async function refreshServerPlatforms(targetSettings = state.settings, { allowSearchFallback = false, quiet = true } = {}) {
    if (disposed || detectEffectiveApiMode(targetSettings) !== "dandan_v2") return null
    const root = resolveServiceRoot(targetSettings.serviceUrl)
    if (!root) return null
    if (inflightPlatformProbe) return inflightPlatformProbe

    inflightPlatformProbe = (async () => {
      try {
        const result = await probeServerPlatforms(targetSettings.serviceUrl, targetSettings, {
          allowSearchFallback,
          quiet,
          signal: lifecycleAbort.signal,
          onLog: recordDiagnosticLog,
        })
        if (applyProbedServerProfile(targetSettings.serviceUrl, result)) {
          saveState()
          return result
        }
        return null
      } finally {
        inflightPlatformProbe = null
      }
    })()

    return inflightPlatformProbe
  }

  function pruneExpiredCache() {
    const maxEntries = Math.max(10, Number(state.settings.cacheMaxEntries) || 60)
    const ttlHours = Number(state.settings.cacheTtlHours)
    const ttlMs = ttlHours > 0 ? ttlHours * 3600 * 1000 : 0
    const now = Date.now()

    const entries = Object.entries(state.candidateCache).filter(([, val]) => {
      if (!val || !Array.isArray(val.candidates)) return false
      if (ttlMs > 0 && val.updatedAt && now - Number(val.updatedAt) > ttlMs) return false
      return true
    })
    entries.sort((a, b) => (Number(b[1]?.updatedAt) || 0) - (Number(a[1]?.updatedAt) || 0))
    const nextCache = {}
    for (const [k, v] of entries.slice(0, maxEntries)) {
      nextCache[k] = v
    }
    state.candidateCache = nextCache
  }

  function saveState() {
    pruneExpiredCache()
    state.storageRevision += 1
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings: state.settings,
          serverProfile: state.serverProfile,
          mediaBindings: state.mediaBindings,
          seriesSeasons: state.seriesSeasons,
          mutedMedia: state.mutedMedia,
          negativeCache: state.negativeCache,
          candidateCache: state.candidateCache,
          recentLogs: state.recentLogs.slice(0, 12),
          patrolOffset: state.patrolOffset,
        })
      )
    } catch {
      // Ignore storage quota limitations.
    }
  }

  let cachedStorageRev = -1
  let cachedStorageResult = null
  const storageStats = computed(() => {
    const rev = state.storageRevision
    if (rev !== cachedStorageRev || !cachedStorageResult) {
      cachedStorageRev = rev
      cachedStorageResult = computeStorageStats(state)
    }
    return cachedStorageResult
  })

  function readValidCandidateCache(mediaId, seasonNumber) {
    const entry = state.candidateCache[candidateCacheKey(mediaId, seasonNumber)]
    if (!entry?.candidates?.length) return null
    const ttlHours = Number(state.settings.cacheTtlHours)
    if (ttlHours > 0 && entry.updatedAt && Date.now() - Number(entry.updatedAt) > ttlHours * 3600 * 1000) {
      return null
    }
    return entry
  }

  function storeCandidateCache(mediaId, seasonNumber, query, candidates) {
    if (!mediaId || !Array.isArray(candidates) || !candidates.length) return
    mergeDiscoveredPlatforms(candidates)
    state.candidateCache[candidateCacheKey(mediaId, seasonNumber)] = {
      query: String(query || ""),
      updatedAt: Date.now(),
      candidates: candidates.slice(0, 20),
    }
    saveState()
  }

  function isScopeAllowed(itemType) {
    const scope = state.settings.autoMatchScope || "all"
    if (scope === "series_only") return itemType === "Series" || itemType === "Episode" || itemType === "Season"
    if (scope === "movie_only") return itemType === "Movie"
    return true
  }

  async function paceBackgroundRequest() {
    if (Date.now() < state.rateLimitedUntil) return false
    const interval = Math.max(0, Number(state.settings.requestIntervalMs) || 0)
    const elapsed = Date.now() - lastBgRequestAt
    if (interval > 0 && elapsed < interval) {
      await sleepAbortable(interval - elapsed, lifecycleAbort.signal)
    }
    if (disposed || Date.now() < state.rateLimitedUntil) return false
    lastBgRequestAt = Date.now()
    return true
  }

  async function getMediaDetailCached(mediaId) {
    const numId = Number(mediaId)
    if (!Number.isInteger(numId) || numId <= 0) return null
    if (mediaDetailMemo.has(numId)) return mediaDetailMemo.get(numId)
    try {
      const resp = await host.api.get(`/media/${numId}`, { signal: lifecycleAbort.signal })
      const detail = resp?.data
      if (detail && typeof detail === "object") {
        mediaDetailMemo.set(numId, detail)
        return detail
      }
    } catch {
      // Optional enrichment when playing non-library streams.
    }
    return null
  }

  function applySettings(next) {
    const previous = { ...state.settings }
    settingsRevision += 1
    Object.assign(state.settings, next)
    if (searchSourceKey(previous) === searchSourceKey(state.settings)) return

    searchSourceRevision += 1
    state.patrolOffset = 0
    state.candidateCache = {}
    state.negativeCache = {}
    clearRateLimitCooldown()
    removeStaleEpisodeBindings(state.mediaBindings, previous, state.settings)
    removeStaleEpisodeBindings(state.seriesSeasons, previous, state.settings)
    if (resolveServiceRoot(state.settings.serviceUrl) !== state.serverProfile.serviceRoot) {
      state.serverProfile = emptyServerProfile()
    }
  }

  async function syncHostPluginSettings() {
    const revision = settingsRevision
    try {
      const resp = await host.api.get("/plugins", { signal: lifecycleAbort.signal })
      const catalog = resp?.data
      state.canManagePlugin = catalog?.canManage === true
      const entry = Array.isArray(catalog?.plugins)
        ? catalog.plugins.find((p) => p?.id === PLUGIN_ID)
        : null
      if (entry?.settings && revision === settingsRevision) {
        const next = {}
        for (const key of [
          "apiMode",
          "serviceUrl",
          "commentResolveMode",
          "apiToken",
          "matchTiming",
          "autoMatchScope",
          "playWaitPolicy",
          "preferredPlatform",
          "chConvert",
        ]) {
          const val = entry.settings[key]
          if (typeof val === "string" && (key === "apiToken" || val.trim())) {
            next[key] =
              key === "preferredPlatform" && val.trim() !== "auto"
                ? normalizePlatformId(val) || val.trim()
                : val.trim()
          }
        }
        if (typeof entry.settings.withRelated === "boolean") {
          next.withRelated = entry.settings.withRelated
        }
        applySettings(next)
        saveState()
      }
    } catch {
      // Non-admin users operate with local settings seamlessly.
    }
  }

  async function loadSeriesStructure(seriesMedia, force = false) {
    const cacheId = Number(seriesMedia?.id)
    if (!force && cacheId && seriesSeasonsMemo.has(cacheId)) {
      return seriesSeasonsMemo.get(cacheId)
    }
    const rel = await host.api.get("/media/related", {
      params: { parentMediaId: seriesMedia.id },
      signal: lifecycleAbort.signal,
    })
    const items = Array.isArray(rel?.data?.items) ? rel.data.items : []
    const seasons = items
      .filter((i) => i?.itemType === "Season")
      .sort((a, b) => (Number(a.seasonNumber) || 0) - (Number(b.seasonNumber) || 0))
    const directEpisodes = items.filter((i) => i?.itemType === "Episode")

    let groups
    if (!seasons.length) {
      groups = [
        {
          seasonNumber: Number(seriesMedia.seasonNumber) || 1,
          label: "第 1 季",
          episodes: directEpisodes.sort((a, b) => (Number(a.episodeNumber) || 0) - (Number(b.episodeNumber) || 0)),
        },
      ]
    } else {
      const loadedGroups = await Promise.all(
        seasons.map(async (season) => {
          const sRel = await host.api.get("/media/related", {
            params: { parentMediaId: season.id },
            signal: lifecycleAbort.signal,
          })
          const eps = (Array.isArray(sRel?.data?.items) ? sRel.data.items : [])
            .filter((i) => i?.itemType === "Episode")
            .sort((a, b) => (Number(a.episodeNumber) || 0) - (Number(b.episodeNumber) || 0))
          for (const ep of eps) mediaDetailMemo.set(Number(ep.id), ep)
          const num = Number(season.seasonNumber) || 1
          return {
            seasonNumber: num,
            label: num > 0 ? `第 ${num} 季` : season.title || "特别篇",
            episodes: eps,
          }
        })
      )
      groups = loadedGroups.filter((g) => g.episodes.length > 0)
    }

    if (cacheId && groups.length) seriesSeasonsMemo.set(cacheId, groups)
    return groups
  }

  function applyCandidateToMedia(media, candidate, seasonGroup = null, shiftSeconds = 0, automatic = false) {
    const idKey = String(media.id || "")
    if (automatic && idKey && state.mutedMedia[idKey]) return false
    if (media.itemType === "Series" && seasonGroup) {
      const mapped = mapSeasonEpisodes(seasonGroup.episodes, candidate, {
        excludeExtras: state.settings.excludeExtras,
        shiftSeconds,
      })
      if (!Object.keys(mapped.byMediaId).length) return false
      const episodesByNumber = seasonGroup.onlyListedEpisodes
        ? Object.fromEntries(seasonGroup.episodes.flatMap((ep) => {
            const binding = mapped.byMediaId[String(ep.id)]
            return binding ? [[ep.episodeNumber, binding]] : []
          }))
        : mapped.byEpisodeNumber
      const mainKey = seriesKey(media.title, seasonGroup.seasonNumber)
      const mainSeason = state.seriesSeasons[mainKey]
      const existingEpisodes = !mainSeason?.seriesId || !idKey || mainSeason.seriesId === idKey
        ? mainSeason?.episodes
        : null
      for (const ep of seasonGroup.episodes) {
        const epId = String(ep.id)
        if (automatic && (state.mutedMedia[epId] || state.mediaBindings[epId])) continue
        if (!automatic) delete state.mutedMedia[epId]
        const binding = (automatic && existingEpisodes?.[ep.episodeNumber]) || mapped.byMediaId[epId]
        if (binding) state.mediaBindings[epId] = binding
      }
      const boundCount = seasonGroup.episodes.filter((ep) => Boolean(state.mediaBindings[String(ep.id)])).length
      const summary = createSeriesSummaryBinding(candidate, boundCount, seasonGroup.episodes.length, shiftSeconds)
      for (const titleVariant of [media.title, media.originalTitle]) {
        const sKey = seriesKey(titleVariant, seasonGroup.seasonNumber)
        if (!sKey) continue
        const existing = state.seriesSeasons[sKey]
        if (automatic && existing?.seriesId && idKey && existing.seriesId !== idKey) continue
        state.seriesSeasons[sKey] = {
          ...summary,
          ...(automatic ? existing : {}),
          ...(idKey ? { seriesId: idKey } : {}),
          seasonNumber: seasonGroup.seasonNumber,
          episodes: { ...episodesByNumber, ...(automatic ? existing?.episodes : {}) },
        }
      }
      if (idKey && (!automatic || !state.mediaBindings[idKey])) state.mediaBindings[idKey] = summary
    } else {
      if (!idKey || (automatic && state.mediaBindings[idKey])) return false
      const pool = state.settings.excludeExtras
        ? candidate.episodes.filter((e) => !e.isExtra)
        : candidate.episodes
      const firstEp = pool[0] || candidate.episodes[0]
      if (!firstEp) return false
      state.mediaBindings[idKey] = createEpisodeBinding(candidate, firstEp, shiftSeconds)
    }
    if (!automatic) delete state.mutedMedia[idKey]
    mergeDiscoveredPlatforms([candidate])
    saveState()
    return true
  }

  function isNegativeCoolingDown(idKey) {
    const negAt = Number(state.negativeCache[idKey]) || 0
    if (!negAt) return false
    const ttlHours = Number(state.settings.negativeTtlHours)
    if (ttlHours <= 0) return false
    return Date.now() - negAt < ttlHours * 3600 * 1000
  }

  async function autoMatchMediaItem(media, { isBatch = false } = {}) {
    if (!media?.id || disposed) return false
    if (!isBatch && !isScopeAllowed(media.itemType)) return false
    const idKey = String(media.id)
    if (state.mutedMedia[idKey] || state.mediaBindings[idKey]) return true
    if (detectEffectiveApiMode(state.settings) !== "dandan_v2") return false
    if (!isBatch && isNegativeCoolingDown(idKey)) return false
    if (!resolveApiBase(state.settings.serviceUrl)) return false

    const revision = searchSourceRevision
    const lockKey = `${revision}:${idKey}`
    if (inflightMatches.has(lockKey)) return inflightMatches.get(lockKey)
    const settings = { ...state.settings }
    const minScore = minScoreForStrictness(settings.strictness)
    const isCurrent = () => !disposed && revision === searchSourceRevision
    const onLog = (entry) => { if (isCurrent()) recordDiagnosticLog(entry) }

    const job = (async () => {
      try {
        if (!(await paceBackgroundRequest()) || !isCurrent()) return false
        const title = String(media.title || media.originalTitle || "").trim()
        if (!title) return false
        const platformOrder = activePlatformOrderIds()
        if (media.itemType === "Series") {
          const groups = await loadSeriesStructure(media)
          let matchedAny = false
          for (const group of groups) {
            if (!isCurrent()) return matchedAny
            if (group.seasonNumber <= 0) continue
            const q = groups.length > 1 && group.seasonNumber > 1 ? `${title} 第${group.seasonNumber}季` : title
            const cached = readValidCandidateCache(media.id, group.seasonNumber)
            const list = cached?.candidates?.length
              ? cached.candidates
              : await searchDanmuCandidates(settings, q, {
                  signal: lifecycleAbort.signal,
                  onLog,
                  platformOrder,
                  fileName: fileBaseName(group.episodes[0]?.path),
                  durationSeconds: group.episodes[0]?.durationSeconds,
                  target: {
                    title,
                    originalTitle: media.originalTitle,
                    year: extractYear(media),
                    itemType: "Series",
                    seasonNumber: group.seasonNumber,
                    episodeCount: group.episodes.length,
                  },
                })
            if (!isCurrent()) return matchedAny
            if (!cached?.candidates?.length) storeCandidateCache(media.id, group.seasonNumber, q, list)
            const best = list.find((candidate) => canAutoMatchCandidate(candidate, group.seasonNumber, minScore))
            if (best && applyCandidateToMedia(media, best, group, 0, true)) {
              matchedAny = true
            }
          }
          if (!matchedAny && Date.now() >= state.rateLimitedUntil) {
            state.negativeCache[idKey] = Date.now()
            saveState()
          }
          return matchedAny
        }

        const cached = readValidCandidateCache(media.id, 1)
        const list = cached?.candidates?.length
          ? cached.candidates
          : await searchDanmuCandidates(settings, title, {
              signal: lifecycleAbort.signal,
              onLog,
              platformOrder,
              fileName: fileBaseName(media.path),
              durationSeconds: media.durationSeconds,
              target: {
                title,
                originalTitle: media.originalTitle,
                year: extractYear(media),
                itemType: media.itemType || "Movie",
                episodeCount: 1,
              },
            })
        if (!isCurrent()) return false
        if (!cached?.candidates?.length) storeCandidateCache(media.id, 1, title, list)
        const best = list.find((candidate) => canAutoMatchCandidate(candidate, 0, minScore))
        if (best && applyCandidateToMedia(media, best, null, 0, true)) {
          return true
        }
        if (Date.now() >= state.rateLimitedUntil) {
          state.negativeCache[idKey] = Date.now()
          saveState()
        }
        return false
      } catch {
        return false
      } finally {
        inflightMatches.delete(lockKey)
      }
    })()

    inflightMatches.set(lockKey, job)
    return job
  }

  async function loadPlaybackEpisodeDetails(activeDetail, playlistItems) {
    const seasonId = Number(activeDetail?.seasonId)
    if (!seasonId || playlistItems.every((item) => mediaDetailMemo.has(Number(item.id)))) return
    try {
      const response = await host.api.get("/media/related", {
        params: { parentMediaId: seasonId },
        signal: lifecycleAbort.signal,
      })
      if (disposed) return
      const members = response?.data?.items
      if (Array.isArray(members)) {
        for (const member of members) {
          if (member?.itemType === "Episode") mediaDetailMemo.set(Number(member.id), member)
        }
      }
    } catch {
      // The active episode can still be matched with its own metadata.
    }
  }

  async function matchPlaylistContextInBackground(activeItem, playlistItems) {
    const revision = searchSourceRevision
    const settings = { ...state.settings }
    const activeHint = parsePlaylistHint(activeItem)
    const lockKey = `play:${revision}:${activeHint.mediaId || activeItem.file || activeHint.title}`
    if (inflightMatches.has(lockKey)) return inflightMatches.get(lockKey)
    const isCurrent = () => !disposed && revision === searchSourceRevision

    const job = (async () => {
      try {
        const activeDetail = await getMediaDetailCached(activeHint.mediaId)
        if (!isCurrent()) return
        const active = resolveBindingSync(activeItem, activeDetail)
        if (active.muted || active.binding) return
        const isEpisode = activeDetail?.itemType === "Episode" || activeHint.episodeNumber > 0
        if (!isScopeAllowed(isEpisode ? "Episode" : "Movie")) return
        const title = String(activeDetail?.seriesTitle || activeDetail?.title || activeHint.title).trim()
        if (!title) return
        const knownSeason = Number(activeDetail?.seasonNumber) || activeHint.seasonNumber
        const seasonNumber = isEpisode ? active.context.seasonNumber : 0
        const itemsToMap = settings.prefetchSeasonOnPlay ? playlistItems : [activeItem]
        const details = isEpisode ? loadPlaybackEpisodeDetails(activeDetail, itemsToMap) : null
        const ownerId = activeDetail?.seriesId || activeDetail?.id || activeHint.mediaId
        const q = seasonNumber > 1 && !title.includes(`第${seasonNumber}季`)
          ? `${title} 第${seasonNumber}季`
          : title
        const cached = ownerId ? readValidCandidateCache(ownerId, seasonNumber) : null
        const list = cached?.candidates?.length
          ? cached.candidates
          : await searchDanmuCandidates(settings, q, {
              signal: lifecycleAbort.signal,
              onLog(entry) { if (isCurrent()) recordDiagnosticLog(entry) },
              platformOrder: activePlatformOrderIds(),
              fileName: fileBaseName(activeDetail?.path) || activeHint.fileName,
              durationSeconds: activeDetail?.durationSeconds || activeHint.durationSeconds,
              target: {
                title,
                originalTitle: activeDetail?.originalTitle || "",
                year: extractYear(activeDetail),
                itemType: isEpisode ? "Series" : "Movie",
                seasonNumber: knownSeason,
                episodeCount: isEpisode ? Math.max(playlistItems.length, 1) : 1,
              },
            })
        if (!isCurrent()) return
        const minScore = minScoreForStrictness(settings.strictness)
        if (ownerId && !cached?.candidates?.length) storeCandidateCache(ownerId, seasonNumber, q, list)

        const best = list.find((candidate) => canAutoMatchCandidate(candidate, knownSeason, minScore))
        if (!best) return

        if (isEpisode) {
          await details
          if (!isCurrent() || state.mutedMedia[activeHint.mediaId]) return
          const episodes = itemsToMap.flatMap((pItem) => {
            if (!pItem.id) return []
            const pHint = parsePlaylistHint(pItem)
            const memo = mediaDetailMemo.get(Number(pItem?.id))
            const sameSeason = activeDetail?.seasonId && Number(memo?.seasonId) === Number(activeDetail.seasonId)
            const sameSeries = activeDetail?.seriesId && Number(memo?.seriesId) === Number(activeDetail.seriesId) &&
              Number(memo?.seasonNumber) === seasonNumber
            const matchingHint = !memo && pHint.seasonNumber === seasonNumber && normalizeTitle(pHint.title) === normalizeTitle(title)
            if (pItem !== activeItem && !sameSeason && !sameSeries && !matchingHint) return []
            return [{ id: pItem.id, episodeNumber: Number(memo?.episodeNumber) || pHint.episodeNumber }]
          })
          applyCandidateToMedia({ id: activeDetail?.seriesId, title, itemType: "Series" }, best, {
            seasonNumber,
            episodes,
            onlyListedEpisodes: !settings.prefetchSeasonOnPlay,
          }, 0, true)
        } else {
          applyCandidateToMedia({ id: activeHint.mediaId, itemType: "Movie" }, best, null, 0, true)
        }
      } catch {
        // A failed match leaves playback unchanged.
      } finally {
        inflightMatches.delete(lockKey)
      }
    })()

    inflightMatches.set(lockKey, job)
    return job
  }

  function resolveBindingSync(item, detail = null) {
    const idKey = String(item?.id ?? "").trim()
    if (idKey && state.mutedMedia[idKey]) return { muted: true, binding: null }
    if (detail?.seriesId && state.mutedMedia[String(detail.seriesId)]) {
      return { muted: true, binding: null }
    }

    const hint = parsePlaylistHint(item)
    const ctx = mediaContextFromDetail(detail, hint)

    if (idKey && state.mediaBindings[idKey] && state.mediaBindings[idKey].kind !== "series-summary") {
      return { muted: false, binding: state.mediaBindings[idKey], context: ctx }
    }

    const titleForSeason = detail?.seriesTitle || hint.title
    const seasonIsKnown = Number(detail?.seasonNumber) > 0 || hint.seasonNumber > 0
    const sKey = ctx.episodeNumber > 0 && seasonIsKnown ? seriesKey(titleForSeason, ctx.seasonNumber) : ""
    let seasonRecord = sKey ? state.seriesSeasons[sKey] : null
    if (seasonRecord?.seriesId && detail?.seriesId && seasonRecord.seriesId !== String(detail.seriesId)) {
      seasonRecord = null
    }
    if (seasonRecord?.seriesId && state.mutedMedia[seasonRecord.seriesId]) {
      return { muted: true, binding: null }
    }
    const epNum = ctx.episodeNumber
    if (seasonRecord?.episodes && epNum > 0 && seasonRecord.episodes[epNum]) {
      return { muted: false, binding: seasonRecord.episodes[epNum], context: ctx }
    }

    const mode = detectEffectiveApiMode(state.settings)
    const itemType = detail?.itemType || (hint.episodeNumber > 0 ? "Episode" : "Movie")
    if (state.settings.matchTiming !== "manual" && isScopeAllowed(itemType)) {
      if (mode === "dplayer" || mode === "dmku") {
        return {
          muted: false,
          binding: { kind: "pool", protocol: mode, poolId: buildPoolId(ctx) },
          context: ctx,
        }
      }
      if (mode === "template") {
        return {
          muted: false,
          binding: { kind: "template", template: state.settings.serviceUrl },
          context: ctx,
        }
      }
    }

    return { muted: false, binding: null, context: ctx }
  }

  function waitBudgetForPolicy(policy) {
    if (policy === "during_play") return 0
    if (policy === "wait_1500ms") return 1500
    return 4000
  }

  async function beforePlay({ playlist, signal }) {
    const items = Array.isArray(playlist?.items) ? playlist.items : []
    if (!items.length || signal?.aborted) return

    const activeIdx = Math.min(Math.max(0, Math.trunc(Number(playlist.index) || 0)), items.length - 1)
    const activeItem = items[activeIdx]
    const resolveItems = () => items.map((item) => resolveBindingSync(item, mediaDetailMemo.get(Number(item?.id))))
    let resolved = resolveItems()
    const active = resolved[activeIdx]
    if (activeItem && !active.muted && !active.binding && resolveApiBase(state.settings.serviceUrl)) {
      const autoMatch = state.settings.matchTiming !== "manual" &&
        detectEffectiveApiMode(state.settings) === "dandan_v2"
      const bgJob = autoMatch
        ? matchPlaylistContextInBackground(activeItem, items)
        : getMediaDetailCached(activeItem.id)
      const waitMs = waitBudgetForPolicy(state.settings.playWaitPolicy)
      if (waitMs > 0) {
        let waitTimer
        let cancelWait
        const waitLimit = new Promise((resolve) => {
          cancelWait = () => resolve()
          waitTimer = setTimeout(cancelWait, waitMs)
          signal?.addEventListener("abort", cancelWait, { once: true })
        })
        try {
          await Promise.race([bgJob, waitLimit])
          resolved = resolveItems()
        } finally {
          clearTimeout(waitTimer)
          signal?.removeEventListener("abort", cancelWait)
        }
      }
    }

    let any = false
    const patches = resolved.map((slot) => {
      if (!slot || slot.muted || !slot.binding) return null
      const danmaku = buildDanmakuTarget(slot.binding, state.settings, slot.context)
      if (!danmaku) return null
      any = true
      return { danmaku }
    })
    return any ? patches : undefined
  }

  async function runBackgroundWarmPass(maxColdItems = 3) {
    if (
      disposed || activeWarmPass ||
      Date.now() < state.rateLimitedUntil ||
      !["background", "patrol"].includes(state.settings.matchTiming) ||
      detectEffectiveApiMode(state.settings) !== "dandan_v2" ||
      !resolveApiBase(state.settings.serviceUrl)
    ) {
      return
    }
    const patrol = state.settings.matchTiming === "patrol"
    const revision = searchSourceRevision
    const offset = patrol ? state.patrolOffset : 0
    const limit = patrol ? 28 : 12
    let scanned = 0
    activeWarmPass = true
    try {
      const resp = await host.api.get("/media", {
        params: { category: "all", sort: "createdAtDesc", offset, limit },
        signal: lifecycleAbort.signal,
      })
      const list = Array.isArray(resp?.data?.items) ? resp.data.items : []
      let budget = maxColdItems
      for (const item of list) {
        if (disposed || revision !== searchSourceRevision || budget <= 0 || Date.now() < state.rateLimitedUntil) break
        scanned += 1
        if (item.itemType !== "Movie" && item.itemType !== "Series") continue
        if (!isScopeAllowed(item.itemType)) continue
        const key = String(item.id)
        if (state.mediaBindings[key] || state.mutedMedia[key] || isNegativeCoolingDown(key)) continue
        budget -= 1
        await autoMatchMediaItem(item)
      }
      if (patrol && revision === searchSourceRevision) {
        const nextOffset = scanned === list.length && list.length < limit ? 0 : offset + scanned
        if (nextOffset !== state.patrolOffset) {
          state.patrolOffset = nextOffset
          saveState()
        }
      }
    } catch {
      // Quietly skip background pass when offline.
    } finally {
      activeWarmPass = false
    }
  }

  const warmupTimer = setTimeout(async () => {
    await syncHostPluginSettings()
    const currentRoot = resolveServiceRoot(state.settings.serviceUrl)
    if (
      currentRoot &&
      (state.serverProfile.serviceRoot !== currentRoot || !state.serverProfile.probedAt)
    ) {
      await refreshServerPlatforms(state.settings, { allowSearchFallback: false, quiet: true })
    }
    await runBackgroundWarmPass(3)
  }, 2200)

  const patrolTimer = setInterval(() => {
    if (state.settings.matchTiming === "patrol" && !state.syncing) {
      void runBackgroundWarmPass(4)
    }
  }, PATROL_INTERVAL_MS)

  const CATEGORY_CHOICES = [
    { value: "all", label: "全部影片" },
    { value: "movie", label: "电影" },
    { value: "tv", label: "剧集" },
  ]
  const STATUS_CHOICES = [
    { value: "all", label: "全部状态" },
    { value: "bound", label: "已关联弹幕" },
    { value: "unbound", label: "待匹配" },
    { value: "muted", label: "已停用" },
  ]
  const PROTOCOL_LABELS = {
    dandan_v2: "v2 聚合",
    dplayer: "DPlayer",
    dmku: "DMKU",
    template: "模板网关",
  }

  const DanmakuPosterCard = defineComponent({
    name: "DanmakuPosterCard",
    props: {
      media: { type: Object, required: true },
      status: { type: Object, required: true },
    },
    emits: ["select"],
    setup(cardProps, { emit }) {
      const imgStage = ref(0)
      const urls = computed(() => resolvePosterUrls(cardProps.media, apiBaseUrl))
      const currentSrc = computed(() => {
        if (imgStage.value === 0) return urls.value.primary
        if (imgStage.value === 1) return urls.value.fallback
        return ""
      })

      return () => {
        const item = cardProps.media
        const st = cardProps.status
        const title = item.title || item.originalTitle || "未命名"
        const year = extractYear(item)
        const typeLabel = item.itemType === "Series" ? "剧集" : item.itemType === "Movie" ? "电影" : "视频"
        const subText = st.detail || [year ? String(year) : "", typeLabel, "点击配置弹幕"].filter(Boolean).join(" · ")

        return h(
          "button",
          {
            type: "button",
            class: "dm-poster-card",
            onClick: () => emit("select", item),
          },
          [
            h("div", { class: "dm-poster-cover" }, [
              currentSrc.value
                ? h("img", {
                    class: "dm-poster-img",
                    src: currentSrc.value,
                    alt: title,
                    loading: "lazy",
                    onError: () => {
                      imgStage.value += 1
                    },
                  })
                : h("div", { class: "dm-poster-fallback" }, [
                    h(SvgIcon, { name: "media-default-cover", width: 42, height: 42, color: "" }),
                  ]),
              h("span", { class: "dm-type-tag" }, typeLabel),
              h(
                "span",
                {
                  class: [
                    "dm-badge",
                    st.state === "bound"
                      ? "bound"
                      : st.state === "muted"
                        ? "muted"
                        : st.hasCache
                          ? "cached"
                          : "",
                  ],
                },
                st.badge
              ),
              h("div", { class: "dm-poster-scrim" }, [
                h(
                  "span",
                  { class: "dm-poster-action-pill" },
                  st.state === "bound" ? "调整弹幕源" : "匹配弹幕"
                ),
              ]),
            ]),
            h("div", { class: "dm-poster-meta" }, [
              h("strong", { class: "dm-poster-title", title }, title),
              h(
                "span",
                {
                  class: ["dm-poster-sub", st.state === "bound" ? "is-bound" : ""],
                  title: subText,
                },
                subText
              ),
            ]),
          ]
        )
      }
    },
  })

  const DanmakuLibraryPage = defineComponent({
    name: "DanmakuLibraryPage",
    props: { isMobile: { type: Boolean, default: false } },
    setup(props) {
      const loading = ref(true)
      const loadingMore = ref(false)
      const mediaList = ref([])
      const totalServerCount = ref(0)
      const category = ref("all")
      const statusFilter = ref("all")
      const keyword = ref("")

      const workspaceDialog = ref(null)
      const settingsDialog = ref(null)
      const importInput = ref(null)

      const ws = reactive({
        media: null,
        tab: "search",
        query: "",
        searching: false,
        fromCache: false,
        error: "",
        candidates: [],
        candidateRevision: -1,
        platformFilter: "all",
        previewMap: {},
        previewLoadingId: "",
        boundProbeText: "",
        boundProbeError: false,
        boundProbing: false,
        shiftSeconds: 0,
        seasons: [],
        seasonIndex: 0,
        loadingSeasons: false,
        customMode: "ext",
        extVideoUrl: "",
        directUrl: "",
        directFormat: "auto",
        poolId: "",
      })

      const cfg = reactive({
        tab: "source",
        ...DEFAULT_SETTINGS,
        ...state.settings,
        blockedPlatforms: [...(state.settings.blockedPlatforms || [])],
        customBlockedInput: "",
        probingPlatforms: false,
        testing: false,
        saving: false,
        feedback: "",
        error: "",
      })

      const effectiveMode = computed(() => detectEffectiveApiMode(state.settings))
      const isCoolingDown429 = computed(() => state.rateLimitedUntil > 0)

      // Dynamically discovered platforms for the currently edited serviceUrl (never hardcoded).
      const discoveredPlatformsForCfg = computed(() => {
        const cfgRoot = resolveServiceRoot(cfg.serviceUrl)
        const map = new Map()
        if (cfgRoot && state.serverProfile.serviceRoot === cfgRoot) {
          for (const p of state.serverProfile.platforms) {
            if (p?.id && p.id !== "other") map.set(p.id, p)
          }
        }
        if (cfgRoot && cfgRoot === resolveServiceRoot(state.settings.serviceUrl)) {
          for (const bind of Object.values(state.mediaBindings)) {
            if (bind?.platform && bind.platform !== "other" && !map.has(bind.platform)) {
              const meta = resolvePlatformMeta(bind.platform, bind.platformLabel)
              map.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
            }
          }
          for (const entry of Object.values(state.candidateCache)) {
            for (const cand of entry?.candidates || []) {
              if (cand?.platform && cand.platform !== "other" && !map.has(cand.platform)) {
                const meta = resolvePlatformMeta(cand.platform, cand.platformLabel)
                map.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
              }
            }
          }
        }
        for (const blockedId of cfg.blockedPlatforms) {
          const meta = resolvePlatformMeta(blockedId)
          if (meta.id && meta.id !== "other" && !map.has(meta.id)) {
            map.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
          }
        }
        if (cfg.preferredPlatform && cfg.preferredPlatform !== "auto") {
          const meta = resolvePlatformMeta(cfg.preferredPlatform)
          if (meta.id && meta.id !== "other" && !map.has(meta.id)) {
            map.set(meta.id, { id: meta.id, label: meta.label, badge: meta.badge })
          }
        }
        return [...map.values()]
      })

      const preferredPlatformOptions = computed(() => {
        const list = discoveredPlatformsForCfg.value
        const blockedSet = new Set(cfg.blockedPlatforms)
        const activeNames = list
          .filter((p) => !blockedSet.has(p.id))
          .slice(0, 6)
          .map((p) => p.badge || p.label)
        return [
          {
            value: "auto",
            label: list.length
              ? `自动优选（${ list.length } 个服务端平台智能择优）`
              : "自动优选（按服务端源顺序与匹配度择优）",
            hint: activeNames.length
              ? `当前服务端前列源：${activeNames.join(" · ")}${list.length > 6 ? " …" : ""}`
              : "点击下方「智能探测」可实时获取当前弹幕服务支持的全部平台",
          },
          ...list
            .filter((p) => !blockedSet.has(p.id) || p.id === cfg.preferredPlatform)
            .map((p, index) => ({
              value: p.id,
              label: p.label,
              hint: `来源标识: ${p.id} · 服务端顺位 #${index + 1}`,
            })),
        ]
      })

      function computeMediaStatus(item, mode) {
        const key = String(item.id)
        if (state.mutedMedia[key]) {
          return { state: "muted", badge: "已停用", detail: "已关闭本片弹幕", hasCache: false }
        }
        const direct = state.mediaBindings[key]
        if (direct) {
          if (direct.kind === "series-summary") {
            const countText = direct.totalEpisodes
              ? `${direct.boundCount || 0}/${direct.totalEpisodes}集`
              : "已关联"
            return {
              state: "bound",
              badge: `${direct.platformBadge || "已关联"} · ${countText}`,
              detail: `${direct.platformLabel || "弹幕源"} · ${direct.animeTitle || "已关联"}`,
              hasCache: true,
            }
          }
          if (direct.kind === "pool") {
            return { state: "bound", badge: direct.protocol === "dmku" ? "DMKU" : "DPlayer", detail: `弹幕池 ID: ${direct.poolId}`, hasCache: true }
          }
          if (direct.kind === "template") {
            return { state: "bound", badge: "模板直连", detail: direct.template || "使用全局模板", hasCache: true }
          }
          if (direct.kind === "ext") {
            return { state: "bound", badge: direct.platformBadge || "网页解析", detail: direct.videoUrl, hasCache: true }
          }
          if (direct.kind === "direct") {
            return { state: "bound", badge: direct.platformBadge || "直链", detail: direct.animeTitle || direct.url, hasCache: true }
          }
          return {
            state: "bound",
            badge: direct.platformBadge || "已关联",
            detail: `${direct.platformLabel ? `${direct.platformLabel} · ` : ""}${direct.animeTitle || direct.episodeTitle || "已关联弹幕"}`,
            hasCache: true,
          }
        }
        if (
          state.settings.matchTiming !== "manual" &&
          isScopeAllowed(item.itemType) &&
          ["dplayer", "dmku", "template"].includes(mode)
        ) {
          const label = PROTOCOL_LABELS[mode] || "直连"
          return { state: "bound", badge: label, detail: `自动按 ${label} 规则加载弹幕`, hasCache: false }
        }
        const hasCache = Boolean(readValidCandidateCache(item.id, 1)?.candidates?.length)
        return {
          state: "unbound",
          badge: hasCache ? "有缓存候选" : "待匹配",
          detail: hasCache ? "已缓存候选结果，点击选择绑定" : "",
          hasCache,
        }
      }

      const mediaStatusMap = computed(() => {
        void state.storageRevision
        const mode = effectiveMode.value
        const map = new Map()
        for (const item of mediaList.value) {
          map.set(item.id, computeMediaStatus(item, mode))
        }
        return map
      })

      function mediaStatus(item) {
        return mediaStatusMap.value.get(item.id) || computeMediaStatus(item, effectiveMode.value)
      }

      const filteredMedia = computed(() => {
        const q = keyword.value.trim().toLowerCase()
        const statusMap = mediaStatusMap.value
        const filterSt = statusFilter.value
        return mediaList.value.filter((item) => {
          if (item.itemType === "Directory") return false
          if (q) {
            const hay = `${item.title || ""} ${item.originalTitle || ""}`.toLowerCase()
            if (!hay.includes(q)) return false
          }
          if (filterSt !== "all" && statusMap.get(item.id)?.state !== filterSt) {
            return false
          }
          return true
        })
      })

      const boundTotal = computed(() => {
        let total = 0
        for (const st of mediaStatusMap.value.values()) {
          if (st.state === "bound") total += 1
        }
        return total
      })

      const serviceHostLabel = computed(() => {
        const parsed = validateHttpUrl(state.settings.serviceUrl)
        if (!parsed) return "未配置弹幕源"
        const protoLabel = PROTOCOL_LABELS[effectiveMode.value] || "v2"
        const count =
          state.serverProfile.serviceRoot === resolveServiceRoot(state.settings.serviceUrl)
            ? state.serverProfile.platforms.length
            : 0
        return count > 0
          ? `${parsed.host} · ${protoLabel} (${count}源)`
          : `${parsed.host} · ${protoLabel}`
      })

      async function fetchMediaPage(reset = true) {
        if (reset) loading.value = true
        else loadingMore.value = true
        try {
          const offset = reset ? 0 : mediaList.value.length
          const resp = await host.api.get("/media", {
            params: {
              category: category.value,
              sort: "createdAtDesc",
              offset,
              limit: PAGE_SIZE,
            },
          })
          const items = Array.isArray(resp?.data?.items) ? resp.data.items : []
          for (const it of items) mediaDetailMemo.set(Number(it.id), it)
          totalServerCount.value = Number(resp?.data?.total) || items.length
          mediaList.value = reset ? items : [...mediaList.value, ...items]
        } catch (err) {
          host.utils.toast.error(err?.message || "读取媒体库失败")
        } finally {
          loading.value = false
          loadingMore.value = false
        }
      }

      async function runBatchAutoMatch() {
        if (state.syncing) return
        if (!validateHttpUrl(state.settings.serviceUrl)) {
          openSettingsDialog("source")
          return
        }
        if (effectiveMode.value !== "dandan_v2") {
          host.utils.toast.info("当前协议按规则实时生成弹幕地址，无需批量检索绑定")
          return
        }
        const targets = filteredMedia.value.filter((item) => mediaStatus(item).state === "unbound")
        if (!targets.length) {
          host.utils.toast.info("当前列表影片均已关联弹幕")
          return
        }
        state.syncing = true
        state.syncDone = 0
        state.syncTotal = targets.length
        clearRateLimitCooldown()
        let matched = 0
        try {
          for (const item of targets) {
            if (disposed) break
            if (Date.now() < state.rateLimitedUntil) {
              host.utils.toast.error("服务端触发 429 频率限制，已自动暂停批量匹配以保护播放配额")
              break
            }
            delete state.negativeCache[String(item.id)]
            if (await autoMatchMediaItem(item, { isBatch: true })) matched += 1
            state.syncDone += 1
          }
          if (Date.now() >= state.rateLimitedUntil) {
            host.utils.toast.success(`匹配完成：成功关联 ${matched} / ${targets.length} 部影片`)
          }
        } finally {
          state.syncing = false
        }
      }

      function openSettingsDialog(initialTab = "source") {
        Object.assign(cfg, DEFAULT_SETTINGS, state.settings)
        cfg.blockedPlatforms = [...(state.settings.blockedPlatforms || [])]
        cfg.customBlockedInput = ""
        cfg.tab = initialTab
        cfg.feedback = ""
        cfg.error = ""
        settingsDialog.value?.show?.()
        const root = resolveServiceRoot(cfg.serviceUrl)
        const probeStale = !state.serverProfile.probedAt || Date.now() - state.serverProfile.probedAt > 30 * 60 * 1000
        if (
          root &&
          detectEffectiveApiMode(cfg) === "dandan_v2" &&
          (state.serverProfile.serviceRoot !== root || probeStale)
        ) {
          void handleProbePlatforms(false, true)
        }
      }

      async function handleProbePlatforms(allowSearchFallback = true, silent = false) {
        if (cfg.probingPlatforms) return
        const parsed = validateHttpUrl(cfg.serviceUrl)
        if (!parsed) {
          if (!silent) cfg.error = "请先在「弹幕源与容灾」中填写合法的服务地址"
          return
        }
        cfg.probingPlatforms = true
        if (!silent) {
          cfg.error = ""
          cfg.feedback = ""
        }
        try {
          const res = await probeServerPlatforms(cfg.serviceUrl, cfg, {
            allowSearchFallback,
            quiet: silent,
            onLog: recordDiagnosticLog,
          })
          if (applyProbedServerProfile(cfg.serviceUrl, res)) {
            saveState()
            if (!silent) {
              const modeDesc =
                res.discoveryMode === "config"
                  ? "服务端配置接口"
                  : res.discoveryMode === "sources_api"
                    ? "源列表接口"
                    : "实时检索采样"
              cfg.feedback = `智能探测成功（通过${modeDesc}）：发现 ${res.platforms.length} 个可用平台${res.serverInfo ? ` · ${res.serverInfo}` : ""}`
            }
          } else if (!silent) {
            cfg.error = "未探测到平台列表，请检查弹幕源地址或先检索任意影片自动学习"
          }
        } catch (err) {
          if (!silent) {
            cfg.error = `平台探测失败：${err?.message || "请求异常"}`
          }
        } finally {
          cfg.probingPlatforms = false
        }
      }

      async function testConnection() {
        cfg.testing = true
        cfg.error = ""
        cfg.feedback = ""
        const t0 = Date.now()
        try {
          const parsed = validateHttpUrl(cfg.serviceUrl)
          if (!parsed) throw new Error("请输入以 http:// 或 https:// 开头的服务地址或模板")
          const mode = detectEffectiveApiMode(cfg)

          if (mode === "dplayer" || mode === "dmku") {
            const target = buildDanmakuTarget({ kind: "pool", protocol: mode, poolId: "lazycat-probe" }, cfg)
            const res = await previewDanmakuUrl(target.url, cfg, undefined, recordDiagnosticLog)
            const elapsed = ((Date.now() - t0) / 1000).toFixed(1)
            cfg.feedback = `${PROTOCOL_LABELS[mode]} 接口连通正常（${elapsed}s，测试池返回 ${res.count} 条弹幕）`
          } else if (mode === "template") {
            const built = interpolateTemplateUrl(cfg.serviceUrl, {
              title: "测试",
              year: 2025,
              seasonNumber: 1,
              episodeNumber: 1,
              tmdbId: "100",
              mediaId: "1",
            })
            if (!built) throw new Error("URL 模板变量替换后不是合法的 HTTP(S) 地址")
            cfg.feedback = `模板语法校验通过：示例解析为 ${built}`
          } else {
            const metaProbe = await probeServerPlatforms(cfg.serviceUrl, cfg, {
              allowSearchFallback: false,
              quiet: false,
              onLog: recordDiagnosticLog,
            })
            applyProbedServerProfile(cfg.serviceUrl, metaProbe)
            const list = await searchDanmuCandidates(cfg, "凡人修仙传", {
              timeoutMs: SCRAPE_TIMEOUT_MS,
              onLog: recordDiagnosticLog,
              onPlatformsDiscovered: (cands) => mergeDiscoveredPlatforms(cands, cfg.serviceUrl),
              platformOrder: activePlatformOrderIds(cfg.serviceUrl),
            })
            const elapsed = ((Date.now() - t0) / 1000).toFixed(1)
            const platCount = discoveredPlatformsForCfg.value.length
            cfg.feedback = `服务连接正常（${elapsed}s，检索到 ${list.length} 个候选片源${platCount ? ` · 已智能同步 ${platCount} 个可用平台` : ""}）`
          }
        } catch (err) {
          cfg.error = err?.name === "AbortError" ? "连接超时（>25s），请检查服务地址与网络权限" : err?.message || "连接测试失败"
        } finally {
          cfg.testing = false
          saveState()
        }
      }

      async function saveSettings() {
        if (!validateHttpUrl(cfg.serviceUrl)) {
          cfg.error = "请输入有效的 HTTP(S) 主弹幕服务地址或 URL 模板"
          return
        }
        if (cfg.fallbackServiceUrl.trim() && !validateHttpUrl(cfg.fallbackServiceUrl)) {
          cfg.error = "备用弹幕源地址格式无效（留空或填写 http/https 地址）"
          return
        }
        cfg.saving = true
        cfg.error = ""
        try {
          const next = {
            apiMode: cfg.apiMode,
            serviceUrl: cfg.serviceUrl.trim(),
            fallbackServiceUrl: cfg.fallbackServiceUrl.trim(),
            commentResolveMode: cfg.commentResolveMode,
            apiToken: String(cfg.apiToken || "").trim(),
            appendTokenQuery: Boolean(cfg.appendTokenQuery),
            commentFormat: cfg.commentFormat,
            withRelated: Boolean(cfg.withRelated),
            chConvert: String(cfg.chConvert),
            matchTiming: cfg.matchTiming,
            autoMatchScope: cfg.autoMatchScope,
            playWaitPolicy: cfg.playWaitPolicy,
            searchStrategy: cfg.searchStrategy,
            requestIntervalMs: Number(cfg.requestIntervalMs) || 0,
            prefetchSeasonOnPlay: Boolean(cfg.prefetchSeasonOnPlay),
            preferredPlatform: cfg.preferredPlatform,
            blockedPlatforms: [...cfg.blockedPlatforms],
            editionPref: cfg.editionPref,
            strictness: cfg.strictness,
            excludeExtras: Boolean(cfg.excludeExtras),
            cacheMaxEntries: Number(cfg.cacheMaxEntries) || 60,
            cacheTtlHours: Number(cfg.cacheTtlHours) || 0,
            negativeTtlHours: Number(cfg.negativeTtlHours) || 0,
          }
          if (state.canManagePlugin) {
            await host.api.put(`/plugins/${PLUGIN_ID}/settings`, {
              settings: {
                apiMode: next.apiMode,
                serviceUrl: next.serviceUrl,
                commentResolveMode: next.commentResolveMode,
                apiToken: next.apiToken,
                matchTiming: next.matchTiming,
                autoMatchScope: next.autoMatchScope,
                playWaitPolicy: next.playWaitPolicy,
                preferredPlatform: next.preferredPlatform,
                withRelated: next.withRelated,
                chConvert: next.chConvert,
              },
            })
          }
          applySettings(next)
          state.negativeCache = {}
          clearRateLimitCooldown()
          if (!state.serverProfile.probedAt) {
            void refreshServerPlatforms(state.settings, { allowSearchFallback: false, quiet: true })
          }
          saveState()
          settingsDialog.value?.close?.()
          host.utils.toast.success("弹幕设置已保存")
        } catch (err) {
          cfg.error = err?.response?.data?.error || err?.message || "保存失败"
        } finally {
          cfg.saving = false
        }
      }

      function toggleBlockedPlatform(platformId) {
        const idx = cfg.blockedPlatforms.indexOf(platformId)
        if (idx >= 0) {
          cfg.blockedPlatforms.splice(idx, 1)
        } else {
          cfg.blockedPlatforms.push(platformId)
          if (cfg.preferredPlatform === platformId) cfg.preferredPlatform = "auto"
        }
      }

      function addCustomBlockedPlatform() {
        const id = normalizePlatformId(cfg.customBlockedInput)
        if (!id) return
        if (!cfg.blockedPlatforms.includes(id)) {
          cfg.blockedPlatforms.push(id)
          if (cfg.preferredPlatform === id) cfg.preferredPlatform = "auto"
        }
        mergeDiscoveredPlatforms([id], cfg.serviceUrl)
        cfg.customBlockedInput = ""
      }

      function clearSearchCacheOnly() {
        state.candidateCache = {}
        saveState()
        host.utils.toast.success("已清空检索候选缓存（已匹配的弹幕关联保留不变）")
      }

      function clearCooldownAndLogs() {
        state.negativeCache = {}
        state.recentLogs = []
        clearRateLimitCooldown()
        saveState()
        host.utils.toast.success("已重置未命中冷却与请求诊断记录")
      }

      function clearAllBindings() {
        state.mediaBindings = {}
        state.seriesSeasons = {}
        state.mutedMedia = {}
        state.negativeCache = {}
        state.candidateCache = {}
        saveState()
        host.utils.toast.success("已清空全部弹幕关联记录与缓存")
      }

      function exportBindingsBackup() {
        const payload = {
          version: 3,
          exportedAt: new Date().toISOString(),
          mediaBindings: state.mediaBindings,
          seriesSeasons: state.seriesSeasons,
          mutedMedia: state.mutedMedia,
        }
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `lazycat-danmaku-bindings-${new Date().toISOString().slice(0, 10)}.json`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }

      async function handleImportFile(event) {
        const file = event.target?.files?.[0]
        event.target.value = ""
        if (!file) return
        try {
          const parsed = JSON.parse(await file.text())
          if (!parsed || typeof parsed !== "object" || typeof parsed.mediaBindings !== "object") {
            throw new Error("备份文件缺少有效的弹幕绑定字段")
          }
          Object.assign(state.mediaBindings, parsed.mediaBindings)
          if (parsed.seriesSeasons && typeof parsed.seriesSeasons === "object") {
            Object.assign(state.seriesSeasons, parsed.seriesSeasons)
          }
          if (parsed.mutedMedia && typeof parsed.mutedMedia === "object") {
            Object.assign(state.mutedMedia, parsed.mutedMedia)
          }
          removeStaleEpisodeBindings(state.mediaBindings, state.settings, state.settings)
          removeStaleEpisodeBindings(state.seriesSeasons, state.settings, state.settings)
          harvestPlatformsFromLocalRecords()
          saveState()
          host.utils.toast.success("弹幕绑定备份导入成功")
        } catch (err) {
          cfg.error = err?.message || "导入失败：JSON 格式无效"
        }
      }

      const activeSeason = computed(() => ws.seasons[ws.seasonIndex] || null)

      const candidatePlatforms = computed(() => {
        const counts = new Map()
        for (const c of ws.candidates) {
          counts.set(c.platform, {
            id: c.platform,
            label: c.platformLabel,
            count: (counts.get(c.platform)?.count || 0) + 1,
          })
        }
        return [...counts.values()]
      })

      const visibleCandidates = computed(() =>
        ws.platformFilter === "all"
          ? ws.candidates
          : ws.candidates.filter((c) => c.platform === ws.platformFilter)
      )

      function loadSeasonCacheOrAutoSearch(media, seasonNumber) {
        const cached = readValidCandidateCache(media.id, seasonNumber)
        const existing = state.mediaBindings[String(media.id)]
        const seasonBound =
          media.itemType === "Series"
            ? Boolean(state.seriesSeasons[seriesKey(media.title, seasonNumber)])
            : Boolean(existing)

        ws.previewMap = {}
        ws.boundProbeText = ""
        ws.boundProbeError = false
        ws.error = ""
        ws.platformFilter = "all"

        if (cached?.candidates?.length) {
          ws.candidates = cached.candidates
          ws.candidateRevision = searchSourceRevision
          ws.query = cached.query || ws.query
          ws.fromCache = true
          mergeDiscoveredPlatforms(cached.candidates)
          return
        }

        ws.candidates = []
        ws.fromCache = false
        if (seasonBound) {
          ws.fromCache = true
          return
        }
        if (effectiveMode.value === "dandan_v2") {
          void runWorkspaceSearch(true)
        }
      }

      async function runWorkspaceSearch(forceNetwork = true) {
        if (!ws.media) return
        const season = activeSeason.value
        const seasonNum = season?.seasonNumber || 1
        if (!forceNetwork) {
          loadSeasonCacheOrAutoSearch(ws.media, seasonNum)
          return
        }
        ws.searching = true
        ws.fromCache = false
        ws.error = ""
        ws.previewMap = {}
        const revision = searchSourceRevision
        try {
          const firstEp = season?.episodes?.[0]
          const results = await searchDanmuCandidates(state.settings, ws.query, {
            onLog(entry) { if (revision === searchSourceRevision) recordDiagnosticLog(entry) },
            platformOrder: activePlatformOrderIds(),
            fileName: fileBaseName(firstEp?.path || ws.media.path),
            durationSeconds: firstEp?.durationSeconds || ws.media.durationSeconds,
            target: {
              title: ws.media.title,
              originalTitle: ws.media.originalTitle,
              year: extractYear(ws.media),
              itemType: ws.media.itemType,
              seasonNumber: seasonNum,
              episodeCount: season?.episodes?.length || 1,
            },
          })
          if (revision !== searchSourceRevision) return
          ws.candidates = results
          ws.candidateRevision = revision
          storeCandidateCache(ws.media.id, seasonNum, ws.query, results)
        } catch (err) {
          ws.error = err?.name === "AbortError" ? "检索超时，请稍后重试" : err?.message || "检索失败"
          ws.candidates = []
          saveState()
        } finally {
          ws.searching = false
        }
      }

      async function openWorkspace(media) {
        ws.media = media
        ws.tab = effectiveMode.value === "dandan_v2" ? "search" : "custom"
        ws.platformFilter = "all"
        ws.candidates = []
        ws.previewMap = {}
        ws.boundProbeText = ""
        ws.boundProbeError = false
        ws.fromCache = false
        ws.error = ""
        ws.seasons = []
        ws.seasonIndex = 0

        const existing = state.mediaBindings[String(media.id)]
        ws.shiftSeconds = Number(existing?.shiftSeconds) || 0
        ws.customMode = existing?.kind === "direct"
          ? "direct"
          : existing?.kind === "pool" || ["dplayer", "dmku"].includes(effectiveMode.value)
            ? "pool"
            : "ext"
        ws.extVideoUrl = existing?.kind === "ext" ? existing.videoUrl : ""
        ws.directUrl = existing?.kind === "direct" ? existing.url : ""
        ws.directFormat = existing?.kind === "direct" ? existing.format || "auto" : "auto"
        ws.poolId = existing?.kind === "pool"
          ? existing.poolId
          : buildPoolId(mediaContextFromDetail(media))
        ws.query = String(media.title || media.originalTitle || "").trim()

        if (media.itemType !== "Series") {
          loadSeasonCacheOrAutoSearch(media, 1)
        }

        await nextTick()
        workspaceDialog.value?.show?.()

        if (media.itemType === "Series") {
          ws.loadingSeasons = true
          try {
            ws.seasons = await loadSeriesStructure(media)
          } catch {
            ws.seasons = [{ seasonNumber: 1, label: "第 1 季", episodes: [] }]
          } finally {
            ws.loadingSeasons = false
          }
          const seasonNum = ws.seasons[0]?.seasonNumber || 1
          loadSeasonCacheOrAutoSearch(media, seasonNum)
        }
      }

      function applyShiftToCurrentBinding(newShift) {
        if (!ws.media) return
        const shift = Number(newShift) || 0
        ws.shiftSeconds = shift
        const key = String(ws.media.id)
        if (supportsBindingShift(state.mediaBindings[key])) {
          state.mediaBindings[key].shiftSeconds = shift
        }
        if (ws.media.itemType === "Series" && activeSeason.value) {
          for (const ep of activeSeason.value.episodes) {
            const epBind = state.mediaBindings[String(ep.id)]
            if (supportsBindingShift(epBind)) epBind.shiftSeconds = shift
          }
          const sKey = seriesKey(ws.media.title, activeSeason.value.seasonNumber)
          if (sKey && state.seriesSeasons[sKey]) {
            state.seriesSeasons[sKey].shiftSeconds = shift
            for (const v of Object.values(state.seriesSeasons[sKey].episodes || {})) {
              if (supportsBindingShift(v)) v.shiftSeconds = shift
            }
          }
        }
        saveState()
      }

      async function probeCurrentBoundDanmaku() {
        if (!ws.media || ws.boundProbing) return
        let sampleBinding = state.mediaBindings[String(ws.media.id)]
        if (ws.media.itemType === "Series" && activeSeason.value) {
          const ep0 = activeSeason.value.episodes[0]
          const sRec = state.seriesSeasons[seriesKey(ws.media.title, activeSeason.value.seasonNumber)]
          sampleBinding =
            (ep0 && state.mediaBindings[String(ep0.id)]) ||
            (sRec?.episodes && Object.values(sRec.episodes)[0]) ||
            null
        }
        const target = buildDanmakuTarget(sampleBinding, state.settings, mediaContextFromDetail(ws.media))
        if (!target) {
          ws.boundProbeError = true
          ws.boundProbeText = "当前尚未生成有效的弹幕请求地址"
          return
        }
        ws.boundProbing = true
        ws.boundProbeError = false
        ws.boundProbeText = `正在测试拉取 ${target.url} …`
        const t0 = Date.now()
        try {
          const res = await previewDanmakuUrl(target.url, state.settings, undefined, recordDiagnosticLog, (plats) =>
            mergeDiscoveredPlatforms(plats)
          )
          const dt = ((Date.now() - t0) / 1000).toFixed(1)
          ws.boundProbeError = res.count === 0
          ws.boundProbeText = res.count > 0
            ? `检测通过（${dt}s）：成功返回 ${res.count} 条弹幕${res.samples.length ? ` · 「${res.samples.slice(0, 2).join("」「")}」` : ""}`
            : `请求成功但返回 0 条弹幕（${target.url}），建议切换其他平台源或点击「重新检索」刷新`
        } catch (err) {
          ws.boundProbeError = true
          ws.boundProbeText = `拉取失败：${err?.message || "请求异常"}（地址：${target.url}）`
        } finally {
          ws.boundProbing = false
          saveState()
        }
      }

      async function handlePreviewCandidate(cand) {
        const ep = cand.episodes.find((e) => !e.isExtra) || cand.episodes[0]
        if (!ep) return
        const key = `${cand.animeId}:${ep.episodeId || ep.directUrl || ep.url}`
        if (ws.previewLoadingId === key) return
        ws.previewLoadingId = key
        try {
          const tempBinding = ep.directUrl
            ? { kind: "direct", url: ep.directUrl, serviceOrigin: cand.serviceOrigin }
            : { kind: "episode", episodeId: ep.episodeId, videoUrl: ep.url, serviceOrigin: cand.serviceOrigin }
          const target = buildDanmakuTarget(tempBinding, state.settings)
          if (!target) throw new Error("无效的弹幕目标地址")
          const res = await previewDanmakuUrl(target.url, state.settings, undefined, recordDiagnosticLog, (plats) =>
            mergeDiscoveredPlatforms(plats)
          )
          ws.previewMap = {
            ...ws.previewMap,
            [cand.animeId]: res.count > 0
              ? `实测可用：首集共 ${res.count} 条弹幕${res.samples.length ? ` · 「${res.samples.join("」「")}」` : ""}`
              : "该平台首集返回 0 条弹幕，建议优先选择其他平台源",
          }
        } catch (err) {
          ws.previewMap = {
            ...ws.previewMap,
            [cand.animeId]: `拉取失败：${err?.message || "请求失败"}`,
          }
        } finally {
          ws.previewLoadingId = ""
          saveState()
        }
      }

      function bindCandidate(cand) {
        if (!ws.media) return
        if (ws.candidateRevision !== searchSourceRevision) {
          host.utils.toast.error("弹幕源已变更，请重新检索")
          return
        }
        const ok = applyCandidateToMedia(ws.media, cand, activeSeason.value, ws.shiftSeconds)
        if (!ok) {
          host.utils.toast.error("该条目缺少可用剧集")
          return
        }
        ws.boundProbeText = ""
        host.utils.toast.success(`已关联「${cand.platformLabel} · ${cand.cleanTitle}」`)
        if (ws.media.itemType !== "Series") {
          workspaceDialog.value?.close?.()
        }
      }

      function saveCustomBinding() {
        if (!ws.media) return
        const key = String(ws.media.id)
        if (ws.customMode === "pool") {
          const poolId = ws.poolId.trim()
          if (!poolId) {
            ws.error = "请输入弹幕池标识 ID"
            return
          }
          delete state.mutedMedia[key]
          const proto = effectiveMode.value === "dmku" ? "dmku" : "dplayer"
          state.mediaBindings[key] = { kind: "pool", protocol: proto, poolId }
        } else if (ws.customMode === "ext") {
          const url = ws.extVideoUrl.trim()
          if (!validateHttpUrl(url)) {
            ws.error = "请输入完整的第三方视频网页地址（如 B站 / 腾讯视频 / 优酷播放页 URL）"
            return
          }
          delete state.mutedMedia[key]
          const extPlatId = platformIdFromVideoUrl(url)
          const extMeta = extPlatId ? resolvePlatformMeta(extPlatId) : null
          if (extMeta) mergeDiscoveredPlatforms([extMeta])
          state.mediaBindings[key] = {
            kind: "ext",
            videoUrl: url,
            ...(extMeta ? { platform: extMeta.id, platformLabel: extMeta.label } : {}),
            platformBadge: extMeta ? `${extMeta.badge}解析` : "网页解析",
            shiftSeconds: ws.shiftSeconds,
          }
        } else {
          const target = buildDanmakuTarget(
            { kind: "direct", url: ws.directUrl, format: ws.directFormat },
            state.settings
          )
          if (!target) {
            ws.error = "请输入有效的 HTTP(S) 弹幕数据直链"
            return
          }
          delete state.mutedMedia[key]
          state.mediaBindings[key] = {
            kind: "direct",
            url: ws.directUrl.trim(),
            format: ws.directFormat,
            platformBadge: "直链",
          }
        }
        saveState()
        workspaceDialog.value?.close?.()
        host.utils.toast.success("自定义弹幕源已保存")
      }

      function toggleMediaEnabled(enabled) {
        if (!ws.media) return
        const key = String(ws.media.id)
        if (enabled) delete state.mutedMedia[key]
        else state.mutedMedia[key] = true
        saveState()
      }

      function clearCurrentMediaBinding() {
        if (!ws.media) return
        const key = String(ws.media.id)
        delete state.mediaBindings[key]
        delete state.mutedMedia[key]
        if (ws.media.itemType === "Series") {
          for (const group of ws.seasons) {
            for (const ep of group.episodes) delete state.mediaBindings[String(ep.id)]
            for (const t of [ws.media.title, ws.media.originalTitle]) {
              const sKey = seriesKey(t, group.seasonNumber)
              if (sKey) delete state.seriesSeasons[sKey]
            }
          }
        }
        ws.boundProbeText = ""
        saveState()
        host.utils.toast.info("已解除本片弹幕关联")
      }

      function bindSingleEpisode(localEp, remoteValue) {
        const key = String(localEp.id)
        if (!remoteValue) {
          delete state.mediaBindings[key]
          saveState()
          return
        }
        if (ws.candidateRevision !== searchSourceRevision) {
          host.utils.toast.error("弹幕源已变更，请重新检索")
          return
        }
        for (const cand of ws.candidates) {
          const found = cand.episodes.find((e) => (e.episodeId || e.url) === remoteValue)
          if (found) {
            state.mediaBindings[key] = createEpisodeBinding(cand, found, ws.shiftSeconds)
            if (ws.media && activeSeason.value) {
              const boundCount = activeSeason.value.episodes.filter(
                (ep) => Boolean(state.mediaBindings[String(ep.id)])
              ).length
              state.mediaBindings[String(ws.media.id)] = createSeriesSummaryBinding(
                cand,
                boundCount,
                activeSeason.value.episodes.length,
                ws.shiftSeconds
              )
            }
            saveState()
            return
          }
        }
      }

      onMounted(() => {
        void syncHostPluginSettings()
        void fetchMediaPage(true)
      })

      onBeforeUnmount(() => {
        closeActiveSelect?.()
        workspaceDialog.value?.close?.()
        settingsDialog.value?.close?.()
      })

      function renderSwitchCard(title, description, checked, onChange) {
        return h("div", { class: "dm-switch-card" }, [
          h("div", { class: "dm-switch-copy" }, [
            h("span", { class: "pm-label" }, title),
            description ? h("p", { class: "pm-note" }, description) : null,
          ]),
          h(PluginSwitch, {
            checked,
            label: title,
            onChange,
          }),
        ])
      }

      function renderWorkspaceDialog() {
        const media = ws.media
        const existing = media ? state.mediaBindings[String(media.id)] : null
        const showShift = ws.tab === "custom"
          ? ws.customMode === "ext"
          : effectiveMode.value === "dandan_v2" && (!existing || supportsBindingShift(existing))
        const isSeries = media?.itemType === "Series"
        const year = media ? extractYear(media) : 0
        const status = media ? mediaStatus(media) : null
        const subtitleParts = [
          year ? String(year) : "",
          isSeries ? "剧集" : "电影",
          status?.detail || (status?.state === "muted" ? "已停用弹幕" : "支持多平台检索、防过期解析与诊断自检"),
        ].filter(Boolean)

        const tabs = [
          ...(effectiveMode.value === "dandan_v2" ? [{ id: "search", label: "在线匹配" }] : []),
          ...(isSeries && effectiveMode.value === "dandan_v2"
            ? [{ id: "episodes", label: `分集核对 (${activeSeason.value?.episodes?.length || 0})` }]
            : []),
          { id: "custom", label: "直链 / 弹幕池 / 网页" },
        ]
        const enabled = media ? !state.mutedMedia[String(media.id)] : true
        const currentSummary = media ? state.mediaBindings[String(media.id)] : null
        const activeSeasonRecord =
          isSeries && activeSeason.value
            ? state.seriesSeasons[seriesKey(media.title, activeSeason.value.seasonNumber)]
            : null
        const activeBoundAnimeId = activeSeasonRecord?.animeId || currentSummary?.animeId || ""

        const candidateEpisodeOptions = [
          { value: "", label: "未绑定" },
          ...visibleCandidates.value.slice(0, 4).flatMap((cand) =>
            cand.episodes.map((ep) => ({
              value: ep.episodeId || ep.url,
              label: `[${cand.platformBadge}] ${ep.title}`,
            }))
          ),
        ]

        return h(
          PluginDialogFrame,
          {
            ref: workspaceDialog,
            title: media?.title || "弹幕配置",
            subtitle: subtitleParts.join(" · "),
            wide: true,
            busy: ws.searching && !ws.candidates.length,
            onClosed: () => closeActiveSelect?.(),
          },
          {
            default: () =>
              !media
                ? null
                : h("div", { class: "dm-ws" }, [
                    h("div", { class: "dm-ws-bar" }, [
                      tabs.length > 1
                        ? h(
                            "div",
                            {
                              class: "pm-segments",
                              style: { "--pm-segment-count": String(tabs.length) },
                            },
                            tabs.map((tab) =>
                              h(
                                "button",
                                {
                                  key: tab.id,
                                  type: "button",
                                  "aria-pressed": String(ws.tab === tab.id),
                                  onClick: () => {
                                    closeActiveSelect?.()
                                    ws.tab = tab.id
                                  },
                                },
                                tab.label
                              )
                            )
                          )
                        : h("span", { class: "pm-label" }, "绑定弹幕源"),
                      h("div", { class: "dm-ws-tools" }, [
                        h("span", { class: "dm-switch-label" }, [
                          "启用弹幕",
                          h(PluginSwitch, {
                            checked: enabled,
                            label: "启用本片弹幕",
                            onChange: toggleMediaEnabled,
                          }),
                        ]),
                      ]),
                    ]),

                    currentSummary || activeSeasonRecord
                      ? h("div", { class: "dm-bound-banner" }, [
                          h("div", { class: "dm-bound-head" }, [
                            h(
                              "span",
                              null,
                              `当前绑定：${
                                (activeSeasonRecord || currentSummary)?.platformLabel
                                  ? `${(activeSeasonRecord || currentSummary).platformLabel} · `
                                  : ""
                              }${
                                (activeSeasonRecord || currentSummary)?.animeTitle ||
                                currentSummary?.poolId ||
                                currentSummary?.videoUrl ||
                                currentSummary?.url ||
                                "已关联弹幕"
                              }`
                            ),
                            h("div", { class: "dm-candidate-actions" }, [
                              h(
                                "button",
                                {
                                  type: "button",
                                  class: "pm-btn quiet",
                                  style: { minHeight: "28px", padding: "3px 10px", fontSize: "12px" },
                                  disabled: ws.boundProbing,
                                  onClick: () => void probeCurrentBoundDanmaku(),
                                },
                                ws.boundProbing ? "测试中…" : ws.boundProbeText ? "重试检测" : "测试当前弹幕"
                              ),
                              h(
                                "button",
                                {
                                  type: "button",
                                  class: "pm-btn danger",
                                  style: { minHeight: "28px", padding: "3px 10px", fontSize: "12px" },
                                  onClick: clearCurrentMediaBinding,
                                },
                                "解除绑定"
                              ),
                            ]),
                          ]),
                          ws.boundProbeText
                            ? h(
                                "div",
                                {
                                  class: "dm-preview-box",
                                  style: ws.boundProbeError ? { color: "var(--status-danger-text, #f5222d)" } : {},
                                },
                                ws.boundProbeText
                              )
                            : null,
                        ])
                      : null,

                    isSeries && ws.seasons.length > 1
                      ? h(
                          "div",
                          { class: "dm-chip-row" },
                          ws.seasons.map((s, idx) =>
                            h(
                              "button",
                              {
                                key: s.seasonNumber,
                                type: "button",
                                class: "dm-chip",
                                "aria-pressed": String(ws.seasonIndex === idx),
                                onClick: () => {
                                  ws.seasonIndex = idx
                                  ws.query =
                                    s.seasonNumber > 1
                                      ? `${media.title} 第${s.seasonNumber}季`
                                      : media.title
                                  loadSeasonCacheOrAutoSearch(media, s.seasonNumber)
                                },
                              },
                              `${s.label} (${s.episodes.length})`
                            )
                          )
                        )
                      : null,

                    ws.tab === "search"
                      ? [
                          h(
                            "form",
                            {
                              class: "dm-search-row",
                              onSubmit: (e) => {
                                e.preventDefault()
                                void runWorkspaceSearch(true)
                              },
                            },
                            [
                              h("label", { class: "dm-search-box" }, [
                                h(SvgIcon, { name: "mobile-search-input", width: 16, height: 16, color: "" }),
                                h("input", {
                                  value: ws.query,
                                  placeholder: "输入片名检索弹幕源…",
                                  onInput: (e) => {
                                    ws.query = e.target.value
                                  },
                                }),
                              ]),
                              h(
                                "button",
                                {
                                  type: "submit",
                                  class: "pm-btn primary",
                                  disabled: ws.searching,
                                },
                                ws.searching ? "检索中…" : ws.fromCache ? "重新检索" : "搜索"
                              ),
                            ]
                          ),

                          ws.fromCache && !ws.searching
                            ? h("div", { class: "dm-cache-banner" }, [
                                h(
                                  "span",
                                  null,
                                  ws.candidates.length
                                    ? `已直接加载上次缓存的 ${ws.candidates.length} 条检索结果，无需重复等待`
                                    : "当前影片已有绑定记录，未自动重新请求远端；如需切换源请点「重新检索」"
                                ),
                              ])
                            : null,

                          candidatePlatforms.value.length > 1
                            ? h("div", { class: "dm-chip-wrap" }, [
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    class: "dm-chip",
                                    "aria-pressed": String(ws.platformFilter === "all"),
                                    onClick: () => {
                                      ws.platformFilter = "all"
                                    },
                                  },
                                  `全部平台 (${ws.candidates.length})`
                                ),
                                ...candidatePlatforms.value.map((p) =>
                                  h(
                                    "button",
                                    {
                                      key: p.id,
                                      type: "button",
                                      class: "dm-chip",
                                      "aria-pressed": String(ws.platformFilter === p.id),
                                      onClick: () => {
                                        ws.platformFilter = p.id
                                      },
                                    },
                                    `${p.label} (${p.count})`
                                  )
                                ),
                              ])
                            : null,

                          ws.error
                            ? h("div", { class: "dm-row-between pm-error", role: "alert" }, [
                                h("span", null, `检索失败：${ws.error}`),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    class: "pm-btn",
                                    style: { minHeight: "28px", padding: "2px 10px" },
                                    onClick: () => void runWorkspaceSearch(true),
                                  },
                                  "立即重试"
                                ),
                              ])
                            : null,

                          ws.searching
                            ? h("div", { class: "dm-hint-box" }, "正在检索弹幕服务（聚合源首次抓取约需 2–8 秒，结果将自动缓存并学习可用平台）…")
                            : !visibleCandidates.value.length
                              ? h(
                                  "div",
                                  { class: "dm-hint-box" },
                                  ws.fromCache
                                    ? "点击上方「重新检索」可拉取该影片的全部可选平台弹幕源"
                                    : "未检索到候选条目，可精简片名重试或切换至「直链 / 弹幕池 / 网页」"
                                )
                              : h(
                                  "div",
                                  { class: "dm-results" },
                                  visibleCandidates.value.map((cand) => {
                                    const isBound = activeBoundAnimeId && activeBoundAnimeId === cand.animeId
                                    const ep0 = cand.episodes[0] || {}
                                    const previewKey = `${cand.animeId}:${ep0.episodeId || ep0.directUrl || ep0.url || ""}`
                                    return h(
                                      "article",
                                      {
                                        key: `${cand.serviceOrigin}-${cand.platform}-${cand.animeId}`,
                                        class: ["dm-candidate", cand.recommended ? "recommended" : ""],
                                      },
                                      [
                                        h("div", { class: "dm-field" }, [
                                          h("div", { class: "dm-candidate-title" }, cand.cleanTitle),
                                          h("div", { class: "dm-tags" }, [
                                            cand.recommended ? h("span", { class: "dm-tag primary" }, "推荐匹配") : null,
                                            h("span", { class: "dm-tag platform" }, cand.platformLabel),
                                            cand.serviceOrigin ? h("span", { class: "dm-tag" }, "备用源") : null,
                                            cand.edition ? h("span", { class: "dm-tag" }, cand.edition) : null,
                                            cand.year ? h("span", { class: "dm-tag" }, String(cand.year)) : null,
                                            cand.category ? h("span", { class: "dm-tag" }, cand.category) : null,
                                            h("span", { class: "dm-tag" }, `共 ${cand.episodeCount} 集`),
                                          ]),
                                        ]),
                                        h("div", { class: "dm-candidate-actions" }, [
                                          h(
                                            "button",
                                            {
                                              type: "button",
                                              class: "pm-btn quiet",
                                              disabled: ws.previewLoadingId === previewKey,
                                              onClick: () => void handlePreviewCandidate(cand),
                                            },
                                            ws.previewLoadingId === previewKey ? "检测中…" : "预览"
                                          ),
                                          h(
                                            "button",
                                            {
                                              type: "button",
                                              class: isBound ? "pm-btn" : "pm-btn primary",
                                              onClick: () => bindCandidate(cand),
                                            },
                                            isBound ? "已关联" : isSeries ? "关联本季" : "关联弹幕"
                                          ),
                                        ]),
                                        ws.previewMap[cand.animeId]
                                          ? h("div", { class: "dm-preview-box" }, ws.previewMap[cand.animeId])
                                          : null,
                                      ]
                                    )
                                  })
                                ),
                        ]
                      : null,

                    ws.tab === "episodes" && isSeries
                      ? ws.loadingSeasons
                        ? h("div", { class: "dm-hint-box" }, "正在读取剧集分集结构…")
                        : !activeSeason.value?.episodes?.length
                          ? h("div", { class: "dm-hint-box" }, "当前剧集暂无可绑定的本地分集")
                          : h(
                              "div",
                              { class: "dm-ep-list" },
                              activeSeason.value.episodes.map((ep, idx) => {
                                const epNum = Number(ep.episodeNumber) || idx + 1
                                const bound = state.mediaBindings[String(ep.id)]
                                return h("div", { key: ep.id, class: "dm-ep-row" }, [
                                  h("div", { style: { minWidth: "0" } }, [
                                    h("div", null, `第 ${epNum} 集 · ${ep.title || "未命名"}`),
                                    h(
                                      "div",
                                      { class: "dm-ep-meta" },
                                      bound
                                        ? `已绑定：[${bound.platformBadge || "弹幕"}] ${bound.episodeTitle || `#${bound.episodeId}`}${bound.videoUrl ? " · 已存永久源站 URL" : ""}`
                                        : "未绑定（可在「在线匹配」一键关联整季，或在此微调单集）"
                                    ),
                                  ]),
                                  candidateEpisodeOptions.length > 1
                                    ? h(DanmakuSelect, {
                                        compact: true,
                                        modelValue: bound?.episodeId || bound?.videoUrl || "",
                                        options: candidateEpisodeOptions,
                                        onChange: (val) => bindSingleEpisode(ep, val),
                                      })
                                    : null,
                                ])
                              })
                            )
                      : null,

                    ws.tab === "custom"
                      ? [
                          h(
                            "div",
                            { class: "pm-segments", style: { "--pm-segment-count": "3" } },
                            [
                              h(
                                "button",
                                {
                                  type: "button",
                                  "aria-pressed": String(ws.customMode === "ext"),
                                  onClick: () => {
                                    ws.customMode = "ext"
                                    ws.error = ""
                                  },
                                },
                                "第三方视频页 URL"
                              ),
                              h(
                                "button",
                                {
                                  type: "button",
                                  "aria-pressed": String(ws.customMode === "pool"),
                                  onClick: () => {
                                    ws.customMode = "pool"
                                    ws.error = ""
                                  },
                                },
                                "DPlayer / DMKU ID"
                              ),
                              h(
                                "button",
                                {
                                  type: "button",
                                  "aria-pressed": String(ws.customMode === "direct"),
                                  onClick: () => {
                                    ws.customMode = "direct"
                                    ws.error = ""
                                  },
                                },
                                "XML / JSON / 直播流"
                              ),
                            ]
                          ),
                          ws.customMode === "ext"
                            ? h("div", { class: "dm-field" }, [
                                h("label", { class: "pm-label" }, "视频播放页网址"),
                                h("input", {
                                  class: "pm-input",
                                  value: ws.extVideoUrl,
                                  placeholder: "https://www.bilibili.com/video/BV... 或任意支持解析的视频播放页 URL",
                                  onInput: (e) => {
                                    ws.extVideoUrl = e.target.value
                                  },
                                }),
                                h(
                                  "p",
                                  { class: "pm-note" },
                                  "通过 v2 兼容服务的 /api/v2/extcomment 接口永久解析对应视频页弹幕。"
                                ),
                              ])
                            : ws.customMode === "pool"
                              ? h("div", { class: "dm-field" }, [
                                  h("label", { class: "pm-label" }, "弹幕池标识 ID（DPlayer / ArtPlayer / DMKU）"),
                                  h("input", {
                                    class: "pm-input",
                                    value: ws.poolId,
                                    placeholder: "例如 tmdb-12345-s01e01 或自定义唯一标识",
                                    onInput: (e) => {
                                      ws.poolId = e.target.value
                                    },
                                  }),
                                ])
                              : h("div", { class: "dm-field" }, [
                                  h("label", { class: "pm-label" }, "弹幕文件或直播流 HTTP(S) 直链"),
                                  h("input", {
                                    class: "pm-input",
                                    value: ws.directUrl,
                                    placeholder: "https://example.com/comments.xml 或 JSON / .ndjson 流地址",
                                    onInput: (e) => {
                                      ws.directUrl = e.target.value
                                    },
                                  }),
                                  h("label", { class: "pm-label" }, "数据格式"),
                                  h(DanmakuSelect, {
                                    modelValue: ws.directFormat,
                                    options: [
                                      {
                                        value: "auto",
                                        label: "自动识别格式",
                                        hint: "兼容弹弹play JSON / DPlayer / 通用 JSON / B站 XML",
                                      },
                                      { value: "dandanplay", label: "弹弹play JSON", hint: "{ comments: [{ p, m }] }" },
                                      { value: "xml", label: "B 站标准 XML", hint: "<i><d p=\"...\">...</d></i>" },
                                      { value: "ndjson", label: "直播实时弹幕流", hint: "Newline-delimited JSON 流" },
                                    ],
                                    onChange: (val) => {
                                      ws.directFormat = val
                                    },
                                  }),
                                ]),
                          ws.error ? h("p", { class: "pm-error", role: "alert" }, ws.error) : null,
                          h("div", { class: "dm-row-between" }, [
                            h("span", { class: "pm-note" }, "保存后在首页、详情页与剧集连播中均自动生效"),
                            h(
                              "button",
                              { type: "button", class: "pm-btn primary", onClick: saveCustomBinding },
                              "保存绑定"
                            ),
                          ]),
                        ]
                      : null,
                  ]),
            footer: ({ close }) =>
              h("div", { class: "dm-row-between", style: { width: "100%" } }, [
                showShift ? h("div", { class: "dm-candidate-actions" }, [
                  h("span", { class: "pm-note" }, "时间轴偏移(秒)："),
                  h("input", {
                    type: "number",
                    step: "0.5",
                    class: "pm-input",
                    style: { width: "86px", height: "32px", padding: "0 8px", fontSize: "12px" },
                    value: ws.shiftSeconds,
                    onChange: (e) => applyShiftToCurrentBinding(e.target.value),
                  }),
                ]) : null,
                h("button", { type: "button", class: "pm-btn", onClick: close }, "关闭"),
              ]),
          }
        )
      }

      function renderSettingsDialog() {
        const previewMode = detectEffectiveApiMode(cfg)
        const stats = storageStats.value
        const totalForBar = Math.max(stats.totalBytes, 1)
        const discovered = discoveredPlatformsForCfg.value
        const sameRoot = state.serverProfile.serviceRoot === resolveServiceRoot(cfg.serviceUrl)
        const serverInfoText = sameRoot ? state.serverProfile.serverInfo : ""
        const serverRateLimit = sameRoot ? state.serverProfile.rateLimitPerMin : 0

        return h(
          PluginDialogFrame,
          {
            ref: settingsDialog,
            title: "弹幕高级设置与存储诊断",
            subtitle: "多协议容灾适配 · 智能平台探测 · 精细化匹配策略 · 本地空间占用与请求诊断",
            wide: true,
            busy: cfg.saving,
            onClosed: () => closeActiveSelect?.(),
          },
          {
            default: () =>
              h("div", { class: "dm-ws" }, [
                h(
                  "div",
                  { class: "pm-segments", style: { "--pm-segment-count": "4" } },
                  [
                    { id: "source", label: "弹幕源与容灾" },
                    { id: "timing", label: "时机与限流" },
                    { id: "filter", label: "选源与过滤" },
                    { id: "storage", label: `存储与诊断 (${stats.totalText})` },
                  ].map((t) =>
                    h(
                      "button",
                      {
                        key: t.id,
                        type: "button",
                        "aria-pressed": String(cfg.tab === t.id),
                        onClick: () => {
                          closeActiveSelect?.()
                          cfg.tab = t.id
                        },
                      },
                      t.label
                    )
                  )
                ),

                cfg.tab === "source"
                  ? [
                      h("div", { class: "dm-field" }, [
                        h("label", { class: "pm-label" }, "后端项目协议类型"),
                        h(DanmakuSelect, {
                          modelValue: cfg.apiMode,
                          ariaLabel: "后端项目协议类型",
                          options: [
                            {
                              value: "auto",
                              label: "智能自适应协议（推荐）",
                              hint: "自动识别 v2 聚合服务 / DPlayer / DMKU / URL 模板",
                            },
                            {
                              value: "dandan_v2",
                              label: "弹弹play OpenAPI v2 兼容生态",
                              hint: "适配 danmu_api / misaka_danmu_server / dandanplay 等",
                            },
                            {
                              value: "dplayer",
                              label: "DPlayer v3 / ArtPlayer 弹幕库",
                              hint: "通过 /v3/?id=... 拉取弹幕池",
                            },
                            {
                              value: "dmku",
                              label: "DMKU / 影视站弹幕池",
                              hint: "通过 ?ac=dm&id=... 拉取弹幕池",
                            },
                            {
                              value: "template",
                              label: "通用 URL 模板网关",
                              hint: "支持 {title} {tmdbId} {season} {episode} 动态替换",
                            },
                          ],
                          onChange: (val) => {
                            cfg.apiMode = val
                          },
                        }),
                      ]),

                      h("div", { class: "dm-field" }, [
                        h("label", { class: "pm-label" }, previewMode === "template" ? "主弹幕 URL 模板" : "主弹幕服务地址"),
                        h("div", { class: "dm-search-row" }, [
                          h("input", {
                            class: "pm-input",
                            value: cfg.serviceUrl,
                            placeholder:
                              previewMode === "template"
                                ? "https://example.com/danmaku?tmdb={tmdbId}&s={season}&e={episode}"
                                : DEFAULT_SERVICE_URL || "https://danmu.example.com/token",
                            onInput: (e) => {
                              cfg.serviceUrl = e.target.value
                              cfg.error = ""
                            },
                          }),
                          h(
                            "button",
                            {
                              type: "button",
                              class: "pm-btn quiet",
                              style: { flexShrink: "0" },
                              disabled: cfg.testing,
                              onClick: () => void testConnection(),
                            },
                            cfg.testing ? "检测中…" : "测试连接"
                          ),
                        ]),
                        h(
                          "p",
                          { class: "pm-note" },
                          previewMode === "template"
                            ? "可用占位符：{title} {originalTitle} {year} {season} {seasonPad} {episode} {episodePad} {tmdbId} {imdbId} {mediaId} {fileName}"
                            : "兼容根地址或路径 Token（如 https://danmu.example.com/token、http://nas:7768），连接时会自动同步服务端启用平台。"
                        ),
                      ]),

                      previewMode === "dandan_v2"
                        ? h("div", { class: "dm-grid-2" }, [
                            h("div", { class: "dm-field" }, [
                              h("label", { class: "pm-label" }, "备用容灾弹幕源地址（可选）"),
                              h("input", {
                                class: "pm-input",
                                value: cfg.fallbackServiceUrl,
                                placeholder: "主源超时或 429 限流时自动故障转移",
                                onInput: (e) => {
                                  cfg.fallbackServiceUrl = e.target.value
                                },
                              }),
                            ]),
                            h("div", { class: "dm-field" }, [
                              h("label", { class: "pm-label" }, "弹幕拉取寻址模式"),
                              h(DanmakuSelect, {
                                modelValue: cfg.commentResolveMode,
                                ariaLabel: "弹幕拉取寻址模式",
                                options: [
                                  {
                                    value: "auto",
                                    label: "智能防过期（推荐）",
                                    hint: "有源站视频 URL 时走 extcomment，防止内存 ID 过期 404",
                                  },
                                  {
                                    value: "episode_id",
                                    label: "标准剧集 ID",
                                    hint: "/api/v2/comment/:episodeId（适合持久数据库服务）",
                                  },
                                  {
                                    value: "ext_url",
                                    label: "强制源站 URL 解析",
                                    hint: "/api/v2/extcomment?url=...",
                                  },
                                ],
                                onChange: (val) => {
                                  cfg.commentResolveMode = val
                                },
                              }),
                            ]),
                          ])
                        : null,

                      h("div", { class: "dm-grid-2" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "API Token / Bearer 密钥（可选）"),
                          h("input", {
                            class: "pm-input",
                            type: "password",
                            value: cfg.apiToken,
                            placeholder: "用于 Header 鉴权或参数透传",
                            onInput: (e) => {
                              cfg.apiToken = e.target.value
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "弹幕返回格式偏好"),
                          h(DanmakuSelect, {
                            modelValue: cfg.commentFormat,
                            ariaLabel: "弹幕返回格式偏好",
                            options: [
                              { value: "auto", label: "自动识别（JSON / DPlayer / XML）" },
                              { value: "dandanplay", label: "标准弹弹play JSON" },
                              { value: "xml", label: "请求 B 站 XML (?format=xml)" },
                            ],
                            onChange: (val) => {
                              cfg.commentFormat = val
                            },
                          }),
                        ]),
                      ]),

                      renderSwitchCard(
                        "向播放器弹幕直链附加 ?token= 参数",
                        "播放器拉取弹幕不携带网页 Cookie，若服务端需通过 URL 查询参数鉴权请开启。",
                        cfg.appendTokenQuery,
                        (v) => {
                          cfg.appendTokenQuery = v
                        }
                      ),
                    ]
                  : null,

                cfg.tab === "timing"
                  ? [
                      h("div", { class: "dm-grid-2" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "自动匹配触发模式"),
                          h(DanmakuSelect, {
                            modelValue: cfg.matchTiming,
                            ariaLabel: "自动匹配触发模式",
                            options: [
                              {
                                value: "on_play",
                                label: "点击播放时按需匹配（推荐）",
                                hint: "不占用后台限流配额，首次播放自动匹配并持久缓存",
                              },
                              {
                                value: "background",
                                label: "新影片自动后台匹配",
                                hint: "入库新片后台静默预热 + 播放时实时兜底",
                              },
                              {
                                value: "manual",
                                label: "默认不开启自动匹配",
                                hint: "仅在弹幕页手动点击检索和关联",
                              },
                              {
                                value: "patrol",
                                label: "全库定时巡检预匹配",
                                hint: "每 10 分钟分批后台巡检未关联影片",
                              },
                            ],
                            onChange: (val) => {
                              cfg.matchTiming = val
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "自动匹配影片范围"),
                          h(DanmakuSelect, {
                            modelValue: cfg.autoMatchScope,
                            ariaLabel: "自动匹配影片范围",
                            options: [
                              { value: "all", label: "全部影片（电影 + 剧集）" },
                              { value: "series_only", label: "仅剧集与番剧", hint: "看电影时不自动挂载弹幕" },
                              { value: "movie_only", label: "仅电影" },
                            ],
                            onChange: (val) => {
                              cfg.autoMatchScope = val
                            },
                          }),
                        ]),
                      ]),

                      cfg.matchTiming !== "manual"
                        ? h("div", { class: "dm-field" }, [
                            h("label", { class: "pm-label" }, "播放未缓存影片时的等待策略"),
                            h(DanmakuSelect, {
                              modelValue: cfg.playWaitPolicy,
                              ariaLabel: "播放未缓存影片时的等待策略",
                              options: [
                                {
                                  value: "wait_4s",
                                  label: "尽量首播即加载（最多等 4 秒）",
                                  hint: "起播前最多等 4 秒，超时后的匹配结果供下次打开播放使用",
                                },
                                {
                                  value: "wait_1500ms",
                                  label: "快速尝试（最多等 1.5 秒）",
                                  hint: "起播前最多等 1.5 秒，超时后的匹配结果供下次打开播放使用",
                                },
                                {
                                  value: "during_play",
                                  label: "零等待起播，播放中后台匹配",
                                  hint: "立即使用已有绑定起播，后台匹配结果供下次打开播放使用",
                                },
                              ],
                              onChange: (val) => {
                                cfg.playWaitPolicy = val
                              },
                            }),
                          ])
                        : null,

                      h("div", { class: "dm-grid-2" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "后台与批量检索限流间隔"),
                          h(DanmakuSelect, {
                            modelValue: String(cfg.requestIntervalMs),
                            ariaLabel: "后台与批量检索限流间隔",
                            options: [
                              { value: "6000", label: "严格防封（每 6 秒 1 次）", hint: "适合限流 ≤10 次/分钟的服务" },
                              { value: "3500", label: "推荐限流（每 3.5 秒 1 次）", hint: "有效防止触发 HTTP 429" },
                              { value: "1500", label: "标准速度（每 1.5 秒 1 次）" },
                              { value: "300", label: "内网极速（每 0.3 秒 1 次）", hint: "仅限本地无频率限制服务" },
                            ],
                            onChange: (val) => {
                              cfg.requestIntervalMs = Number(val)
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "检索接口策略"),
                          h(DanmakuSelect, {
                            modelValue: cfg.searchStrategy,
                            ariaLabel: "检索接口策略",
                            options: [
                              { value: "auto", label: "智能互补（片名 + 文件匹配）" },
                              { value: "keyword_first", label: "片名与季集搜索优先", hint: "适合实时聚合爬虫源" },
                              { value: "filename_first", label: "文件名与时长匹配优先", hint: "优先调用 POST /api/v2/match" },
                            ],
                            onChange: (val) => {
                              cfg.searchStrategy = val
                            },
                          }),
                        ]),
                      ]),

                      renderSwitchCard(
                        "播放剧集时一次预热整季全部分集",
                        "匹配第 1 集时同步写入同季所有分集绑定，后续连播切集 0 延迟且无需再次请求检索接口。",
                        cfg.prefetchSeasonOnPlay,
                        (v) => {
                          cfg.prefetchSeasonOnPlay = v
                        }
                      ),
                    ]
                  : null,

                cfg.tab === "filter"
                  ? [
                      h("div", { class: "dm-grid-2" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "首选弹幕平台"),
                          h(DanmakuSelect, {
                            modelValue: cfg.preferredPlatform,
                            ariaLabel: "首选弹幕平台",
                            options: preferredPlatformOptions.value,
                            onChange: (val) => {
                              cfg.preferredPlatform = val
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "语言版本偏好"),
                          h(DanmakuSelect, {
                            modelValue: cfg.editionPref,
                            ariaLabel: "语言版本偏好",
                            options: [
                              { value: "original", label: "原版 / 原声优先", hint: "番剧优先日语原声，抑制误配配音版" },
                              { value: "dub", label: "配音版优先", hint: "优先普通话 / 国语 / 粤语配音版本" },
                              { value: "any", label: "不区分语言版本" },
                            ],
                            onChange: (val) => {
                              cfg.editionPref = val
                            },
                          }),
                        ]),
                      ]),

                      h("div", { class: "dm-platform-card" }, [
                        h("div", { class: "dm-platform-head" }, [
                          h("div", { class: "dm-switch-copy" }, [
                            h(
                              "span",
                              { class: "pm-label" },
                              discovered.length
                                ? `服务端可用平台与黑名单过滤（已智能识别 ${discovered.length} 个平台）`
                                : "服务端可用平台与黑名单过滤（动态获取，不写死固定平台）"
                            ),
                            h(
                              "p",
                              { class: "pm-note" },
                              discovered.length
                                ? [
                                    serverInfoText ? `来源：${serverInfoText}` : "已从当前弹幕服务动态获取平台列表",
                                    serverRateLimit > 0 ? `服务端限流 ${serverRateLimit} 次/分钟` : "",
                                    "点击下方标签可屏蔽或恢复对应平台",
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")
                                : "尚未探测当前弹幕源支持的平台；点击右侧「智能探测」或检索任意影片即可自动学习。"
                            ),
                          ]),
                          h("div", { class: "dm-candidate-actions" }, [
                            cfg.blockedPlatforms.length
                              ? h(
                                  "button",
                                  {
                                    type: "button",
                                    class: "pm-btn quiet",
                                    style: { minHeight: "30px", padding: "3px 10px", fontSize: "12px" },
                                    onClick: () => {
                                      cfg.blockedPlatforms = []
                                    },
                                  },
                                  `恢复全部 (${cfg.blockedPlatforms.length})`
                                )
                              : null,
                            h(
                              "button",
                              {
                                type: "button",
                                class: "pm-btn quiet",
                                style: { minHeight: "30px", padding: "3px 11px", fontSize: "12px" },
                                disabled: cfg.probingPlatforms,
                                onClick: () => void handleProbePlatforms(true, false),
                              },
                              cfg.probingPlatforms ? "探测中…" : discovered.length ? "重新探测平台" : "智能探测平台"
                            ),
                          ]),
                        ]),
                        discovered.length
                          ? h(
                              "div",
                              { class: "dm-chip-wrap" },
                              discovered.map((p, index) => {
                                const blocked = cfg.blockedPlatforms.includes(p.id)
                                return h(
                                  "button",
                                  {
                                    key: p.id,
                                    type: "button",
                                    class: "dm-chip blocked",
                                    "aria-pressed": String(blocked),
                                    title: `标识: ${p.id} · 服务端顺位 #${index + 1}（点击${blocked ? "取消屏蔽" : "加入屏蔽黑名单"}）`,
                                    onClick: () => toggleBlockedPlatform(p.id),
                                  },
                                  [
                                    !blocked ? h("span", { class: "dm-chip-order" }, `#${index + 1}`) : null,
                                    h("span", null, blocked ? `已屏蔽：${p.label}` : p.label),
                                  ]
                                )
                              })
                            )
                          : null,
                        h(
                          "form",
                          {
                            class: "dm-platform-add",
                            onSubmit: (e) => {
                              e.preventDefault()
                              addCustomBlockedPlatform()
                            },
                          },
                          [
                            h("input", {
                              class: "pm-input",
                              value: cfg.customBlockedInput,
                              placeholder: "也可手动输入任意来源标识（如 iqiyi / vod / custom）添加屏蔽…",
                              onInput: (e) => {
                                cfg.customBlockedInput = e.target.value
                              },
                            }),
                            h(
                              "button",
                              {
                                type: "submit",
                                class: "pm-btn quiet",
                                style: { flexShrink: "0", minHeight: "32px", padding: "4px 11px", fontSize: "12px" },
                                disabled: !cfg.customBlockedInput.trim(),
                              },
                              "添加屏蔽"
                            ),
                          ]
                        ),
                      ]),

                      h("div", { class: "dm-grid-2" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "自动匹配严格度"),
                          h(DanmakuSelect, {
                            modelValue: cfg.strictness,
                            ariaLabel: "自动匹配严格度",
                            options: [
                              { value: "balanced", label: "均衡模式（推荐）", hint: "兼顾准确度与片名命中率" },
                              { value: "strict", label: "严格校验", hint: "强校验年份与集数，杜绝误配纪录片/翻拍" },
                              { value: "loose", label: "宽松匹配", hint: "允许模糊译名与别名命中" },
                            ],
                            onChange: (val) => {
                              cfg.strictness = val
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "繁简转换 (chConvert)"),
                          h(DanmakuSelect, {
                            modelValue: cfg.chConvert,
                            ariaLabel: "繁简转换",
                            options: [
                              { value: "0", label: "不转换（响应最快）" },
                              { value: "1", label: "全部转为简体中文" },
                              { value: "2", label: "全部转为繁体中文" },
                            ],
                            onChange: (val) => {
                              cfg.chConvert = val
                            },
                          }),
                        ]),
                      ]),

                      renderSwitchCard(
                        "自动剔除预告 / 花絮 / PV 特典分集",
                        "剧集按集号自动映射时跳过 OP/ED、预告片与幕后特辑，防止正片集数错位。",
                        cfg.excludeExtras,
                        (v) => {
                          cfg.excludeExtras = v
                        }
                      ),
                      renderSwitchCard(
                        "合并第三方关联平台弹幕 (withRelated)",
                        "拉取弹幕时通知服务端合并同一剧集在其他关联视频平台的弹幕池。",
                        cfg.withRelated,
                        (v) => {
                          cfg.withRelated = v
                        }
                      ),
                    ]
                  : null,

                cfg.tab === "storage"
                  ? [
                      h("div", { class: "dm-storage-panel" }, [
                        h("div", { class: "dm-row-between" }, [
                          h("strong", { class: "pm-label" }, `本地存储总占用：${stats.totalText}`),
                          h("span", { class: "pm-note" }, `约占浏览器 5 MB 存储配额的 ${stats.quotaPercent.toFixed(2)}%`),
                        ]),
                        h("div", { class: "dm-meter-track" }, [
                          h("div", {
                            class: "dm-meter-seg bindings",
                            style: { width: `${(stats.bindingsBytes / totalForBar) * 100}%` },
                            title: `已匹配弹幕关联：${stats.bindingsText}`,
                          }),
                          h("div", {
                            class: "dm-meter-seg cache",
                            style: { width: `${(stats.cacheBytes / totalForBar) * 100}%` },
                            title: `检索候选缓存：${stats.cacheText}`,
                          }),
                          h("div", {
                            class: "dm-meter-seg other",
                            style: { width: `${(stats.cooldownBytes / totalForBar) * 100}%` },
                            title: `冷却与诊断日志：${stats.cooldownText}`,
                          }),
                        ]),
                        h("div", { class: "dm-grid-3" }, [
                          h("div", { class: "dm-stat-card" }, [
                            h("span", { class: "dm-stat-value" }, stats.bindingsText),
                            h(
                              "span",
                              { class: "dm-stat-label" },
                              `已匹配弹幕（${stats.boundEpisodeCount} 个单集/影片 · ${stats.boundSeriesCount} 部剧集 · ${stats.mutedCount} 部停用）`
                            ),
                          ]),
                          h("div", { class: "dm-stat-card" }, [
                            h("span", { class: "dm-stat-value" }, stats.cacheText),
                            h(
                              "span",
                              { class: "dm-stat-label" },
                              `检索候选缓存（共缓存 ${stats.cachedQueryCount} 组候选片源列表）`
                            ),
                          ]),
                          h("div", { class: "dm-stat-card" }, [
                            h("span", { class: "dm-stat-value" }, stats.cooldownText),
                            h(
                              "span",
                              { class: "dm-stat-label" },
                              `冷却与诊断记录（${stats.cooldownCount} 条未命中冷却 · ${state.recentLogs.length} 条日志）`
                            ),
                          ]),
                        ]),
                      ]),

                      h("div", { class: "dm-grid-3" }, [
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "检索缓存容量上限"),
                          h(DanmakuSelect, {
                            modelValue: String(cfg.cacheMaxEntries),
                            ariaLabel: "检索缓存容量上限",
                            options: [
                              { value: "30", label: "最多缓存 30 部" },
                              { value: "60", label: "最多缓存 60 部（推荐）" },
                              { value: "150", label: "最多缓存 150 部" },
                              { value: "300", label: "最多缓存 300 部" },
                            ],
                            onChange: (val) => {
                              cfg.cacheMaxEntries = Number(val)
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "检索缓存过期时间"),
                          h(DanmakuSelect, {
                            modelValue: String(cfg.cacheTtlHours),
                            ariaLabel: "检索缓存过期时间",
                            options: [
                              { value: "24", label: "24 小时后过期" },
                              { value: "168", label: "7 天后过期（推荐）" },
                              { value: "720", label: "30 天后过期" },
                              { value: "0", label: "长期保留不过期" },
                            ],
                            onChange: (val) => {
                              cfg.cacheTtlHours = Number(val)
                            },
                          }),
                        ]),
                        h("div", { class: "dm-field" }, [
                          h("label", { class: "pm-label" }, "未命中重试冷却期"),
                          h(DanmakuSelect, {
                            modelValue: String(cfg.negativeTtlHours),
                            ariaLabel: "未命中重试冷却期",
                            options: [
                              { value: "1", label: "1 小时内不重复自动搜" },
                              { value: "6", label: "6 小时内不重复自动搜" },
                              { value: "24", label: "24 小时内不重复自动搜" },
                              { value: "0", label: "不冷却（每次均重试）" },
                            ],
                            onChange: (val) => {
                              cfg.negativeTtlHours = Number(val)
                            },
                          }),
                        ]),
                      ]),

                      h("div", { class: "dm-row-between" }, [
                        h("div", { class: "dm-candidate-actions" }, [
                          h("button", { type: "button", class: "pm-btn quiet", onClick: exportBindingsBackup }, "导出绑定备份"),
                          h(
                            "button",
                            {
                              type: "button",
                              class: "pm-btn quiet",
                              onClick: () => importInput.value?.click?.(),
                            },
                            "导入备份"
                          ),
                          h("input", {
                            ref: importInput,
                            type: "file",
                            accept: "application/json,.json",
                            style: { display: "none" },
                            onChange: (e) => void handleImportFile(e),
                          }),
                        ]),
                        h("div", { class: "dm-candidate-actions" }, [
                          h("button", { type: "button", class: "pm-btn quiet", onClick: clearSearchCacheOnly }, "清理检索缓存"),
                          h("button", { type: "button", class: "pm-btn quiet", onClick: clearCooldownAndLogs }, "重置冷却与日志"),
                          h("button", { type: "button", class: "pm-btn danger", onClick: clearAllBindings }, "清空全部关联"),
                        ]),
                      ]),

                      h("div", { class: "dm-field" }, [
                        h("label", { class: "pm-label" }, "最近请求与故障诊断日志（排查 429 限流 / 404 / 超时）"),
                        !state.recentLogs.length
                          ? h("div", { class: "dm-hint-box", style: { padding: "12px" } }, "暂无请求日志")
                          : h(
                              "div",
                              { class: "dm-log-list" },
                              state.recentLogs.map((log) =>
                                h("div", { key: log.id, class: ["dm-log-item", log.ok ? "" : "err"] }, [
                                  h(
                                    "div",
                                    null,
                                    `[${log.time}] ${log.ok ? "成功" : "失败"} (${log.status || "ERR"} · ${log.durationMs}ms) — ${log.message}`
                                  ),
                                  h("div", { class: "pm-note" }, log.url),
                                ])
                              )
                            ),
                      ]),
                    ]
                  : null,

                cfg.feedback ? h("p", { class: "pm-note", style: { color: "#52c41a" } }, cfg.feedback) : null,
                cfg.error ? h("p", { class: "pm-error", role: "alert" }, cfg.error) : null,
              ]),
            footer: ({ close }) =>
              h("div", { class: "dm-row-between", style: { width: "100%" } }, [
                h(
                  "span",
                  { class: "pm-note" },
                  `已匹配空间 ${stats.bindingsText} · 检索缓存 ${stats.cacheText}`
                ),
                h("div", { class: "dm-candidate-actions" }, [
                  h("button", { type: "button", class: "pm-btn", onClick: close }, "取消"),
                  h(
                    "button",
                    {
                      type: "button",
                      class: "pm-btn primary",
                      disabled: cfg.saving,
                      onClick: () => void saveSettings(),
                    },
                    cfg.saving ? "保存中…" : "保存设置"
                  ),
                ]),
              ]),
          }
        )
      }

      return () => {
        const isMobile = props.isMobile || Boolean(host.utils?.isMobile?.value)
        const hasMore = mediaList.value.length < totalServerCount.value
        const serviceReady = Boolean(validateHttpUrl(state.settings.serviceUrl))
        const stats = storageStats.value

        return h("div", { class: "dm-page" }, [
          !isMobile
            ? h(
                PageHeader,
                {
                  title: "弹幕",
                  meta: filteredMedia.value.length,
                  actions: [
                    {
                      name: "auto-match",
                      text: state.syncing ? `匹配中 ${state.syncDone}/${state.syncTotal}` : "批量匹配本页",
                      icon: "pc-自动匹配",
                      position: "first",
                      disabled: state.syncing || loading.value,
                    },
                    {
                      name: "settings",
                      text: "弹幕设置",
                      icon: "plugin-configure",
                    },
                  ],
                  onClickAction: (name) => {
                    if (name === "auto-match") void runBatchAutoMatch()
                    else if (name === "settings") openSettingsDialog("source")
                  },
                },
                {
                  default: () =>
                    h("label", { class: "dm-header-search" }, [
                      h(SvgIcon, { name: "pc-search", width: 18, height: 18, color: "" }),
                      h("input", {
                        value: keyword.value,
                        placeholder: "筛选片库影片…",
                        onInput: (e) => {
                          keyword.value = e.target.value
                        },
                      }),
                      keyword.value
                        ? h(
                            "button",
                            {
                              type: "button",
                              class: "dm-clear-btn",
                              "aria-label": "清除",
                              onClick: () => {
                                keyword.value = ""
                              },
                            },
                            "×"
                          )
                        : null,
                    ]),
                }
              )
            : h("div", { class: "dm-mobile-head" }, [
                h("div", { class: "dm-mobile-top" }, [
                  h("label", { class: "dm-search-box" }, [
                    h(SvgIcon, { name: "mobile-search-input", width: 16, height: 16, color: "" }),
                    h("input", {
                      value: keyword.value,
                      placeholder: "筛选影片…",
                      onInput: (e) => {
                        keyword.value = e.target.value
                      },
                    }),
                  ]),
                  h(
                    "button",
                    {
                      type: "button",
                      class: "pm-btn primary",
                      disabled: state.syncing,
                      onClick: () => void runBatchAutoMatch(),
                    },
                    state.syncing ? `${state.syncDone}/${state.syncTotal}` : "匹配"
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      class: "pm-btn quiet",
                      "aria-label": "弹幕设置",
                      onClick: () => openSettingsDialog("source"),
                    },
                    [h(SvgIcon, { name: "plugin-configure", width: 16, height: 16, color: "" })]
                  ),
                ]),
                h("div", { class: "dm-mobile-chips" }, [
                  ...CATEGORY_CHOICES.map((c) =>
                    h(
                      "button",
                      {
                        key: `cat-${c.value}`,
                        type: "button",
                        class: "dm-chip",
                        "aria-pressed": String(category.value === c.value),
                        onClick: () => {
                          category.value = c.value
                          void fetchMediaPage(true)
                        },
                      },
                      c.label
                    )
                  ),
                  ...STATUS_CHOICES.filter((s) => s.value !== "all").map((s) =>
                    h(
                      "button",
                      {
                        key: `st-${s.value}`,
                        type: "button",
                        class: "dm-chip",
                        "aria-pressed": String(statusFilter.value === s.value),
                        onClick: () => {
                          statusFilter.value = statusFilter.value === s.value ? "all" : s.value
                        },
                      },
                      s.label
                    )
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      class: "dm-chip",
                      onClick: () => openSettingsDialog("storage"),
                    },
                    `存储 ${stats.totalText}`
                  ),
                ]),
              ]),

          !isMobile
            ? h("div", { class: "dm-toolbar" }, [
                h("div", { class: "dm-toolbar-left" }, [
                  h(MediaSortDropdown, {
                    choices: CATEGORY_CHOICES,
                    selected: category.value,
                    onSelect: (val) => {
                      category.value = val
                      void fetchMediaPage(true)
                    },
                  }),
                  h(MediaSortDropdown, {
                    choices: STATUS_CHOICES,
                    selected: statusFilter.value,
                    onSelect: (val) => {
                      statusFilter.value = val
                    },
                  }),
                ]),
                h("div", { class: "dm-toolbar-right" }, [
                  h(
                    "button",
                    {
                      type: "button",
                      class: "dm-service-pill",
                      title: isCoolingDown429.value
                        ? "服务端刚触发 429 频率限制，后台任务已冷却保护"
                        : state.settings.serviceUrl || "点击配置弹幕源",
                      onClick: () => openSettingsDialog("source"),
                    },
                    [
                      h("span", {
                        class: [
                          "dm-dot",
                          state.syncing
                            ? "busy"
                            : isCoolingDown429.value
                              ? "warn"
                              : serviceReady
                                ? "ok"
                                : "",
                        ],
                      }),
                      h("span", null, serviceHostLabel.value),
                    ]
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      class: "dm-service-pill",
                      title: `已匹配弹幕 ${stats.bindingsText} · 检索缓存 ${stats.cacheText}（点击管理空间与查看请求诊断日志）`,
                      onClick: () => openSettingsDialog("storage"),
                    },
                    `已匹配 ${stats.bindingsText} · 缓存 ${stats.cacheText}`
                  ),
                  h(
                    "span",
                    { class: "dm-summary" },
                    `已关联 ${boundTotal.value} / ${mediaList.value.length}`
                  ),
                ]),
              ])
            : null,

          loading.value
            ? h("div", { class: "dm-center" }, [h(Loading)])
            : !filteredMedia.value.length
              ? h(AppEmptyState, {
                  title: mediaList.value.length
                    ? "没有符合当前筛选条件的影片"
                    : "媒体库暂无影片，入库后即可在此管理弹幕",
                  actionText: !serviceReady ? "配置弹幕源" : "",
                  onAction: () => openSettingsDialog("source"),
                })
              : h("div", { class: ["dm-grid-wrap", isMobile ? "is-mobile" : ""] }, [
                  h(
                    "div",
                    { class: ["dm-grid", isMobile ? "is-mobile" : ""] },
                    filteredMedia.value.map((item) =>
                      h(DanmakuPosterCard, {
                        key: item.id,
                        media: item,
                        status: mediaStatus(item),
                        onSelect: openWorkspace,
                      })
                    )
                  ),
                  hasMore
                    ? h("div", { class: "dm-load-more" }, [
                        h(
                          "button",
                          {
                            type: "button",
                            class: "pm-btn",
                            disabled: loadingMore.value,
                            onClick: () => void fetchMediaPage(false),
                          },
                          loadingMore.value ? "加载中…" : "加载更多"
                        ),
                      ])
                    : null,
                ]),

          renderWorkspaceDialog(),
          renderSettingsDialog(),
        ])
      }
    },
  })

  return {
    sidebarEntries: [
      {
        pageId: "library",
        label: "弹幕",
        icon: "media-subtitle",
        component: DanmakuLibraryPage,
      },
    ],
    beforePlay,
    cleanup() {
      disposed = true
      closeActiveSelect?.()
      clearTimeout(rateLimitClearTimer)
      clearTimeout(warmupTimer)
      clearInterval(patrolTimer)
      lifecycleAbort.abort()
      inflightMatches.clear()
      mediaDetailMemo.clear()
      seriesSeasonsMemo.clear()
    },
  }
}

export default register
