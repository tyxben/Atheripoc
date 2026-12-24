# Modding Fire the Boss!

Open **Mod Lab**, load the [sample](mods/trial.json) and use **Apply mod**. The lab edits a draft. Cancel discards the draft. Export before replacing a mod you want to keep.


**Change a boss portrait.** In Mod Lab, choose one of the 12 bosses and select **Add portrait**. Pick a still PNG, JPG or WebP up to 8 MB, 24 megapixels and 8192 pixels per side. Drag and zoom to preview the crop. Choose **Use portrait**, repeat for other bosses, then **Apply mod**. A ◆ marks each replacement. **Restore** only resets the selected portrait.

The browser compresses and saves portraits locally for Boss Files, battles and your own replay. Basic links, mod JSON and scorecards omit this art. In Mod Lab choose **Gallery** and select the portrait or skill icon to include it in a challenge. Both require review for public listing. A challenge includes artwork only for its own stage. **Share settings** supports a full 12-stage set via a 72-hour link. Only share images you have permission to use. Keep the original files if you plan to reset the mod or replace it.

## A small first mod

Save this block as a UTF-8 JSON file and import it from Mod Lab.

```json
{
  "version": 1,
  "title": "No More Meetings",
  "bosses": {
    "1": {
      "name": "Pat",
      "role": "Operations",
      "hp": 700,
      "intro": "This could have been a bullet.",
      "hit": "Can we take this offline?",
      "defeat": "I’ll cancel the recurring invite.",
      "policies": ["delay", "fee"]
    }
  },
  "weapons": { "1": { "name": "ReplyAll", "damage": 7, "interval": 0.09 } },
  "duration": { "delay": 2.5 }
}
```

Each pack starts from the original data. Unknown keys are rejected. Mod Lab accepts up to 128 KiB of configuration or 768 KiB for a file including sound attachments. Use single-line text without angle brackets or control characters. Lengths are counted in JavaScript string units.

| Field | Accepted values |
| --- | --- |
| `version`, `title`, `author` | Version 1 and a title are required. Title and optional author each allow 24 characters. |
| `bosses` | Keys "1" through "12". Each entry is a partial update. |
| `name`, `role`, `hp`, `color` | 14 characters, 12 characters, integer 100–5000, HTML color such as #70FFF0. |
| `intro`, `hit`, `panic`, `policyQuote`, `defeat` | Up to 60 characters per line. A custom defeat for boss 12 replaces the scripted apology. |
| `policies` | An ordered loop of 1–10 IDs from the list below. |
| `weapons` | Slots "1"–"4" accept a name (8 characters), integer damage (1–100) and firing interval (0.04–2 seconds). Slot "5" accepts a name only. |
| `duration` | A policy ID mapped to 0.5–8 seconds. Applies to every stage using that policy. |
| `notice` | Exports carry the game license. If present, it must match the embedded text. |

The IDs are `filter` (Filter), `quota` (Rate Limit), `ban` (Ban), `lite` (Nerf), `fee` (Auto-Bill), `reverse` (Reversal), `cap` (Fine Print), `delay` (Review), `bundle` (Bundle) and `zone` (Geo-Lock).

## Remix one gun

Import [all five presets](mods/weapons.json) in Mod Lab or start with a fresh copy of one slot. Slots 1–4 support damage and firing interval. Slot 5 is name only.

```js
const preset = Atheripoc.weaponExample(4);
preset.weapons[4].damage = 28;
preset.weapons[4].interval = 0.5;
Atheripoc.apply(preset, { persist: false });
```

Use **Import skin** in Loadout for [skin files](skins/4.json). Each file has `kind` set to `weapon-skin`, `version` 1, a `slot` from 1 to 5, a `name`, `ammo`, `icon` and the license `notice`. Each image is null or has `src`, `size` and `angle`. Export from the game to preserve embedded PNG or WebP images and the notice. Files are limited to 256 KB and images to 320 pixels on the longest side. Using a photo in the pixel editor converts it to a 12 × 12 sprite when you press **Use**.

## Optional gameplay fields

[Import an example](mods/forge.json). All fields below are optional additions to version 1. Omitting them keeps original behavior. Custom fights and gallery challenges run the first two chosen policies in a loop. Applied full mods retain their policy lists.

| Field | Accepted values |
| --- | --- |
| `weapons[n].effect` or standalone weapon `effect` | `pierce`, `blast`, `burn` on slots 1–4. `split`, `bounce` on 1, 2 and 4 only. One effect at a time. |
| `bosses[n].pattern` | `fan`, `spiral`, `cross`, `rain`. Replaces ordinary volleys while shields are down. |
| `bosses[n].skill` | `name` (1–16 characters), `seconds` (0.5–8), `extra` (none, drain, heal, pulse, salvo), optional `quote` (1–60). Triggers with the first policy in the sequence. |
| `drops` | `every` is an integer from 4 to 20 seconds. `items` contains 1–6 distinct kinds. The first item spawns after 1.25 seconds. |
| `drops.items[]` | `kind` (heart, shield, rapid, charge, appeal, power), `price` (free, fuel, pulse), optional `name` (1–14). Rapid and power require `seconds` (1–8). Other items take no duration. |

The fuel cost removes up to 20 charge. Pulse sets a minimum cooldown of 5 seconds. A shield absorbs one hit. Appeal cancels a warning or active policy and buys at least four seconds. Drops reset at stage boundaries. The challenge fragment contains at most 2,600 bytes of UTF-8 JSON before Base64URL encoding. It is readable by the recipient. Local images are excluded. The game never runs uploaded scripts.

## Browser API

With the title screen open and the editors closed, try this in a development console.

```js
const game = window.Atheripoc;
const pack = game.example();
game.validate(pack);
game.apply(pack, { persist: false });
const unsubscribe = game.on("stage", snapshot => console.log(snapshot.stage));
// Call unsubscribe() when finished. Return to the menu before resetting.
```

`current()` returns a copy of the active pack or null. `defaults()` returns the base data with zero-based arrays. `snapshot()` reports state, mod, stage, practice, boss, hp, maxHp, weapon, weaponName, lives, score, charge and policy. Stage and weapon IDs start at 1. Events are `mod`, `stage`, `policy`, `clear` and `finish`. Call `reset()` to restore the original game. Share JSON files instead of executable scripts.

Challenges are a separate format. Import those in Arcade Hub. The English edition allows longer dialogue than the original language edition. Keep the game, pack and service on matching editions when sharing.

## Sound attachments

Opt-in Mod Lab JSON exports can include top-level `clips`. Keys are `gun1` through `gun5` or a stage and policy such as `boss1.ban`. Values are Base64 mono 16 kHz IMA ADPCM, initial predictor and step index zero, low nibble first. Limit each shot to 8,000 bytes and each voice to 32,000 bytes. Combined encoded text is limited to 655,360 characters. Use Mod Lab for import. The public scripting API only takes configurations without audio. Gallery weapons permit one matching shot. Challenges permit the five shots and the chosen two policies of that stage.
