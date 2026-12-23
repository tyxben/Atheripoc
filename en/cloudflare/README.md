# Optional arcade service · v0.1.0-beta.6

The standalone HTML works offline. Only the generated .build/public/index.html enables same-origin requests. Submissions, GitHub mirroring, the public development domain and preview URLs start disabled. Keep the English Worker, D1 database and credentials separate from other editions.

## Local rehearsal

Use Node.js 22.22 or compatible and [Playwright](../tests/README.md). Run these commands in this folder. They use local data and do not deploy the game.

~~~sh
node build.mjs
node test.mjs
node ../tests/sharing.cjs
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

Review names, credits, dialogue, images, previews, replays and permissions. Both list and detail endpoints hide pending and removed entries. Reports flag an item for human review. Each category lists the newest 30 approved items and retains up to 100 entries per state by submission ID. Applying schema.sql to a legacy database queues old items for review. Only an operator can remove legacy items without withdrawal keys. Monitor storage and clear rejected items promptly.

Approval allows download, use and remix. Nicknames and credits are unverified. Challenges allow 1.7 MB and weapons 256 KiB. The browser stores a private withdrawal key per item. The server stores its digest. Check status or withdraw under My submissions and withdrawal. Lost keys require operator assistance. Removal cannot recall downloads, remixes, backups or Git history. Reapply recent removal requests after restoring a backup.

## Restricted staging and shutdown

1. Create a separate staging D1 and restrict the site to invitees. Replace the placeholder database ID in wrangler.toml and keep the DB binding. Back up existing data before applying schema.sql. Check indexes, triggers, read-only behavior and access controls before testing submissions.
2. Set REVIEW_CONTACT to a monitored public channel. Establish a policy for reports, privacy requests and backup retention. Set SUBMISSIONS to review to allow submissions and scores. To stop intake, apply closed again, confirm open is false at /api/info and check new submissions return 503. Reporting, status and withdrawal stay available. Close the access route for a full shutdown.
3. The POST rate limit is configured for 12 per minute per source address, including reports and status checks. Verify 429 responses, retries, cross-device play, removals and realistic traffic. Monitor [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) with large attachments.
4. Back up before changes. Restore to an isolated database. For rollback, close writes, validate a matching Worker and database, verify visibility and withdrawal, then switch routes. Older Workers without review controls could expose the queue. This release includes no live deployment or operator contact.

Use an empty recovery directory for a local drill. Keep backups outside the repository and restrict access.

~~~sh
npx wrangler@4.176.2 d1 export atheripoc-arcade-en --local --output=../../../local-backup.sql
npx wrangler@4.176.2 d1 execute atheripoc-arcade-en --local --persist-to ../../../restore-test --file=../../../local-backup.sql
~~~

## Scores and GitHub

Players can opt into automatic posting. Scores bypass content review. The leaderboard filters the latest 100 runs by mode and difficulty. Scores are self-reported and names are unverified. The database retains up to 1,000 runs and deduplicates retries by run ID. Operators can remove a score after verifying its runs table ID.

Keep GITHUB_REPO empty to disable mirroring. For an approved rollout, set it to owner/repository and store GH_TOKEN as a Worker secret with Contents write permission limited to that repository. Leave PLAYERS.md absent on the default branch. A pre-created empty file trips the overwrite guard. Every 15 minutes the scheduled task can aggregate best scores and run counts by mode, difficulty and nickname. Identical names in a group merge. Only changed reports are written. Images and dialogue stay out of the report. Tell players that Git history can persist. Local tests mock the GitHub API.
