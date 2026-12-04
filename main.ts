// News-image entry for 3 December 2026: the picture is entry.png beside this file.
// This program copies it to the output directory as entry.png, byte for byte, so the
// judge sees exactly the image in the repository. Two runs write identical bytes.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const here = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

// Fail loudly before copying if the picture is missing or oversized; the gate caps
// an entry at 1 MiB and 1024 by 1024 pixels, and a clear message beats a refusal.
const size = statSync(here).size;
if (size > 1048576) {
  console.error(`entry.png is ${size} bytes, past the 1048576 byte cap`);
  process.exit(1);
}

// Read the PNG header to report the pixel size, and warn if it is past the cap.
const head = readFileSync(here).subarray(0, 24);
const isPng = head.length === 24 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
if (!isPng) {
  console.error('entry.png does not start with a PNG signature');
  process.exit(1);
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  console.error(`entry.png is ${width}x${height} pixels, past the 1024x1024 cap`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(here, target);
console.error(`wrote ${target}: ${size} bytes, ${width}x${height} pixels`);
