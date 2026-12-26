// Marathi and Hindi share their letters. Whose word is it?
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vegetables from '../shops/vegetables.json' with { type: 'json' };
import kirana from '../shops/kirana.json' with { type: 'json' };
import { rewrite } from '../core/letters.js';
import { apply, openShop, shelfOf, understand } from '../core/shop.js';
import { tongue } from '../core/tongue.js';

const shop = (language, kind = vegetables) => openShop({ ...kind, name: 'Test', language, upi: 'a@upi', date: '2026-12-26' }), facts = (s, text) => understand(s, text).facts.map((f) => Object.values(f).join(' ')).join(' & ') || '-';

test('the language of the shop is asked first, the other one after it', () => {
  assert.equal(facts(shop('mr'), 'दोन किलो टोमॅटो द्या'), 'want tomato 2'); assert.equal(facts(shop('mr'), 'दो किलो टमाटर दे दीजिए'), 'want tomato 2'); // a Hindi customer in a Marathi shop
  assert.equal(facts(shop('hi'), 'दो किलो टमाटर दे दीजिए'), 'want tomato 2'); assert.equal(facts(shop('hi'), 'आज हवा तेज़ है'), '-');
});
test('salt is no sweet: मीठ is Marathi, मीठा is Hindi', () => { assert.equal(facts(shop('mr', kirana), 'एक पाकीट मीठ द्या'), 'want salt 1'); assert.equal(facts(shop('hi', kirana), 'कुछ मीठा है क्या'), '-'); });
test('Beram answers in the language that was spoken', () => {
  for (const at of ['mr', 'hi', 'te']) { const shelf = shelfOf(shop(at)); assert.equal(tongue('मला दोन किलो कांदे पाहिजेत', shelf), 'mr', at); assert.equal(tongue('मुझे दो किलो प्याज चाहिए', shelf), 'hi', at); }
});
test('a new product and a strange name get the right letters', () => {
  let s = shop('mr'); s = apply(s, { n: 1, at: 0, by: 'owner', facts: understand(s, 'पपई दहा किलो आले, साठ रुपये किलो').facts }); assert.deepEqual(s.goods.at(-1).names, { mr: 'पपई' }); assert.equal(rewrite('రమేష్', 'mr'), 'रमेष');
});
