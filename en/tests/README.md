# Browser checks

Run these commands from the directory containing index.html with Node.js 22 and Playwright. If Chrome is already installed, the tests can use it instead of downloading Chromium.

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

The scripts use isolated, offline browser contexts. Set CHROME_CHANNEL=chrome to force Chrome. The game suite checks the license, four window sizes, storage failures, unlocks and policy interactions. The apology suite checks both lines, pause, a lethal hit, repeat visits and a custom ending. The sharing test uses Node.js 22.22 with in-memory SQLite and the actual Worker handler. It intercepts browser requests to check two players, an offline import, publication consent, remixes, equipment restoration and storage limits. The weapon suite uses two browser contexts to check all five presets, pixel edits, sharing a single weapon, reimporting, invalid files, persistence and stat limits. The boss suite checks rage thresholds for all twelve fights, standing still versus dodging, clearing attacks, policy and laser timing, the final salvo and screen rotation. The soak suite simulates 108 runs across six viewports. It does not measure frame rates on physical phones.


The tabs suite checks shared saves, conflicts, high scores, imported cards, attachment previews and exported JSON. The sharing suite also checks review visibility, reports, removal, withdrawal, read-only mode, rate-limit recovery, a lost response and late acknowledgements.

The boss suite checks strictly increasing base and shield-inclusive HP, the base projectile speed multiplier (before pattern-specific adjustments), and strictly decreasing opening, wave, policy, warning and recovery timers across all 12 stages in all three modes.

Garage tests cover preview, cancel, persistence, blocked storage, pausing, touch input and switching all eight rides without changing combat state.

desk.cjs exercises the letter, touch movement, receipts, downloads, both decisions and restoration after a friend duel. Run python3 tests/duel-qr.py to check both sets of embedded codes (requires qrcode).
