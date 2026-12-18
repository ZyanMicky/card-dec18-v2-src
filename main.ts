// main.ts — Astral Gambit hand-in: copies game/ + screenshots/ to the
// output directory and writes dossier.json with the kit's buildDossier.
// Authored for best-card-game-20261218-0000 (24 cards, 4 suits, 5 duelists).
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? join(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

function handInAstralGambit(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(repoRoot, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Astral Gambit handed in: dossier ${dossier.length} bytes -> ${outputDir}`);
}

handInAstralGambit();
