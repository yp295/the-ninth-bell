// The Ninth Bell — hand-in program (Node 22, standard library only).
//
// The game is the static site under game/: open game/index.html in a
// desktop browser and it plays offline, keyboard and mouse, no network.
// This program copies game/ and screenshots/ into the output directory
// and writes dossier.json there with the vendored make.fun library.
//
// Local run:  MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, mirrored so a local run fails the same way the
// grader would: 4 screenshots of 256 KiB, a game of 993 entries and
// 48 MiB, paths of 1000 bytes, dossier text of 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function ringTheBell(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
  const shots = join(here, 'screenshots');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`dossier refused: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
  console.log('The Ninth Bell handed in: game/, screenshots/ and dossier.json are in the output.');
  console.log('Three districts, one deck of verses, and a bell that has never rung.');
}

ringTheBell();
