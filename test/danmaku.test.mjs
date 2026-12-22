import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import vm from "node:vm"
import {
  detectEffectiveApiMode,
  interpolateTemplateUrl,
  normalizeCommentsPayload,
  pickEpisode,
  rankAnimeCandidates,
} from "../src/match.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PLUGIN_DIR = path.resolve(__dirname, "..")

function createDanmakuTestHost({ pluginDir, settings = {}, mediaItems = [], fetchImpl, fetchToCacheImpl, deadlineMs }) {
  const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"))
  const mergedSettings = {}
  for (const s of manifest.settings || []) {
    if (s.default !== undefined) mergedSettings[s.key] = s.default
  }
  Object.assign(mergedSettings, settings)

  const cache = new Map()
  const kv = new Map()
  const mediaById = new Map(mediaItems.map((it) => [Number(it.id), it]))

  const host = {
    context: {
      userId: "u1",
      canManage: true,
      settingsRevision: 1,
      deadlineMs: deadlineMs ?? Date.now() + 45_000,
      isCancelled: () => false,
    },
    settings: {
      get: (key) => mergedSettings[key],
      all: () => ({ ...mergedSettings }),
    },
    kv: {
      get(key) {
        if (!kv.has(key)) return { found: false, value: null }
        return { found: true, value: kv.get(key) }
      },
      set(key, value) {
        kv.set(key, value)
      },
      delete(key) {
        kv.delete(key)
      },
    },
    cache: {
      get(key) {
        if (!cache.has(key)) return { found: false }
        return { found: true, value: cache.get(key) }
      },
      put(key, value) {
        cache.set(key, String(value))
      },
      delete(key) {
        cache.delete(key)
      },
      ...(fetchToCacheImpl ? { fetchToCache: fetchToCacheImpl } : {}),
    },
    fetch: fetchImpl,
    log: { info() {}, warn() {}, error() {}, debug() {} },
    ext: {
      media: {
        get: (id) => mediaById.get(Number(id)) || null,
      },
    },
  }

  const code = fs.readFileSync(path.join(pluginDir, manifest.runtime.backend), "utf8")
  const sandbox = { module: { exports: {} }, exports: {}, host, fetch: fetchImpl, URL, URLSearchParams, TextEncoder, TextDecoder, console }
  vm.createContext(sandbox)
  vm.runInContext(code, sandbox)
  const root = sandbox.module.exports?.default || sandbox.module.exports
  return {
    cache,
    kv,
    serve: (route, query = {}) => root.serve[route]({ method: "GET", route, query, headers: {} }),
  }
}

test("match helpers rank candidates, pick episodes, and normalize comment formats", () => {
  const ranked = rankAnimeCandidates(
    [
      {
        animeId: 10,
        animeTitle: "三体 精编版",
        year: 2023,
        episodes: [{ episodeId: 1001, episodeTitle: "第1集" }],
      },
      {
        animeId: 20,
        animeTitle: "三体 (2023) from tencent",
        year: 2023,
        episodes: [
          { episodeId: 2001, episodeTitle: "第1集" },
          { episodeId: 2002, episodeTitle: "第2集" },
        ],
      },
    ],
    { itemType: "Episode", title: "三体", year: 2023, seasonNumber: 1, episodeNumber: 2, episodeCount: 2 },
    { preferredPlatform: "tencent" }
  )
  assert.equal(ranked[0].animeId, "20")
  assert.equal(pickEpisode(ranked[0], { itemType: "Episode", episodeNumber: 2 })?.episodeId, "2002")

  assert.equal(detectEffectiveApiMode({ serviceUrl: "https://dm.example.com/{title}/{episode}" }), "template")
  assert.equal(
    interpolateTemplateUrl("https://dm.example.com/{title}?s={season}&e={episode}", {
      title: "三体",
      seasonNumber: 1,
      episodeNumber: 2,
    }),
    "https://dm.example.com/%E4%B8%89%E4%BD%93?s=1&e=2"
  )

  const fromXml = normalizeCommentsPayload('<i ><d p="12.5,1,25,16777215,0">前方高能</d></i>')
  assert.equal(fromXml.count, 1)
  assert.equal(fromXml.comments[0].m, "前方高能")

  const fromDPlayer = normalizeCommentsPayload(JSON.stringify({ code: 0, data: [[3.2, 0, 16777215, "u", "好看"]] }))
  assert.equal(fromDPlayer.count, 1)
  assert.equal(fromDPlayer.comments[0].m, "好看")
})

