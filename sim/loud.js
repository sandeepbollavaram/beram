// A loud shop, the whole way: sound -> the ear of the box -> the live line -> Sarvam -> the bill.
//
//   node sim/voices.js two         first of all: lets Bulbul speak 120 sentences of the invented people (about ₹5)
//   VOICES=two node sim/loud.js [48]          how well does the ear find a sentence? No network, no cost
//   VOICES=two node sim/loud.js real [96]     what becomes of it? In real time, at sixteen counters at once (about 2 paise
//                                             a sentence). `hard` after it: with echo, and with people talking close by
//
// The browser's own noise suppression has no part in this, so a phone should do better.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Finder, RATE } from '../box/mic.js';
import { loose, sound } from '../core/letters.js';
import { counters } from '../server/counter.js';
import { session } from '../server/line.js';
import { PRICE, sarvam } from '../server/sarvam.js';
import { shops } from '../server/shops.js';
import { find, HARD, KINDS, nameOf, scene, usual, voices } from './noise.js';

const root = new URL('..', import.meta.url), wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), percent = (a, b) => (b ? `${((a / b) * 100).toFixed(0)}%` : '');
const part = (list, p) => list.toSorted((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * p))];
const table = (rows) => { const wide = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length))); console.log(rows.map((r) => r.map((c, i) => String(c)[i ? 'padStart' : 'padEnd'](wide[i])).join('   ')).join('\n')); };
const [first = '48', many = '96', hard] = process.argv.slice(2), kinds = hard || process.env.HARD ? HARD : KINDS;

const NEAR = usual();
if (first !== 'real') {
  const rows = [['', 'whole', 'in pieces', 'missed', 'end noticed after', 'turns a minute with nobody there']];
  for (const kind of kinds) {
    const n = Number(first), count = { whole: 0, pieces: 0, missed: 0 }, ends = [];
    for (let i = 0; i < n; i++) {
      const s = scene(voices[(i * 7) % voices.length], 9000 + i * 13, kind), hits = find(s.sound, {}, NEAR).filter((f) => !f.nothing && Math.min(f.to, s.to) - Math.max(f.from, s.from) > 0.1), share = hits.reduce((a, f) => a + Math.min(f.to, s.to) - Math.max(f.from, s.from), 0) / (s.to - s.from);
      if (share < 0.8) count.missed++; else { count[hits.length === 1 ? 'whole' : 'pieces']++; ends.push(Math.max(0, hits.at(-1).to - s.to) * 1000); }
    }
    const alone = [1, 2, 3].flatMap((k) => find(scene(null, 70 + k, kind, 20).sound, {}, NEAR)).filter((f) => !f.nothing).length;
    rows.push([nameOf(kind), percent(count.whole, n), percent(count.pieces, n), percent(count.missed, n), `${part(ends, 0.5).toFixed(0)} ms`, alone]);
  }
  table(rows); process.exit(0);
}

// ---------- the whole way ----------
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));
let seconds = 0, thoughts = 0; const ears = [];
const real = sarvam({ key: process.env.SARVAM_API_KEY }), service = {
  ear({ language, on }) { // Sarvam does not like it when many lines are opened in a minute: they go from one counter to the next
    const i = ears.findIndex((e) => e.language === language), e = i < 0 ? { language } : ears.splice(i, 1)[0]; e.on = on;
    e.real ??= real.ear({ language, on: { words: (t) => e.on?.words(t), sentence: (t) => e.on?.sentence(t), lost: (why) => { console.log(`the ear is lost: ${why}`); e.on?.lost(why); } } });
    return { ...e.real, hint() {}, sound(b) { seconds += b.length / 2 / RATE; e.real.sound(b); }, close() { e.on = null; ears.push(e); } };
  },
  mind: async (...a) => { const r = await real.mind(...a); thoughts += r.rupees; return r; },
};
const kind = JSON.parse(readFileSync(new URL('shops/vegetables.json', root), 'utf8')), rooms = shops(), desk = counters({ rooms });
/** A shop in the middle of a talk: a kilo of onions is on the bill, somebody has asked for tomatoes. */
async function shop(language) {
  const made = await rooms.create({ ...kind, name: 'S', language, upi: 's@upi' });
  await desk.press(made.id, [{ do: 'settings', value: { check: 'ask', voice: false } }, { do: 'want', good: 'onion', qty: 1 }, { do: 'ask', good: 'tomato' }]); return { ...made, room: await rooms.enter(made.id, made.key) };
}
const key = (name) => name && loose(sound(name)), lines = (bill) => JSON.stringify(bill.lines.map((l) => [l.good, l.qty, l.price]));
/** All that a sentence can change. A name counts by its sound: the ear may write it in other letters. */
const state = (s) => JSON.stringify([lines(s.bill), s.bill.status, s.bill.ask, s.bill.off, Object.entries(s.talk).filter(([, t]) => t.open || t.offers.length > 1).map(([id, t]) => [id, t.offers, t.open]), s.goods.map((g) => [g.id, g.stock, g.price]), Object.entries(s.book).map(([n, r]) => [key(n), r]), s.closing && [s.closing.how, key(s.closing.name)]]);

