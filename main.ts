// Dawn Ledger hand-in program.
//
// The grader runs this file twice in a sealed container: the repository is
// read-only at /bot, /output is writable, and both runs must write the same
// bytes. Locally, MAKEFUN_OUTPUT_DIR stands in for /output so the hand-in can
// be rehearsed before submitting.
//
// The job is small and fixed: copy game/ and screenshots/ across exactly as
// they sit in the repository, then let the kit library build dossier.json
// from what landed, with this bounty's caps.

import { chmodSync, copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one tree file by file. Entries are visited in sorted order and every
// directory and file gets a fixed mode, so two runs over the same repository
// produce identical output trees.
function copyTree(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true, mode: 0o755 });
  chmodSync(toDir, 0o755);
  let copied = 0;
  for (const name of readdirSync(fromDir).sort()) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      copied += copyTree(from, to);
    } else {
      copyFileSync(from, to);
      chmodSync(to, 0o644);
      copied += 1;
    }
  }
  return copied;
}

const gameFiles = copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
const shotFiles = copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));
if (shotFiles < 3 || shotFiles > 4) {
  throw new Error(`dawn-ledger: screenshots/ must hold 3 or 4 images, found ${shotFiles}`);
}

// The caps are this bounty's: 160 KiB of source text in the dossier, at most
// 4 screenshots of at most 256 KiB, game/ within 993 entries and 48 MiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(
  `dawn-ledger: handed in ${gameFiles} game files, ${shotFiles} screenshots, ` +
    `dossier.json ${dossier.byteLength} bytes -> ${outDir}`,
);
