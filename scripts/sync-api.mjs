// Vendor the backend OpenAPI document pinned in api-version.txt, then regenerate types.
//
//   pnpm sync:api                          # download the spec of the pinned backend release
//   pnpm sync:api --from ../backend/openapi.json   # use a local file (unreleased backend)
import { execFileSync } from 'node:child_process';
import { copyFile, readFile, writeFile } from 'node:fs/promises';

const target = new URL('../api/openapi.json', import.meta.url);
const fromIndex = process.argv.indexOf('--from');

if (fromIndex !== -1) {
  const source = process.argv[fromIndex + 1];
  if (!source) throw new Error('--from needs a path');
  await copyFile(source, target);
} else {
  const tag = (await readFile(new URL('../api-version.txt', import.meta.url), 'utf8')).trim();
  if (tag === 'unreleased') {
    throw new Error('api-version.txt is "unreleased": use --from <path> or pin a backend tag');
  }
  const repo = process.env.FANFARR_BACKEND_REPO ?? 'clementta/fanfarr-backend';
  const url = `https://github.com/${repo}/releases/download/${tag}/openapi.json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GET ${url} → ${response.status}`);
  await writeFile(target, await response.text());
}

execFileSync(process.execPath, [new URL('./gen-api.mjs', import.meta.url).pathname], {
  stdio: 'inherit',
});
