# Twinlight Atelier

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/3dyulun/spot-difference-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in twelve warm, photorealistic rooms: a morning
kitchen, a golden bakery, an old bookshop, a night supermarket, a toy shop
window and more. Two near-identical pictures sit side by side. The right-hand
twin carries 10 to 15 painted differences, 151 across the house, and well
over half of them are hidden-tier and deliberately deceptive: a patch nudged
a few pixels off its seat, the same patch shrunk in place, its two halves
swapped, a whisper of colour temperature, a change of grain, a hue swing, a
clone-stamped patch, a mirrored detail. The hidden ones are smaller, fainter
and worth double. Click either
picture to ring a difference on both twins, and watch the counter of how many
are still hiding.

## The Twinlight Mark

The mark means something. Two lamps are the two versions of every room:
the left, the First Truth, burns as the room truly was, and the right,
the Altered Twin, as the room pretends to be. Where their light overlaps
is the Hidden Lie, a bright lens with a hairline crack through it, the
lie hiding between two truths. The triple-ruled arch over them is a
lashed eyelid, and the whole crest sits inside the almond outline of the
player's hunting eye. The Hunting Star is the seeker's spark above it
all, the True Heart and the False Heart are the jewel cores of each
lamp, and the Twin Pillars stand on the Threshold, the stepped plinth
you cross into every room.

Every room holds one of the twelve fragments. Clear a room and its
fragment sets into the collection board below the pictures with a little
bell, glowing in bronze, cream and gold where locked fragments wait as
faint dashed outlines, and one of the twelve studs on the medallion ring
lights for that room's lies brought home. The brand mark in the header
fills in as you go, each room card shows whether its fragment is set,
and progress persists in localStorage between visits. Gather all twelve
and the mark burns whole: two counter-turning fans of rays, pulsing
sparkles, a shine sweep, and the Keeper of the Twinlight badge. The
Scatter button empties the board for a fresh hunt.

One detail in the mark itself is lying, a small asymmetry between the
two lamps for players who look closely. Find it, and the logo has
taught you the game.

## Modes

- **Classic** — each room has its own clock. Gentle rooms (1 to 2 stars) allow
  two minutes; hard rooms (3 stars and up) allow thirty seconds flat. A wrong
  click burns 15 seconds in a gentle room or 6 seconds in a hard one, and costs
  one of three hearts. Clicks must land close, the ring of forgiveness is thin.
- **Blitz** — one seventy-five-second clock rolls across rooms while the score keeps
  climbing. Clear a room and the next one opens on the same clock.
- **Zen** — no clock, no penalty, just looking.

## The fever, hints and zoom

Six finds in a row without a miss lights the **FEVER**: points double until
the next miss puts it out, and the combo pips in the HUD fill as you climb.
Hints are scarce: you carry at most two, one is earned back every seven finds,
and the pulse lands further from the truth than comfort would like. Scroll over a picture or use the + and −
buttons to zoom from 1.3x to 3.4x, then drag to pan, like leaning in with a
magnifier. Finishing a room earns one to three stars based on misses and
hints used, plus a time bonus in Classic. Soft WebAudio chimes climb a
pentatonic ladder as your streak grows, over a quiet ambient chord; the Sound
button mutes it all. No audio files, no network requests, no libraries.

## How to play

Pick a room from the strip at the bottom, sorted by difficulty stars, with
each card showing its time limit, how many differences it hides and whether
its mark fragment is set. Compare
the original on the left with the twin on the right and click where they
differ. Clearing the room sets its fragment into the Twinlight Mark board.
Keyboard: **H** for a hint, **+** and **−** to zoom, **0** to reset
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
clicks, hints, fever, winning, fragment unlock and persistence, the mark
made whole, losing, blitz rollover, zen and zoom, and
prints a PASS line for each check.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` into `out/` and writes `out/dossier.json`.
