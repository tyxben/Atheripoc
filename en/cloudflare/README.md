# Optional arcade service · v0.1.0

The main release serves both languages from one origin. Use the top-level cloudflare directory and its build script for / and /en/. It shares one PLAYERS database and keeps gallery content in DB and DB_EN. The setup below is for a standalone English deployment.

The standalone file stays offline. The generated HTML talks to its own Worker. Each site uses a separate DB for its gallery. Both Workers must bind PLAYERS to the same D1 database. Apply players.sql to that database once. Keep login and recovery data private.

## On-demand web build

Run `node cloudflare/build.mjs` from the repository root. Both languages use the shared build helper in `cloudflare/stages.mjs`. Deploy the entire generated `.build/public` directory together. The editor, gallery and report renderer run only when opened. The browser can cache their static files in advance. Only content-addressed files under `parts/` and `en/parts/` get long cache lifetimes. Neither normal starts nor opening these files requires an API call. Community data still uses the existing budgeted API.

The first HTML chunk includes the loading screen. On a slow connection, Play when ready queues a normal run. Tap again to cancel. Hiding the tab cancels the request. Invitations and other URL fragments keep their own destination. Only the two public HTML documents use the short 120-second cache. A normal refresh picks up newer code. No new API calls are required.

On `play.coordbound.com`, the loading screen switches to the matching language on GitHub Pages after about 10 seconds if the game is still loading. A late first chunk gets at least two seconds. The timer stops once play is ready. The backup has separate local saves. Online links such as rankings and temporary invitations stay on the main site for retry. Only supported local challenge and workshop fragments carry over. Query strings stay private.

Deploy the generated `/entry-sw.js` with both pages. Once installed, the browser can also recover on subsequent visits from a failed homepage request, a 5xx response or a 10-second wait for response headers. Normal visits never probe the backup. API requests pass through untouched. A first visit that cannot reach the main site has no recovery code yet. Run `node tests/failover.cjs` to check both languages locally.

For the smaller release build, install esbuild 0.28.2 locally and run `ARCADE_MINIFY=1 node cloudflare/build.mjs` from the repository root. The standard build still works without esbuild. After installing both Chromium and WebKit for Playwright, run `node tests/first-paint.cjs` to test streamed HTML, delayed analytics, cached navigation and touch input on loopback. Check the time until the Play button responds separately from the browser load event.

Starting 2.5 seconds after the game is ready, a visible tab can warm up to three same-language files, one at a time at low priority. It checks frame timing and browser idle time first. Downloads are spaced at least three seconds apart. During stable ordinary combat it prioritizes the report. No audio, submissions, profiles, gallery listings or scores are fetched by this routine. Data saver, a reported slow connection, a budget warning or an active ranked run suppresses speculation. A failed transfer stops further automatic attempts for the page. Opening a tool still uses the normal loader. Browser cache policies may require another request.

Run `node tests/stages.cjs` and `node tests/warmup.cjs` to check both builds, slow downloads, retry and list batches. The standalone HTML games remain self-contained.

## Local rehearsal

Use Node.js 22.22 or compatible and [Playwright](../tests/README.md). Run these commands in this folder. They use local data and do not deploy the game.

~~~sh
node build.mjs
node test.mjs
node ../tests/sharing.cjs
npx wrangler@4.176.2 d1 execute atheripoc-players --local --file=players.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade-en --local --file=schema.sql
npx wrangler@4.176.2 dev --local --ip 127.0.0.1 --port 8787 --var SUBMISSIONS:review --var REVIEW_CONTACT:test-only
~~~

Open http://127.0.0.1:8787/ in two browser profiles. Test submissions, approval, play, remix, reports and withdrawal with synthetic data. Keep .build, .wrangler, .dev.vars, database dumps and secrets private.

## Review desk

Use a restricted D1 console. For local rehearsals run npx wrangler@4.176.2 d1 execute atheripoc-arcade-en --local --command="SQL" in a second terminal. These are separate examples. Check the database, kind and ID before each action. Never execute the entire block at once.

