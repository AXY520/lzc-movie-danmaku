import assert from "node:assert/strict"
import { setImmediate } from "node:timers/promises"
import { test } from "node:test"
import { mapSeasonEpisodes, parseAnimeCandidate, rankAnimeCandidates, register } from "../ui.mjs"

const serviceUrl = "https://comments.example.test"
const settings = { serviceUrl, requestIntervalMs: 0 }
const primary = (episodeId) => ({ kind: "episode", episodeId })
const manual = { kind: "direct", url: "https://manual.example.test/ep02.xml" }
const candidate = {
  animeId: 11,
  animeTitle: "晴天档案 第1季",
  seasonNumber: 1,
  episodes: [
    { episodeId: 111, episodeNumber: 1 },
    { episodeId: 112, episodeNumber: 2 },
    { episodeId: 113, episodeNumber: 3 },
  ],
}
const episode = (number, seasonNumber = 1) => ({
  id: 100 + number,
  itemType: "Episode",
  title: `第${number}集`,
  seriesTitle: "晴天档案",
  seriesId: 55,
  seasonId: 60 + seasonNumber,
  episodeNumber: number,
  seasonNumber,
})
const playlist = {
  index: 0,
  items: [1, 2, 3].map((number) => ({
    id: String(100 + number),
    name: `第${number}集`,
    file: `/ep0${number}.mkv`,
  })),
}

function deferred() {
  let resolve
  const promise = new Promise((done) => { resolve = done })
  return { promise, resolve }
}

function setup(t, initial, get) {
  let stored = JSON.stringify(initial)
  const timeouts = []
  const nativeTimeout = globalThis.setTimeout
  t.mock.method(globalThis, "setTimeout", (callback, delay, ...args) => {
    if (delay === 2200) timeouts.push(callback)
    else return nativeTimeout(callback, delay, ...args)
  })
  const intervals = []
  t.mock.method(globalThis, "setInterval", (callback) => { intervals.push(callback) })
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage")
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => stored,
      setItem: (_, value) => { stored = value },
    },
  })

  const plugin = register({
    vue: {
      computed: (getter) => ({ get value() { return getter() } }),
      defineComponent: (component) => component,
      reactive: (state) => state,
    },
    components: {},
    api: { get },
  })
  t.after(() => {
    plugin.cleanup()
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage)
    else delete globalThis.localStorage
  })
  return {
    play: (items = playlist) => plugin.beforePlay({ playlist: items, signal: new AbortController().signal }),
    read: () => JSON.parse(stored),
    warmup: timeouts[0],
    patrol: intervals[0],
  }
}

test("a season match fills gaps and preserves a manually bound episode", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ animes: [candidate] }))
  const plugin = setup(t, { settings, mediaBindings: { 102: manual } }, async (path) => {
    if (path === "/media/101") return { data: episode(1) }
    assert.equal(path, "/media/related")
    return { data: { items: [episode(1), episode(2), episode(3)] } }
  })

  const patches = await plugin.play()
  assert.deepEqual(patches.map(({ danmaku }) => danmaku.url), [
    `${serviceUrl}/api/v2/comment/111`,
    manual.url,
    `${serviceUrl}/api/v2/comment/113`,
  ])
  assert.deepEqual(plugin.read().mediaBindings[102], manual)
})

test("an episode uses its own metadata when a season cache has just one entry", async (t) => {
  const plugin = setup(t, {
    settings,
    seriesSeasons: { "晴天档案::s1": { episodes: { 1: primary("111") } } },
  }, async () => ({ data: episode(1) }))
  const patches = await plugin.play()
  assert.equal(patches[0].danmaku.url, `${serviceUrl}/api/v2/comment/111`)
  assert.deepEqual(patches.slice(1), [null, null])

  const mapped = mapSeasonEpisodes([{ id: 104, episodeNumber: 4 }], parseAnimeCandidate(candidate))
  assert.deepEqual(mapped.byMediaId, {})
})

test("a candidate from a different season stays available for manual selection only", async (t) => {
  const ranked = rankAnimeCandidates([candidate], {
    title: "晴天档案", itemType: "Series", seasonNumber: 2, episodeCount: 3,
  }, { strictness: "strict" })
  assert.equal(ranked.length, 1)
  assert.equal(ranked[0].recommended, false)

  t.mock.method(globalThis, "fetch", async () => Response.json({ animes: [candidate] }))
  const plugin = setup(t, { settings: { ...settings, strictness: "strict" } }, async (path) => ({
    data: path === "/media/related" ? { items: [episode(1, 2)] } : episode(1, 2),
  }))
  assert.equal(await plugin.play(), undefined)
  assert.deepEqual(plugin.read().mediaBindings, {})
})

