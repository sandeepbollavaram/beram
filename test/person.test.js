// Whose price is it, what is a new product called, and what may Beram chat about?
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { apply, counter, openShop, shelfOf, understand } from '../core/shop.js';
import { allowed, chat } from '../server/chat.js';
import { names } from '../server/mind.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), open = (language = 'te') => openShop({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: 'S', language, upi: 's@upi', date: '2026-12-26' });
const after = (...facts) => facts.reduce((shop, f, i) => apply(shop, { n: i + 1, at: i, facts: [f] }), open()), ASKED = [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }];

test('"forty." "thirty-five." The lower price is the customer\'s, without any other word', () => {
  for (const text of ['35', 'ముప్పై ఐదు', '35 रुपये', '35 ரூபாய்', '35 rupees', 'ಮೂವತ್ತೈದು ರೂಪಾಯಿ']) assert.equal(understand(after(...ASKED), text).facts[0].by, 'customer', text);
  for (const text of ['35 last', 'కుదరదు, 38']) assert.equal(understand(after(...ASKED), text).facts[0].by, 'shop', text);
  const cheaper = after(...ASKED, { do: 'cheaper', good: 'tomato' }); assert.equal(understand(cheaper, '38').facts[0].by, 'shop'); // the shop was asked to go down
  const offered = after(...ASKED, { do: 'price', good: 'tomato', rupees: 35, by: 'customer' }); assert.equal(understand(offered, '38').facts[0].by, 'shop');
});
test('Beram does not give it away for a price that only the customer has named', () => {
  const shop = after(...ASKED), said = understand(shop, '30').facts, next = apply(shop, { n: 9, at: 9, facts: said }), reply = counter(next);
  assert.ok(next.talk.tomato.open); assert.notEqual(next.talk.tomato.shop, 30); assert.ok(reply);
});
test('a name for a new product counts when two agree, or when it comes back as the same word', async () => {
  const mind = async () => ({ text: '{"te":"దోసకాయ","hi":"खीरा","ta":"கீரை","kn":"ಸೌತೆಕಾಯಿ","en":"cucumber","sound":"క్యూకుంబర్"}', rupees: 0 });
  const there = { 'hi-IN': 'खीरा', 'ta-IN': 'வெள்ளரிக்காய்', 'kn-IN': 'ಬೆಳ್ಳುಳ್ಳಿ' }, back = { 'வெள்ளரிக்காய்': 'Cucumber', 'கீரை': 'Spinach', 'ಸೌತೆಕಾಯಿ': 'Cucumbers', 'ಬೆಳ್ಳುಳ್ಳಿ': 'Garlic' };
  const translate = async (text, from, to) => ({ text: to === 'en-IN' ? back[text] ?? 'Cucumber' : { ...there, 'te-IN': 'దోసకాయ' }[to], rupees: 0 });
  assert.deepEqual((await names('దోసకాయ', { mind, translate })).names, { en: 'cucumber', hi: 'खीरा', ta: 'வெள்ளரிக்காய்', kn: 'ಸೌತೆಕಾಯಿ' });
  assert.deepEqual((await names('బీరకాయ', { mind, translate })).names, {}); // cucumber does not lead back to బీరకాయ: the model was wrong about the word itself
  assert.equal((await names('దోసకాయ', { mind, translate: async () => { throw new Error('away'); } })).names.ta, 'கீரை'); // nobody can translate now
});
test('a chat never names a number, a price, a gift, or goods that are not there', () => {
  const shop = open(), shelf = shelfOf(shop), there = shop.goods.filter((g) => g.id !== 'onion'), may = (t, l = 'te') => allowed(t, shelf, there, l);
  for (const t of ['నమస్కారం అన్నా, బాగున్నారా?', 'టమాటా, బెండకాయ బాగుంటాయి.']) assert.ok(may(t), t);
  for (const t of ['టమాటా 30 రూపాయలే', 'రెండు కిలోలు తీసుకోండి', 'ఉల్లిపాయ వేసుకోండి', 'ఫ్రీగా ఇస్తాను', 'Hello there', '']) assert.ok(!may(t), t);
  assert.ok(!may('Take it for free', 'en')); assert.ok(may('I am the box of this shop.', 'en'));
});
test('what people say to each other gets no answer', async () => {
  const say = (o) => ({ mind: async () => ({ text: JSON.stringify(o), rupees: 0 }) }), talk = [{ who: 'counter', text: 'నమస్తే' }];
  assert.equal(await chat(talk, open(), 'te', say({ to: 'family', say: 'సరే' })), null); assert.equal(await chat(talk, open(), 'te', say({ to: 'shop', say: 'నమస్తే అండి!' })), 'నమస్తే అండి!');
  assert.equal(await chat(talk, open(), 'te', { mind: async () => ({ text: 'oh', rupees: 0 }) }), null);
});
