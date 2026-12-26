// "I bought thirty kilos" in all eleven languages, and numbers that have grown together: दीडशे, నూటయాభై, നൂറ്റമ്പത്. Found on 27 December 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pieces, split } from '../core/hear.js';
import { goodsIndex } from '../core/lexicon.js';
import { apply, openShop } from '../core/shop.js';
import { think } from '../server/mind.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), shop = (language, facts = []) => facts.reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-27' })), facts = async (language, text, more) => (await think(text, shop(language, more), {})).facts;
const number = (language, text) => pieces(split(text).words, goodsIndex([], language)).map((p) => p.v ?? p.qty)[0];
test('numbers that have grown together, with and without an ending', () => {
  for (const [l, v, ...all] of [['mr', 150, 'दीडशे', 'दीडशेला'], ['mr', 250, 'अडीचशे'], ['mr', 350, 'साडेतीनशे'], ['mr', 125, 'सव्वाशे'], ['gu', 150, 'દોઢસો', 'દોઢસોમાં'], ['gu', 250, 'અઢીસોનો'], ['gu', 50, 'પચાસનો'], ['bn', 150, 'দেড়শো', 'দেড়শোতে'], ['bn', 250, 'আড়াইশো'], ['od', 150, 'ଦେଢ଼ଶହ', 'ଦେଢ଼ଶହରେ'], ['od', 10, 'ଦଶଟି'], ['od', 50, 'ପଚାଶଟା'], ['ml', 150, 'നൂറ്റമ്പത്', 'നൂറ്റമ്പതിന്'], ['ml', 120, 'നൂറ്റിയിരുപത്'], ['kn', 150, 'ನೂರೈವತ್ತು', 'ನೂರೈವತ್ತಕ್ಕೆ'], ['te', 150, 'నూటయాభై', 'నూటయాభైకి'], ['ta', 150, 'நூத்தம்பது', 'நூத்தியம்பது', 'நூற்றைம்பது']]) for (const text of all) assert.equal(number(l, text), v, text);
});
test('a price in one word is an offer in a bargain', async () => {
  for (const [l, text] of [['mr', 'दीडशेला द्या'], ['gu', 'દોઢસોમાં આપો'], ['bn', 'দেড়শোতে দিন'], ['kn', 'ನೂರೈವತ್ತಕ್ಕೆ ಕೊಡಿ'], ['te', 'నూటయాభైకి ఇవ్వండి']]) { const got = await facts(l, text, [{ do: 'tag', good: 'tomato', rupees: 180 }, { do: 'ask', good: 'tomato' }]); assert.ok(got.some((f) => f.do === 'price' && f.good === 'tomato' && f.rupees === 150), `${text} ${JSON.stringify(got)}`); }
});
test('twenty kilos that somebody has bought are a delivery, two that somebody has taken are an order', async () => {
  for (const [l, bought, took] of [['kn', '20 ಕೆಜಿ ಟೊಮೆಟೊ ತಗೊಂಡೆ, ಒಟ್ಟು 500', '2 ಕೆಜಿ ಟೊಮೆಟೊ ತಗೊಂಡೆ'], ['mr', '20 किलो टोमॅटो घेतले, एकूण 500', '2 किलो टोमॅटो घेतले'], ['gu', '20 કિલો ટામેટાં લીધા, કુલ ₹500', '2 કિલો ટામેટાં લીધા'], ['en', 'I took 20 kilos of tomatoes, 500 in total', 'I took 2 kilos of tomatoes']]) {
    const [a] = await facts(l, bought), [b] = await facts(l, took); assert.deepEqual([a.do, a.good, a.qty, a.cost], ['stock', 'tomato', 20, 25], bought); assert.deepEqual([b.do, b.good, b.qty], ['want', 'tomato', 2], took);
  }
});
test('a word for "each" is never a new product', async () => { for (const [l, text] of [['bn', '50টা 60 এসেছে। প্রতিটা ₹300।'], ['od', '10ଟି ଛତା ଆସିଲା, କଉଟିକୁ ₹150।']]) assert.ok((await facts(l, text)).filter((f) => f.do === 'new').every((f) => f.name === 'ଛତା' && f.cost === 150), text); });
