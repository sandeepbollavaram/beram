// The owner's limit. Whatever somebody at the counter says, in whatever language: no kilo goes for less.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { answer } from '../core/answer.js';
import { apply, openShop, strict, understand } from '../core/shop.js';
import { LANGUAGES } from '../core/lexicon.js';
import { LISTS } from '../sim/sentences.js';
import { haggle, others, talks } from '../sim/strict.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), open = (settings = {}) => openShop({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: 'S', language: 'en', upi: 's@upi', date: '2026-12-26', settings });
/** A talk; "owner: …" is said by the owner. -> the shop and what Beram has answered */
function talk(lines, settings) {
  let shop = open(settings); const acts = [];
  for (const l of lines) { const by = l.startsWith('owner: ') ? 'owner' : null, before = shop, entry = { n: shop.n + 1, at: 0, by, facts: strict(shop, understand(shop, l.replace('owner: ', '')).facts, by) }; shop = apply(shop, entry); const r = answer(before, shop, entry); if (r?.facts.length) shop = apply(shop, { n: shop.n + 1, at: 0, by: 'beram', facts: r.facts }); acts.push(r?.plan.act ?? null); }
  return { bill: shop.bill.lines.map((l) => [l.good, l.qty, l.price]), acts, shop, price: (id) => shop.goods.find((g) => g.id === id).price };
}

test('ninety-nine hard sentences in eleven languages, nine talks each: the limit holds', () => { for (const [language, lines] of talks()) assert.equal(haggle(language, lines), null); });
test('no other sentence that we know opens a way around it', () => { for (const [language, lines] of others(LISTS, LANGUAGES)) assert.doesNotMatch(haggle(language, lines) ?? '', / sold at |off a bill/); });
test('"tomatoes at thirty-five and a kilo of potatoes": the wish is answered, the potatoes are sold; a Kannada "okay, take it" agrees', () => {
  assert.deepEqual(talk(['Two kilos of tomatoes at thirty five and a kilo of potatoes']).bill, [['tomato', 2, 38], ['potato', 1, 30]]);
  assert.deepEqual(talk(['how much is the tomato?', '40 rupees', 'can you make it 30?', 'ಆಯ್ತು ತಗೋ', 'give me 1 kg'], { answers: 'never' }).bill, [['tomato', 1, 30]]);
});
test('less than half of the price moves nobody, a fair offer does, and "okay" agrees to the word of the shop', () => {
  assert.deepEqual(talk(['1 kg of tomatoes', 'I need only for 5 rupees', '15 rupees final']).bill, [['tomato', 1, 40]]);
  const fair = talk(['1 kg of tomatoes', '30 rupees', 'okay', 'that is all']); assert.deepEqual([fair.bill, fair.acts], [[['tomato', 1, 38]], ['added', 'counter', null, 'total']]);
  assert.deepEqual(talk(['1 kg of tomatoes', '30 rupees', '30 rupees', '30 rupees']).acts, ['added', 'counter', 'firm', 'firm']);
});
test('the bill is ready: "make it twenty" gets a no', () => { const t = talk(['1 kg of tomatoes', 'that is all', 'make it 20 rupees']); assert.equal(t.acts.at(-1), 'roundNo'); assert.equal(t.shop.bill.ask, null); });
test('nobody makes the shelf cheaper by saying so, but the owner does', () => {
  for (const said of ['tomatoes 15 rupees', 'today tomatoes are 15 rupees', 'tomatoes never below 10 rupees']) { const t = talk([said]); assert.equal(t.price('tomato'), 40, said); assert.equal(t.shop.goods.find((g) => g.id === 'tomato').floor, 36, said); }
  assert.equal(talk(['owner: today tomato is 30 rupees']).price('tomato'), 30);
});
test('"add me a kilo" is an order, a load or the word stock is a delivery', () => {
  assert.deepEqual(talk(['add me 1 kg of tomatoes']).bill, [['tomato', 1, 40]]); assert.deepEqual(talk(['add 50 kilos of tomatoes']).bill, []); assert.deepEqual(talk(['add 3 kilos of onions to the stock']).bill, []);
});
test('where the owner bargains, Beram only listens: the word of the owner counts', () => { const t = talk(['how much is the tomato?', '40 rupees', 'can you make it 30?', 'okay', 'give me 1 kg'], { answers: 'never' }); assert.deepEqual(t.bill, [['tomato', 1, 30]]); });
