// Turkey Run — entrypoint for make.fun.
//
// Copies the playable game (game/) and its screenshots (screenshots/)
// next to this file into the output directory, then writes the dossier
// the gate compares against its own rebuild. Node standard library only.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output; with
// neither set, /output is used. The program is deterministic: two runs
// over the same repository write byte-identical files.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const gameSrc = join(here, 'game');
const shotsSrc = join(here, 'screenshots');

function fail(message) {
  throw new Error(`turkey-run-game-01 main.ts: ${message}`);
}

if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) fail('game/ is missing');
if (!existsSync(join(gameSrc, 'index.html'))) fail('game/index.html is missing');
if (!existsSync(shotsSrc) || !statSync(shotsSrc).isDirectory()) fail('screenshots/ is missing');

const shotFiles = readdirSync(shotsSrc).filter((name) => !name.startsWith('.'));
if (shotFiles.length < 3 || shotFiles.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
}

mkdirSync(outDir, { recursive: true });

// Start from a clean output directory so a stale file from an earlier
// run can never leak into the submission.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`turkey-run-game-01: wrote ${outDir} (game/ + ${shotFiles.length} screenshots + dossier.json)`);
