# Twinlight Atelier

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in twelve warm, photorealistic rooms: a morning
kitchen, a golden bakery, an old bookshop, a night supermarket, a toy shop
window and more. Two near-identical pictures sit side by side. The right-hand
twin carries 8 to 12 painted differences, about a third of them hidden-tier
and deliberately subtle: a hue swing, a clone-stamped patch, a soft blur disc,
a mirrored detail, a small added shape that almost belongs. Click either
picture to ring a difference on both twins, and watch the counter of how many
are still hiding.

## Modes

- **Classic** — each room has its own clock. Gentle rooms (1 to 2 stars) allow
  two minutes; hard rooms (3 stars and up) allow thirty seconds flat. A wrong
  click burns 12 seconds in a gentle room or 5 seconds in a hard one, and costs
  one of three hearts.
- **Blitz** — one ninety-second clock rolls across rooms while the score keeps
  climbing. Clear a room and the next one opens on the same clock.
- **Zen** — no clock, no penalty, just looking.

## The fever, hints and zoom

Five finds in a row without a miss lights the **FEVER**: points double until
the next miss puts it out, and the combo pips in the HUD fill as you climb.
Hints pulse in rings near an unfound difference; you carry at most three, and
one is earned back every five finds. Scroll over a picture or use the + and −
buttons to zoom from 1.3x to 3.4x, then drag to pan, like leaning in with a
magnifier. Finishing a room earns one to three stars based on misses and
hints used, plus a time bonus in Classic. Soft WebAudio chimes climb a
pentatonic ladder as your streak grows, over a quiet ambient chord; the Sound
button mutes it all. No audio files, no network requests, no libraries.

## How to play

Pick a room from the strip at the bottom, sorted by difficulty stars, with
each card showing its time limit and how many differences it hides. Compare
the original on the left with the twin on the right and click where they
differ. Keyboard: **H** for a hint, **+** and **−** to zoom, **0** to reset
the view, arrow keys to pan while zoomed, **M** to mute.

## Run it locally

Serve the `game/` folder with any static file server and open it in desktop
Chrome, for example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Add `?autotest=1` to the URL to watch the game play itself: it verifies every
recorded difference changes the twin's pixels, then exercises finds, wrong
clicks, hints, fever, winning, losing, blitz rollover, zen and zoom, and
prints a PASS line for each check.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` into `out/` and writes `out/dossier.json`.
