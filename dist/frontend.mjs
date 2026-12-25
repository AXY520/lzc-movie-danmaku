// src/frontend.mjs
var TRANSLATIONS = {
  zh: {
    "manifest.name": "弹幕",
    "manifest.description": "播放时实时匹配并拉取弹幕，支持 danmu_api、misaka_danmu_server、弹弹play v2、DPlayer、DMKU 及自定义 URL 模板，免入库开箱即用。",
    "uninstall.dataDescription": "弹幕服务配置、缓存数据",
    "settings.serviceUrl.label": "主弹幕服务地址 / URL 模板",
    "settings.serviceUrl.placeholder": "https://danmu.example.com/token",
    "settings.serviceUrl.description": "支持带路径 Token 的服务根地址、DPlayer / DMKU 地址，或含 {title} {tmdbId} {season} {episode} 的自定义 URL 模板",
    "settings.fallbackServiceUrl.label": "备用弹幕源地址（可选）",
    "settings.fallbackServiceUrl.placeholder": "主源超时或无结果时自动切换",
    "settings.fallbackServiceUrl.description": "可选备用 v2 兼容服务地址，主源请求失败或未命中时自动降级",
    "settings.apiMode.label": "接口协议类型",
    "settings.apiMode.options.auto": "自动识别（推荐）",
    "settings.apiMode.options.dandan_v2": "弹弹play OpenAPI v2（danmu_api / misaka）",
    "settings.apiMode.options.dplayer": "DPlayer v3 弹幕库",
    "settings.apiMode.options.dmku": "DMKU (?ac=dm) 接口",
    "settings.apiMode.options.template": "自定义 URL 模板",
    "settings.apiToken.label": "API Token（可选）",
    "settings.apiToken.placeholder": "访问密钥（无则留空）",
    "settings.apiToken.description": "发往上游弹幕服务时作为 Authorization Bearer / X-Api-Key 鉴权头",
    "settings.preferredPlatform.label": "优先弹幕平台",
    "settings.preferredPlatform.options.auto": "自动选择（综合评分）",
    "settings.preferredPlatform.options.bilibili": "哔哩哔哩 (Bilibili)",
    "settings.preferredPlatform.options.tencent": "腾讯视频",
    "settings.preferredPlatform.options.iqiyi": "爱奇艺",
    "settings.preferredPlatform.options.youku": "优酷",
    "settings.preferredPlatform.options.mgtv": "芒果TV"
  },
  en: {
    "manifest.name": "Danmaku",
    "manifest.description": "Match and fetch danmaku in real time during playback. Supports danmu_api, misaka_danmu_server, Dandanplay v2, DPlayer, DMKU, and custom URL templates—ready to use without library import.",
    "uninstall.dataDescription": "danmaku service settings, cached data",
    "settings.serviceUrl.label": "Primary Danmaku Server URL / Template",
    "settings.serviceUrl.placeholder": "https://danmu.example.com/token",
    "settings.serviceUrl.description": "Supports a server root URL (with optional path token), DPlayer / DMKU endpoint, or a custom URL template with {title}, {tmdbId}, {season}, {episode}",
    "settings.fallbackServiceUrl.label": "Fallback Danmaku Server URL (Optional)",
    "settings.fallbackServiceUrl.placeholder": "Used automatically if primary times out or returns no match",
    "settings.fallbackServiceUrl.description": "Optional fallback v2-compatible server URL used automatically when the primary source fails or finds no match",
    "settings.apiMode.label": "API Protocol",
    "settings.apiMode.options.auto": "Auto-detect (Recommended)",
    "settings.apiMode.options.dandan_v2": "Dandanplay OpenAPI v2 (danmu_api / misaka)",
    "settings.apiMode.options.dplayer": "DPlayer v3 Danmaku API",
    "settings.apiMode.options.dmku": "DMKU (?ac=dm) API",
    "settings.apiMode.options.template": "Custom URL Template",
    "settings.apiToken.label": "API Token (Optional)",
    "settings.apiToken.placeholder": "Access token (leave blank if not required)",
    "settings.apiToken.description": "Sent to the upstream danmaku server as Authorization Bearer and X-Api-Key headers",
    "settings.preferredPlatform.label": "Preferred Danmaku Platform",
    "settings.preferredPlatform.options.auto": "Auto (Best Match)",
    "settings.preferredPlatform.options.bilibili": "Bilibili",
    "settings.preferredPlatform.options.tencent": "Tencent Video",
    "settings.preferredPlatform.options.iqiyi": "iQIYI",
    "settings.preferredPlatform.options.youku": "Youku",
    "settings.preferredPlatform.options.mgtv": "Mango TV"
  }
};
function register(ctx) {
  ctx?.ui?.registerTranslations?.(TRANSLATIONS);
  return {};
}
var frontend_default = register;
export {
  TRANSLATIONS,
  frontend_default as default,
  register
};
