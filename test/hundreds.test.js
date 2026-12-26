// Eight hundred was no number in half of the languages, and in Tamil it was five hundred. Vegetables cost less than that,
// so nobody had noticed; shirts, phones and sacks do not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pieces, split } from '../core/hear.js';
import { goodsIndex } from '../core/lexicon.js';
import { apply, openShop, strict, understand } from '../core/shop.js';
import { think } from '../server/mind.js';
import { LISTS } from '../sim/sentences.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const H = {
 te:[['వంద','నూరు'],['రెండు వందలు','రెండొందలు','ఇన్నూరు'],['మూడు వందలు','మూడొందలు','మున్నూరు'],['నాలుగు వందలు','నాలుగొందలు','నన్నూరు'],['ఐదు వందలు','ఐదొందలు','ఐదువందలు'],['ఆరు వందలు','ఆరొందలు','ఆరువందలు'],['ఏడు వందలు','ఏడొందలు','ఏడువందలు'],['ఎనిమిది వందలు','ఎనిమిదొందలు','ఎనిమిదివందలు'],['తొమ్మిది వందలు','తొమ్మిదొందలు','తొమ్మిదివందలు']],
 hi:[['सौ','एक सौ'],['दो सौ'],['तीन सौ'],['चार सौ'],['पाँच सौ','पांच सौ'],['छह सौ','छः सौ','छे सौ'],['सात सौ'],['आठ सौ'],['नौ सौ']],
 ta:[['நூறு'],['இருநூறு','எரநூறு'],['முந்நூறு','முன்னூறு'],['நானூறு','நாநூறு'],['ஐநூறு','ஐந்நூறு','அஞ்சுநூறு'],['அறுநூறு','ஆறுநூறு'],['எழுநூறு','ஏழுநூறு'],['எண்ணூறு','எட்டுநூறு'],['தொள்ளாயிரம்']],
 kn:[['ನೂರು'],['ಇನ್ನೂರು','ಎರಡು ನೂರು'],['ಮುನ್ನೂರು','ಮೂರು ನೂರು'],['ನಾನೂರು','ನಾಲ್ಕು ನೂರು'],['ಐನೂರು','ಐದು ನೂರು','ಐದುನೂರು'],['ಆರುನೂರು','ಆರು ನೂರು','ಆರ್ನೂರು'],['ಏಳುನೂರು','ಏಳು ನೂರು','ಏಳ್ನೂರು'],['ಎಂಟುನೂರು','ಎಂಟು ನೂರು','ಎಂಟ್ನೂರು'],['ಒಂಬೈನೂರು','ಒಂಬತ್ತು ನೂರು']],
 ml:[['നൂറ്'],['ഇരുനൂറ്','ഇരുന്നൂറ്'],['മുന്നൂറ്'],['നാനൂറ്'],['അഞ്ഞൂറ്'],['അറുനൂറ്','അറുന്നൂറ്'],['എഴുനൂറ്','എഴുന്നൂറ്'],['എണ്ണൂറ്'],['തൊള്ളായിരം']],
 mr:[['शंभर','शे'],['दोनशे'],['तीनशे'],['चारशे'],['पाचशे'],['सहाशे'],['सातशे'],['आठशे'],['नऊशे']],
 gu:[['સો'],['બસો','બસ્સો'],['ત્રણસો'],['ચારસો'],['પાંચસો'],['છસો','છસ્સો'],['સાતસો'],['આઠસો'],['નવસો']],
 bn:[['একশো','একশ'],['দুশো','দুইশো','দুইশ'],['তিনশো','তিনশ'],['চারশো','চারশ'],['পাঁচশো','পাঁচশ'],['ছশো','ছয়শো','ছয়শ'],['সাতশো','সাতশ'],['আটশো','আটশ'],['নশো','নয়শো','নয়শ']],
 pa:[['ਸੌ','ਇੱਕ ਸੌ'],['ਦੋ ਸੌ'],['ਤਿੰਨ ਸੌ'],['ਚਾਰ ਸੌ'],['ਪੰਜ ਸੌ'],['ਛੇ ਸੌ'],['ਸੱਤ ਸੌ'],['ਅੱਠ ਸੌ'],['ਨੌਂ ਸੌ']],
 od:[['ଶହେ','ଏକଶହ'],['ଦୁଇଶହ','ଦୁଇ ଶହ'],['ତିନିଶହ','ତିନି ଶହ'],['ଚାରିଶହ','ଚାରି ଶହ'],['ପାଞ୍ଚଶହ','ପାଞ୍ଚ ଶହ'],['ଛଅଶହ','ଛଅ ଶହ'],['ସାତଶହ','ସାତ ଶହ'],['ଆଠଶହ','ଆଠ ଶହ'],['ନଅଶହ','ନଅ ଶହ']],
 en:[['a hundred','one hundred'],['two hundred'],['three hundred'],['four hundred'],['five hundred'],['six hundred'],['seven hundred'],['eight hundred'],['nine hundred']]};
