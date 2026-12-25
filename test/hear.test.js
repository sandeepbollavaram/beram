import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goodsIndex } from '../core/lexicon.js';
import { hear, split } from '../core/hear.js';

const { goods } = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const shelf = { goods: new Map(goods.map((g) => [g.id, g])), index: goodsIndex(goods) };
const now = (topic, more = {}) => ({ topic: topic ?? null, price: (id) => shelf.goods.get(id)?.price, last: () => undefined, theirs: () => undefined, qty: () => 0, bargained: () => false, total: 0, ...more });
const facts = (text, topic, more) => hear(text, now(topic, more), shelf).facts.map((f) => Object.values(f).join(' ')).join(', ');
const table = (rows) => { for (const [text, want, topic, more] of rows) assert.equal(facts(text, topic, more), want, text); };

test('goods and amounts, in every order', () => table([
  ['టమాటా రెండు కిలోలు ఇవ్వండి', 'want tomato 2'],
  ['అర కిలో బెండకాయ, ఉల్లిపాయ మూడు కిలోలు, ఒక కట్ట కొత్తిమీర', 'want okra 0.5, want onion 3, want coriander 1'],
  ['నిమ్మకాయలు ఆరు, కిలో క్యారెట్', 'want lemon 6, want carrot 1'],
  ['250 గ్రాముల మిర్చి', 'want chilli 0.25'],
  ['साढ़े तीन किलो आलू और डेढ़ किलो प्याज', 'want potato 3.5, want onion 1.5'],
  ['கால் கிலோ பச்சை மிளகாய், வெங்காயம் ரெண்டு கிலோ', 'want chilli 0.25, want onion 2'],
  ['Lemon ten, a kilo of potatoes and half a dozen bananas', 'want lemon 10, want potato 1, want banana 0.5'],
  ['ఇరవై రూపాయల కొత్తిమీర', 'worth coriander 20'],
]));

test('Hindi, written down by an ear that listens in Telugu', () => table([
  ['దో కిలో ప్యాజ్ దే దో', 'want onion 2'],
  ['ఆలూ కైసే దియా?', 'ask potato'],
  ['తీస్ మే దోగే?', 'price potato 30 customer', 'potato'],
]));

test('who names a price', () => table([
  ['కిలో నలభై ఐదు', 'price tomato 45 shop', 'tomato'],
  ['ముప్పై ఐదుకి ఇస్తారా?', 'price tomato 35 customer', 'tomato'],
  ['కుదరదు, 38 ఇవ్వండి', 'price tomato 38 shop', 'tomato'],
  ['சரி, முப்பத்தஞ்சு', 'price tomato 35 both', 'tomato'],
  ['Thirty?', 'price tomato 30 customer', 'tomato', { last: () => 40 }],
]));

test('two words that look the same', () => table([
  ['నిమ్మకాయ నాలుగు వెయ్యి', 'want lemon 4'], // వెయ్యి: "put in", and a thousand
  ['नींबू दो चाहिए', 'want lemon 2'], // दो: "two", and "give"
  ['प्याज दो किलो दो', 'want onion 2'],
  ['ok', 'yes', 'tomato'], // and no ఒక, "one"
]));

test('what the shop does not have takes its amount along', () => {
  const r = hear('మామిడిపండ్లు రెండు కిలోలు, టమాటా కిలో ఇవ్వండి', now(), shelf);
  assert.deepEqual([r.strange, r.facts, r.sure], [['మామిడిపండ్లు'], [{ do: 'want', good: 'tomato', qty: 1 }], false]);
});

test('commas, fractions and endings that stand alone', () => {
  assert.deepEqual(split('2,500 రూపాయలు, 40-కి').words.map((w) => [w.text, w.cut, w.glued]), [['2,500', false, false], ['రూపాయలు', false, false], ['40', true, false], ['కి', false, true]]);
  assert.equal(facts('1/2 కిలో వంకాయ'), 'want brinjal 0.5');
});
