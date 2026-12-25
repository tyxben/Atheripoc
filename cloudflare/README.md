# 可选共创服务 · v0.1.0

直接打开游戏文件可离线玩。构建出的网页使用同源联机接口。运行 node build.mjs 会同时构建中文首页和 /en/ 英文页。site.mjs 用同一个 Worker 提供两个版本。DB 和 DB_EN 分别存放中文和英文共创作品，两库各执行一次 schema.sql。PLAYERS 绑定共享玩家库，在该库执行一次 players.sql。请单独保护玩家库与凭证。

## 网页按需加载

在仓库根目录执行 `node cloudflare/build.mjs`。中英文共用 `cloudflare/stages.mjs`。发布时请同步整个 `cloudflare/.build/public` 目录，保留 `_headers`。编辑器、广场工具和战报绘制仅在打开后执行，浏览器可提前缓存对应的静态文件。仅 `parts/` 和 `en/parts/` 下按内容命名的静态资源使用长期缓存。普通开局不调用接口，分包也不占用数据库读写额度，社区数据继续走原有预算保护。

加载界面随首段 HTML 一起到达。网络较慢时，点「加载完直接开局」可预约普通局，再点一次或切到后台取消。带有网址片段的好友挑战、榜单等链接保留原入口。只有中英文静态首页使用 120 秒短缓存，需要立即查看更新时可刷新。此流程不额外调用游戏接口。

正式域名 `play.coordbound.com` 默认只加载主站。若已收到首屏脚本但游戏未就绪，页面会在导航开始约 10 秒后切换到 GitHub Pages 同语言备用站。很晚才收到首段时至少留 2 秒，后台标签回到前台时才检查。游戏就绪即取消计时。备用站独立保存进度，需联网的榜单、限时分享码等链接会保留在主站供重试。跳转不携带查询参数，只保留支持的本地挑战或工坊片段。

主站就绪后注册静态 `/entry-sw.js`。在支持且已激活的浏览器上，回访中英文首页时如果请求失败、返回 5xx 或等待响应头达到 10 秒，浏览器会使用相同的切换规则。它不拦截游戏接口，也不预先探测备用站。首次访问完全连不上主站时，浏览器尚无切换代码。请与首页一起部署此文件。运行 `node tests/failover.cjs` 在本地验证两种语言的切换、正常访问和接口隔离。

正式版在本地安装 esbuild 0.28.2 后，从仓库根目录执行 `ARCADE_MINIFY=1 node cloudflare/build.mjs` 压缩主程序。常规构建仍可不安装 esbuild。安装 Playwright 的 Chromium 和 WebKit 后，运行 `node tests/first-paint.cjs` 测试分段下载、统计脚本延迟、缓存和触屏操作。将开局按钮可用时间与整页 load 事件分开测量。

游戏就绪 2.5 秒后，前台页面会检查帧间隔和浏览器空闲时间。每次只以低优先级下载一个当前语言的静态分包，完成后至少间隔 3 秒，最多 3 个。普通对局运行平稳时优先缓存战报。这个流程不请求录音、投稿、个人资料、广场列表和榜单。开启省流量、检测到弱网或掉帧、出现额度告警或正在冲榜时会跳过预加载。下载失败后本页停止自动尝试，手动打开仍走正常加载流程。浏览器禁用或清理缓存时可能需要重新下载。

运行 `node tests/stages.cjs` 和 `node tests/warmup.cjs` 检查两种语言的分包、慢网、失败重试和列表分批显示。离线游戏仍可直接打开单个 HTML 文件。

## 本机演练

在本目录用 Node.js 22.22 或兼容版本运行。先执行本地测试，再用 Wrangler 在本机创建隔离数据。以下命令不会部署游戏。

~~~sh
node build.mjs
node test.mjs
node site.test.mjs
node ../tests/sharing.cjs
npx wrangler@4.176.2 d1 execute atheripoc-players --local --file=players.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade --local --file=schema.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade-en --local --file=schema.sql
npx wrangler@4.176.2 dev --local --ip 127.0.0.1 --port 8787 --var SUBMISSIONS:review --var REVIEW_CONTACT:test-only
~~~

浏览器访问 http://127.0.0.1:8787/ 。另开浏览器测试投稿、审批、试玩、改编、举报和撤回。运行浏览器测试需安装 [Playwright](../tests/README.md)。使用临时测试图片，不录入真实个人信息。勿提交 .build、.wrangler、.dev.vars、数据库导出或令牌。

## 审核值班

管理员在受限 D1 控制台操作。本地可在另一终端用 npx wrangler@4.176.2 d1 execute atheripoc-arcade --local --command="SQL" 逐条演练。下面是不同操作的独立示例，先核对数据库、类别和编号，切勿整段执行。

~~~sql
-- 查待审及被举报项目
SELECT kind,item_id,status,flagged FROM moderation
 WHERE status='pending' OR flagged=1 ORDER BY flagged DESC,item_id DESC;
