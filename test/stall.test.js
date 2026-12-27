// What the first test in a real vegetable shop has shown, on 27 December 2026. The sentences here are others than the ones that were said there.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sum } from '../core/bill.js';
import ALL from '../box/words/all.js';
import { house } from '../server/house.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
async function stall(language, service = null) { const h = house({ service }), { id } = await h.rooms.create({ kind: 'vegetables', name: 'Test', language, upi: 'a@upi', goods: kind.goods, sample: true }); return { bill: () => h.rooms.look(id).bill, say: async (text) => (await h.desk.sentence(id, text, { shop: h.rooms.look(id) })).text }; }
const lines = (s) => s.bill().lines.map((l) => `${l.good} ${l.qty}`).join(', ');
const LIST = { te: ['బంగాళాదుంప కేజీ, క్యారెట్ 1 కేజీ, పుట్టగొడుగులు 4', 'పుట్టగొడుగులు'], hi: ['आलू एक किलो, गाजर एक किलो, मशरूम 4', 'मशरूम'], ta: ['உருளைக்கிழங்கு ஒரு கிலோ, கேரட் ஒரு கிலோ, காளான் 4', 'காளான்'], kn: ['ಆಲೂಗಡ್ಡೆ ಒಂದು ಕೆಜಿ, ಕ್ಯಾರೆಟ್ ಒಂದು ಕೆಜಿ, ಅಣಬೆ 4', 'ಅಣಬೆ'], ml: ['ഉരുളക്കിഴങ്ങ് ഒരു കിലോ, കാരറ്റ് ഒരു കിലോ, കൂൺ 4', 'കൂൺ'], mr: ['बटाटे एक किलो, गाजर एक किलो, मशरूम 4', 'मशरूम'], gu: ['બટાકા એક કિલો, ગાજર એક કિલો, મશરૂમ 4', 'મશરૂમ'], bn: ['আলু এক কেজি, গাজর এক কেজি, মাশরুম 4', 'মাশরুম'], pa: ['ਆਲੂ ਇੱਕ ਕਿਲੋ, ਗਾਜਰ ਇੱਕ ਕਿਲੋ, ਮਸ਼ਰੂਮ 4', 'ਮਸ਼ਰੂਮ'], od: ['ଆଳୁ ଏକ କିଲୋ, ଗାଜର ଏକ କିଲୋ, ଛତୁ 4', 'ଛତୁ'], en: ['a kilo of potatoes, carrots one kilo, mushrooms four', 'mushrooms'] };
test('the amount of something that the shop does not have belongs to nothing else, in eleven languages', async () => {
  for (const [language, [said, name]] of Object.entries(LIST)) { const s = await stall(language), heard = await s.say(said); assert.equal(lines(s), 'potato 1, carrot 1', `${language}: ${lines(s)}`); assert.equal(sum(s.bill()), 85); assert.ok(heard.includes(name) && heard.includes('85'), `${language}: ${heard}`); }
});
test('neither when the language model hangs it on the last one', async () => {
  const service = { mind: async () => ({ text: '', rupees: 0 }) }; const s = await stall('en', service); await s.say(LIST.en[0]); assert.equal(lines(s), 'potato 1, carrot 1');
});
test('one thing that the shop does not have, and nothing else: it says so', async () => { const s = await stall('te'); assert.match(await s.say('పుట్టగొడుగులు కేజీ'), /పుట్టగొడుగులు/); assert.equal(lines(s), ''); });
test('a closed microphone is explained in every language', () => { for (const [l, w] of Object.entries(ALL)) { assert.equal(w.box.mic.length, 3, l); for (const text of w.box.mic) assert.ok(text.length > 8 && text.length < 60, `${l} ${text}`); } });
test('the sum is said once, and again when somebody asks, and nobody pays by saying "like that"', async () => {
  const s = await stall('te'); await s.say('టమాటా కేజీ'); assert.match(await s.say('అంతే, బిల్లు చూపించండి'), /40/); assert.equal(await s.say('ఇది స్కాన్ చేస్తే బిల్లు వస్తుంది'), null); assert.match(await s.say('మొత్తం ఎంత?'), /40/); assert.equal(await s.say('అట్లా'), null); assert.equal(s.bill().status, 'paying');
});
