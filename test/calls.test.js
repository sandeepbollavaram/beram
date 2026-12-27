// Whole orders in one breath: a house number, a phone number and the hour are no kilos, and what is said last counts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { corrected } from '../core/hear.js';
import { apply, openShop, shelfOf, understand } from '../core/shop.js';
import { AGAIN, CALLS, calls } from '../sim/calls.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), open = (language, ...facts) => facts.reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'Test', language, upi: 'a@upi', date: '2026-12-27' }));
const short = (shop, said) => understand(shop, said).facts.filter((f) => f.do !== 'topic').map((f) => [f.do, f.good, f.qty ?? f.rupees].filter((x) => x !== undefined).join(' ')).join(', ');
test('orders on the phone, in eleven languages', async () => {
  for (const x of await calls([...CALLS, ...AGAIN])) if (!x.said.includes('mangoes')) assert.ok(x.right, `${x.said} -> ${x.got} + ${x.strange}`); // mangoes, or else bananas: that one goes to the language model
});
test('the same at the counter: no price and no weight comes out of an address or the time', () => {
  const buying = open('en', { do: 'want', good: 'tomato', qty: 2 }); for (const said of ['my house number is twelve', 'my number is 1234500001', 'I will come back at six', 'we live in street number four']) assert.equal(short(buying, said), '', said);
  for (const [l, said] of [['te', 'మా ఇంటి నంబర్ పన్నెండు'], ['hi', 'मेरा मकान नंबर बारह है'], ['ta', 'என் வீட்டு நம்பர் எட்டு'], ['te', 'ఆరు గంటలకి వస్తాను'], ['hi', 'मैं छह बजे आऊँगा'], ['bn', 'আমি ছটায় আসব'], ['kn', 'ಆರು ಗಂಟೆಗೆ ಬರ್ತೀನಿ']]) assert.equal(short(open(l, { do: 'want', good: 'tomato', qty: 2 }), said), '', said);
});
test('and a number that is meant is still heard', () => {
  const asked = [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }];
  assert.match(short(open('en', ...asked), 'make it thirty five'), /price tomato 35/); assert.match(short(open('te', ...asked), 'ముప్పై ఐదుకి ఇవ్వండి'), /price tomato 35/); assert.match(short(open('hi', ...asked), 'पैंतीस में दे दो'), /price tomato 35/);
  assert.equal(short(open('en'), 'number one tomatoes, two kilos please'), 'want tomato 2'); assert.equal(short(open('hi'), 'दो किलो टमाटर दे दो, मैं कल आऊँगा'), 'want tomato 2'); assert.equal(short(open('en'), 'I have come for five kilos of onions'), 'want onion 5');
});
test('what is said last takes the place of the first amount', () => {
  for (const [said, right, l = 'en'] of [['one kilo of carrots, no, two kilos, and a dozen bananas', 'two kilos of carrots, and a dozen bananas'], ['tomatoes one kilo, no no, three kilos', 'tomatoes three kilos'], ['one kilo of carrots, no, two kilos, sorry, three kilos', 'three kilos of carrots'], // twice corrected
    ['one kilo of carrots, no onions', 'one kilo of carrots, no onions'], ['two kilos of tomatoes, no, one kilo of onions', 'two kilos of tomatoes, no, one kilo of onions'], ['no, two kilos', 'no, two kilos'], ['two kilos of tomatoes, no bag, five kilos of okra', 'two kilos of tomatoes, no bag, five kilos of okra']]) assert.equal(corrected(said, shelfOf(open(l)).index).replace(/[\s,]+$/, ''), right, said);
});