test("zero-wait playback returns while metadata is pending, then matches in the background", async (t) => {
  const result = deferred()
  const metadata = deferred()
  t.mock.method(globalThis, "fetch", async () => {
    result.resolve()
    return Response.json({ animes: [candidate] })
  })
  const plugin = setup(t, {
    settings: { ...settings, playWaitPolicy: "during_play", prefetchSeasonOnPlay: false },
  }, () => metadata.promise)
  const opening = plugin.play({ ...playlist, index: 1 })
  assert.equal(await Promise.race([opening, setImmediate("pending")]), undefined)
  metadata.resolve({ data: episode(2) })
  await result.promise
  await setImmediate()
  const patches = await plugin.play({ ...playlist, index: 1 })
  assert.deepEqual(patches, [null, { danmaku: { url: `${serviceUrl}/api/v2/comment/112`, format: "json" } }, null])
})

test("switching services discards old IDs and in-flight matches while preserving manual links", async (t) => {
  const replacement = "https://new.example.test"
  const requested = deferred()
  const result = deferred()
  t.mock.method(globalThis, "fetch", async (url) => {
    if (new URL(url).hostname === "new.example.test") return Response.json({})
    requested.resolve()
    return result.promise
  })
  const plugin = setup(t, {
    settings: { ...settings, playWaitPolicy: "during_play" },
    mediaBindings: { 101: primary("111"), 102: manual },
  }, async (path) => {
    if (path === "/plugins") {
      return { data: { plugins: [{ id: "danmaku", settings: { serviceUrl: replacement } }] } }
    }
    return { data: { id: 103, title: "晴天档案", itemType: "Movie" } }
  })

  assert.equal(await plugin.play({ index: 0, items: [{ id: "103", name: "晴天档案" }] }), undefined)
  await requested.promise
  await plugin.warmup()
  result.resolve(Response.json({ animes: [candidate] }))
  await setImmediate()
  assert.deepEqual(plugin.read().mediaBindings, { 102: manual })
  assert.deepEqual(plugin.read().candidateCache, {})
  assert.equal((await plugin.play({ ...playlist, index: 1 }))[1].danmaku.url, manual.url)
})

test("diagnostics redact both new and stored request details", async (t) => {
  const root = `${serviceUrl}/private-path`
  t.mock.method(globalThis, "fetch", async () => Response.json({ animes: [candidate] }))
  const plugin = setup(t, {
    settings: { ...settings, serviceUrl: root, prefetchSeasonOnPlay: false },
    recentLogs: [{ url: `${root}/api/v2/comment/123?token=example`, message: "old detail", status: 403 }],
  }, async () => ({ data: episode(1) }))
  assert.equal(plugin.read().recentLogs[0].url, `${serviceUrl}/api/v2/comment`)
  await plugin.play()
  const logs = plugin.read().recentLogs
  assert.deepEqual(logs.map(({ url }) => url), [`${serviceUrl}/api/v2/search/episodes`, `${serviceUrl}/api/v2/comment`])
  assert.equal(logs[1].message, "HTTP 403")
})

test("a direct binding works without a primary service and leaves the other items alone", async (t) => {
  const get = t.mock.fn()
  const plugin = setup(t, { mediaBindings: { 102: manual } }, get)
  const patches = await plugin.play()
  assert.deepEqual(patches, [null, { danmaku: { url: manual.url, format: "xml" } }, null])
  assert.equal(get.mock.callCount(), 0)
})

test("patrol resumes after its matching budget and scans beyond the first page", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ animes: [candidate] }))
  const offsets = []
  const library = Array.from({ length: 35 }, (_, index) => ({
    id: 200 + index, title: "晴天档案", itemType: "Movie",
  }))
  const plugin = setup(t, {
    settings: { ...settings, matchTiming: "patrol" },
    serverProfile: { serviceRoot: serviceUrl, probedAt: 1 },
  }, async (path, options) => {
    if (path === "/plugins") return { data: { plugins: [] } }
    assert.equal(path, "/media")
    const { offset, limit } = options.params
    offsets.push(offset)
    return { data: { items: library.slice(offset, offset + limit) } }
  })

  await plugin.warmup()
  for (let index = 0; index < 8; index += 1) {
    plugin.patrol()
    await setImmediate()
  }
  assert.deepEqual(offsets, [0, 3, 7, 11, 15, 19, 23, 27, 31])
  assert.ok(plugin.read().mediaBindings[234])
  assert.equal(plugin.read().patrolOffset, 0)
})