test("serve.comments matches episode on demand and caches series search across episodes", async () => {
  const calls = []
  const host = createDanmakuTestHost({
    pluginDir: PLUGIN_DIR,
    settings: {
      serviceUrl: "https://danmu.test/token",
      apiToken: "secret-123",
      preferredPlatform: "bilibili",
    },
    mediaItems: [
      { id: 100, itemType: "Series", title: "三体", productionYear: 2023 },
      { id: 101, itemType: "Episode", seriesId: 100, seriesTitle: "三体", title: "第1集", seasonNumber: 1, episodeNumber: 1, seasonEpisodeCount: 2 },
      { id: 102, itemType: "Episode", seriesId: 100, seriesTitle: "三体", title: "第2集", seasonNumber: 1, episodeNumber: 2, seasonEpisodeCount: 2 },
    ],
    fetchImpl: async (url, init) => {
      calls.push({ url, auth: init?.headers?.Authorization })
      if (url.includes("/search/episodes")) {
        return {
          status: 200,
          ok: true,
          json: async () => ({
            animes: [
              {
                animeId: 500,
                animeTitle: "三体 (2023) from bilibili",
                episodes: [
                  { episodeId: 5001, episodeTitle: "第1集" },
                  { episodeId: 5002, episodeTitle: "第2集" },
                ],
              },
            ],
          }),
        }
      }
      if (url.includes("/comment/5001")) {
        return {
          status: 200,
          ok: true,
          text: async () => JSON.stringify({ count: 1, comments: [{ cid: 1, p: "1.0,1,16777215,u", m: "ep1 弹幕" }] }),
        }
      }
      if (url.includes("/comment/5002")) {
        return {
          status: 200,
          ok: true,
          text: async () => JSON.stringify({ count: 1, comments: [{ cid: 2, p: "2.0,1,16777215,u", m: "ep2 弹幕" }] }),
        }
      }
      return { status: 404, ok: false, text: async () => "" }
    },
  })

  const res1 = await host.serve("comments", { mediaId: "101" })
  assert.equal(res1.status, 200)
  const body1 = JSON.parse(res1.body)
  assert.equal(body1.count, 1)
  assert.equal(body1.comments[0].m, "ep1 弹幕")
  assert.equal(calls[0].auth, "Bearer secret-123")

  // Episode 2 of the same series reuses cached search result -> only 1 extra comment request, no second search!
  const res2 = await host.serve("comments", { mediaId: "102" })
  const body2 = JSON.parse(res2.body)
  assert.equal(body2.count, 1)
  assert.equal(body2.comments[0].m, "ep2 弹幕")
  assert.equal(calls.filter((c) => c.url.includes("/search/episodes")).length, 1)
  assert.equal(calls.filter((c) => c.url.includes("/comment/")).length, 2)
})

test("dandan_v2 prefers fetchToCache + cacheFile and retries transient/timeout errors", async () => {
  const cacheFetches = []
  const host = createDanmakuTestHost({
    pluginDir: PLUGIN_DIR,
    settings: { serviceUrl: "https://danmu.test/lazycat" },
    mediaItems: [
      { id: 18246, itemType: "Movie", title: "昆仑神宫", productionYear: 2020 },
    ],
    fetchImpl: async (url) => {
      if (url.includes("/search/episodes")) {
        return {
          status: 200,
          ok: true,
          json: async () => ({
            animes: [
              {
                animeId: 648,
                animeTitle: "昆仑神宫 (2020) from tencent",
                typeDescription: "电影",
                episodes: [{ episodeId: 648081, episodeTitle: "正片" }],
              },
            ],
          }),
        }
      }
      throw new Error("comment payload must not go through memory-capped fetch when fetchToCache is available")
    },
    fetchToCacheImpl: (params) => {
      cacheFetches.push(params)
      if (cacheFetches.length === 1) {
        throw new Error('Get "https://danmu.test/lazycat/api/v2/comment/648081?withRelated=true": context deadline exceeded')
      }
      return { ok: true, key: params.key, size: 8_397_668 }
    },
  })

  const res1 = await host.serve("comments", { mediaId: "18246" })
  assert.equal(res1.kind, "cacheFile")
  assert.equal(res1.key, "dm:raw:rev1:ep648081")
  assert.equal(cacheFetches.length, 2)
  assert.ok(cacheFetches[0].timeoutMs <= 20000)

  // Second play hits KV index directly without calling fetchToCache again.
  const res2 = await host.serve("comments", { mediaId: "18246" })
  assert.equal(res2.kind, "cacheFile")
  assert.equal(res2.key, "dm:raw:rev1:ep648081")
  assert.equal(cacheFetches.length, 2)
})

