// Who has changed what? The owner sees every price and every stock-in of the day, and from whose phone it came. And the box thanks
// the customer, not the phone in the owner's pocket.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { counters } from '../server/counter.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), plain = (id, rooms) => rooms.edits(id).map(({ n, at, names, unit, ...e }) => e);
async function shop() { const rooms = shops({ store: null }), desk = counters({ rooms }), { id } = await rooms.create({ ...kind, name: 'Real', language: 'en', upi: 'me@okaxis', sample: false }); return { id, desk, rooms, price: (g) => rooms.look(id).goods.find((x) => x.id === g).price, stock: (g) => rooms.look(id).goods.find((x) => x.id === g).stock }; }
test('a price, a delivery and a new product are written down with the device they came from', async () => {
  const it = await shop(), { id, desk, rooms } = it, old = it.price('tomato'), had = it.stock('onion');
  await desk.press(id, [{ do: 'tag', good: 'tomato', rupees: old + 5 }], { hand: 'helper' }); await desk.press(id, [{ do: 'stock', good: 'onion', qty: 20 }], { hand: 'owner' }); await desk.press(id, [{ do: 'new', name: 'Soap', rupees: 30, qty: 12, unit: 'piece' }], { hand: 'owner' });
  const [a, b, c] = plain(id, rooms); assert.deepEqual(a, { hand: 'helper', good: 'tomato', price: [old, old + 5] }); assert.deepEqual(b, { hand: 'owner', good: 'onion', stock: [had, had + 20] }); assert.equal(c.fresh, true); assert.deepEqual(c.price, [null, 30]); assert.deepEqual(c.stock, [0, 12]);
  assert.equal(desk.books(id).edits.length, 3); assert.equal(desk.shelf(id).edits, undefined, 'a helper does not see the list');
});
test('what is sold is no change; what is taken back is gone from the list; "sold out" is one', async () => {
  const it = await shop(), { id, desk, rooms } = it; await desk.press(id, [{ do: 'want', good: 'lemon', qty: 2 }]); await desk.press(id, [{ do: 'code' }]); await desk.press(id, [{ do: 'paid', how: 'cash', sure: true }], { hand: 'owner' }); assert.equal(rooms.look(id).bill.status, 'paid'); assert.deepEqual(plain(id, rooms), []);
  await desk.press(id, [{ do: 'tag', good: 'tomato', rupees: 99 }], { hand: 'owner' }); await desk.press(id, [{ do: 'undo' }], { by: 'owner', hand: 'owner' }); assert.deepEqual(plain(id, rooms), []); const had = it.stock('okra');
  await desk.press(id, [{ do: 'out', good: 'okra' }], { hand: 'helper' }); assert.deepEqual(plain(id, rooms), [{ hand: 'helper', good: 'okra', stock: [had, 0] }]);
});
test('the box says thank you when the owner touches "paid"', async () => {
  const it = await shop(), { id, desk, rooms } = it, heard = [], pocket = []; rooms.at(id).mouth = (text) => heard.push(text); rooms.at(id).pocket = (text) => pocket.push(text);
  await desk.press(id, [{ do: 'want', good: 'lemon', qty: 2 }]); await desk.press(id, [{ do: 'code' }]); const r = await desk.press(id, [{ do: 'paid', how: 'phone', sure: true }], { hand: 'owner' }); desk.aloud(id, r.plan); assert.equal(heard.length, 1); assert.match(heard[0], /thank/i); assert.deepEqual(pocket, []);
});