-- 用只读工具查看单件完整 JSON 和缩略图。武器请将 cards 换成 weapons
SELECT summary,body FROM cards WHERE id=42;
-- 批准。驳回举报后恢复也用这条
UPDATE moderation SET status='approved',flagged=0 WHERE kind='cards' AND item_id=42;
-- 立即下架，保留复核材料
UPDATE moderation SET status='hidden' WHERE kind='cards' AND item_id=42;
-- 确认违规或拒稿后删除正文和缩略图。触发器自动清除审核记录
DELETE FROM cards WHERE id=42;
~~~

检查昵称、来源、台词、图片、缩略图、回放和授权。待审与下架内容不会出现在列表和详情接口。首次举报标记复核、停止精选和声音下载。分流发布时，3 名非作者玩家分别举报后转回待审。游戏仅展示已批准的最新 30 件，每类各保留最新 100 件已批准作品、100 件待审和 100 件下架作品，按投稿编号淘汰。旧库执行 schema.sql 后历史作品转为待审，没有自助撤回凭证，需管理员处理。关注数据库体积，及时清理拒稿和过期材料。

投稿公开后允许其他人下载、使用与二创。联机投稿必须使用当前玩家的昵称。改编来源由投稿人提供。挑战包上限 1.7 MB，武器包上限 256 KiB。撤回凭证只保存在当前站点的浏览器中，数据库保存凭证摘要。可在「我的投稿与撤回」查看状态及删除投稿。丢失凭证请联系站点管理员。已下载的副本、备份、他人二创和 Git 历史不会随撤回自动清除。备份恢复后需重新执行期间的删除请求。

## 受限试运行与停用

