# Fire the Boss!

[Offline beta · v0.1.0-beta.6](RELEASE.md) · [Feedback](FEEDBACK.md)

> Your account has been suspended. Your subscription is in excellent standing.

A one-player arcade shooter set inside **Atheripoc**, a fictional AI company. Work your way up the org chart, one executive at a time. Your guns fire automatically. The company has ten different ways to make you wish they still did.

![Fire the Boss! title screen with the founding executive and the board](screenshots/title.png)

**Play locally.** Download the English release, unzip it and open [index.html](index.html) in a browser. Pick **Boss Rush** for the full run or **Bosses** to practice one fight. No install, account or connection required. The HTML file contains the game, art, sounds and editors.

**Fiction notice.** This is an independent satire of the AI industry. The characters, conversations, company announcements and in-game events are fictional. Any resemblance between the invented dialogue or scenes and actual private conversations or incidents is purely coincidental. No dialogue is presented as a quotation from a real person. No AI company sponsors or endorses this game.

## Garage

Open **Garage** from the title screen or while paused. Pick a gun to preview all eight rides, then choose one and press **Equip**. Close the panel to cancel. Press **V** during play to cycle through them. The Rail Gun is the default. Choose Jet for the original look.

![Eight rides in the Garage](screenshots/garage.png)

Rides are cosmetic. Previewing a gun does not equip it. Damage, speed, hitboxes and unlocks stay the same. Your browser remembers your choice when local storage is available. Replays use your local ride. Weapon kits and challenges do not include rides.

## Your first minute

Slide under the boss to aim. Keep an eye on the warning above the stage. A red column gives you time to move. A policy takes effect when the countdown ends, wherever you are.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | Mouse, A / D or arrow keys | Drag across the playfield |
| Switch weapon | 1–4, mouse wheel or click | Tap a weapon |
| Clear bullets | Space | Tap **Pulse** |
| Splat the boss | E at 100 charge | Tap the lit 💩 button |
| Pause | P or Esc | Tap the pause icon |

The **Twin** fires straight up. **Spread** shreds orange press releases. The **Beam** does double damage to shield drones. The **Seeker** follows a target while you concentrate on staying alive.

Let a bullet skim past your ride to shave half a second off Pulse. String grazes together within 1.6 seconds to raise the bonus from 50 to 250 points per bullet. Getting hit breaks the streak.

![Dodge the barrage and line up your shots](screenshots/gameplay.png)

## Read the fine print

| Policy | What happens | What to do |
| --- | --- | --- |
| Ban | Guns and specials go offline | Stay alive until the timer expires |
| Nerf | Your weapon becomes a one-damage peashooter | Line up the next shot and wait for your gun to return |
| Rate Limit | You get one shot every 0.7 seconds | Make each shot count |
| Auto-Bill | You lose charge and cannot earn more | Spend it before the policy lands |
| Fine Print | Each hit is capped at three damage | Save your Splat for later |

Pulse clears bullets and hostile lasers. It cannot cancel a policy. The other five policies are in [Boss Files](screenshots/bosses.png).

Each boss has more health and a faster attack cycle than the last. The first policy arrives sooner, and the window between rage waves shrinks. The boss gallery shows base HP on hover.

**Normal** gives you six hearts and heals one after each stage. **Hard** starts you with five, speeds up the barrage and adds a targeting laser at half health. **Hell** starts you with four hearts and lasers from the first wave. All three modes restore one heart between fights, up to the starting limit. Each difficulty has its own local record.

**An orange health bar means the boss is firing faster.** Move out when the orange arrows point away from each other. Watch for a second row before you turn back. Starting on stage five, green arrows point into a gap in the next wall of shots. Regular bullets can still cross that gap. Pulse and Splat can cancel a wave during its warning.

Bosses rage at 50% health on Normal, 60% on Hard and 65% on Hell. Grant and Dally start ten percentage points earlier on each setting.

<details>
<summary>Final boss and first-clear reward · spoilers</summary>

At 18% health the founder asks for airtime. Bullets and policy timers freeze during the statement. Let it play or advance with a tap, Enter or Space. The second time through, listen for the edit.

If Dally survives the hit, he follows the apology with a three-shot burst aimed at your ride. Have an escape route ready when the mic cuts out.