const TH = { te:['వెయ్యి','రెండు వేలు','పదిహేను వందలు'], hi:['हज़ार','दो हज़ार','पंद्रह सौ'], ta:['ஆயிரம்','ரெண்டாயிரம்','ஆயிரத்து ஐநூறு'], kn:['ಸಾವಿರ','ಎರಡು ಸಾವಿರ','ಸಾವಿರದ ಐನೂರು'], ml:['ആയിരം','രണ്ടായിരം','ആയിരത്തി അഞ്ഞൂറ്'], mr:['हजार','दोन हजार','पंधराशे'], gu:['હજાર','બે હજાર','પંદરસો'], bn:['হাজার','দুই হাজার','পনেরোশো'], pa:['ਹਜ਼ਾਰ','ਦੋ ਹਜ਼ਾਰ','ਪੰਦਰਾਂ ਸੌ'], od:['ହଜାର','ଦୁଇ ହଜାର','ପନ୍ଦରଶହ'], en:['a thousand','two thousand','fifteen hundred'] };
const R = { te:'రూపాయలు', hi:'रुपये', ta:'ரூபாய்', kn:'ರೂಪಾಯಿ', ml:'രൂപ', mr:'रुपये', gu:'રૂપિયા', bn:'টাকা', pa:'ਰੁਪਏ', od:'ଟଙ୍କା', en:'rupees' };
const X = [['en','two thousand five hundred',2500],['en','eight thousand',8000],['en','one thousand two hundred and fifty',1250],['hi','दो हज़ार पाँच सौ',2500],['hi','एक हज़ार दो सौ पचास',1250],['te','రెండు వేల ఐదు వందలు',2500],['te','ఎనిమిది వేలు',8000],['te','వెయ్యి రెండు వందలు',1200],['te','రెండు వేల ఐదొందలు',2500],['ta','ரெண்டாயிரத்து ஐநூறு',2500],['ta','எண்ணூத்தி அம்பது',850],['kn','ಎರಡು ಸಾವಿರದ ಐನೂರು',2500],['kn','ಎಂಟುನೂರ ಐವತ್ತು',850],['ml','രണ്ടായിരത്തി അഞ്ഞൂറ്',2500],['mr','दोन हजार पाचशे',2500],['mr','आठशे पन्नास',850],['gu','બે હજાર પાંચસો',2500],['gu','આઠસો પચાસ',850],['bn','দুই হাজার পাঁচশো',2500],['bn','আটশো পঞ্চাশ',850],['pa','ਦੋ ਹਜ਼ਾਰ ਪੰਜ ਸੌ',2500],['od','ଦୁଇ ହଜାର ପାଞ୍ଚଶହ',2500],['od','ଆଠଶହ ପଚାଶ',850]];
const read = (l, words) => pieces(split(`${words} ${R[l]}`).words, goodsIndex(kind.goods, l)).find((x) => (x.v ?? x.qty) > 0)?.v;

test('every hundred and the thousands, as people say them, in eleven languages', () => {
  for (const l of Object.keys(H)) { H[l].forEach((all, i) => { for (const w of all) assert.equal(read(l, w), (i + 1) * 100, `${l} ${w}`); }); TH[l].forEach((w, i) => assert.equal(read(l, w), [1000, 2000, 1500][i], `${l} ${w}`)); }
  for (const [l, w, v] of X) assert.equal(read(l, w), v, `${l} ${w}`);
});
test('sacks with a price: Beram asks for the kilos and works out what one kilo has cost', () => {
  const open = (language, settings = { intake: true }) => openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-26', settings }), brief = (f) => [f.do, f.good, f.qty, f.cost].filter(Boolean).join(' ');
  for (const { where, text, right } of LISTS.twentieth) { const [l] = where.split(' '); assert.equal(understand(open(l), text).facts.map(brief).join(' & '), right[0], text); }
  const tell = (shop, text, by = null) => apply(shop, { n: shop.n + 1, at: 1, by, facts: strict(shop, understand(shop, text).facts, by) }), potato = (shop) => shop.goods.find((g) => g.id === 'potato');
  let shop = tell(tell(open('en'), 'two sacks of potatoes came, eight hundred a sack'), 'a hundred kilos in all'); assert.deepEqual([potato(shop).cost, potato(shop).price], [16, 21]);
  shop = tell(tell(open('en', {}), 'two sacks of potatoes came, ten rupees a sack'), 'a hundred kilos in all'); assert.equal(potato(shop).price, 30, 'not from a stranger at the box');
});
test('a language model is not asked about sacks, and what it calls rupees was paid', async () => {
  const shop = openShop({ ...kind, name: 'S', language: 'en', upi: 's@upi', date: '2026-12-26' }), model = (...facts) => ({ mind: async () => ({ text: JSON.stringify({ lang: 'en', do: facts }), rupees: 0 }) }), guess = model({ do: 'stock', good: 'potato', qty: 2, unit: 'kg', rupees: 800 });
  for (const { where, text } of LISTS.twentieth.filter((x) => x.right[0].startsWith('sacks'))) { const [l] = where.split(' '), r = await think(text, { ...shop, language: l }, { service: guess }); assert.equal(r.facts[0]?.do, 'sacks', text); }
  const asked = apply(shop, { n: 1, at: 1, facts: [{ do: 'sacks', good: 'potato', qty: 2, cost: 800 }] }), r = await think('a hundred kilos in all', asked, { service: guess }); assert.deepEqual(r.facts, [{ do: 'stock', good: 'potato', qty: 100, cost: 16 }]);
  const odd = await think('yo the lorry dropped 20 kilos of tomatoes wobbly 500 rupees gone', shop, { by: 'owner', service: model({ do: 'stock', good: 'tomato', qty: 20, unit: 'kg', rupees: 500 }) }); assert.deepEqual(odd.facts, [{ do: 'stock', good: 'tomato', qty: 20, cost: 25 }]);
});
