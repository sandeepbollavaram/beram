// An exam that we have not written: an agent in Sarvam Cowork ("beram-examiner", see cowork/agents.js) invents sentences
// that people say at a counter, and what each has to do. It has never seen the rules. Beram answers with the rules alone.
//
//   node --env-file=.env sim/exam.js bn [ta …]     a new exam, about ₹2 a language; it is kept in data/exam
//   node sim/exam.js again bn                       the last exam once more, costs nothing
//
// The examiner makes mistakes as well. So this is no score for the README: a person reads what differs, and what is beyond
// doubt goes into a list in sim/sentences.js.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LANGUAGES } from '../core/lexicon.js';
import { apply, openShop, understand } from '../core/shop.js';
import { cowork } from '../server/cowork.js';
import { MOMENT } from './sentences.js';

const ROUNDS = [['buying', 'amounts: more, less, taking back, changing the mind, two things in one breath'], ['buying', 'nothing for the bill: bags, change, yesterday, last month, other shops, the phone, the family, the weather'], ['asked', 'bargaining: numbers and no numbers, politely and annoyed'], ['offered', 'the shopkeeper answers: agrees, refuses, names another price'], ['empty', 'the owner talks to the shop: goods came, new prices, sold out, and small talk']];
const root = new URL('../data/exam/', import.meta.url), kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')); mkdirSync(root, { recursive: true });

/** "want tomato 2 & drop onion" -> facts */
const facts = (means) => (/^\s*-?\s*$/.test(means) ? [] : means.split('&').map((x) => { const [act, good, n, by] = x.trim().split(/\s+/); return { do: act, ...(act === 'book' ? { name: x.trim().slice(5) } : good && { good }), ...(n && (['price', 'tag'].includes(act) ? { rupees: Number(n) } : { qty: Number(n) })), ...(by && { by }) }; }));
const at = (language, moment) => MOMENT[moment].reduce((shop, f, i) => apply(shop, { n: i + 1, at: i, facts: [f] }), Object.assign(openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-26' })));
/** What has become of the shop: two answers that lead to the same bill are the same answer. */
function after(shop, all, quiet) {
  const f = all.map((x) => (quiet && x.do === 'price' ? { do: 'tag', good: x.good, rupees: x.rupees } : x)), s = apply(shop, { n: shop.n + 1, at: 9, facts: f }), did = (k) => f.some((x) => x.do === k);
  return JSON.stringify([s.bill.lines.map((l) => `${l.good} ${l.qty} ${l.price}`).sort(), s.bill.status, Object.entries(s.talk).map(([k, t]) => `${k} ${t.offers}`), s.goods.map((g) => `${g.stock} ${g.price}`), s.day.bills.length, did('ask') && !did('want'), did('cheaper'), did('refuse') && !f.some((x) => x.do === 'price')]);
}
const [again, ...rest] = process.argv.slice(2), languages = again === 'again' ? rest : [again, ...rest].filter(Boolean), office = cowork({ key: process.env.SARVAM_API_KEY }), { examiner } = JSON.parse(readFileSync(new URL('../cowork/live.json', import.meta.url), 'utf8'));
await Promise.all(languages.map(async (l) => {
  let exam; if (again === 'again') exam = JSON.parse(readFileSync(new URL(readdirSync(root).filter((f) => f.startsWith(`${l}-`)).sort().at(-1), root), 'utf8')); else {
    exam = (await Promise.all(ROUNDS.map(async ([moment, theme]) => { try { return (await office.ask(examiner, JSON.stringify({ language: LANGUAGES[l].english, how_many: 8, moment, theme }), { patience: 80_000 })).structuredOutput.sentences.map((s) => ({ moment, ...s })); } catch (e) { console.error(l, moment, e.message); return []; } }))).flat();
    writeFileSync(new URL(`${l}-${new Date().toISOString().slice(0, 16).replace(':', '')}.json`, root), JSON.stringify(exam, null, 1));
  }
  const wrong = exam.filter((s) => { const shop = at(l, s.moment), quiet = s.moment === 'empty', got = understand(shop, s.said).facts.filter((f) => f.do !== 'topic'); s.got = got.map((f) => Object.values(f).join(' ')).join(' & ') || '-'; return s.means.split('|').every((m) => after(shop, facts(m), quiet) !== after(shop, got, quiet)); });
  console.log(`\n${l}: ${exam.length - wrong.length} of ${exam.length} as the examiner meant it\n${wrong.map((s) => `  ${s.moment.padEnd(8)}${s.said}\n           ${s.english}\n           examiner: ${s.means}      Beram: ${s.got}`).join('\n')}`);
}));
process.exit(0);
