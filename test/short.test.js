// The shortest answers. "बस" alone was no word at all on the Marathi page, and a "no" was met with silence.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer } from '../core/answer.js';
import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { before } from '../sim/latin.js';
import { short } from '../sim/short.js';

test('one or two words, in eleven languages: that is all, agreed, no, and how many', async () => { const all = await short(); assert.equal(all.length, 154); assert.deepEqual(all.filter((x) => x.wrong), []); });
test('a "no" to the price of Beram: it is said once more, and not one rupee lower, however often', async () => {
  let shop = before('hi', 'yes'); for (let i = 0; i < 4; i++) { const { facts } = await think('नहीं', shop), entry = { n: shop.n + 1, at: (shop.n + 1) * 1000, said: 'नहीं', facts }, after = apply(shop, entry), { plan, facts: own } = answer(shop, after, entry); assert.equal(plan.act, 'firm'); assert.equal(plan.price, 38); assert.deepEqual(own, []); shop = after; }
});
