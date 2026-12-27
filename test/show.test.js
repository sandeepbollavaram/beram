// The small purchase that the box plays before anybody has touched it: worked out by the rules, right in every language.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ALL from '../box/words/all.js';
import { openShop } from '../core/shop.js';
import { show } from '../server/show.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), sample = (language) => openShop({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: 'Test', language, upi: 'beram@sample', sample: true, date: '2026-12-27' });
test('question, price, bargaining, two kilos, the code, the money: in eleven languages', () => {
  for (const l of Object.keys(ALL)) {
    const steps = show(sample(l)), seen = steps.map((s) => s.view.bill), last = seen.at(-1); assert.deepEqual(steps.map((s) => s.mine), [false, true, false, true, false, true, false, true, true], l);
    assert.deepEqual([last.status, last.total, last.lines.length, last.lines[0].qty, last.lines[0].price], ['paid', 76, 1, 2, 38], l); assert.ok(seen.some((b) => b.status === 'paying' && b.upi), l); assert.match(steps[3].text, /38/); assert.match(steps.at(-1).text, /76/); assert.ok(JSON.stringify(steps).length < 8000);
  }
});
test('the shop itself is not touched by it', () => { const shop = sample('te'), before = JSON.stringify(shop); show(shop); assert.equal(JSON.stringify(shop), before); });