![A private production note goes out over a live microphone](screenshots/live-mic.png)

Clear all twelve stages in one unmodded Boss Rush on any difficulty. Future unmodded runs start with one **Golden Poo Bomb**. Press **F** or tap the crown. It clears the screen, hits the shields and deals 520 base damage without spending your regular Splat charge. Policies still apply. Save it for the last stage if you like.

The unlock lives in this browser. Practice, mods and community duels do not grant or spend it.

</details>

## Share a single weapon

Open **Arcade Hub → Weapons**, select a saved weapon and choose **Create & share**. Give it a name, draw its ammo and icon, and tune the firing interval and damage. Splat keeps its fixed stats. Save a local copy before playing. On hosts accepting submissions, choose **Submit**. Other players can see it after approval. Use **My submissions and withdrawal** to check its status or withdraw.

- **Equip & play** starts a separate rush on your selected difficulty. Return to the menu to restore your gear and mod. This run cannot set a local record, earn or spend the golden bomb.
- **Remix** opens a copy. Publishing it credits the previous creator and weapon. The original remains unchanged.
- **Export kit** saves this weapon’s art and settings together. A friend can choose **Import weapon** to play or remix it offline. Local storage holds up to 12 copies.

![Two test players sharing a weapon and a remix](screenshots/weapons.png)

## Give a friend a terrible day

1. Pick **Remix** after a run, or open **Arcade Hub → Create**. Choose a boss, a difficulty and two alternating policies. Try **Reversal** followed by **Geo-Lock**.
2. Hit **Test**. If you like the result, export a challenge. Choose local or original sources for mod settings and art separately. Select images individually. Your last replay is optional. All attachments start off.
3. Send the JSON file to a friend. They can use **Arcade Hub → Challenges → Import challenge** to play it, watch the replay or make another version.

**Make a shooting star.** Open **Loadout**, select **Spread** and choose **Try One Star**. In **Pixel editor**, pick blue, drag a tail behind the star and tap **Use** to see it fly. Edit the icon separately. **Export skin** saves the name, ammo, icon, scale and rotation of this weapon. A friend can use **Import skin** to keep drawing.

Try [Cashback](skins/1.json), [One Star](skins/2.json), [Offline](skins/3.json), [Past Due](skins/4.json) or [Plunger](skins/5.json). Save to equip your changes. Images are processed locally.

![Five editable weapon skins and a firing preview](screenshots/loadout.png)

**Tune a weapon.** In **Mod Lab**, choose a weapon and click **Try preset**, or import [the full set](mods/weapons.json). Change damage and the interval between shots. Splat only accepts a new name. **Export gun** saves just the selected weapon settings. **Export JSON** saves the full draft. Mod runs do not set records.

**Mod Lab** edits the officers themselves. Import [Trial Ends Today](mods/trial.json), change the opening line, then play the first stage. A Mod Lab export includes names and settings. Use Weapons for a single weapon or attach both to a challenge in Arcade Hub to include a stage.

![Editing a challenge in Mod Lab](screenshots/mod-lab.png)

## Privacy and hosting

The standalone file makes no network requests. Scores, unlocks and saved settings stay in browser storage. Replays are simplified game snapshots of up to 200 seconds. They do not capture your screen, camera or microphone.

An optional [Cloudflare service](cloudflare/README.md) adds public weapons, challenges and scores. Automatic posting starts off. If you enable it, each completed run can publish your nickname and results. A host may also mirror scores to GitHub, where history can persist. Use a pseudonym. Only share material you have permission to distribute.

## For makers

- [Mod format and JavaScript API](MODDING.md)
- [Browser tests](tests/README.md)
- [Worker setup and mock GitHub tests](cloudflare/README.md)

When reporting a bug, include the browser, screen size, difficulty, boss, active policy and steps to reproduce it. Remove private names and images from test files first.

## License

Original code, built-in art, dialogue and documentation are source-available under the [MIT + NO CLAUDE License 1.0](LICENSE), identified as `LicenseRef-MITNC-1.0`. Section 2 contains exclusions and redistribution conditions. Keep the license and copyright notice with copies and derivatives. Player-supplied artwork and other third-party material remain subject to their own rights and permissions.
