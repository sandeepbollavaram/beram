// Whoever only touches the yellow line, again and again, buys two kilos of tomatoes in every language, by the rules alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guide } from '../box/guide.js';
import ALL from '../box/words/all.js';
import { counters } from '../server/counter.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const open = async (language, sample = true) => { const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: 'Guide', language, upi: 'beram@sample', sample }); return { rooms, desk, id, view: () => desk.view(rooms.look(id)) }; };
for (const l of Object.keys(ALL)) test(`the guide leads through a purchase: ${l}`, async () => {
  const { rooms, desk, id, view } = await open(l), way = [], words = ALL[l].box.try; assert.equal(words.length, 6); assert.equal(guide(view(), words).step, 'ask');
  for (let i = 0; i < 6; i++) { const g = guide(view(), words); if (!g) break; way.push(g.step); await desk.sentence(id, g.text, { shop: rooms.look(id) }); }
  assert.deepEqual(way, ['ask', 'offer', 'take', 'end']); const { bill } = view(); assert.deepEqual([bill.status, bill.total, bill.lines.length], ['paying', 76, 1]);
  await desk.money(id, { rupees: 76 }); assert.equal(guide(view(), words).step, 'owner');
  await desk.sentence(id, ALL[l].owner.try, { by: 'owner', shop: rooms.look(id), office: true }); const tomato = rooms.look(id).goods.find((g) => g.id === 'tomato'); assert.deepEqual([tomato.cost, tomato.price], [25, 33]);
});
test('after a detour the guide is right again, and in a real shop it is silent', async () => {
  const { rooms, desk, id, view } = await open('en'), words = ALL.en.box.try, say = (text) => desk.sentence(id, text, { shop: rooms.look(id) }); await say('a kilo of onions'); assert.equal(guide(view(), words).step, 'end'); await say('and tomatoes, how much?'); assert.equal(guide(view(), words).step, 'end');
  const real = await open('en', false); assert.equal(guide(real.view(), words), null);
});
test('as the owner of the sample shop the line offers three questions, and the books answer each of them', async () => {
  const { rule } = await import('../box/guide.js'), { questions } = await import('../core/ask.js');
  for (const [language, w] of Object.entries(ALL)) { const { view, id, rooms } = await open(language); assert.deepEqual([0, 1, 2, 3].map((i) => questions(rule(view(), w.box.rule, i).text, rooms.look(id))[0]?.about), ['today', 'low', 'best', 'today'], language); }
  const real = await open('en', false); assert.equal(rule(real.view(), ALL.en.box.rule), null);
});
