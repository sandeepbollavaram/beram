// Gives work to the two agents in Sarvam Cowork that look at Beram from outside. What they answer is an opinion: a person or
// a test decides what is changed. The answers are kept in data/asked.
//
//   node --env-file=.env sim/ask.js reader ml [ta …]   reads what Beram says and shows in a language, under a rupee each
//   node --env-file=.env sim/ask.js judge              reads the README and what the page shows, like a jury with little time

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import WORDS from '../box/words/all.js';
import { sarvam } from '../server/sarvam.js';

const [which, ...more] = process.argv.slice(2), root = new URL('..', import.meta.url), keep = new URL('data/asked/', root), real = sarvam({ key: process.env.SARVAM_API_KEY }); mkdirSync(keep, { recursive: true });
const LONG = { patience: 300_000 }, PAGE = readFileSync(new URL('docs/page.md', root), 'utf8');
/** Every text that Beram shows in a language, next to the English one. */
export function texts(language) {
  const own = WORDS[language], en = WORDS.en, all = [], where = { box: 'on the box', owner: 'on the owner\'s phone', call: 'on the page of the phone call' }, add = (text, meant, at) => { if (typeof text === 'string' && text !== meant && typeof meant === 'string') all.push({ n: all.length + 1, text, english: meant, where: at }); };
  for (const [part, at] of Object.entries(where)) for (const [k, meant] of Object.entries(en[part])) for (const [i, m] of [meant].flat().entries()) add([own[part][k]].flat()[i], m, k === 'try' ? (part === 'owner' ? 'said by the owner' : i ? 'said by a customer' : 'on the box') : at);
  for (const [i, m] of [...en.bill, ...en.number].entries()) add([...own.bill, ...own.number][i], m, 'on the printed bill'); return all;
}
if (which === 'reader') await Promise.all(more.map(async (l) => {
  const list = texts(l), { found, rupees } = await real.agent('reader', JSON.stringify({ language: WORDS[l].name, texts: list }), LONG); writeFileSync(new URL(`reader-${l}.json`, keep), JSON.stringify(found, null, 1));
  console.log(`\n== ${l}: ${found.wrong.length} of ${list.length}, ₹${rupees.toFixed(2)}`); for (const w of found.wrong.sort((a, b) => b.sure - a.sure)) { const t = list.find((x) => x.n === w.n); if (t) console.log(`${w.sure} | ${t.english}\n    ${t.text}\n    ${w.better}   (${w.why})`); }
}));
else if (which === 'judge') { const { found, rupees } = await real.agent('judge', JSON.stringify({ readme: readFileSync(new URL('README.md', root), 'utf8'), page: PAGE }), LONG); writeFileSync(new URL('judge.json', keep), JSON.stringify(found, null, 1)); const { lost, ...points } = found; for (const [q, p] of Object.entries(points)) console.log(`${String(p.points).padStart(2)} ${q}\n   ${p.why}\n   -> ${p.next}`); console.log(`${Object.values(points).reduce((a, p) => a + p.points, 0)} of 50, ₹${rupees.toFixed(2)}\nlost: ${lost}`); }
process.exit(0);
