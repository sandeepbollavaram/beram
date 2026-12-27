import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goodsIndex } from '../core/lexicon.js';
import { hear, pieces, split } from '../core/hear.js';

const { goods } = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const shelf = { goods: new Map(goods.map((g) => [g.id, g])), index: goodsIndex(goods) };
const now = (topic, more = {}) => ({ topic: topic ?? null, price: (id) => shelf.goods.get(id)?.price, last: () => undefined, theirs: () => undefined, qty: () => 0, bargained: () => false, total: 0, ...more });
const facts = (text, topic, more) => hear(text, now(topic, more), shelf).facts.map(({ many, ...f }) => Object.values(f).join(' ')).join(', '); // many: the price was said for so many kilos, see both.test.js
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

test('"reduce the price" does not ask for it', () => table([
  ['ధర తగ్గించండి', 'cheaper tomato', 'tomato'], ['दाम कम करो', 'cheaper tomato', 'tomato'], ['விலை குறைங்க', 'cheaper tomato', 'tomato'], ['ಬೆಲೆ ಕಡಿಮೆ ಮಾಡಿ', 'cheaper tomato', 'tomato'], ['reduce the price', 'cheaper tomato', 'tomato'], ['রেট কমান', 'cheaper tomato', 'tomato'], ['రేటు ఎంత?', 'ask tomato', 'tomato'],
]));
test('what happened yesterday is no purchase, and last month\'s price is not today\'s', () => {
  for (const text of ['నిన్న రెండు కిలోల టమాటా తీసుకెళ్ళాను, సగం పాడైపోయాయి', 'पिछले महीने प्याज बीस रुपये था', 'போன மாசம் வெங்காயம் இருபது ரூபாய் இருந்துச்சு', 'yesterday I took two kilos of tomatoes, half were bad', 'last month onions were twenty rupees', 'গত মাসে পেঁয়াজ কুড়ি টাকা ছিল', 'ಹೋದ ತಿಂಗಳು ಈರುಳ್ಳಿ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ ಇತ್ತು']) assert.deepEqual(hear(text, now(), shelf).facts, [], text);
  assert.equal(facts('మొన్నటి లాగే రెండు కిలోల టమాటా ఇవ్వండి'), 'want tomato 2'); assert.equal(facts('मुझे दो किलो टमाटर चाहिए थे'), 'want tomato 2'); // that is how polite people ask
});

test('"not one is left" sells nothing', () => {
  const nobody = { ...now(), empty: true }; for (const [text, right] of [['टमाटर पूरा खत्म हो गया, एक भी नहीं बचा', 'out tomato'], ['టమాటా అయిపోయింది, ఒక్క ముక్క కూడా లేదు', 'out tomato'], ['काफी देर से दुकान पे कोई ग्राहक नहीं आया', '']]) assert.equal(hear(text, nobody, shelf).facts.map((f) => Object.values(f).join(' ')).join(' & '), right, text); // both were a sale until 26 December
});

