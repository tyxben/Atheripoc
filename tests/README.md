# 本地验证

在项目根目录使用 Node.js 22 和 Playwright。游戏只读取本机 HTML。测试使用隔离的浏览器上下文，禁用网络，不读取玩家实际存档。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node cloudflare/build.mjs
node cloudflare/guard.test.mjs
node tests/free.cjs
node tests/ranked.cjs
node tests/events.cjs
node tests/game.cjs
node tests/balance.cjs
node tests/desk.cjs
node tests/food.cjs
node tests/ammo.cjs
node tests/apology.cjs
node tests/tabs.cjs
node tests/sharing.cjs
node tests/forge.cjs
node tests/weapons.cjs
node tests/portraits.cjs
node tests/bosses.cjs
node tests/garage.cjs
node tests/soak.cjs
```

已安装 Chrome 时可跳过下载浏览器，用 `CHROME_CHANNEL=chrome node cloudflare/build.mjs
node cloudflare/guard.test.mjs
node tests/free.cjs
node tests/ranked.cjs
node tests/events.cjs
node tests/game.cjs` 指定浏览器。连续测试也支持同一环境变量。

- `game.cjs` 在四种视口模拟原版十二连战，检查首通奖励、重开、刷新、受限存储、炸弹伤害、政策中断、单挑和二创隔离，也对照游戏、示例包与 LICENSE 的许可文本。
- `apology.cjs` 检查公开致歉、内部通话、暂停、技能计时、致命一击、重玩和自定义结局。
- `sharing.cjs` 使用 Node.js 22.22 的内存 SQLite、本机 Worker 处理函数、两个独立玩家会话和一个离线会话。检查发布确认、失败重试、直接开打、原装备恢复、二创署名、下载导入和容量上限。联机请求由测试拦截，不写入线上服务。
- `weapons.cjs` 用两个独立浏览器会话检查五件套装、像素画板、单把导出、接力编辑、错误文件、保存和武器数值限制。
- `bosses.cjs` 覆盖十二关的三档狂暴阈值、预警和命中、清屏、激光避让、限区、封号、延迟、残血反击和横竖屏切换。
- `soak.cjs` 用六种视口各跑 18 局，轮换三档难度和四种主武器，模拟移动、换局、暂停、糊脸和王炸。检查状态边界、重复发奖、回放解码和无法结算等问题。模拟按游戏时间推进，不能替代真机性能测试。
- 在 cloudflare 目录运行 `node build.mjs` 以及 `node test.mjs`，验证接口数据和模拟的 GitHub 文件更新。测试不需要密钥，也不会写入远程仓库。


新增的 tabs.cjs 检查跨标签存档、冲突提示、最高分、导入条目、附件选择及导出的 JSON。sharing.cjs 还覆盖审核可见性、举报、下架、撤回、只读模式、限流重试、响应丢失和跨局返回。

bosses.cjs 对三种难度、十二关逐对比较本体和含护盾总血量、基础弹速倍率（各弹型另有速度修正）、首次开火、齐射间隔、首次施策、政策冷却、反击预警与反击间隔。

座驾测试覆盖试射、取消、保存、存储受限、触控、暂停换装及战斗中切换八款座驾，核对换装前后战况一致。

desk.cjs 检查封号邮件、滑动、战报保存、结局选择、好友链接和二创恢复。运行 python3 tests/duel-qr.py 复核内嵌的单挑二维码，需要 qrcode 包。
