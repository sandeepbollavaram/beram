// Somebody orders by phone, and later stands at the counter.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { house } from '../server/house.js';

async function shop() {
  const home = house({ service: null }), { id } = await home.rooms.create({ kind: 'vegetables', name: 'Test', language: 'en', upi: 'a@upi', goods: (await import('../shops/vegetables.json', { with: { type: 'json' } })).default.goods }), key = await home.rooms.pair(id);
  return { home, id, look: () => home.rooms.look(id), ask: async (body, k = key) => home.order(`Bearer ${k}`, typeof body === 'string' ? body : JSON.stringify(body)) };
}
test('the caller hears the prices of the shop, and nothing is written down before "yes"', async () => {
  const s = await shop(), r = await s.ask({ said: 'two kilos of tomatoes and one kilo of onions', name: 'Ramesh' });
  assert.equal(r.total, 115); assert.deepEqual(r.lines.map((l) => l.rupees), [80, 35]); assert.match(r.say, /115 rupees/); assert.equal(r.noted, false); assert.equal(s.look().orders.length, 0); assert.equal(s.look().bill.lines.length, 0);
});
test('an order waits for its customer, and becomes the bill at the price that was named', async () => {
  const s = await shop(); await s.ask({ said: 'two kilos of tomatoes' }); const r = await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: true }); assert.ok(r.noted); const [o] = s.look().orders; assert.equal(o.name, 'Ramesh');
  await s.home.desk.press(s.id, [{ do: 'tag', good: 'tomato', rupees: 60 }]); await s.home.desk.press(s.id, [{ do: 'fetch', n: o.n }]);
  assert.deepEqual(s.look().bill.lines.map((l) => [l.good, l.qty, l.price]), [['tomato', 2, 40]]); assert.equal(s.look().orders.length, 0);
});
test('a customer at the counter is not pushed aside by an order', async () => {
  const s = await shop(); await s.home.desk.press(s.id, [{ do: 'want', good: 'onion', qty: 1 }]); await s.ask({ said: 'two kilos of tomatoes' }); await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: 'true' }); const [o] = s.look().orders;
  await s.home.desk.press(s.id, [{ do: 'fetch', n: o.n }]); assert.deepEqual(s.look().bill.lines.map((l) => l.good), ['onion']); assert.equal(s.look().orders.length, 1);
});
test('more than there is, and what the shop does not have, is said openly', async () => { const s = await shop(), r = await s.ask({ said: 'fifty kilos of brinjal' }); assert.deepEqual(r.short, ['brinjal']); const none = await s.ask({ said: 'hello, is anybody there?' }); assert.equal(none.total, 0); assert.equal(none.noted, false); });
test('only with the key of the shop', async () => { const s = await shop(); assert.equal(await s.ask({ said: 'two kilos of tomatoes' }, 'nobody.nothing'), null); assert.equal(await s.home.order('', '{}'), null); assert.ok((await s.ask('no json')).trouble); });
test('anybody may call a sample shop, but no other one, without a key', async () => {
  const s = await shop(), said = JSON.stringify({ said: 'two kilos of tomatoes' }); assert.equal(await s.home.order(null, said, s.id), null); assert.equal((await s.home.order(null, said, 'beram-on-the-phone')).total, 80); assert.equal(await s.home.order(null, said, '../x'), null);
});
test('nothing is written down at a price that the caller has not heard', async () => {
  const s = await shop(); await s.ask({ said: 'two kilos of tomatoes' }); const more = { said: 'two kilos of tomatoes and one kilo of onions', name: 'Ramesh', sure: true };
  const first = await s.ask(more); assert.equal(first.noted, false); assert.equal(first.total, 115); assert.equal(s.look().orders.length, 0); // onions have come to it: the new total has to be read out first
  assert.ok((await s.ask(more)).noted); assert.equal(s.look().orders.length, 1); assert.equal((await s.ask(more)).noted, false); assert.equal(s.look().orders.length, 1); // and it is not written down twice
  await s.ask({ said: 'two kilos of brinjal' }); await s.home.desk.press(s.id, [{ do: 'tag', good: 'brinjal', rupees: 70 }]); assert.equal((await s.ask({ said: 'two kilos of brinjal', sure: true })).noted, false); // the price has changed in between
});
test('the shop falls asleep between two sentences of a call and still knows the price; and "undo" at the counter does not lose an order', async () => {
  const s = await shop(); await s.home.desk.press(s.id, [{ do: 'want', good: 'onion', qty: 1 }]); await s.ask({ said: 'two kilos of tomatoes' }); assert.equal(s.look().quotes.length, 1); assert.deepEqual(s.look().bill.lines.map((l) => l.good), ['onion']);
  assert.ok((await s.ask({ said: 'two kilos of tomatoes', name: 'Ramesh', sure: true })).noted); assert.equal(s.look().quotes.length, 0); await s.home.desk.press(s.id, [{ do: 'undo' }]); assert.equal(s.look().bill.lines.length, 0); assert.equal(s.look().orders.length, 1);
});
