// The box changes to a fresh line while somebody speaks. For a moment two lines hold the same sentence, and the old one must not say
// "done" for something that only the new one can still write down. A storm lost one sentence of 1,504 this way on 27 December 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { counters } from '../server/counter.js';
import { session } from '../server/line.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** A shop and two lines into it. Every ear answers when the test says so. */
async function two() {
  const rooms = shops({ store: null }), desk = counters({ rooms }), { id, key } = await rooms.create({ ...kind, name: 'S', language: 'en', upi: 'me@okaxis', sample: false, settings: { chat: false } }), ears = [], lines = [];
  const service = () => ({ empty: () => false, ear: ({ on }) => { const e = { on, start() {}, stop() {}, sound() {}, close() {}, hint() {} }; ears.push(e); return e; }, async *voice() { /* silent */ }, mind: async () => { throw new Error('no model'); } });
  for (const _ of [1, 2]) { const line = { open: true, sent: [], send(m) { this.sent.push(typeof m === 'string' ? JSON.parse(m) : m); }, close() {} }; session(line, { rooms, counters: desk, service, sample: null }); line.onmessage(JSON.stringify({ t: 'hi', id, key, language: 'en' })); await wait(20); line.say = (k) => { line.onmessage(JSON.stringify({ t: 'talk', k })); line.onmessage(JSON.stringify({ t: 'over' })); }; line.got = (t, k) => line.sent.some((m) => m.t === t && m.k === k); lines.push(line); }
  return { rooms, id, ears, lines, said: () => rooms.look(id) && [...rooms.said(id).values()] };
}
for (const [what, text] of [['loses its ear', null], ['has heard nothing', '']]) test(`the old line ${what}: it says neither "done" nor "again" for a sentence that the new line holds`, async () => {
  const { lines: [old, fresh], ears, said } = await two(); old.say(7); fresh.say(7); await wait(10); assert.equal(ears.length, 2);
  ears[0].on.sentence(text); await wait(20); assert.equal(old.got('done', 7), false); assert.equal(old.got('trouble', 7), false);
  ears[1].on.sentence('two kilos of tomatoes'); await wait(60); assert.equal(fresh.got('done', 7), true); assert.deepEqual(said(), ['two kilos of tomatoes']);
});
test('whoever holds the sentence alone still asks for it once more', async () => {
  const { lines: [, fresh], ears } = await two(); fresh.say(8); await wait(10); ears.at(-1).on.sentence(null); await wait(20); assert.equal(fresh.sent.some((m) => m.t === 'trouble' && m.why === 'again' && m.k === 8), true); assert.equal(fresh.got('done', 8), true);
});
test('both lines understand it: it is written down once', async () => {
  const { lines: [old, fresh], ears, said } = await two(); old.say(9); fresh.say(9); await wait(10); for (const e of ears) e.on.sentence('two kilos of tomatoes'); await wait(80); assert.deepEqual(said(), ['two kilos of tomatoes']); assert.equal(old.got('done', 9) && fresh.got('done', 9), true);
});
