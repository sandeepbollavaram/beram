// "Some tomatoes" is no kilo. The owner of the first shop said it, and a kilo stood on the bill. See sim/vague.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openShop, understand } from '../core/shop.js';
import { think } from '../server/mind.js';
import { SAY, sentences, serve } from '../sim/vague.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), open = (language) => openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-26' });

test('a wish without an amount, in eleven languages: Beram asks, "okay" is no answer, a number is', () => {
  for (const l of Object.keys(SAY)) { const all = [...sentences(l)], step = Math.floor(all.length / 40); for (let i = l.charCodeAt(1) % step; i < all.length; i += step) assert.equal(serve(all[i], i), null, `${l} ${all[i].said}`); }
});
test('a language model that makes a kilo out of nothing is not believed', async () => {
  for (const [l, text] of [['te', 'కొన్ని టమోటాలు అలా పెట్టేయ్ స్వామీ రంగా'], ['en', 'throw tomatoes into my wobbly bag thingy'], ['hi', 'टमाटर वगैरह झोले में लुढ़का दो']]) for (const fact of [{ do: 'want', good: 'tomato', qty: 1, unit: 'kg' }, { do: 'want', good: 'tomato' }]) {
    const r = await think(text, open(l), { service: { mind: async () => ({ text: JSON.stringify({ lang: l, do: [fact] }), rupees: 0 }) } }); assert.ok(!r.facts.some((f) => f.qty), `${text}: ${JSON.stringify(r.facts)}`); assert.ok(r.facts.some((f) => f.do === 'topic' && f.good === 'tomato'), text);
  }
});
test('flour is no eight, "and" is no egg, jaggery is no egg', () => {
  const kirana = JSON.parse(readFileSync(new URL('../shops/kirana.json', import.meta.url), 'utf8')), shop = (language) => openShop({ ...kirana, name: 'S', language, upi: 's@upi', date: '2026-12-26' }), goods = (l, t) => understand(shop(l), t).facts.map((f) => [f.do, f.good, f.qty].filter(Boolean).join(' '));
  assert.deepEqual(goods('hi', 'थोड़ा चावल, थोड़ा आटा दीजिए'), ['topic rice', 'topic wheat-flour']); assert.deepEqual(goods('hi', 'थोड़ा गुड़'), ['topic jaggery']); assert.deepEqual(goods('en', 'some moong dal and two kilos of chana dal'), ['topic moong-dal', 'want chana-dal 2']);
});