test("stale cached episodeId returning HTTP 404 clears search cache or falls back to extcomment", async () => {
  const proto = ["https:", "", "danmu.test"].join("/")
  const mockVideoPage = ["https:", "", "video.test", "kunlun.html"].join("/")
  let searchCount = 0
  const cacheFetches = []
  const host = createDanmakuTestHost({
    pluginDir: PLUGIN_DIR,
    settings: { serviceUrl: `${proto}/lazycat` },
    mediaItems: [
      { id: 18246, itemType: "Movie", title: "昆仑神宫", productionYear: 2020 },
    ],
    fetchImpl: async (url) => {
      if (url.includes("/search/episodes")) {
        searchCount += 1
        return {
          status: 200,
          ok: true,
          json: async () => ({
            animes: [
              {
                animeId: 651,
                animeTitle: "昆仑神宫 (2020) from tencent",
                typeDescription: "电影",
                episodes: [
                  {
                    episodeId: 651999,
                    episodeTitle: "正片",
                    url: mockVideoPage,
                  },
                ],
              },
            ],
          }),
        }
      }
      throw new Error(`unexpected fetch ${url}`)
    },
    fetchToCacheImpl: (params) => {
      cacheFetches.push(params.url)
      if (params.url.includes("/comment/648081")) {
        throw new Error("upstream returned HTTP 404")
      }
      if (params.url.includes("/comment/651999")) {
        return { ok: true, key: params.key, size: 8_397_668 }
      }
      if (params.url.includes("/extcomment?")) {
        return { ok: true, key: params.key, size: 8_397_668 }
      }
      throw new Error(`unexpected fetchToCache ${params.url}`)
    },
  })

  host.cache.set(
    "dm:search:rev1:m18246",
    JSON.stringify({
      animeId: "648",
      cleanTitle: "昆仑神宫",
      episodes: [{ episodeId: "648081", title: "正片", episodeNumber: 1, isExtra: false }],
    })
  )

  const res = await host.serve("comments", { mediaId: "18246" })
  assert.equal(res.kind, "cacheFile")
  assert.equal(res.key, "dm:raw:rev1:ep651999")
  assert.equal(searchCount, 1)
  assert.equal(cacheFetches.length, 2)
  assert.ok(cacheFetches[0].includes("/comment/648081"))
  assert.ok(cacheFetches[1].includes("/comment/651999"))

  cacheFetches.length = 0
  const hostExt = createDanmakuTestHost({
    pluginDir: PLUGIN_DIR,
    settings: { serviceUrl: `${proto}/lazycat` },
    mediaItems: [
      { id: 18246, itemType: "Movie", title: "昆仑神宫", productionYear: 2020 },
    ],
    fetchImpl: async () => {
      throw new Error("should not re-search when extcomment succeeds")
    },
    fetchToCacheImpl: (params) => {
      cacheFetches.push(params.url)
      if (params.url.includes("/comment/651999")) {
        throw new Error("upstream returned HTTP 404")
      }
      if (params.url.includes("/extcomment?")) {
        return { ok: true, key: params.key, size: 8_397_668 }
      }
      throw new Error(`unexpected ${params.url}`)
    },
  })
  hostExt.cache.set("dm:search:rev1:m18246", host.cache.get("dm:search:rev1:m18246"))
  const resExt = await hostExt.serve("comments", { mediaId: "18246" })
  assert.equal(resExt.kind, "cacheFile")
  assert.equal(cacheFetches.length, 2)
  assert.ok(cacheFetches[1].includes("/extcomment?url="))
})

test("Movie target rejects same-title short drama (短剧) candidates", () => {
  const ranked = rankAnimeCandidates(
    [
      {
        animeId: 6801709,
        animeTitle: "穿普拉达的女王2(2026)【短剧】from hongguo",
        type: "短剧",
        typeDescription: "短剧",
        episodes: [
          { episodeId: 651243, episodeTitle: "【hongguo】 第1集（视频ID待解析）" },
          { episodeId: 651244, episodeTitle: "【hongguo】 第2集（视频ID待解析）" },
        ],
      },
    ],
    { itemType: "Movie", title: "穿普拉达的女王2", originalTitle: "The Devil Wears Prada 2", year: 2026 }
  )
  assert.equal(ranked.length, 1)
  assert.ok(ranked[0].score < 55, `expected short drama score < 55 for Movie, got ${ranked[0].score}`)
})

test("HTTP 429 rate limit skips same-origin extcomment, preserves cached search, and returns 429", async () => {
  const proto = ["https:", "", "danmu.test"].join("/")
  const mockVideoPage = ["https:", "", "video.test", "alien.html"].join("/")
  const cacheFetches = []
  const host = createDanmakuTestHost({
    pluginDir: PLUGIN_DIR,
    settings: { serviceUrl: `${proto}/lazycat` },
    mediaItems: [
      { id: 22536, itemType: "Movie", title: "疯狂的外星人", productionYear: 2019 },
    ],
    fetchImpl: async () => {
      throw new Error("must not re-search when upstream is rate-limited (HTTP 429)")
    },
    fetchToCacheImpl: (params) => {
      cacheFetches.push(params.url)
      throw new Error("upstream returned HTTP 429")
    },
  })

  host.cache.set(
    "dm:search:rev1:m22536",
    JSON.stringify({
      animeId: "122",
      cleanTitle: "疯狂的外星人",
      serviceBase: `${proto}/lazycat/api/v2`,
      episodes: [{ episodeId: "12272", url: mockVideoPage, title: "正片", episodeNumber: 1, isExtra: false }],
    })
  )

  const res = await host.serve("comments", { mediaId: "22536" })
  assert.equal(res.status, 429)
  assert.equal(cacheFetches.length, 1)
  assert.equal(host.cache.has("dm:search:rev1:m22536"), true)
})
