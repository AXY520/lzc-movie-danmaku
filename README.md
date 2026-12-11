# lzc-movie-danmaku

懒猫影视（`lzc-movie`）多协议弹幕匹配与管理插件，配合支持弹幕渲染的懒猫播放器（`lzc-player`）使用。

## 功能特性

- **多协议自适应兼容**：支持 `danmu_api`、`misaka_danmu_server`、弹弹play OpenAPI v2、DPlayer v3 / ArtPlayer 弹幕库、DMKU（`?ac=dm`）及自定义 URL 模板网关（JSON / B 站 XML / 直播 NDJSON）。
- **播放前挂载（`beforePlay`）**：在首页或影片详情页点击播放时优先使用已有绑定，可限时等待首次匹配。零等待模式或等待超时后，后台完成的匹配结果供下次打开播放使用。
- **智能平台探测与防过期容灾**：自动读取服务端 `/api/config` 真实启用的平台列表并择优排序；支持 `extcomment` 源站 URL 永久寻址，避免无状态服务临时剧集 ID 过期导致 404。
- **弹幕管理工作台**：侧栏「弹幕」页面支持按影片检索改绑、本地缓存管理、绑定关系导入导出及连接诊断。支持 `shift` 参数的 v2 弹幕源可调整时间偏移。

## 安装方式

### 方式一：GitHub 仓库直装（公开仓库适用）
在懒猫影视「设置 → 插件管理 → 安装插件」的远程地址栏填入：
```text
AXY520/lzc-movie-danmaku
```

### 方式二：打包 ZIP 本地上传
在仓库根目录打包后，在「设置 → 插件管理 → 安装插件」上传生成的 ZIP：
```bash
zip -r danmaku-1.3.1.zip plugin.json index.js ui.mjs style.css
```

## 目录结构

- `plugin.json`：插件清单、网络权限声明与安装级配置项定义
- `index.js`：后端沙箱占位入口（本插件为纯前端 UI + `beforePlay` 扩展插件）
- `ui.mjs`：前端 ESM 主模块（协议适配引擎、匹配缓存管理、侧栏管理页与 `beforePlay` 钩子）
- `style.css`：插件管理页与弹窗样式

在仓库根目录运行 `node --test` 可验证播放钩子、自动匹配和本地数据处理。
