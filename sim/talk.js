// What does Beram make of the sentences in sim/sentences.js? The rules read them first, the rest goes to the language
// model. Answers are kept in data/minds, so only new questions cost something.
//
//   node sim/talk.js all [first … ninth]      with the model (needs a key; the first run costs about half a rupee)
//   node sim/talk.js rules [first … ninth]    how far do the rules come alone?
//   node sim/talk.js rules bn                    the list of one of the younger languages, in a shop that speaks it
//   node sim/talk.js all third third              the same sentences, spoken in loud shops: see sim/spoken.js. third-te: a
//                                                  Telugu shop has heard the Hindi, Tamil and English ones

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../core/lexicon.js';
import { apply, openShop } from '../core/shop.js';
import { sarvam } from '../server/sarvam.js';
import { think } from '../server/mind.js';
import { loose, sound } from '../core/letters.js';
import { LISTS, MOMENT } from './sentences.js';

const root = new URL('..', import.meta.url), kept = new URL('data/minds/', root); mkdirSync(kept, { recursive: true });
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));

const LIST = process.argv[3] ?? 'first', [set, ear] = (process.argv[4] ?? '').split('-'); let list = structuredClone(LISTS[LIST]);
if (set) { const heard = JSON.parse(readFileSync(new URL(`data/voices/${set}/heard${ear ? `-${ear}` : ''}.json`, root), 'utf8')); list = list.filter((x) => heard[x.text] !== undefined).map((x) => ({ ...x, said: x.text, text: heard[x.text] })); } // what the ear has made of them, see sim/spoken.js

const kind = JSON.parse(readFileSync(new URL('shops/vegetables.json', root), 'utf8')), key = process.env.SARVAM_API_KEY, real = key && process.argv[2] !== 'rules' ? sarvam({ key }) : null; let asked = 0, rupees = 0, turn = Promise.resolve();
const service = real && { async mind(messages, o = {}) {
  const file = new URL(`${createHash('sha1').update(JSON.stringify([messages, o.second ?? false])).digest('hex').slice(0, 20)}.json`, kept); if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const mine = turn.then(() => new Promise((r) => { setTimeout(r, 1050); })); turn = mine; await mine; const a = await real.mind(messages, { ...o, patience: 9000 }); asked++; rupees += a.rupees; writeFileSync(file, JSON.stringify(a)); return a;
} };
const byEar = (name) => loose(sound(name)).replace(/m\b/g, 'n').replace(/[aeiou]+\b/g, ''); // सुनीता is సునీత
const FIELDS = ['about', 'good', 'name', 'qty', 'rupees', 'cost', 'margin', 'how', 'by'], short = (f) => [f.do, ...FIELDS.filter((k) => f[k] !== undefined && !(k === 'by' && f.do !== 'price')).map((k) => (k === 'name' ? byEar(f[k]) : k === 'rupees' && ['twentieth', 'twentyfirst', 'twentysecond', 'twentythird'].includes(LIST) ? `sold for ${f[k]}` : f[k]))].join(' ');
const same = (facts, right) => { const got = facts.filter((f) => !f.nod && f.do !== 'topic').map(short).sort().join(' & ') || '-'; const extra = (s) => s.split(' & ').map((x) => x.trim()).sort().join(' & '); return right.map((r) => r.split(' & ').map((x) => x.trim().replace(/^((?:tell )?(?:book|back|new)) ([^\d]+?)(?=$| \d)/, (_, a, n) => `${a} ${byEar(n)}`)).join(' & ')).some((r) => extra(r) === got || extra(`${r} & yes`) === got || extra(`${r} & code`) === got); };
let good = 0; const wrong = [];
await Promise.all(list.map(async ({ where: place, text, said, right }) => {
  const [where, at = LIST in LANGUAGES ? LIST : 'te'] = place.split(' ').reverse(); // "bn buying": in a shop that speaks Bengali
  let shop = openShop({ ...kind, name: 'S', language: at, upi: 's@upi', date: '2026-12-25' }); shop.book = { 'రాములమ్మ': 300, 'సీత': 60 }; const quiet = where === 'empty'; MOMENT[where].forEach((f, i) => { shop = apply(shop, { n: i + 1, at: i, facts: [f] }); });
  const r = await think(text, shop, { service }); const facts = r.facts.map((f) => (quiet && f.do === 'price' && f.by === 'shop' ? { do: 'tag', good: f.good, rupees: f.rupees } : !quiet && f.perhaps ? { do: 'more', good: f.good, qty: f.qty } : f)); // as core/shop.js takes them
  if (same(facts, right)) good++; else wrong.push(`${place.padEnd(8)} ${text}${said ? `   (${said})` : ''}\n         right: ${right.join(' | ')}\n         Beram: ${r.facts.map(short).join(' & ') || '-'}   (${r.by})`);
}));
console.log(`${wrong.join('\n')}\n\n${good} of ${list.length} right; ${asked} asked, ₹${rupees.toFixed(2)}`); process.exit(0);
