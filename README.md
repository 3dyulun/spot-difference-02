[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

# Twinlight Atelier — Spot the Difference

A photorealistic spot-the-difference game set in everyday places. Twelve twin
pictures hang side by side in the atelier — a kitchen counter, a bathroom
shelf, a street market stall, a cosy living room, a bakery counter, a café
table, a cluttered desk, an old bookshop, a greenhouse bench, a barber shop,
a supermarket aisle and a vintage toy shop — and the right-hand twin is
never quite the same as the original. Each scene is one local photo; the differences are small
programmatic edits applied on canvas at exact coordinates, feathered so
their edges vanish. No audio files, no network: everything ships locally.

## How it plays

- Three modes: Classic against the scene clock, Blitz with one shared
  90-second clock rolling scene to scene for a running total, and Zen with
  no clock and no hearts. The Classic clock is tight by design: scenes
  under 3 stars get two minutes, scenes at 3 stars and up get half a
  minute, and every scene card shows its limit before you start.
- Click or tap a difference in either picture to ring it on both twins, with a
  sparkle burst, a score popup and a combo counter for finds in a row. A
  combo of five turns FEVER and doubles every find until a wrong click.
- The big counter always shows how many you have found and how many remain.
- Each of the twelve scenes hides 8 to 12 differences, drawn from a larger
  pool of 155 and shuffled every run, so a replay is a fresh hunt. The strip
  under the twins runs in a rising difficulty ramp, easiest first.
- The differences are deceptive on purpose: one jar in a row tinted, a
  spatula quietly gone, bananas a shade paler, a knob a touch dimmer. At a
  glance the twins look identical — only careful scanning gives them away.
  Hover for the magnifier.
- A third of every hunt is the hidden tier, buried in everyday patterns:
  one tile in the backsplash grid, one spice jar among nine, one price tag
  on the shelf edge, one tile on the monitor, one book spine on the shelf.
  Hidden finds pay a 100-point bonus, and hints hunt them first.
- Wrong clicks cost a heart and 40 points, plus 12 seconds on a two-minute
  scene or 5 seconds on a half-minute scene in Classic, 6 seconds of the
  shared clock in Blitz, and nothing in Zen. Three hearts to start.
- A hint pulses rings on both pictures around one remaining hidden
  difference and costs 150 points. Every five finds earns a hint back, up to
  three in hand, so a hot streak refills itself.
- Beat the clock for a time bonus (5 points per second to spare on a
  two-minute scene, 20 on a half-minute scene), hunt clean for a
  no-mistake bonus, and earn up to three stars per scene. Run out of time
  or hearts and the scene ends.
- Pick any scene from the two-row strip under the pictures; finished scenes
  earn a star. Scroll to zoom the magnifier lens, and a soft atelier
  ambience plays under the hunt once sound is unlocked.

## Controls

- Mouse or touch: click a difference, buttons, scene cards and mode pills
- Scroll wheel zooms the magnifier lens
- `H` hint, `P` pause, `R` restart, `B` switch mode, `1`–`9` choose scene, `M` mute, `Enter` next scene

## Run it

Serve the `game/` folder with any static server and open `index.html` in
desktop Chrome, for example `python3 -m http.server --directory game` and then
visit the local address it prints. It also plays offline from the files alone.

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` into `out/` and writes `out/dossier.json`.
Add `?autotest=1` to the game URL to run the built-in logic check, which
proves every scene is winnable through the real marking path.

## Files

- `game/index.html` — page shell, loads only local files
- `game/src/config.js` — layout and tuning constants
- `game/src/scenes.js` — the twelve scenes, photo paths and difference pools
- `game/photos/` — the twelve photorealistic scene photos
- `game/src/photo.js` — photo panels and the programmatic difference edits
- `game/src/art.js` — code-drawn painters, fallback if a photo fails to load
- `game/src/world.js` — game state and rules: marking, hints, timer, win/lose
- `game/src/render.js` — HUD, twin panels, found rings, scene strip, overlays
- `game/src/input.js` — mouse, touch and keyboard
- `game/src/particles.js` — sparkle bursts, score popups, wrong-click marks
- `game/src/audio.js` — WebAudio synth sounds, no audio files
- `game/src/shots.js` — screenshot staging and the logic autopilot
- `game/src/random.js` — seeded shuffling for replayable hunts
- `game/src/main.js` — boot, canvas sizing and the frame loop
- `main.ts` — hand-in program writing the dossier
- `screenshots/` — four real renders of the game, cover first
