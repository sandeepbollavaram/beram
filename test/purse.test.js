// What strangers may spend: every server counts, and all of them count together.
import test from 'node:test';
import assert from 'node:assert/strict';
import { daily, purse } from '../server/purse.js';

const shelf = () => { const all = new Map(); return { all, async add(date, rupees) { await null; if (rupees) all.set(date, (all.get(date) ?? 0) + rupees); return all.get(date) ?? 0; } }; }; // what cloud/worker.js calls Purse
const three = { mind: async () => ({ text: '', rupees: 3 }) }, wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

test('servers that know nothing of each other share one purse', async () => {
  const place = shelf(), open = () => purse(three, { day: 10, store: () => place, every: 5 }), a = open(), b = open(); await Promise.all([a.meet(), b.meet()]);
  const here = a({}), there = b({}); await here.mind(); await here.mind(); await wait(20); assert.equal([...place.all.values()][0], 6);
  await b.meet(); assert.equal(there.empty(), false); await there.mind(); await there.mind(); assert.equal(there.empty(), true); await wait(20); assert.equal([...place.all.values()][0], 12);
  await a.meet(); assert.equal(here.empty(), true, 'the first server has heard of it');
  const late = open(); await late.meet(); assert.equal(late({}).empty(), true, 'and a server that starts now knows it from the beginning');
});
test('nothing is counted twice when several come at once', async () => {
  const place = shelf(), a = purse(three, { day: 100, store: () => place, every: 5 }), guest = a({}); await a.meet(); await guest.mind(); await Promise.all([a.meet(), a.meet(), a.meet()]); assert.equal([...place.all.values()][0], 3);
});
test('a guest does not get a new purse by letting the server fall asleep', async () => {
  const spent = new Map(), ledger = { get: (d) => spent.get(d) ?? 0, add: (d, r) => spent.set(d, (spent.get(d) ?? 0) + r) }, open = () => purse(three, { guest: 5, ledger })({});
  await open().mind(); assert.equal(open().empty(), false); await open().mind(); assert.equal(open().empty(), true); assert.equal(open().spent, 6);
});
test('a server that cannot reach the others spends a quarter, not a whole day', async () => {
  for (const store of [() => null, () => ({ add: async () => { throw new Error('away'); } })]) {
    const error = console.error; console.error = () => {}; const a = purse(three, { day: 20, store, every: 5 }); await a.meet(); const g = a({}); await g.mind(); assert.equal(g.empty(), false); await g.mind(); assert.equal(g.empty(), true, '6 of 20 rupees'); console.error = error;
  }
});
test('some days may cost more, and then the usual comes back by itself', async () => {
  let now = new Date('2026-12-29T12:00:00Z'); const place = shelf(), a = purse(three, { day: daily('4', '10 until 2026-12-29'), store: () => place, every: 5, clock: () => now }), g = a({}); await a.meet(); for (let i = 0; i < 3; i++) await g.mind(); assert.equal(g.empty(), false); await g.mind(); assert.equal(g.empty(), true);
  now = new Date('2026-12-29T18:31:00Z'); assert.equal(g.empty(), false); await g.mind(); assert.equal(g.empty(), false); await g.mind(); assert.equal(g.empty(), true, '6 of 4'); assert.equal(daily('40')('2026-12-27'), 40); assert.equal(daily('40', 'nonsense')('2026-12-27'), 40);
});
test('a new day has a new purse', async () => {
  let now = new Date('2026-12-26T18:00:00Z'); const place = shelf(), a = purse(three, { day: 5, store: () => place, every: 5, clock: () => now }), g = a({}); await a.meet(); await g.mind(); await g.mind(); assert.equal(g.empty(), true); await wait(20);
  now = new Date('2026-12-26T18:31:00Z'); assert.equal(g.empty(), false, 'midnight in India'); await a.meet(); assert.equal(g.empty(), false); assert.deepEqual([...place.all.keys()], ['2026-12-26']);
});
test('a new sample shop is no new purse: everybody behind one connection shares ten rupees', async () => {
  const all = shelf(), home = shelf(), other = shelf(), open = (visitor) => purse(three, { day: 100, guest: 5, network: 10, store: () => all, visitor: () => visitor, every: 5 }); let paid = 0;
  for (let i = 0; i < 5; i++) { const shop = open(home); await shop.meet(); const g = shop({}); while (!g.empty()) { await g.mind(); paid += 3; } await shop.meet(); }
  assert.equal(paid, 12); const next = open(other); await next.meet(); assert.equal(next({}).empty(), false, 'somebody else is not touched by it');
  const lost = open({ add: async () => { throw new Error('away'); } }), error = console.error; console.error = () => {}; await lost.meet(); console.error = error; const g = lost({}); assert.equal(g.empty(), false); await g.mind(); await g.mind(); assert.equal(g.empty(), true);
});
