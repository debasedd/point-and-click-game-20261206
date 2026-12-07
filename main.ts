// main.ts — the entrypoint: hands the game in.
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it)
// and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Nothing here reads the clock, the network or
// any file outside the repository, so two runs write byte-identical output.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, dereference: true });
}

// Clear only the entries inside outDir — never outDir itself: the grader
// mounts /output owned by root, so rmSync(outDir) fails EACCES and the run
// exits 1. /output starts empty, so there is normally nothing to clear.
// Copies from the read-only repo keep mode 0444/0555, so chmod each entry
// writable before removing it, or deleting read-only files fails EACCES.
function chmodTree(path: string, mode: number): void {
  if (statSync(path).isDirectory()) {
    for (const entry of readdirSync(path)) chmodTree(join(path, entry), mode);
  }
  chmodSync(path, mode);
}

// Normalize modes inside outDir: the grader reads /output as another user,
// so every file must be 0644 and every directory 0755 by the time we exit.
// Copies from the read-only repo keep 0444/0555, and dossier.json takes the
// umask (0660 here). Never chmod outDir itself — it is root-owned (EPERM).
function normalizeOutput(path: string): void {
  if (statSync(path).isDirectory()) {
    for (const entry of readdirSync(path)) normalizeOutput(join(path, entry));
    chmodSync(path, 0o755);
  } else {
    chmodSync(path, 0o644);
  }
}

mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  const target = join(outDir, entry);
  chmodTree(target, 0o755);
  rmSync(target, { recursive: true, force: true });
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');
if (!existsSync(gameDir)) throw new Error('main.ts: no game/ directory beside main.ts');
if (!existsSync(shotsDir)) throw new Error('main.ts: no screenshots/ directory beside main.ts');

copyTree(gameDir, join(outDir, 'game'));
copyTree(shotsDir, join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
for (const entry of readdirSync(outDir)) normalizeOutput(join(outDir, entry));
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
