// "I got twenty kilos of tomatoes worth twenty-five rupees": the owner of the first shop asked for it in these words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answer } from '../core/answer.js';
import { say } from '../core/say.js';
import { apply, openShop, replay, strict, tidy, understand } from '../core/shop.js';
import { shelfPrice } from '../core/trade.js';
import { think } from '../server/mind.js';
import { bring, SAY, sentences } from '../sim/intake.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), open = (more = {}, language = 'en') => openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-26', ...more });
const tell = (shop, text, by = null) => { const facts = strict(shop, understand(shop, text).facts, by), after = apply(shop, { n: shop.n + 1, at: 1, by, facts }), a = answer(shop, after, { facts }); return { shop: after, facts, text: a?.plan ? say(a.plan, shop.language) : null, tomato: after.goods.find((g) => g.id === 'tomato'), last: after.goods.at(-1) }; };

test('goods of any kind come in, in eleven languages: amount, cost, margin, price', () => {
  for (const l of Object.keys(SAY)) { const all = [...sentences(l)], step = Math.floor(all.length / 40); for (let i = 0; i < all.length; i += step) for (const by of ['owner', null]) assert.equal(bring(all[i], by), null, `${l} ${all[i].said}`); }
});
test('the owner says it in one breath, and Beram never says aloud what was paid', () => {
  const r = tell(open({ sample: true }), 'I got 20 kgs of tomatoes worth 25 rupees'); assert.deepEqual([r.tomato.stock, r.tomato.cost, r.tomato.price], [60, 25, 33]); assert.ok(r.tomato.floor >= 25); assert.doesNotMatch(r.text, /25/); assert.match(r.text, /33/); assert.equal(r.shop.bill.lines.length, 0);
  const two = tell(open(), 'I got 20 kilos of tomatoes at 25 and 10 kilos of onions at 18', 'owner'); assert.deepEqual(two.facts.map((f) => [f.good, f.qty, f.cost]), [['tomato', 20, 25], ['onion', 10, 18]]);
  assert.deepEqual([tell(open(), 'I got 20 kilos of tomatoes at 25, sell at 40', 'owner').tomato].map((g) => [g.cost, g.price]), [[25, 40]]); assert.equal(tell(open(), 'I got 20 kilos of tomatoes at 25 with 20% margin', 'owner').tomato.price, 30);
  assert.deepEqual([tell(open(), '5 bags of cement came, 380 a bag', 'owner').last].map((g) => [g.stock, g.cost]), [[5, 380]]); assert.deepEqual([tell(open(), 'two quintals of rice came at 45', 'owner').last].map((g) => [g.unit, g.stock, g.cost]), [['kg', 200, 45]]);
  assert.deepEqual([tell(open(), 'ten mobile phones came at 8000 rupees each', 'owner').last].map((g) => [g.names.en, g.stock, g.price]), [['mobile phones', 10, 8640]]);
});
test('no language model is asked about it', async () => {
  const r = await think('I got 50 shirts at 300 rupees each', open(), { by: 'owner', service: { mind: async () => { throw new Error('asked'); } } }); assert.deepEqual(r.facts, [{ do: 'new', name: 'shirts', qty: 50, unit: 'piece', cost: 300 }]);
});
test('at the box of a real shop a stranger makes nothing cheaper, unless the owner allows it', () => {
  const text = 'I got 20 kgs of tomatoes worth 5 rupees', real = tell(open(), text); assert.equal(real.tomato.price, 40); assert.equal(real.tomato.stock, 40, 'the owner has not allowed stock-in at the box'); assert.equal(tell(open({ settings: { intake: true } }), text).tomato.price, 7); assert.equal(tell(open(), text, 'owner').tomato.price, 7);
});
test('the owner changes the price once, and the margin is remembered', () => {
  let r = tell(open(), 'I got 20 kilos of tomatoes at 20', 'owner'), shop = apply(r.shop, { n: 9, at: 2, by: 'owner', facts: [{ do: 'tag', good: 'tomato', rupees: 30 }] }); r = tell(shop, 'I got 20 kilos of tomatoes at 30', 'owner'); assert.equal(r.tomato.price, 45);
  assert.equal(shelfPrice(100, { shop: { settings: { margin: 10 } } }).price, 110); assert.ok(tidy({ do: 'settings', value: { margin: 15, intake: true } })); assert.equal(tidy({ do: 'settings', value: { margin: 'much' } }), null); assert.equal(tidy({ do: 'good', value: { ...r.tomato } }).value.cost, 30);
});
test('what a loud shop leaves of it: a lakh that is an "each", and a "came" that nobody heard', async () => {
  const { shops } = await import('../server/shops.js'), { counters } = await import('../server/counter.js'), rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'Loud', language: 'ta' }), hear = (text) => desk.sentence(id, text, { by: 'owner', shop: rooms.look(id), office: true });
  assert.deepEqual(understand(open({}, 'te'), '50 చొక్కాలు తెచ్చాను, 1,00,300.').facts, [{ do: 'new', name: 'చొక్కాలు', qty: 50, unit: 'piece', cost: 300 }]);
  const potato = () => rooms.look(id).goods.find((g) => g.id === 'potato'), had = potato().stock; await hear('30 கிலோ உருளைக்கிழங்கு. கிலோ 18 ரூபாய்.'); assert.deepEqual([potato().stock - had, potato().cost, potato().price], [30, 18, 23]); assert.equal(rooms.look(id).bill.lines.length, 0);
  await hear('உருளைக்கிழங்கு 45'); assert.equal(potato().price, 45, 'a price alone is still the price of the shop');
});
