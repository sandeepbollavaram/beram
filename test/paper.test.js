// A photo of a supplier's bill, a spoken market list, and the judge who decides whether something was said to the shop.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { openShop } from '../core/shop.js';
import { chat } from '../server/chat.js';
import { list, paper, row } from '../server/paper.js';
import { purse } from '../server/purse.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), shop = openShop({ ...kind, name: 'S', language: 'te', upi: 's@upi', date: '2026-12-26' });
const is = (line, good, qty, unit) => { const r = row(line, shop); assert.deepEqual([r.good, r.qty, r.unit], [good, qty, unit], JSON.stringify(line)); };

test('rows of a bill become goods of the shop, in any language', () => {
  is({ name: 'Onion (big)', quantity: 50, unit: 'kg' }, 'onion', 50, 'kg'); is({ name: 'ఉల్లిగడ్డ', quantity: 20, unit: 'కిలో' }, 'onion', 20, 'kg'); is({ name: 'Ladies Finger', quantity: 500, unit: 'g' }, 'okra', 0.5, 'kg'); is({ name: 'भिंडी', quantity: 5, unit: 'Kg.' }, 'okra', 5, 'kg');
  is({ name: 'నిమ్మకాయ', quantity: 100 }, 'lemon', 100, 'piece'); is({ name: 'Lemon', quantity: 5, unit: 'dozen' }, 'lemon', 60, 'piece'); is({ name: 'Mushrooms', quantity: 8, unit: 'kg' }, null, 8, 'kg'); is({ name: 'Beans', quantity: 8, unit: 'kg' }, 'beans', 8, 'kg');
});
test('bags count when somebody knows what is in one', () => { is({ name: 'Onion', quantity: 2, unit: 'bag', pack: 50 }, 'onion', 100, 'kg'); is({ name: 'Potato 40 kg', quantity: 3, unit: 'bag' }, 'potato', 120, 'kg'); is({ name: 'Onion', quantity: 2, unit: 'bag' }, 'onion', null, 'kg'); is({ name: 'Tomato', quantity: 3, unit: 'bunch' }, 'tomato', null, 'kg'); });
test('what the owner has paid is shown, and never becomes the price of the shop', () => { const r = row({ name: 'Tomato', quantity: 25, unit: 'kg', rate: 24 }, shop); assert.equal(r.cost, 600); assert.ok(!('price' in r) && !('rupees' in r)); });
test('a photo that cannot be read is an empty list, not a guess', async () => { assert.deepEqual(await paper(Buffer.alloc(9), 'image/jpeg', shop, { paper: async () => ({ found: null, rupees: 1 }) }), []); });
test('a spoken list: one line for each thing, amounts at the beginning stay', async () => {
  const said = (text) => list(Buffer.alloc(9), shop, { dictate: async () => ({ text, rupees: 0 }) });
  assert.deepEqual(await said('- టమాటా 40 కిలోలు\n2. ఉల్లిపాయ 2 బస్తాలు\n5 కిలోలు పచ్చిమిర్చి.\n\n'), ['టమాటా 40 కిలోలు', 'ఉల్లిపాయ 2 బస్తాలు', '5 కిలోలు పచ్చిమిర్చి']); assert.deepEqual(await said(''), []);
});
test('when the judge says it was for the family, nobody asks what to answer', async () => {
  let asked = 0; const talk = [{ who: 'counter', text: 'చిన్నూ, వస్తావా?' }], service = (odds, to) => ({ judge: async () => ({ odds: { shop: odds }, rupees: 0 }), mind: async () => { asked++; return { text: JSON.stringify({ to, say: 'నమస్తే అండి!' }), rupees: 0 }; } });
  assert.equal(await chat(talk, shop, 'te', service(0.2, 'shop')), null); assert.equal(asked, 0);
  assert.equal(await chat(talk, shop, 'te', service(0.97, 'family')), 'నమస్తే అండి!'); assert.equal(await chat(talk, shop, 'te', service(0.7, 'family')), null); assert.equal(await chat(talk, shop, 'te', service(0.7, 'shop')), 'నమస్తే అండి!');
  assert.equal(await chat(talk, shop, 'te', { ...service(0, 'shop'), judge: async () => { throw new Error('away'); } }), 'నమస్తే అండి!'); // without the judge the language model decides alone
});
test('photos and lists are paid from the same purse', async () => { const p = purse({ paper: async () => ({ found: {}, rupees: 1 }), dictate: async () => ({ text: '', rupees: 0.2 }) }, { guest: 1 })({}); await p.paper(); assert.equal(p.spent, 1); await assert.rejects(p.dictate()); assert.equal(p.mind, undefined); });
