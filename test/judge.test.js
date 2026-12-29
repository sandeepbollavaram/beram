// The first visit: a discount before anything is named, the sum, and "that is all". Silence is wrong each time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer } from '../core/answer.js';
import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { BESIDE, judge, LESS2, OVER2 } from '../sim/judge.js';
import { standing } from '../sim/part.js';

const wrong = (all) => all.filter((x) => x.wrong);
test('"can I get a discount?" and "that is all", in eleven languages', async () => { const all = await judge(); assert.equal(all.length, 52); assert.deepEqual(wrong(all), []); });
test('the same in other words, and what people say beside an empty counter wakes nobody', async () => { const all = await judge(OVER2, LESS2, BESIDE); assert.equal(all.length, 75); assert.deepEqual(wrong(all), []); });
test('the sum is said once more when it is over, and not at every word after that', async () => {
  let shop = standing('en'); const said = [];
  for (const text of ['how much is it in all?', "that's all", 'ok, that will be all', "that's it"]) { const { facts } = await think(text, shop), entry = { n: shop.n + 1, at: (shop.n + 1) * 1000, said: text, facts }, after = apply(shop, entry); said.push(answer(shop, after, entry)?.plan.act ?? null); shop = after; }
  assert.deepEqual(said, ['total', 'total', null, null]);
});
test('"I want to buy a laptop": a small question of its own, and only when nobody has understood anything', async () => {
  const asked = [], service = (thing) => ({ mind: async ([{ content }]) => { const small = content.includes('"thing"'); asked.push(small); return { text: small ? JSON.stringify({ thing }) : '{"lang":"en","do":[]}', rupees: 0.01 }; } }), shop = apply(standing('en'), { n: 90, at: 90_000, facts: [{ do: 'next' }] });
  assert.deepEqual((await think('I want to buy a laptop', shop, { service: service('laptop') })).strange, ['laptop']); assert.deepEqual(asked, [false, true]);
  assert.deepEqual((await think('I want to buy a laptop', shop, { service: service('phone') })).strange, []); // a word that nobody has said
  assert.deepEqual((await think('I need my glasses', shop, { service: service(null) })).strange, []);
  asked.length = 0; await think('my brother lives in Guntur', shop, { service: service('brother') }); assert.ok(!asked.includes(true)); // nobody wants anything
});
test('"I want to go home" agrees to nothing, and Beram calls nobody sir', async () => {
  let shop = standing('en'); shop = apply(shop, { n: shop.n + 1, at: 9000, facts: [{ do: 'price', good: 'tomato', rupees: 30, by: 'customer' }, { do: 'price', good: 'tomato', rupees: 38, by: 'shop' }] });
  assert.deepEqual((await think('I want to go home', shop)).facts, []); assert.deepEqual((await think('నాకు ఇంటికి వెళ్ళాలి', standing('te'))).facts, []);
  const { plain } = await import('../server/chat.js'); assert.equal(plain('మా దగ్గర లేదు సార్, చూసి తీసుకోండి.'), 'మా దగ్గర లేదు, చూసి తీసుకోండి.');
});
test('the page for calls shows an example in every language, and Beram understands its own example', async () => {
  const { default: WORDS } = await import('../box/words/all.js'), { openShop } = await import('../core/shop.js'), { readFileSync } = await import('node:fs'), kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
  for (const [language, w] of Object.entries(WORDS)) { const { facts } = await think(w.call.say, openShop({ ...kind, name: 'Sri Lakshmi', language })); assert.deepEqual(facts.filter((f) => f.do === 'want').map((f) => [f.good, f.qty]), [['onion', 2], ['tomato', 1]], `${language}: ${JSON.stringify(facts)}`); }
});
test('when the bill is ready, one word that the ear got wrong does not hide a wish for less; beside an empty counter it does', async () => {
  const paying = apply(standing('ta'), { n: 90, at: 90_000, facts: [{ do: 'code' }] }); assert.ok((await think('டிஸ்கவுண்ட் குடுங்க பாலை', paying)).facts.some((f) => f.do === 'cheaper'));
  const empty = apply(standing('od'), { n: 90, at: 90_000, facts: [{ do: 'next' }] }); assert.deepEqual((await think('ଡିସ୍କାଉଣ୍ଟ ଦେବେ କି?', empty)).facts, [{ do: 'cheaper' }]);
});
test('the whole purchase in one breath, in eleven languages; and what is written on somebody\'s account has left the shelf, not come in', async () => {
  const { breath, BREATH, LATER } = await import('../sim/breath.js'); assert.equal(BREATH.length + LATER.length, 61); assert.deepEqual((await breath([...BREATH, ...LATER])).filter((x) => x.wrong).map((x) => x.said), ['अर्धा किलो आले, एक किलो गाजर, बास']); // known: the bill is right, but आले is ginger and "has come", and the "that is all" is missed
  const shop = apply(standing('en'), { n: 90, at: 90_000, facts: [{ do: 'next' }] }), wrongly = { mind: async () => ({ text: '{"lang":"en","do":[{"do":"book","name":"Sita"},{"do":"stock","good":"potato","qty":2,"unit":"kg"}]}', rupees: 0 }) }; // so the model answered in nine of fifteen
  for (const said of ["write two kilos of potatoes on Sita's account", "two kilos of potatoes, you know, for the festival, on Sita's account"]) assert.deepEqual((await think(said, shop, { service: wrongly })).facts, [{ do: 'want', good: 'potato', qty: 2 }, { do: 'book', name: 'Sita' }], said);
});