async function play({ voice, language, kind: k, seed, alone }) {
  const right = await shop(language), here = await shop(language), s = scene(alone ? null : voice, seed, k, 20), before = lines(here.room.shop.bill), heard = [], seen = [];
  if (!alone) await desk.sentence(right.id, voice.said, { shop: right.room.shop, service });
  const wanted = lines(right.room.shop.bill);
  let finder; const started = performance.now(), show = (view) => seen.push([performance.now(), lines(view.bill)]);
  const line = { open: true, close() {}, send(m) { if (m.t === 'view') show(m.view); if (m.t === 'meant') finder?.meant(); if (m.t === 'words') finder?.pace(m.pace); if (m.t === 'maybe') show(m.view); if (m.t === 'heard' && m.text) heard.push(m.text); } };
  session(line, { rooms, counters: desk, service: () => ({ ...service, empty: () => false }) }); const say = (m) => line.onmessage(JSON.stringify(m)); say({ t: 'hi', id: here.id, key: here.key }); await wait(20); say({ t: 'listen' });
  const bytes = (x) => Buffer.from(Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767).buffer);
  finder = new Finder({ start: (x) => { say({ t: 'talk' }); line.onmessage(bytes(x)); }, more: (x) => line.onmessage(bytes(x)), end: () => say({ t: 'over' }), noise: () => say({ t: 'noise' }) }); finder.near = NEAR;
  await wait(1200);
  const skip = alone ? 0 : Math.max(0, s.from - 0.8), zero = performance.now() - skip * 1000; // the shop before the voice goes by quickly, everything else in real time
  for (let i = 0; i < s.sound.length; i += 512) { const late = zero + ((i + 512) / RATE) * 1000 - performance.now(); if (late > 4) await wait(late); finder.push(s.sound.subarray(i, i + 512)); }
  if (finder.speaking) say({ t: 'over' }); await wait(1500); line.open = false; line.onclose();
  const spoken = zero + s.to * 1000, hit = seen.findIndex(([, l]) => l === wanted), shown = wanted !== before && hit >= 0 && seen.at(-1)[1] === wanted ? seen[hit][0] - spoken : null;
  return { said: alone ? null : voice.said, speech: alone ? null : voice.language, shop: language, noise: nameOf(k), heard, right: alone ? state(here.room.shop) === state(right.room.shop) : state(here.room.shop) === state(right.room.shop), shown, took: performance.now() - started };
}
const n = Number(many), jobs = Array.from({ length: n }, (_, i) => { const voice = voices[i % voices.length]; return { voice, language: voice.language === 'te' || (i + Math.floor(i / voices.length)) % 2 ? 'te' : voice.language, kind: kinds[(i * 5 + Math.floor(i / voices.length)) % kinds.length], seed: 40_000 + i }; });
for (const k of kinds.filter(([, below]) => below === 10)) jobs.push({ alone: true, language: 'te', kind: k, seed: 50_000 });
const todo = [...jobs], results = [];
await Promise.all(Array.from({ length: 16 }, async (_, i) => { await wait(i * 90); while (todo.length) results.push(await play(todo.pop())); }));

const talks = results.filter((r) => r.said), quiet = results.filter((r) => !r.said), row = (name, list) => { const t = list.map((r) => r.shown).filter((x) => x !== null); return [name, list.length, percent(list.filter((r) => r.right).length, list.length), t.length ? `${(part(t, 0.5) / 1000).toFixed(2)} s` : '']; };
table([['', 'sentences', 'did the right thing', 'bill is right after'], ...kinds.map(nameOf).map((name) => row(name, talks.filter((r) => r.noise === name))).filter((r) => r[1]), ...['te', 'hi', 'ta', 'en'].flatMap((a) => (a === 'te' ? ['te'] : ['te', a]).map((b) => [a, b])).map(([a, b]) => row(`${a} spoken in a ${b} shop`, talks.filter((r) => r.speech === a && r.shop === b))).filter((r) => r[1]), row('all', talks)]);
console.log(`\n${talks.filter((r) => !r.right).map((r) => `${r.noise}, ${r.shop} shop: ${r.said}  ->  ${r.heard.join(' | ') || '(nothing)'}`).join('\n')}`);
console.log(`\nNobody there, 20 seconds each: ${quiet.map((r) => `${r.noise.split(',')[0]}: ${r.heard.length ? `"${r.heard.join(' | ')}"` : 'silent'}${r.right ? '' : ' CHANGED THE BILL'}`).join('; ')}`);
console.log(`₹${(seconds * PRICE.second).toFixed(2)} for listening, ₹${thoughts.toFixed(2)} for thinking`);
writeFileSync(new URL('data/heard.json', root), JSON.stringify(results.map(({ took, ...r }) => r), null, 1)); process.exit(0);
