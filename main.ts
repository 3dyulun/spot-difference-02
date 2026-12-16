// Twinlight Atelier — Spot the Difference, hand-in program (Node 22, standard
// library only). The game itself is the static site under game/: twelve
// photorealistic twin pictures with programmatic differences, all local. This program copies
// game/ and screenshots/ beside this file into /output (MAKEFUN_OUTPUT_DIR
// stands in for /output outside the grader) and writes /output/dossier.json
// with the vendored make.fun library, exactly as the kit requires.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: serve game/ with any static server and open index.html.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text, screenshot count and size, game tree size.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const gameTree = countTree(join(outputDir, 'game'));
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((name) => !name.startsWith('.'));
  console.log(
    'Twinlight Atelier handed in: ' + gameTree.files + ' game files (' + gameTree.bytes +
    ' bytes), ' + shots.length + ' screenshots (' + shots.sort().join(', ') +
    '), dossier.json ' + Buffer.byteLength(dossier) + ' bytes.',
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Twinlight Atelier hand-in refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
