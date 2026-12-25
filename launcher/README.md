# 统一试玩入口

对外分享 [A 畜](https://atheripoc.netlify.app/)。英文版位于同一站点的 `/en/`。原主站可继续直接打开。

- 每次打开入口，只读取一次主站的 12 字节静态标记。请求不带凭据或查询参数，不调用游戏 API。检查通过后直达主站，正常情况下不下载备用游戏。
- 主站拒绝连接、返回错误、标记内容不符或超过 4.5 秒未响应时，切到同一入口域名的 `/local/` 备用版。备用版只存本地，存档与主站分开，禁止连接在线接口。切换语言仍留在备用站。
- 挑战和工坊链接保留支持的片段。榜单、在线广场和临时提取码需要主站，失败时提示重试。入口本身不可达或探测成功后主站在首段 HTML 送达前失联时，无法保证切换。

## 发布与检查

1. 在仓库根目录执行 `ARCADE_MINIFY=1 node cloudflare/build.mjs`，确认主站提供 `/entry-check.txt` 和对应跨域响应头。压缩构建需 esbuild。
2. 执行 `ARCADE_MINIFY=1 node launcher/build.mjs`，再用安装了 Playwright、Chrome 和 WebKit 的环境运行 `node tests/launcher.cjs`。测试拦截网络请求。
3. 只将 `launcher/dist/` 发布到独立的 Netlify Free 静态站点。入口和备用版同批发布，游戏更新时同步重建。不要用入口覆盖主站。更换域名时同步修改构建脚本中的 entry 和测试域名，备用版只允许从指定域名的 parts 目录加载脚本。
4. 新浏览器会话分别验证直达、拒绝连接和超时，开局、开火和打开工坊。HTTP 200 只表示页面有响应。
5. 维持 Free 硬上限，不开启付费套餐、自动充值或额外服务。发布、请求和流量都会占额度，耗尽时同一团队的网站可能暂停。

## Single game entry

Share [the game](https://atheripoc.netlify.app/). English is under `/en/`. Each visit checks a small public marker once, without credentials. A failed check or a 4.5-second timeout selects the same-host static backup. Local saves are separate. Online-only links stay on the launcher for retry. The entry itself must be reachable. A successful probe cannot guarantee that the next navigation will succeed.

Build with `ARCADE_MINIFY=1 node launcher/build.mjs` and run `node tests/launcher.cjs`. Publish only `launcher/dist/` on Netlify Free with each game update. Keep the main site's CORS-enabled marker available. The backup's script policy is pinned to the deployment host. Requests, bandwidth and production deploys consume credits. Sites may pause at the Free limit.
