import { copyFileSync, mkdirSync, renameSync, statSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const dest = join(outDir, "entry.png");

const srcSize = statSync(src).size;
if (srcSize === 0) {
  throw new Error(`refusing to copy empty source: ${src}`);
}
mkdirSync(outDir, { recursive: true });
// Copy to a temp file and rename into place so a failed run never leaves a
// half-written entry.png behind, then verify the copy is complete.
const tmp = dest + ".tmp";
copyFileSync(src, tmp);
if (statSync(tmp).size !== srcSize) {
  unlinkSync(tmp);
  throw new Error(`copy incomplete: ${tmp} is not ${srcSize} bytes`);
}
renameSync(tmp, dest);
console.log(`wrote ${dest} (${srcSize} bytes)`);
