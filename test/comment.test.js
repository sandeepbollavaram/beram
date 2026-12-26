// On the evening of 26 December 2026 a comment swallowed the rest of its line: the owner's page no longer took over the code
// that had been scanned, and every other test was green. So: no code behind a comment.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url), files = ['box', 'box/words', 'cloud', 'core', 'core/talk', 'core/words', 'cowork', 'server', 'sim'].flatMap((d) => readdirSync(new URL(`${d}/`, root)).filter((f) => /\.m?js$/.test(f)).map((f) => `${d}/${f}`));
/** The comment at the end of a line, or ''. Strings, templates and patterns are stepped over. */
export function comment(line) {
  let quote = null; for (let i = 0; i < line.length; i++) { const c = line[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; } else if (`'"\``.includes(c)) quote = c; else if (c === '/' && line[i + 1] === '/' && !/[:\\/]/.test(line[i - 1] ?? '')) return line.slice(i + 2); } return '';
}
const code = (text) => /[)\]}'"];\s*$/.test(text) || /\)\s*;\s*[\w$]+/.test(text) || /\b(?:const|let|return|await)\s+[\w{[(].*[;{]/.test(text) || /\belse if \(/.test(text);
test('the test itself sees it', () => { assert.ok(code(comment("const a = 1; // a remark adopt('x');"))); assert.ok(code(comment('go(); // every phone hears of it if (r.saved) send(k);'))); assert.ok(!code(comment("const url = 'http://x'; // the address of the shop"))); assert.equal(comment("const url = 'http://x';"), ''); });
test('no code behind a comment', () => { const found = files.flatMap((f) => readFileSync(new URL(f, root), 'utf8').split('\n').flatMap((l, i) => { const c = comment(l), own = /^\s*\/\//.test(l); return c && !own && code(c) ? [`${f}:${i + 1} ${c.trim().slice(0, 120)}`] : []; })); assert.deepEqual(found, []); });