~~~sql
-- Queue and reports
SELECT kind,item_id,status,flagged FROM moderation
 WHERE status='pending' OR flagged=1 ORDER BY flagged DESC,item_id DESC;
-- Inspect JSON and preview in a read-only viewer. Replace cards with weapons for kits
SELECT summary,body FROM cards WHERE id=42;
-- Approve or restore after review
UPDATE moderation SET status='approved',flagged=0 WHERE kind='cards' AND item_id=42;
-- Take down immediately for review
UPDATE moderation SET status='hidden' WHERE kind='cards' AND item_id=42;
-- Reject or permanently delete. A trigger removes the moderation record
DELETE FROM cards WHERE id=42;
~~~

Review names, credits, dialogue, images, previews, replays and permissions. Both list and detail endpoints hide pending and removed entries. The first report flags the entry and stops picks and sound downloads. With mixed publication, three distinct players other than the owner move the item back to pending. Each category lists the newest 30 approved items and retains up to 100 entries per state by submission ID. Applying schema.sql to a legacy database queues old items for review. Only an operator can remove legacy items without withdrawal keys. Monitor storage and clear rejected items promptly.

Approval allows download, use and remix. Nicknames and credits are unverified. Challenges allow 1.7 MB and weapons 256 KiB. The browser stores a private withdrawal key per item. The server stores its digest. Check status or withdraw under My submissions and withdrawal. Lost keys require operator assistance. Removal cannot recall downloads, remixes, backups or Git history. Reapply recent removal requests after restoring a backup.

## Restricted staging and shutdown

1. Create a separate staging D1 and restrict the site to invitees. Replace the placeholder database ID in wrangler.toml and keep the DB binding. Back up existing data before applying schema.sql. Check indexes, triggers, read-only behavior and access controls before testing submissions.
2. Set REVIEW_CONTACT to a monitored public channel. Establish a policy for reports, privacy requests and backup retention. Set SUBMISSIONS to review to allow submissions and scores. To stop intake, apply closed again, confirm open is false at /api/info and check new submissions return 503. Reporting, status and withdrawal stay available. Close the access route for a full shutdown.
3. Gallery requests share a POST limit of 12 per minute per source address. Session, run and score endpoints are limited separately. Verify 429 responses, retries, cross-device play, removals and realistic traffic. Monitor [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) with large attachments.
4. Back up before changes. Restore to an isolated database. For rollback, close writes, validate a matching Worker and database, verify visibility and withdrawal, then switch routes. Older Workers without review controls could expose the queue. The template omits live database IDs and private configuration.

Use an empty recovery directory for a local drill. Keep backups outside the repository and restrict access.

~~~sh
npx wrangler@4.176.2 d1 export atheripoc-arcade-en --local --output=../../../local-backup.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade-en --local --persist-to ../../../restore-test --file=../../../local-backup.sql
~~~


## Shared leaderboard

Set TURN_KEY to your Turnstile site key and store TURN_SECRET using Wrangler secrets for each Worker. Allow both hostnames. After three claim or recovery attempts per network per hour the server requires a challenge. Without those settings additional attempts are blocked. The two daily submissions are shared across all boards. Only review entries keep a replay. Review scores.status and replays.score_id in PLAYERS. Moving review to ok or hidden clears the replay. The legacy runs table and optional GitHub mirror do not receive beta.7 scores. Build both language sites before running node cloudflare/ranking.test.mjs from the bilingual project root.

## Free plan safeguards

Enable Ranked before starting. Local runs make no API calls. Apply guard.sql once to the shared PLAYERS database before upgrading existing sites. New installations include it in players.sql. Keep WRITE_BUDGET on both sites. Set it to "0" to block new entries. Reserve 8 units per start, 18 per score, 20 per creation and 24 per profile action. Both languages share 60,000 units per UTC day. These are estimates, not a Cloudflare meter. A warning appears at 75%. Public summaries and anonymous standings are cached at the edge for up to 60 seconds. Personalized data and full works bypass that cache. Run node guard.test.mjs and node ../tests/free.cjs after building.

