# 可选共创服务 · v0.1.0-beta.6

离线版直接打开游戏，不用配服务。只有构建出的 .build/public/index.html 才会访问同源 API。发行包默认关闭投稿、GitHub 镜像、公开开发域名和预览网址。中英文站点分别使用自己的 Worker 和 D1 数据库。不要共用数据库、密钥或上线配置。

## 本机演练

在本目录用 Node.js 22.22 或兼容版本运行。先执行本地测试，再用 Wrangler 在本机创建隔离数据。以下命令不会部署游戏。

~~~sh
node build.mjs
node test.mjs
node ../tests/sharing.cjs
npx wrangler@4.176.2 d1 execute atheripoc-arcade --local --file=schema.sql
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

检查昵称、来源、台词、图片、缩略图、回放和授权。待审与下架内容不会出现在列表和详情接口。举报会标记复核，值班人员决定是否下架。游戏仅展示已批准的最新 30 件，每类各保留最新 100 件已批准作品、100 件待审和 100 件下架作品，按投稿编号淘汰。旧库执行 schema.sql 后历史作品转为待审，没有自助撤回凭证，需管理员处理。关注数据库体积，及时清理拒稿和过期材料。

投稿公开后允许其他人下载、使用与二创。昵称和署名由用户填写，未经验证。挑战包上限 1.7 MB，武器包上限 256 KiB。撤回凭证只保存在当前站点的浏览器中，数据库保存凭证摘要。可在「我的投稿与撤回」查看状态及删除投稿。丢失凭证请联系站点管理员。已下载的副本、备份、他人二创和 Git 历史不会随撤回自动清除。备份恢复后需重新执行期间的删除请求。

## 受限试运行与停用

1. 为测试站创建独立 D1 和私有访问入口，先用访问控制限定邀请名单。将 wrangler.toml 中的全零数据库 ID 替换为测试库 ID，保留 DB 绑定。在受控环境备份旧库，再执行 schema.sql，检查表、索引和触发器。先用只读模式验证路由与拒绝匿名访问。
2. 配置真实、有人值守的公开联系渠道 REVIEW_CONTACT，明确举报、撤稿、隐私请求和备份保留期限。设置 SUBMISSIONS 为 review 后才允许作品和战绩写入。紧急时改回 closed 并使配置生效。核对 /api/info 的 open 为 false，投稿返回 503。举报、状态、撤回仍可用。如需全站停用，请关闭访问入口。
3. 限流配置为每个来源地址每分钟 12 次 POST，涵盖举报和状态。使用真实测试设备验证 429、断网重试、不同玩家、审核、删除与容量。检查 [Workers 限额](https://developers.cloudflare.com/workers/platform/limits/) 和 [D1 限额](https://developers.cloudflare.com/d1/platform/limits/)，留意接近上限的图包、缩略图和备份。按实测调整开放范围。
4. 发布变更前做独立备份并在新库恢复验证。回滚时先关闭写入，用匹配版本的 Worker 和数据库重新核对列表、详情、撤回及权限，再切换入口。不要将无审核功能的旧 Worker 直接接入新库。此发行包没有线上实例或真实运营联系人。

本机备份和恢复演练使用空的恢复目录。备份含用户内容，请放在仓库外并限制访问。

~~~sh
npx wrangler@4.176.2 d1 export atheripoc-arcade --local --output=../../../local-backup.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade --local --persist-to ../../../restore-test --file=../../../local-backup.sql
~~~

## 战绩与 GitHub

战绩由玩家选择是否提交，自动提交默认关闭。娱乐榜从最近 100 局按模式和难度筛选，分数由客户端自报，昵称未经验证。战绩不经过作品审核。数据库最多保留 1,000 局，重试使用同一局标识去重。删除单条战绩请管理员核对 runs 的 id 后处理。

GITHUB_REPO 留空即可关闭同步。以后启用时，指定受控仓库 owner/repository，使用仅限目标仓库的 Contents 写入权限，把 GH_TOKEN 存入 Worker 的密钥管理。首次同步前默认分支上不应存在 PLAYERS.md，预建空文件会触发保护。定时任务每 15 分钟检查一次，按模式、难度、昵称统计局数和最高分，同组同名会合并。只写入有变化的战绩报告，图片和台词不写入。公开前告知玩家 Git 历史可长期保留。测试使用模拟接口。
