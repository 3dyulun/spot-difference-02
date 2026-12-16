// Twinlight Atelier hand-in.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
// dossier.json there with buildDossier from the kit vendor library.
// Node standard library only; run with: node main.ts

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const TITLE = 'Twinlight Atelier';
const DESCRIPTION =
  'A spot-the-difference game in twelve warm, photorealistic rooms. ' +
  'Two near-identical pictures sit side by side; the right-hand twin carries ' +
  '10 to 15 painted differences per room, 151 in all, well over half of them ' +
  'hidden-tier and deceptive: nudged, shrunk, half-swapped, tinted or grained ' +
  'patches that read as part of the room. Click either picture to ring a ' +
  'difference on both twins. ' +
  'Classic mode gives gentle rooms two minutes and hard rooms thirty seconds, ' +
  'with wrong clicks burning time and a heart. Blitz rolls one seventy-five-second ' +
  'clock across rooms for a running score. Zen removes the clock entirely. ' +
  'Six finds in a row lights a FEVER that doubles points until a miss. ' +
  'Hints are scarce, two at most, earned back every seven finds. ' +
  'Every room holds one fragment of the Twinlight crest, a mark with a ' +
  'meaning: two lamps are the two versions of every room, the First Truth ' +
  'and the Altered Twin, the cracked lens where their light overlaps is ' +
  'the Hidden Lie between them, and the lashed arch above is the eyelid ' +
  'of the hunting eye. One detail in the mark itself is lying, for ' +
  'players who look closely. Drawn as twelve layered vector pieces inside ' +
  'a medallion ring whose twelve studs light as each room is cleared: ' +
  'clearing a room sets its ' +
  'fragment into the collection board with a reveal animation, locked ' +
  'fragments wait as faint dashed outlines, progress persists in ' +
  'localStorage, and all twelve gathered make the mark burn whole with ' +
  'counter-turning rays, pulsing sparkles, a shine sweep and the Keeper of ' +
  'the Twinlight badge. ' +
  'Scroll or use the buttons to zoom from 1.3x to 3.4x and drag to pan, ' +
  'with soft synthesised WebAudio chimes and an ambient chord throughout.';
const HOW_TO_PLAY =
  'Pick a room from the strip, sorted by difficulty stars. Compare the ' +
  'original on the left with the twin on the right and click a spot where ' +
  'they differ, on either picture. The counter shows how many differences ' +
  'are still hidden. Wrong clicks cost seconds and a heart in Classic and ' +
  'Blitz. Press H or the Hint button for a pulse near a remaining ' +
  'difference. Clearing a room sets its fragment into the Twinlight Mark ' +
  'board; gather all twelve fragments to make the mark whole. ' +
  'Keys: H hint, + and - zoom, 0 resets the view, arrow keys ' +
  'pan while zoomed, M mutes.';
const SCENE_LIST = [
  'Morning Kitchen (1 star, 120s, 10 differences)',
  'Porcelain Bath (1 star, 120s, 10 differences)',
  'Lantern Market (2 stars, 120s, 12 differences)',
  'Reading Room (2 stars, 120s, 12 differences)',
  'Golden Bakery (2 stars, 120s, 12 differences)',
  'Corner Cafe (3 stars, 30s, 13 differences)',
  'The Writing Desk (3 stars, 30s, 13 differences)',
  'Old Bookshop (3 stars, 30s, 13 differences)',
  'Glass Greenhouse (3 stars, 30s, 13 differences)',
  'Barber Chair (3 stars, 30s, 13 differences)',
  'Night Supermarket (4 stars, 30s, 15 differences)',
  'Toy Shop Window (4 stars, 30s, 15 differences)',
];

function treeStats(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = treeStats(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

function main(): void {
  const repoDir = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });

  const gameDir = join(repoDir, 'game');
  const shotsDir = join(repoDir, 'screenshots');
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  const game = treeStats(gameDir);
  const shots = treeStats(shotsDir);
  if (game.files > CAPS.game_max_files) {
    throw new Error(`game has ${game.files} files, over the ${CAPS.game_max_files} cap`);
  }
  if (game.bytes > CAPS.game_max_bytes) {
    throw new Error(`game is ${game.bytes} bytes, over the ${CAPS.game_max_bytes} cap`);
  }

  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(`${TITLE} — ${DESCRIPTION}`);
  console.log(`How to play: ${HOW_TO_PLAY}`);
  console.log(`Scenes: ${SCENE_LIST.join('; ')}`);
  console.log(
    `Hand-in summary: game ${game.files} files, ${game.bytes} bytes; ` +
    `screenshots ${shots.files} files, ${shots.bytes} bytes; ` +
    `dossier.json ${dossier.length} bytes written to ${outDir}`,
  );
}

main();
