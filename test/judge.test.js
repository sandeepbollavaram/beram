// The first visit: a discount before anything is named, the sum, and "that is all". Silence is wrong each time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer } from '../core/answer.js';
import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { BESIDE, judge, LESS2, OVER2 } from '../sim/judge.js';
import { standing } from '../sim/part.js';

const wrong = (all) => all.filter((x) => x.wrong);
test('"can I get a discount?" and "that is all", in eleven languages', async () => { const all = await judge(); assert.equal(all.length, 52); assert.deepEqual(wrong(all), []); });
test('the same in other words, and what people say beside an empty counter wakes nobody', async () => { const all = await judge(OVER2, LESS2, BESIDE); assert.equal(all.length, 75); assert.deepEqual(wrong(all), []); });
test('the sum is said once more when it is over, and not at every word after that', async () => {
  let shop = standing('en'); const said = [];
  for (const text of ['how much is it in all?', "that's all", 'ok, that will be all', "that's it"]) { const { facts } = await think(text, shop), entry = { n: shop.n + 1, at: (shop.n + 1) * 1000, said: text, facts }, after = apply(shop, entry); said.push(answer(shop, after, entry)?.plan.act ?? null); shop = after; }
  assert.deepEqual(said, ['total', 'total', null, null]);
});
