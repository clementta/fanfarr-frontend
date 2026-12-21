// Fail when the gzipped JavaScript shipped to the browser exceeds the budget (ADR 0013).
import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 200;
const dir = new URL('../dist/assets/', import.meta.url);

let total = 0;
for (const file of await readdir(dir)) {
  if (!file.endsWith('.js')) continue;
  const size = gzipSync(await readFile(new URL(file, dir))).length;
  total += size;
  console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${file}`);
}

const totalKb = total / 1024;
console.log(`${totalKb.toFixed(1).padStart(7)} KB  total (gzip), budget ${BUDGET_KB} KB`);
if (totalKb > BUDGET_KB) {
  console.error('JavaScript bundle exceeds the size budget');
  process.exit(1);
}
