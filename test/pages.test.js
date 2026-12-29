// A page whose files name each other in a chain stays empty until the last link has come: the owner's page took two seconds.
// So every page announces all of its files at once, and a new file is not forgotten.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path.startsWith('/core/') ? path.slice(1) : `box${path}`}`, import.meta.url), 'utf8');
function modules(start) {
  const seen = new Set(), go = (path) => { if (seen.has(path)) return; seen.add(path); for (const m of read(path).matchAll(/^\s*(?:import|export)\s[^;]*?from\s*'([^']+)'|^\s*import\s*'([^']+)'/gm)) { const from = m[1] ?? m[2]; if (/^[./]/.test(from)) go(new URL(from, `http://x${path}`).pathname); } };
  go(start); return [...seen].sort();
}
for (const [page, start] of [['index', '/box.js'], ['owner', '/owner.js'], ['call', '/call.js']]) test(`${page}.html announces every file that it needs, and no other`, () => {
  const all = [...read(`/${page}.html`).matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]);
  assert.ok(modules(start).length > 25); assert.deepEqual([...all].sort(), modules(start)); assert.equal(new Set(all).size, all.length);
});