For an existing single-submission PLAYERS database, save a restore point and apply two-scores.sql **once** before deploying either site. Skip this migration if scores already has a slot column. Fresh installs use players.sql. Both languages share the two daily entries.

### Shared read protection

Apply the latest idempotent guard.sql to the shared PLAYERS database before updating either Worker. Keep READ_BUDGET (40000) and WRITE_BUDGET (60000) identical across both sites. Missing, invalid or zero settings disable the corresponding protected operations. Both budgets reset at 00:00 UTC. Player entries reset at midnight UTC+8.

Each GET that misses the public cache uses one read allocation. Each isolate reserves up to eight at a time to reduce counter writes. Unused reservations expire on eviction, so availability may end early. Valid public snapshots still work when the read budget runs out. Personalized responses stay out of the shared cache. Write costs are independent estimates. Reporting, withdrawal, receipt lookup and logout remain rate limited outside the write budget.

These counters do not cap a bill. Rejected requests and public cache hits can still count as Worker invocations. Allocating reads uses D1 and the rows scanned per query vary. Stay on Free. Local games load as static assets.

## Reviewing sounds

Audio sharing defaults to closed. Enable it with `COMMUNITY_AUDIO = "review"` alongside reviewed submissions and a valid review contact. Set it to `closed` to stop audio uploads and downloads. Either shared budget reaching 75% pauses audio with HTTP 409. Existing 429 and 503 protections and post size limits still apply. Application budgets are not a billing cap.

Submissions with `clips` require `shareAudio: true` and enter the existing moderation queue. Lists use `hasAudio` and normal details omit clips. Only an explicit GET to `/en/api/cards/ID/audio` or `/en/api/weapons/ID/audio` returns approved, unflagged audio on the bilingual site. The standalone deployment omits `/en`.

Before approval, privately save a single body JSON and run `python3 cloudflare/review_audio.py body.json preview.html` from the repository root. Check every clip for consent and personal information. Delete private copies after review. Never commit pending audio.

## Mixed publication and friend links

For an existing installation apply `gallery-upgrade.sql` separately to DB and DB_EN, and `publication-quota.sql` once to PLAYERS. These additions are idempotent. They do not change old review decisions. New installations already include them in the full schemas. Set `PUBLISH_POLICY = "mixed"` on the serving Worker after migration. The existing submission, contact and audio switches still apply. Omitting the policy keeps all new posts pending and turns off hosted links.

The Worker validates every payload, resolves known sprites from `stock.mjs` and builds trusted public thumbnails. Only custom artwork or audio requires review. Both galleries share three posts per player per UTC+8 day. Three moderator takedowns suspend publishing across both galleries. Restoring an entry removes its strike. Reports alone do not count as strikes.

Small links use a URL fragment. Hosted links use `POST /api/gifts`, an explicit `GET /api/gifts/CODE` and `POST /api/gifts/revoke` with the browser receipt. Add the /en prefix on the bilingual host for English. Keep these links out of caches and logs. Anyone with the code can load the work for 72 hours. Each gallery holds at most 48 records. Expired links stop working immediately. The next successful creation reclaims one expired record. No scheduled job is needed. At 75% of either application budget or when audio sharing is closed, hosted creation and loading stop. Exports and basic links still work. Run `node cloudflare/build.mjs` then `node tests/instant.cjs` at the project root with Playwright and Chrome.

Custom Boss art uses optional top-level `portraits` and `badges` maps. Challenge submissions and links only accept the selected stage. A hosted mod may carry stages 1 through 12. Both fields require manual review for listing. Check each image in the review tool before approving. Summaries use presence flags, never image bytes. Existing upload caps still apply to challenges. Hosted mods with art share the 1.7 MB challenge limit.