test('who names a price', () => table([
  ['కిలో నలభై ఐదు', 'price tomato 45 shop', 'tomato'],
  ['ముప్పై ఐదుకి ఇస్తారా?', 'price tomato 35 customer', 'tomato'],
  ['కుదరదు, 38 ఇవ్వండి', 'price tomato 38 shop', 'tomato'],
  ['சரி, முப்பத்தஞ்சு', 'price tomato 35 both', 'tomato'],
  ['Thirty?', 'price tomato 30 customer', 'tomato', { last: () => 40 }],
  // the customer has offered 35
  ...[['35కి రాదు', 'refuse'], ['ముప్పై ఐదుకి ఇవ్వను', 'refuse'], ['35 में नहीं होगा', 'refuse'], ['முப்பத்தஞ்சுக்கு முடியாது', 'refuse'], ['not for thirty five', 'refuse'], ['రాదు, 35', 'price tomato 35 shop'], ['రాదు, 38', 'price tomato 38 shop'], ['40కి ఒక్క పైసా తగ్గదు', 'price tomato 40 shop'], ['35 కంటే ఎక్కువ ఇవ్వను', 'price tomato 35 customer'], ['35 से एक रुपया ज़्यादा नहीं दूँगा', 'price tomato 35 customer'], ['ముప్పై తొమ్మిది ఇవ్వండి', 'price tomato 39 shop'], ['ముప్పై తొమ్మిదికి ఇవ్వండి', 'price tomato 39 customer']].map(([said, fact]) => [said, fact, 'tomato', { last: () => 35, theirs: () => 35, bargained: () => true }]),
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
  for (const [text, stranger] of [['half a kilo of tomatoes, two kilos of mangoes', 'mangoes'], ['అర కిలో టమాటా, రెండు కిలోల మామిడికాయ', 'మామిడికాయ'], ['आधा किलो टमाटर, दो किलो आम', 'आम'], ['அரை கிலோ தக்காளி, ரெண்டு கிலோ மாம்பழம்', 'மாம்பழம்'], ['ಅರ್ಧ ಕೆಜಿ ಟೊಮೆಟೊ, ಎರಡು ಕೆಜಿ ಮಾವಿನಹಣ್ಣು', 'ಮಾವಿನಹಣ್ಣು']]) {
    const two = hear(text, now(), shelf); assert.deepEqual([two.facts, two.strange, two.sure], [[{ do: 'want', good: 'tomato', qty: 0.5 }], [stranger], false], text); // it was written down as two kilos of tomatoes until 26 December
  }
});

test('commas, fractions and endings that stand alone', () => {
  assert.deepEqual(split('2,500 రూపాయలు, 40-కి').words.map((w) => [w.text, w.cut, w.glued]), [['2,500', false, false], ['రూపాయలు', false, false], ['40', true, false], ['కి', false, true]]);
  assert.equal(facts('1/2 కిలో వంకాయ'), 'want brinjal 0.5');
});

test('nothing is sold: the bill does not move', () => {
  const none = (text, topic = 'onion', more = {}) => { const r = hear(text, now(topic, { bargained: () => true, ...more }), shelf); assert.deepEqual([r.facts, r.nothing], [[], true], text); };
  for (const text of ['ఒక కవర్ ఇవ్వండి', 'రెండు కవర్లలో పెట్టండి', 'थैली दे दोगी क्या?', 'एक थैली और दे दो, यह फट जाएगी', 'ज़रा पानी पिला दो', 'स्कूटर हटा लो भैया, गाड़ी आ रही है', 'ஒரு பை குடுங்க', 'Can I have a bag?']) none(text); // things that are not for sale
  for (const text of ['వంద రూపాయలకి చిల్లర ఉందా?', 'ఈ నోటు చినిగింది, వేరేది ఇవ్వండి', 'यह नोट फटा हुआ है, दूसरा दीजिए', 'நூறு ரூபாய்க்கு சில்லறை இருக்கா?', 'Do you have change for five hundred?']) none(text);
  for (const text of ['పోయిన నెల ఇవే అరవై ఉండేవి', 'पिछले हफ़्ते यही साठ का था', 'போன வாரம் இதே அறுபது இருந்துச்சு', 'They were sixty last month']) none(text, 'tomato'); // old prices
});
test('and what is sold still gets onto it', () => table([
  ['ఒక కిలో కవర్‌లో వెయ్యండి', 'want tomato 1', 'tomato'], ['రెండు కిలోలు ఇవ్వండి, కవర్‌లో పెట్టండి', 'want tomato 2', 'tomato'], ['మొత్తం ఎంత అయింది?', 'code'], ['कुल कितना हुआ?', 'code'],
  ['పోయిన వారం ముప్పై ఉండేవి', 'price tomato 30 customer', 'tomato', { bargained: () => true }], ['మూడు కిలోలకి వంద తీసుకో', 'price tomato 33.333333333333336 customer, want tomato 3', 'tomato', { bargained: () => true }],
]));
test('a phone is no three quarters', () => { for (const word of ['ఫోన్', 'फ़ोन', 'போன்', 'போன', 'phone']) assert.deepEqual(pieces(split(`${word} ఉంది`).words, shelf.index).filter((p) => p.k !== 'known' && p.k !== 'unknown' && p.k !== 'sign'), [], word); assert.equal(facts('पौन किलो प्याज', 'onion'), 'want onion 0.75'); });
