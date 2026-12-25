# 首次访问切换测试

仅部署独立的静态试验页。主站仍可直接游玩，正式分享地址保持不变。不要把启动页部署在主站根目录或备用游戏根目录，否则会产生跳转循环。

1. 在仓库根目录执行 `node cloudflare/build.mjs`，确认主站同时提供 `/entry-check.txt` 和构建好的 `_headers`。只有这个固定文本标记新增允许跨域读取的规则。
2. 执行 `node launcher/build.mjs` 生成 `launcher/dist/`，运行 `node tests/launcher.cjs` 在 Chromium 和 WebKit 上验证。测试拦截全部网络请求。
3. 仅将 `launcher/dist/` 上传到独立的免费静态站点。无需函数、计时任务、用户凭证或数据库。中英文页分别放在根路径和 `en/`。
4. 在新的浏览器上下文中分别验证直达、拒绝连接和超时。测量启动页自身的国内可用性及两端游戏可用性。单次 HTTP 200 不能证明能开局。

启动页只读一次 12 字节主站静态标记，不发送账号信息。检查成功再导航到主站，失败或等待 4.5 秒则切换到本地存档的备用版。可离线用的挑战和工坊片段会保留。榜单、在线广场和临时提取码依赖主站，失败时保留重试。入口自身不可达，或检测通过后主站在收到第一段页面前失联，都无法保证切换。

## First-visit launcher trial

Build with `node launcher/build.mjs`, then run `node tests/launcher.cjs`. Publish just `launcher/dist/` on a separate static host. Deploy the main build first so its public marker and response headers are available. Never overwrite either game with the launcher.

Each visit checks a fixed public file once, without credentials. A failed check or a 4.5-second timeout selects the static backup. Online-only links remain on the launcher for retry. The entry must itself be reachable. A successful check cannot guarantee that the next navigation will succeed.
