// What does Beram make of the sentences in sim/sentences.js? The rules read them first, the rest goes to the language
// model. Answers are kept in data/minds, so only new questions cost something.
//
//   node sim/talk.js all [first … fourth]     with the model (needs a key; the first run costs about half a rupee)
//   node sim/talk.js rules [first … fourth]   how far do the rules come alone?
//   node sim/talk.js all third third              the same sentences, spoken in loud shops: see sim/spoken.js

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { apply, openShop } from '../core/shop.js';
import { sarvam } from '../server/sarvam.js';
import { think } from '../server/mind.js';
import { LISTS, MOMENT } from './sentences.js';

const root = new URL('..', import.meta.url), kept = new URL('data/minds/', root); mkdirSync(kept, { recursive: true });
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));

const LIST = process.argv[3] ?? 'first', HEARD = process.argv[4], list = structuredClone(LISTS[LIST]);
if (HEARD) { const heard = JSON.parse(readFileSync(new URL(`data/voices/${HEARD}/heard.json`, root), 'utf8')); for (const x of list) x.text = heard[x.text] ?? ''; } // what the ear has made of them, see sim/spoken.js

const kind = JSON.parse(readFileSync(new URL('shops/vegetables.json', root), 'utf8')), key = process.env.SARVAM_API_KEY, real = key && process.argv[2] !== 'rules' ? sarvam({ key }) : null; let asked = 0, rupees = 0, turn = Promise.resolve();
const service = real && { async mind(messages, o = {}) {
  const file = new URL(`${createHash('sha1').update(JSON.stringify([messages, o.second ?? false])).digest('hex').slice(0, 20)}.json`, kept); if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const mine = turn.then(() => new Promise((r) => { setTimeout(r, 1050); })); turn = mine; await mine; const a = await real.mind(messages, { ...o, patience: 9000 }); asked++; rupees += a.rupees; writeFileSync(file, JSON.stringify(a)); return a;
} };
const FIELDS = ['about', 'good', 'name', 'qty', 'rupees', 'how', 'by'], short = (f) => [f.do, ...FIELDS.filter((k) => f[k] !== undefined && !(k === 'by' && f.do !== 'price')).map((k) => f[k])].join(' ');
const same = (facts, right) => { const got = facts.filter((f) => !f.nod && f.do !== 'topic').map(short).sort().join(' & ') || '-'; const extra = (s) => s.split(' & ').map((x) => x.trim()).sort().join(' & '); return right.some((r) => extra(r) === got || extra(`${r} & yes`) === got || extra(`${r} & code`) === got); };
let good = 0; const wrong = [];
await Promise.all(list.map(async ({ where, text, right }) => {
  let shop = openShop({ ...kind, name: 'S', language: 'te', upi: 's@upi', date: '2026-12-25' }); shop.book = { 'రాములమ్మ': 300, 'సీత': 60 }; const quiet = where === 'empty'; MOMENT[where].forEach((f, i) => { shop = apply(shop, { n: i + 1, at: i, facts: [f] }); });
  const r = await think(text, shop, { service }); const facts = r.facts.map((f) => (quiet && f.do === 'price' && f.by === 'shop' ? { do: 'tag', good: f.good, rupees: f.rupees } : !quiet && f.perhaps ? { do: 'more', good: f.good, qty: f.qty } : f)); // as core/shop.js takes them
  if (same(facts, right)) good++; else wrong.push(`${where.padEnd(8)} ${text}\n         right: ${right.join(' | ')}\n         Beram: ${r.facts.map(short).join(' & ') || '-'}   (${r.by})`);
}));
console.log(`${wrong.join('\n')}\n\n${good} of ${list.length} right; ${asked} asked, ₹${rupees.toFixed(2)}`); process.exit(0);
