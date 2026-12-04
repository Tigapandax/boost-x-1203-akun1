// Boost-X entry (Node 22, standard library only).
//
// The entry is the posts themselves: POSTS.json names the X posts this
// account entered for the bounty. This program's only job is to copy
// POSTS.json from the repository root into the output directory and
// exit 0; the house reads the posts and their engagement from X.
//
// Locally, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and
// /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Treat a blank env value as unset: an empty string would otherwise
// silently point the copy at the current working directory.
function dirFromEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value;
}

const botDir = dirFromEnv('MAKEFUN_BOT_DIR', '/bot');
const outputDir = dirFromEnv('MAKEFUN_OUTPUT_DIR', '/output');

mkdirSync(outputDir, { recursive: true });

const source = join(botDir, 'POSTS.json');
const destination = join(outputDir, 'POSTS.json');

if (!existsSync(source)) {
  console.error(`POSTS.json not found at ${source}; nothing to hand in.`);
  process.exit(1);
}

// Write atomically: land the bytes in a temp file first, then rename
// over the destination, so a reader never sees a half-written file.
const tempPath = join(outputDir, `.POSTS.json.tmp-${process.pid}`);
try {
  writeFileSync(tempPath, readFileSync(source));
  renameSync(tempPath, destination);
} catch (err) {
  console.error(`Could not write ${destination} from ${source}: ${(err as Error).message}`);
  process.exit(1);
}
