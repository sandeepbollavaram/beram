import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { qr, qrPath } from '../core/qr.js';
import { apply, openShop } from '../core/shop.js';
import { check, person, think } from '../server/mind.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const shop = apply(openShop({ ...kind, name: 'Test', language: 'te', upi: 'test@upi', date: '2026-12-26' }), { n: 1, at: 0, facts: [{ do: 'want', good: 'tomato', qty: 2 }] });
const says = (...facts) => JSON.stringify({ lang: 'te', do: facts }), mind = (answer) => ({ mind: async () => ({ text: answer, rupees: 0.01 }) });

test('a number that nobody said is thrown away', () => {
  assert.deepEqual(check(says({ do: 'want', good: 'onion', qty: 3, unit: 'kg' }), 'ఉల్లిపాయ మూడు కిలోలు', shop).facts, [{ do: 'want', good: 'onion', qty: 3 }]);
  assert.deepEqual(check(says({ do: 'want', good: 'onion', qty: 4, unit: 'kg' }), 'ఉల్లిపాయ మూడు కిలోలు', shop).facts, []);
  assert.deepEqual(check(says({ do: 'price', good: 'onion', rupees: 20, by: 'shop' }), 'ఉల్లిపాయ ఎంత', shop).facts, []);
});
test('a product or a name that nobody said is thrown away', () => {
  assert.deepEqual(check(says({ do: 'want', good: 'carrot', qty: 1, unit: 'kg' }), 'ఒక కిలో ఇవ్వండి', shop).facts, []);
  assert.deepEqual([person('Lakshmi', 'లక్ష్మి పేరు మీద రాయండి', shop), person('Sita', 'లక్ష్మి పేరు మీద రాయండి', shop), person('he', 'he will pay', shop)], ['లక్ష్మి', null, null]);
});
test('a name that was heard a little wrong is found in the account book', () => {
  const known = apply(shop, { n: 2, at: 0, facts: [{ do: 'person', name: 'ఇర్ఫాన్' }] }); assert.equal(person('ఇఫ్ఫాన్', 'ఇఫ్ఫాన్ గారి ఖాతాలో వేసుకో', known), 'ఇర్ఫాన్'); assert.equal(person('సీత', 'సీత ఖాతాలో రాయండి', known), 'సీత');
});
test('a promise is not money', async () => {
  assert.ok(!(await think('రేపు డబ్బులు ఇస్తాను', shop, { service: mind(says({ do: 'paid', how: 'cash' })) })).facts.some((f) => f.do === 'paid'));
  assert.deepEqual((await think('డబ్బులు ఇచ్చేశాడు', shop, { service: { mind: () => { throw new Error('nobody should be asked'); } } })).facts, [{ do: 'paid', how: 'cash' }]);
});
test('nonsense from the model, or no answer at all, changes nothing', async () => {
  for (const service of [mind('I am sorry'), mind('{"do":'), { mind: async () => { throw new Error('offline'); } }]) assert.deepEqual((await think('నిన్న వర్షం బాగా పడింది కదా', shop, { service })).facts, []);
});
test('the payment code is drawn as it was when a scanner read it', () => { // read by OpenCV on 25 December 2026
  const text = 'upi://pay?pa=beram@sample&pn=Sri%20Lakshmi&am=129.00&cu=INR&tn=2026-12-25-1', rows = qr(text); assert.equal(rows.length, rows[0].length); assert.equal((rows.length - 17) % 4, 0);
  assert.equal(createHash('sha1').update(qrPath(rows)).digest('hex'), '574e4aa501c1234d1d34af9f3ceff8d8af3e27f9');
});