1. 为测试站创建独立 D1 和私有访问入口，先用访问控制限定邀请名单。将 wrangler.toml 中的全零数据库 ID 替换为测试库 ID，保留 DB 绑定。在受控环境备份旧库，再执行 schema.sql，检查表、索引和触发器。先用只读模式验证路由与拒绝匿名访问。
2. 配置真实、有人值守的公开联系渠道 REVIEW_CONTACT，明确举报、撤稿、隐私请求和备份保留期限。设置 SUBMISSIONS 为 review 后才允许作品和战绩写入。紧急时改回 closed 并使配置生效。核对 /api/info 的 open 为 false，投稿返回 503。举报、状态、撤回仍可用。如需全站停用，请关闭访问入口。
3. 投稿、举报和状态查询合计按来源地址每分钟限 12 次。开局、身份和战绩请求各自限流。使用真实测试设备验证 429、断网重试、不同玩家、审核、删除与容量。检查 [Workers 限额](https://developers.cloudflare.com/workers/platform/limits/) 和 [D1 限额](https://developers.cloudflare.com/d1/platform/limits/)，留意接近上限的图包、缩略图和备份。按实测调整开放范围。
4. 发布变更前做独立备份并在新库恢复验证。回滚时先关闭写入，用匹配版本的 Worker 和数据库重新核对列表、详情、撤回及权限，再切换入口。不要将无审核功能的旧 Worker 直接接入新库。源码模板不含线上数据库编号或私密配置。

本机备份和恢复演练使用空的恢复目录。备份含用户内容，请放在仓库外并限制访问。

~~~sh
npx wrangler@4.176.2 d1 export atheripoc-arcade --local --output=../../../local-backup.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade --local --persist-to ../../../restore-test --file=../../../local-backup.sql
~~~


## 共享排行榜

在站点配置中设置 Turnstile 公钥 TURN_KEY，在 Wrangler 中保存密钥 TURN_SECRET。允许主站域名。每个网络每小时认领或恢复身份超过三次，需要通过验证。未配置验证时，后续尝试会被限流。每天两次提交的限制覆盖所有榜单。仅待复核成绩会保留回放。用 PLAYERS 中的 scores.status 和 replays.score_id 复核。将 review 改成 ok 或 hidden 会清掉回放。旧 runs 表和 GitHub 镜像不接收 beta.7 战绩。构建两个语言版本后，在双语项目根目录执行 node cloudflare/ranking.test.mjs。

## 免费版保护

普通局不请求 API。冲榜须在开局前打开开关。旧站升级前在共享 PLAYERS 库执行一次 guard.sql，新站 players.sql 已包含。保留 WRITE_BUDGET，设为 "0" 停止新写入，保留撤回、举报、退出。开局、成绩、作品和身份操作分别预留 8、18、20、24 单位，每个 UTC 日中英文共享 60000 单位，75% 提醒。单位是保守估算，实际额度以 Cloudflare 为准。匿名榜和公开摘要最多缓存 60 秒，个人资料和完整作品绕过缓存。构建后执行 node guard.test.mjs 和 node ../tests/free.cjs。

旧版每日一次的 PLAYERS 库先保存恢复点，再将 two-scores.sql 作为完整文件执行一次，随后更新站点。已有 slot 字段时跳过此迁移。新安装直接使用 players.sql。中英文每天共用两次提交机会。

### 双语共享的读取保护

中英文共用 PLAYERS 库并沿用每分钟限流。在启动新版前对该库执行最新的 guard.sql，可重复执行。设置 READ_BUDGET（默认 40000）和 WRITE_BUDGET（默认 60000）。缺失、值非法或设为 0 时会停用对应的受保护操作。两项额度均在北京时间 08:00 重置。玩家提交次数仍在北京时间 00:00 重置。

- GET 未命中公开缓存时才消耗读取名额。每个 Worker 实例一次最多预留 8 个，避免每次访问都写一次计数。实例回收时未用余额作废，额度可能提前用完。读取额度耗尽后仍可返回有效的公开缓存。个性化数据不走共享缓存。
- 写入独立计量，按操作预留估算单位。举报、撤回、投稿状态查询、退出仍受限流，保留处理通道。读保护不会关停这些操作。
- 两项数字都是应用预算。命中缓存、被拒绝和超出限额的 API 调用仍可能计入 Worker 请求。每次读取预留会使用 D1，查询的行数各不相同。该机制不能限制付费账户总账单。保持 Free 套餐，不启用按量计费服务。普通单机游戏由静态资源直接提供。

### 同域切换

中文首页 / 和英文首页 /en/ 共用登录 Cookie、排行榜、冲榜次数和通关进度。文字校验规则不同，二创配置和头像按语言分别保存。武器外观与装备库在同一浏览器内共用。中文广场使用 /api/cards 和 /api/weapons，英文广场使用 /en/api/cards 和 /en/api/weapons。两种语言的公开缓存和撤回凭证分别存放，审核时请选对应的作品库。

## 音频投稿和审核

模板默认关闭。运行中英文网站时，在主站 Worker 同时设置 `COMMUNITY_AUDIO = "review"`、`SUBMISSIONS = "review"` 和有效的 `REVIEW_CONTACT` 才可用。单独将 `COMMUNITY_AUDIO` 改为 `closed` 可停止音频投稿与下载。读或写预算达到 75% 时暂停声音共享，音频请求返回 409。全局保护仍可返回 429 或 503。应用预算不等同于账单封顶，请保持免费方案。

声音随作品正文保存在原有审核队列中，只有带 `shareAudio: true` 的投稿能带 `clips`。原有武器及挑战请求大小上限不变。列表仅返回 `hasAudio` 标志。普通详情排除音频。按需请求 `GET /api/cards/编号/audio` 或 `GET /api/weapons/编号/audio`，英文路径加 `/en`。仅返回已通过且未被举报作品的声音，不走公共缓存。

审批前请在受控目录将单条正文 JSON 保存到本机，运行 `python3 cloudflare/review_audio.py body.json preview.html` 生成离线试听页。逐段核对声音、个人信息和授权，再按原审核流程操作。审核后移除私有文件。不要把待审音频提交到 GitHub。运行 `node cloudflare/build.mjs` 和 `node tests/clips.cjs` 可用模拟麦克风和临时数据库测试。

## 分流发布和好友链接

存量库分别在 DB、DB_EN 执行 `gallery-upgrade.sql`，在 PLAYERS 执行一次 `publication-quota.sql`。脚本可重复执行，不改旧作品的审核结果。新库的完整建表脚本已包含这些变更。迁移后在提供服务的 Worker 开启 `PUBLISH_POLICY = "mixed"`，仍需配置投稿开关、反馈渠道及音频开关。省略该项时全部投稿仍需审核，并关闭托管链接。

服务端校验正文，按 `stock.mjs` 还原内置图片并生成可信缩略图。仅自定义图片或声音进入人工审核。中英文广场每天合计限投 3 件，按北京时间零点重置。管理员累计下架 3 件作品后暂停该玩家在两边的投稿，恢复作品会减去对应次数。举报本身不算违规。

普通链接使用网址片段。托管链接使用 `POST /api/gifts` 创建，接收方主动请求 `GET /api/gifts/CODE`，发送方凭浏览器存根请求 `POST /api/gifts/revoke`。英文站的路径前加 /en。链接不要写入日志和公开缓存。持链接者 72 小时内可读取，每个广场最多 48 条。过期立即停止访问，每次成功创建回收一条过期记录，不开定时任务。应用读写预算任一达到 75% 或关闭音频共享后，暂停托管链接的创建和加载。普通链接和文件导出仍可用。在项目根目录运行 `node cloudflare/build.mjs` 和 `node tests/instant.cjs`，需安装 Playwright 和 Chrome。

自定义头像和技能图标通过顶层字段 `portraits` 和 `badges` 传输。单关挑战只接受当前关卡的图片，整套二创的托管链接支持 1 至 12 关。任一字段存在时均需人工审核后公开，请在后台逐张预览。列表只返回标记，不含图片本体。挑战包大小上限不变，带图的整套二创托管链接与挑战包共用 1.7 MB 上限。
