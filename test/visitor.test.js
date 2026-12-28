// Somebody tries the page for the first time: "Hello?", "I'll pay by GPay". Neither may be met with silence.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { paid } from '../core/money.js';
import { apply, openShop, shelfOf, understand } from '../core/shop.js';
import { spoken } from '../core/tongue.js';
import { LISTS } from '../sim/sentences.js';
import { chat, plain } from '../server/chat.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const open = (language, sample = true) => openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-28', sample });
const one = (shop) => apply(shop, { n: 1, at: 1, facts: [{ do: 'want', good: 'tomato', qty: 2 }] });
const none = { judge: async () => assert.fail('nobody has to think about that'), mind: async () => assert.fail('nobody has to think about that') };

test('how somebody is going to pay brings the code, in eleven languages, and pays nothing yet', () => {
  for (const { where, text } of LISTS.thirtyseventh) { const shop = one(open(where.slice(0, 2))), { facts, sure, share } = understand(shop, text); assert.equal(paid(text, shop), null, text); assert.deepEqual([facts.length, facts[0]?.do, sure, share], [1, 'code', true, 1], text); }
});
test('the same words over an empty counter bring nothing, and "no GPay, cash" is cash', () => {
assert.deepEqual(understand(open('en'), 'done').facts, []); const way = (l, text) => understand(one(open(l)), text).facts;
  for (const [l, text] of [['en', 'no GPay, cash'], ['te', 'ఫోన్ పే లేదు, క్యాష్ ఇస్తా'], ['hi', 'फ़ोनपे नहीं है, कैश दूँगा']]) assert.deepEqual(way(l, text), [{ do: 'code', way: 'cash' }], text);
  assert.deepEqual(way('en', 'cash or GPay?'), [{ do: 'code' }]);
});
test('on the page to try, "hello?" and "can you hear me?" get an answer at once; in a real shop that is somebody on the phone', async () => {
  for (const [l, all] of Object.entries({ en: ['Hello', 'Hello?', 'Hi Beram', 'Can you hear me?', 'hello hello'], ta: ['ஹலோ', 'நான் பேசறது கேக்குதா?'], te: ['హలో', 'హలో, వినిపిస్తుందా?'], hi: ['हैलो', 'सुनाई दे रहा है?'], kn: ['ಹಲೋ', 'ಕೇಳಿಸ್ತಿದೆಯಾ?'], ml: ['ഹലോ', 'കേൾക്കുന്നുണ്ടോ?'], mr: ['हॅलो', 'ऐकू येतंय का?'], gu: ['હેલો', 'સંભળાય છે?'], bn: ['হ্যালো', 'শুনতে পাচ্ছেন?'], pa: ['ਹੈਲੋ', 'ਸੁਣਾਈ ਦੇ ਰਿਹਾ ਹੈ?'], od: ['ହେଲୋ', 'ଶୁଣାଯାଉଛି କି?'] }))
    for (const text of all) assert.ok(await chat([{ who: 'counter', text }], open(l), l, none), text);
  assert.equal(await chat([{ who: 'counter', text: 'Hello' }], open('en', false), 'en', none), null);
  assert.equal(await chat([{ who: 'counter', text: 'Hello, I am at the shop, call me later' }], open('en'), 'en', none), null);
});
test('Beram calls nobody brother or sister: it does not see who stands there', () => {
  assert.equal(plain('வணக்கம் அண்ணா, வாங்க வாங்க!'), 'வணக்கம், வாங்க வாங்க!'); assert.equal(plain('नमस्ते भैया! आइए।'), 'नमस्ते! आइए।'); assert.equal(plain('Good morning, come in!'), 'Good morning, come in!'); assert.equal(plain(undefined), undefined);
});
test('an answer in two languages at once is not said: it is asked for once more', async () => {
  const mixed = 'నేను ఈ లக்ష்మి కడై పెట్టెను.'.replace('కడై', 'காய்கறி கடை'), good = 'நான் இந்த கடையோட பெட்டி.', says = (...all) => ({ judge: async () => ({ odds: { shop: 1 } }), mind: async () => ({ text: JSON.stringify({ to: 'shop', say: all.shift() }) }) }), who = [{ who: 'counter', text: 'நீங்க யாரு?' }];
  assert.equal(await chat(who, open('ta'), 'ta', says(mixed, good)), good); assert.equal(await chat(who, open('ta'), 'ta', says(mixed, mixed)), null); assert.equal(await chat(who, open('ta'), 'ta', says('')), null);
  assert.equal(await chat(who, open('ta'), 'ta', says('நான் kadai பெட்டி.')), 'நான் kadai பெட்டி.');
});
test('a Tamil question is answered in Tamil, even if the model takes it for Telugu; Telugu in Tamil letters stays Telugu', () => {
  const at = (l) => shelfOf(open(l));
  for (const text of ['நீங்க யாரு?', 'உங்களுக்கு தமிழ் தெரியுமா?', 'இது என்ன மெஷின்?']) assert.equal(spoken(text, at('ta'), 'te'), 'ta', text);
  assert.equal(spoken('ଆପଣ କିଏ?', at('od'), 'te'), 'od'); assert.equal(spoken('నీంగ యారు?', at('te'), 'ta'), 'ta'); assert.equal(spoken('తుమ్ కౌన్ హో?', at('te'), 'hi'), 'hi'); assert.equal(spoken('Who are you?', at('en'), null), 'en');
});
test('an owner who speaks English: "we received fifty kilos of onions" is no sale, "make tomatoes forty-five" is a price', () => {
  const facts = (text, shop = open('en')) => understand(shop, text).facts;
  assert.deepEqual(facts('we received fifty kilos of onions at twenty rupees a kilo'), [{ do: 'stock', good: 'onion', qty: 50, cost: 20 }]); assert.deepEqual(facts('make tomatoes forty-five'), [{ do: 'tag', good: 'tomato', rupees: 45 }]);
  assert.deepEqual(facts('can you deliver two kilos of onions?'), [{ do: 'want', good: 'onion', qty: 2 }]); assert.deepEqual(facts('make tomatoes three kilos', one(open('en'))), [{ do: 'want', good: 'tomato', qty: 3 }]);
});
