// "Five rupees less" names no price of five rupees. The two lists in sim/sentences.js hold it in all eleven languages.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { apply, openShop, understand } from '../core/shop.js';
import { LISTS, MOMENT } from '../sim/sentences.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const heard = (language, moment, text) => { const shop = MOMENT[moment].reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-26' })); return understand(shop, text).facts.filter((f) => f.do !== 'topic'); };
const brief = (f) => [f.do, f.good, f.rupees, f.do === 'price' && f.by].filter(Boolean).join(' ');

test('a sum taken off, a loss, a price repeated in anger: in every language', () => {
  for (const { where, text, right } of [...LISTS.twelfth, ...LISTS.thirteenth]) { const [l, m] = where.split(' '), got = heard(l, m, text).map(brief).join(' & '); assert.ok(right.includes(got), `${where} ${text}: ${got}`); }
});
test('one more kilo makes three out of two, and "and" joins two things', () => {
  for (const { where, text, right } of [...LISTS.fourteenth, ...LISTS.fifteenth]) { const [l, m] = where.split(' '), got = heard(l, m, text).map((f) => [f.do, f.good, f.qty].filter(Boolean).join(' ')).join(' & '); assert.ok(right.includes(got), `${where} ${text}: ${got}`); }
});
test('a sack is no kilo: nobody has said how much is in it', () => {
  for (const { where, text, right } of [...LISTS.sixteenth, ...LISTS.seventeenth]) { const [l, m] = where.split(' '), got = heard(l, m, text).map((f) => [f.do, f.good, f.qty].filter(Boolean).join(' ')).join(' & ') || '-'; assert.ok(right.includes(got), `${where} ${text}: ${got}`); }
});
test('then Beram asks how much is in the sacks: all of it, or the weight of one', () => {
  for (const { where, text, right } of [...LISTS.eighteenth, ...LISTS.nineteenth]) { const [l, m] = where.split(' '), got = heard(l, m, text).map((f) => [f.do, f.good, f.qty].filter(Boolean).join(' ')).join(' & ') || '-'; assert.ok(right.includes(got), `${where} ${text}: ${got}`); }
});
test('the shop takes something off as well, and not one rupee is a refusal', () => {
  for (const [l, text] of [['te', 'మూడు రూపాయలు తగ్గిస్తాను, తీసుకోండి'], ['en', "I'll take three rupees off for you"]]) assert.deepEqual(heard(l, 'offered', text).map(brief), ['price tomato 37 shop'], text);
  assert.deepEqual(heard('hi', 'offered', 'चालीस से एक रुपया कम नहीं').map(brief), ['price tomato 40 shop']);
});
test('"take the onions off" is about the onions, "nothing smaller than a hundred" about money', () => {
  for (const text of ['take the onions off', 'take off the onions']) assert.deepEqual(heard('en', 'buying', text).map(brief), ['drop onion'], text);
  assert.deepEqual(heard('te', 'buying', 'నా దగ్గర వంద కంటే తక్కువ ఏమీ లేదు'), []);
});
