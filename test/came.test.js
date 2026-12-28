// "Ten kilos of onions came." "Thirty a kilo." What was paid may follow in the next breath.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { answer } from '../core/answer.js';
import { apply, openShop, strict, understand } from '../core/shop.js';
import { came, LATER } from '../sim/came.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const open = (settings = { intake: true }) => openShop({ ...kind, name: 'S', language: 'en', upi: 's@upi', date: '2026-12-28', settings });
const say = (shop, said, at = 0) => apply(shop, { n: shop.n + 1, at, said, facts: strict(shop, understand(shop, said).facts) });
const onion = (shop) => shop.goods.find((g) => g.id === 'onion');

test('goods first, what was paid in the next breath, in eleven languages; a customer who comes then changes nothing', () => {
  for (const list of [came(), came(undefined, LATER, 25)]) assert.deepEqual(list.filter((x) => x.wrong), []);
});
test('the box confirms the new price, and never says aloud what was paid', () => {
  const before = say(open(), 'ten kilos of onions came'), facts = strict(before, understand(before, 'twenty a kilo').facts), entry = { n: before.n + 1, at: 1, said: 'twenty a kilo', facts }, after = apply(before, entry), { plan } = answer(before, after, entry);
  assert.equal(onion(after).cost, 20); assert.equal(onion(after).stock, onion(before).stock); assert.equal(plan.act, 'tag'); assert.equal(plan.price, onion(after).price); assert.notEqual(plan.price, 20);
});
test('three minutes later, after another sentence, or at a box that may not take prices, the number is nobody\'s cost', () => {
  const there = say(open(), 'ten kilos of onions came');
  assert.equal(onion(say(there, 'twenty a kilo', 200_000)).cost, onion(there).cost);
  assert.equal(onion(say(say(there, 'how much are tomatoes?', 1), 'twenty a kilo', 2)).cost, onion(there).cost);
  const shut = say(open({}), 'ten kilos of onions came'); assert.equal(onion(say(shut, 'twenty a kilo', 1)).cost, onion(open()).cost);
});
