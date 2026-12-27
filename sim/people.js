// Invented people at an invented counter. They ask, bargain, take three things in one breath, change their minds, chat and
// pay, and between two customers the owner talks to the shop. Whoever writes the story knows how it must end, so every
// bill can be checked. The sentences are ours, put together by chance. They are not recordings.

import { rewrite } from '../core/letters.js';
import { idOf } from '../core/shop.js';
import { shelfPrice } from '../core/trade.js';
import ml from './talk/ml.js';
import gu from './talk/gu.js';
import bn from './talk/bn.js';
import pa from './talk/pa.js';
import od from './talk/od.js';
import mr from './talk/mr.js';

/** The same numbers every time, so that two versions can be compared. */
export function dice(seed) {
  let a = seed >>> 0;
  const roll = () => { a = (a + 0x9e3779b9) >>> 0; let t = a ^ (a >>> 16); t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15; t = Math.imul(t, 0x735a2d97); return ((t ^ (t >>> 15)) >>> 0) / 2 ** 32; };
  return { roll, pick: (list) => list[Math.floor(roll() * list.length)], chance: (p) => roll() < p };
}

const NUMBERS = {
  te: { 1: 'ఒక', 2: 'రెండు', 3: 'మూడు', 4: 'నాలుగు', 5: 'ఐదు', 6: 'ఆరు', 7: 'ఏడు', 8: 'ఎనిమిది', 9: 'తొమ్మిది', 10: 'పది', 12: 'పన్నెండు', 15: 'పదిహేను', 20: 'ఇరవై', 30: 'ముప్పై', 40: 'నలభై', 50: 'యాభై', 60: 'అరవై', 70: 'డెబ్బై', 80: 'ఎనభై', 90: 'తొంభై', 100: 'వంద' },
  en: { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 12: 'twelve', 15: 'fifteen', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'a hundred' },
};
const tens = (code) => (n) => NUMBERS[code][n] ?? (n > 100 ? `${{ te: 'నూట', en: 'a hundred and' }[code]} ${tens(code)(n - 100)}` : `${NUMBERS[code][Math.floor(n / 10) * 10]} ${NUMBERS[code][n % 10]}`);
const HINDI = { 1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 10: 'दस', 12: 'बारह', 15: 'पंद्रह', 18: 'अठारह', 20: 'बीस', 23: 'तेईस', 25: 'पच्चीस', 28: 'अट्ठाईस', 30: 'तीस', 33: 'तैंतीस', 35: 'पैंतीस', 38: 'अड़तीस', 40: 'चालीस', 45: 'पैंतालीस', 50: 'पचास', 55: 'पचपन', 60: 'साठ', 65: 'पैंसठ', 70: 'सत्तर', 80: 'अस्सी', 90: 'नब्बे', 120: 'एक सौ बीस' };
const TAMIL = { 1: 'ஒரு', 2: 'ரெண்டு', 3: 'மூணு', 4: 'நாலு', 5: 'அஞ்சு', 6: 'ஆறு', 10: 'பத்து', 12: 'பன்னெண்டு', 15: 'பதினஞ்சு', 20: 'இருபது', 25: 'இருபத்தஞ்சு', 30: 'முப்பது', 35: 'முப்பத்தஞ்சு', 40: 'நாப்பது', 45: 'நாப்பத்தஞ்சு', 50: 'அம்பது', 55: 'அம்பத்தஞ்சு', 60: 'அறுபது', 65: 'அறுபத்தஞ்சு', 70: 'எழுபது' };

const KANNADA = { 1: 'ಒಂದು', 2: 'ಎರಡು', 3: 'ಮೂರು', 4: 'ನಾಲ್ಕು', 5: 'ಐದು', 6: 'ಆರು', 10: 'ಹತ್ತು', 12: 'ಹನ್ನೆರಡು', 15: 'ಹದಿನೈದು', 20: 'ಇಪ್ಪತ್ತು', 25: 'ಇಪ್ಪತ್ತೈದು', 30: 'ಮೂವತ್ತು', 35: 'ಮೂವತ್ತೈದು', 38: 'ಮೂವತ್ತೆಂಟು', 40: 'ನಲವತ್ತು', 45: 'ನಲವತ್ತೈದು', 50: 'ಐವತ್ತು', 55: 'ಐವತ್ತೈದು', 60: 'ಅರವತ್ತು', 65: 'ಅರವತ್ತೈದು', 70: 'ಎಪ್ಪತ್ತು', 80: 'ಎಂಬತ್ತು', 90: 'ತೊಂಬತ್ತು' };

const TALK = {
  te: {
    count: tens('te'), kilos: { 0.25: 'పావు కిలో', 0.5: 'అర కిలో', 1: 'కిలో', 1.5: 'కిలోన్నర', 2.5: 'రెండున్నర కిలోలు' }, many: { kg: 'కిలోలు', bunch: 'కట్టలు', dozen: 'డజన్లు' }, single: { bunch: 'ఒక కట్ట', dozen: 'ఒక డజను' },
    ask: ['{g} ఎంత అన్నా?', '{g} ఎలా?', '{g} కిలో ఎంత చెప్తున్నారు?', 'ఈ {g} రేటు ఎంత?'], quote: ['కిలో {p} అమ్మా', '{p}', '{p} రూపాయలు', 'కిలో {p}'], offer: ['{p}కి ఇవ్వవా?', '{p}కి ఇస్తారా అన్నా?', '{p} చేసుకోండి', 'కొంచెం తగ్గించండి, {p}కి ఇవ్వండి'],
    counter: ['రాదమ్మా, {p}', '{p} లాస్ట్', 'కుదరదు, {p} ఇవ్వండి'], never: ['రాదు', 'కుదరదండి', 'గిట్టదమ్మా'], fine: ['సరే', 'సరే అన్నా', 'అలాగే'], take: ['సరే తీసుకోండి', 'సరేలే తీసుకో'], then: ['సరే, {a}', '{a} ఇవ్వండి', 'సరే {a} వెయ్యండి'],
    want: ['{g} {a} ఇవ్వండి', '{a} {g} కావాలి', 'అన్నా {g} {a} వెయ్యి', '{g} {a}', 'నాకు {a} {g} ఇవ్వు'], all: '{list} ఇవ్వండి', less: ['{a} చాలు'], drop: ['{g} వద్దు', '{g} తీసేయండి'], total: ['మొత్తం ఎంత?', 'బిల్లు ఎంత అయింది?', 'క్యూఆర్ చూపించు', 'ఎంత అయింది అన్నా?', 'అంతే', 'చాలు', 'ఇంకేం వద్దు', 'అంతే, ఎంత అయింది?'],
    cash: ['క్యాష్ ఇచ్చాడు', 'నోటు ఇచ్చేసింది', 'ఆమె క్యాష్ ఇచ్చేశారు'], phone: ['ఫోన్‌పే చేశారు', 'ఫోన్ పే వచ్చింది', 'గూగుల్ పే చేసేశాను'], book: ['{x} ఖాతాలో రాయండి', '{x} గారి ఖాతాలో వేసుకో'], people: ['రమణ', 'పద్మ', 'నాగేశ్వరరావు', 'భవాని', 'ఇర్ఫాన్'],
    chat: ['ఇవాళ రద్దీగా ఉందే', 'మీ అబ్బాయి స్కూలుకి వెళ్ళాడా?', 'బయట బాగా ఎండగా ఉంది'], arrive: ['{g} {a} వచ్చాయి', '{a} {g} తెచ్చాను'], fresh: ['{g} {a} వచ్చాయి, కిలో {p}', '{a} {g} తెచ్చాను, {p} రూపాయలు', '{g} {a} వచ్చాయి'], cost: ['{p}', 'కిలో {p}', '{p} రూపాయలు'], tag: ['ఈరోజు {g} {p} రూపాయలు'], out: ['{g} అయిపోయాయి'],
  },
  hi: {
    count: (n) => HINDI[n], kilos: { 0.25: 'पाव किलो', 0.5: 'आधा किलो', 1: 'एक किलो', 1.5: 'डेढ़ किलो', 2.5: 'ढाई किलो' }, many: { kg: 'किलो', bunch: 'गड्डी', dozen: 'दर्जन' }, single: { bunch: 'एक गड्डी', dozen: 'एक दर्जन' },
    ask: ['{g} कैसे दिया?', '{g} क्या भाव है?', '{g} कितने का है भैया?'], quote: ['{p} रुपये किलो', '{p} रुपये', '{p}'], offer: ['{p} में दोगे?', '{p} में दे दो भैया', '{p} लगा लो'], counter: ['नहीं, {p}', '{p} लास्ट'], never: ['नहीं होगा', 'नहीं भैया'], fine: ['ठीक है', 'हाँ ठीक है'], take: ['ठीक है ले लो', 'चलो ले लो'], then: ['ठीक है, {a}', '{a} दे दो'],
    want: ['{a} {g} देना', '{g} {a} दे दीजिए', 'मुझे {a} {g} चाहिए', 'भैया {g} {a} चाहिए'], all: '{list} दे दीजिए', less: ['बस {a}'], drop: ['{g} रहने दो', '{g} हटा दो'], total: ['कितना हुआ?', 'कुल कितना हुआ भैया?', 'क्यूआर दिखाइए', 'बस', 'और कुछ नहीं', 'बस, कितना हुआ?'], cash: ['कैश दे दिया', 'नोट दे दिया'], phone: ['फ़ोन पे कर दिया', 'गूगल पे हो गया'], book: ['{x} के खाते में लिख दो'], people: ['रमेश', 'फ़ातिमा', 'सुनीता', 'हरीश'],
    chat: ['आज बड़ी भीड़ है', 'बेटा स्कूल गया क्या?'], arrive: ['{g} {a} आए'], fresh: ['{g} {a} आए, {p} रुपये किलो', '{g} {a} आए'], cost: ['{p}', '{p} रुपये किलो'], tag: ['आज {g} {p} रुपये'], out: ['{g} खत्म'],
  },
  ta: {
    count: (n) => TAMIL[n], kilos: { 0.25: 'கால் கிலோ', 0.5: 'அரை கிலோ', 1: 'ஒரு கிலோ', 1.5: 'ஒன்றரை கிலோ', 2.5: 'ரெண்டரை கிலோ' }, many: { kg: 'கிலோ', bunch: 'கட்டு', dozen: 'டஜன்' }, single: { bunch: 'ஒரு கட்டு', dozen: 'ஒரு டஜன்' },
    ask: ['{g} எவ்வளவு?', '{g} என்ன விலை அண்ணா?'], quote: ['கிலோ {p}', '{p} ரூபாய்'], offer: ['{p}க்கு தருவீங்களா?', '{p} ரூபாய்க்கு குடுப்பீங்களா?'], counter: ['முடியாது, {p}', '{p} கடைசி'], never: ['முடியாது', 'கட்டாது'], fine: ['சரி', 'சரிங்க'], take: ['சரி எடுத்துக்கோங்க'], then: ['சரி, {a}', '{a} போடுங்க'],
    want: ['{g} {a} கொடுங்க', '{a} {g} வேணும்', 'அண்ணா {g} {a}'], all: '{list} கொடுங்க', less: ['{a} போதும்'], drop: ['{g} வேண்டாம்'], total: ['மொத்தம் எவ்வளவு?', 'எவ்வளவு ஆச்சு?', 'க்யூஆர் காட்டுங்க', 'அவ்வளவுதான்', 'போதும்'], cash: ['கேஷ் குடுத்துட்டாரு'], phone: ['ஜிபே பண்ணிட்டேன்'], book: ['{x} கணக்குல எழுதுங்க'], people: ['குமரன்', 'மீனாட்சி', 'அப்துல்'],
    chat: ['இன்னைக்கு கூட்டம் அதிகமா இருக்கே'], arrive: ['{g} {a} வந்துச்சு'], fresh: ['{g} {a} வந்துச்சு, கிலோ {p}', '{g} {a} வந்துச்சு'], cost: ['{p}', 'கிலோ {p}'], tag: ['இன்னைக்கு {g} {p} ரூபாய்'], out: ['{g} தீர்ந்துச்சு'],
  },
  kn: {
    count: (n) => KANNADA[n], kilos: { 0.25: 'ಕಾಲು ಕೆಜಿ', 0.5: 'ಅರ್ಧ ಕೆಜಿ', 1: 'ಒಂದು ಕೆಜಿ', 1.5: 'ಒಂದೂವರೆ ಕೆಜಿ', 2.5: 'ಎರಡೂವರೆ ಕೆಜಿ' }, many: { kg: 'ಕೆಜಿ', bunch: 'ಕಟ್ಟು', dozen: 'ಡಜನ್' }, single: { bunch: 'ಒಂದು ಕಟ್ಟು', dozen: 'ಒಂದು ಡಜನ್' },
    ask: ['{g} ಎಷ್ಟು?', '{g} ಹೇಗೆ ಅಣ್ಣ?', '{g} ಕೆಜಿಗೆ ಎಷ್ಟು?', '{g} ಬೆಲೆ ಎಷ್ಟು?'], quote: ['ಕೆಜಿಗೆ {p}', '{p} ರೂಪಾಯಿ', '{p}'], offer: ['{p} ರೂಪಾಯಿಗೆ ಕೊಡ್ತೀರಾ?', '{p}ಕ್ಕೆ ಕೊಡ್ತೀರಾ ಅಣ್ಣ?', '{p} ಮಾಡ್ಕೊಳ್ಳಿ'], counter: ['ಆಗಲ್ಲ, {p}', '{p} ಲಾಸ್ಟ್', 'ಬರಲ್ಲಮ್ಮ, {p} ಕೊಡಿ'], never: ['ಆಗಲ್ಲ', 'ಬರಲ್ಲಪ್ಪ'], fine: ['ಸರಿ', 'ಆಯ್ತು', 'ಸರಿ ಅಣ್ಣ'], take: ['ಸರಿ ತಗೊಳ್ಳಿ', 'ಆಯ್ತು ತಗೋ'], then: ['ಸರಿ, {a}', '{a} ಕೊಡಿ', '{a} ಹಾಕಿ'],
    want: ['{g} {a} ಕೊಡಿ', '{a} {g} ಬೇಕು', 'ಅಣ್ಣ {g} {a} ಹಾಕು', '{g} {a}', 'ನಂಗೆ {a} {g} ಕೊಡು'], all: '{list} ಕೊಡಿ', less: ['{a} ಸಾಕು'], drop: ['{g} ಬೇಡ', '{g} ತೆಗೆದುಬಿಡಿ'], total: ['ಒಟ್ಟು ಎಷ್ಟು?', 'ಎಷ್ಟು ಆಯ್ತು?', 'ಕ್ಯೂಆರ್ ತೋರಿಸಿ', 'ಅಷ್ಟೇ', 'ಸಾಕು', 'ಇನ್ನೇನು ಬೇಡ', 'ಅಷ್ಟೇ, ಎಷ್ಟು ಆಯ್ತು?'],
    cash: ['ಕ್ಯಾಶ್ ಕೊಟ್ಟರು', 'ನೋಟು ಕೊಟ್ಟ'], phone: ['ಫೋನ್ ಪೇ ಮಾಡಿದೆ', 'ಗೂಗಲ್ ಪೇ ಆಯ್ತು', 'ಫೋನ್ ಪೇ ಬಂತು'], book: ['{x} ಖಾತೆಗೆ ಬರೆಯಿರಿ', '{x} ಅವರ ಖಾತೆಗೆ ಹಾಕಿ'], people: ['ರಮೇಶ', 'ಲಕ್ಷ್ಮಮ್ಮ', 'ಬಸವರಾಜ', 'ಫಾತಿಮಾ'],
    chat: ['ಇವತ್ತು ತುಂಬಾ ಜನ', 'ನಿಮ್ಮ ಮಗ ಸ್ಕೂಲಿಗೆ ಹೋದನಾ?'], arrive: ['{g} {a} ಬಂತು', '{a} {g} ತಂದಿದ್ದೀನಿ'], fresh: ['{g} {a} ಬಂತು, ಕೆಜಿಗೆ {p}', '{g} {a} ಬಂತು'], cost: ['{p}', 'ಕೆಜಿಗೆ {p}'], tag: ['ಇವತ್ತು {g} {p} ರೂಪಾಯಿ'], out: ['{g} ಖಾಲಿ', '{g} ಮುಗೀತು'],
  },
  en: {
    count: tens('en'), kilos: { 0.25: 'a quarter kilo', 0.5: 'half a kilo', 1: 'a kilo', 1.5: 'one and a half kilos', 2.5: 'two and a half kilos' }, many: { kg: 'kilos', bunch: 'bunches', dozen: 'dozen' }, single: { bunch: 'one bunch', dozen: 'one dozen' },
    ask: ['How much is the {g}?', 'What is the rate for {g}?'], quote: ['{p} a kilo', '{p} rupees', '{p}'], offer: ['Can you make it {p}?', '{p}?', 'Give it for {p}'], counter: ['No, {p}', '{p}, last price'], never: ['Not possible', 'No'], fine: ['Okay', 'Fine'], take: ['Okay, take it'], then: ['Okay, {a}', 'Give me {a}'],
    want: ['Give me {a} of {g}', '{a} {g} please', 'I need {a} {g}'], all: 'Give me {list}', less: ['Only {a}'], drop: ['Remove the {g}', 'Cancel {g}'], total: ['What is the total?', 'Show me the QR code', "That's all", 'Nothing else'], cash: ['He gave cash', 'She paid in cash'], phone: ['Paid by phonepe', 'The upi payment is done'], book: ["Put it on {x}'s account"], people: ['Rakesh', 'Fatima', 'Thomas'],
    chat: ['So many people today', 'How is your mother?'], arrive: ['{a} {g} came'], fresh: ['{a} {g} came, {p} a kilo', '{a} {g} came'], cost: ['{p}', '{p} a kilo'], tag: ['Today {g} is {p} rupees'], out: ['{g} is finished'],
  },
};

/** The younger languages have a file each. */
const YOUNG = { ml, gu, bn, pa, od, mr };
Object.assign(TALK, YOUNG);

/** What an owner may bring that the shop did not have. */
const FRESH = [['కాశ్మీరీ యాపిల్', 'कश्मीरी सेब', 'காஷ்மீர் ஆப்பிள்', 'kashmiri apple', 'ಕಾಶ್ಮೀರಿ ಸೇಬು'], ['ద్రాక్ష', 'अंगूर', 'திராட்சை', 'grapes', 'ದ್ರಾಕ್ಷಿ'], ['బొప్పాయి', 'पपीता', 'பப்பாளி', 'papaya', 'ಪಪ್ಪಾಯಿ'], ['గుమ్మడికాయ', 'कद्दू', 'பூசணிக்காய்', 'pumpkin', 'ಕುಂಬಳಕಾಯಿ'], ['పుట్టగొడుగు', 'मशरूम', 'காளான்', 'mushroom', 'ಅಣಬೆ'], ['దానిమ్మ', 'अनार', 'மாதுளை', 'pomegranate', 'ದಾಳಿಂಬೆ']];

/** A morning at the counter: some customers, and the owner in between. -> { language, steps: [{ said, by, truth }] } */
export function morning(seed, shelf, { customers = 2, only = null } = {}) {
  const { pick, chance } = dice(seed), code = only ?? pick(['te', 'te', 'te', 'hi', 'hi', 'ta', 'ta', 'kn', 'en', ...Object.keys(YOUNG)]), t = TALK[code], steps = [], goods = [...shelf];
  const other = code === 'hi' && chance(0.5); // a Telugu ear writes Hindi in Telugu letters
  const digits = chance(0.55), n = (x) => (digits ? String(x) : t.count(x) ?? String(x));
  const price = Object.fromEntries(goods.map((g) => [g.id, g.price])), stock = Object.fromEntries(goods.map((g) => [g.id, g.stock])), book = {}, bills = [];
  const name = (g) => g.names[code], fill = (text, x) => text.replace(/\{(\w+)\}/g, (_, k) => (k === 'for' ? t.for(x.p) : x[k])).replace(/ುಕ್ಕೆ/g, 'ಕ್ಕೆ');
  const amount = (g, q) => (g.unit === 'kg' ? t.kilos[q] ?? `${n(q)} ${t.many.kg}` : g.unit === 'piece' ? n(q) : q === 1 ? t.single[g.unit] : `${n(q)} ${t.many[g.unit]}`);
  const say = (text, by = null) => steps.push({ said: other ? rewrite(text, 'te') : text, by });
  const truth = () => { steps.at(-1).truth = { bills: structuredClone(bills), price: { ...price }, stock: { ...stock }, book: { ...book } }; };
  const round = (x) => Math.round(x * 1000) / 1000;

  for (let c = 0; c < customers; c++) {
    if (chance(0.5)) { // nobody is there: the owner talks to the shop
      const g = pick(goods.filter((x) => x.unit === 'kg')), what = pick(['arrive', 'tag', 'out', 'fresh']);
      if (what === 'arrive') { const q = pick([5, 10, 15, 20]); say(fill(pick(t.arrive), { g: name(g), a: amount(g, q) }), 'owner'); stock[g.id] = round(stock[g.id] + q); } else if (what === 'tag') { const p = pick([30, 35, 40, 45, 50, 55]); say(fill(pick(t.tag), { g: name(g), p: n(p) }), 'owner'); price[g.id] = p; } else if (what === 'fresh') {
        const called = t.new ? pick(t.new) : pick(FRESH)[['te', 'hi', 'ta', 'en', 'kn'].indexOf(code)], id = idOf(other ? rewrite(called, 'te') : called); if (goods.some((x) => x.id === id)) continue;
        const it = { id, unit: 'kg', names: { [code]: called } }, q = pick([5, 10, 20]), p = pick([60, 80, 90, 120]), line = pick(t.fresh); say(fill(line, { g: called, a: amount(it, q), p: n(p) }), 'owner'); if (!line.includes('{p}')) say(fill(pick(t.cost), { p: n(p) }), 'owner');
        goods.push(it); stock[id] = q; price[id] = line.includes('{p}') ? shelfPrice(p, { unit: 'kg' }).price : p; // what was paid gets a margin; an answer to "what does it cost?" is the price itself
      } else { say(fill(pick(t.out), { g: name(g) }), 'owner'); stock[g.id] = 0; }
      truth();
    }
    const left = [...goods], lines = [], take = () => left.splice(Math.floor(dice(seed * 31 + steps.length * 7 + left.length).roll() * left.length), 1)[0];
    const much = (g) => (g.unit === 'kg' ? pick([0.25, 0.5, 1, 1, 1.5, 2, 2, 2.5, 3, 4, 5]) : g.unit === 'piece' ? pick([2, 4, 5, 6, 10, 12]) : pick([1, 2, 3]));
    for (let i = pick([1, 2, 2, 3]); i > 0; i--) {
      if (chance(0.15)) say(pick(t.chat));
      if (chance(0.3)) { // several things in one breath, and the order turns round in the middle
        const all = Array.from({ length: pick([2, 3]) }, take).map((g) => { const q = much(g); lines.push([g.id, q, price[g.id]]); return chance(0.5) ? `${amount(g, q)} ${name(g)}` : `${name(g)} ${amount(g, q)}`; });
        say(fill(t.all, { list: all.join(', ') })); continue;
      }
      const g = take(), q = much(g), a = amount(g, q);
      if (g.unit !== 'kg' || chance(0.35)) { say(fill(pick(t.want), { g: name(g), a })); lines.push([g.id, q, price[g.id]]); if (g.unit === 'kg' && q > 1 && chance(0.15)) { say(fill(pick(t.less), { a: amount(g, 1) })); lines.at(-1)[1] = 1; } continue; }
      const first = Math.round(price[g.id] / 5) * 5 + pick([0, 5]), wish = first - pick([5, 10]), middle = first - 5, way = pick(['flat', 'agree', 'meet', 'firm', 'leave']);
      say(fill(pick(t.ask), { g: name(g) })); say(fill(pick(t.quote), { p: n(first) }));
      if (way !== 'flat') say(fill(pick(t.offer), { p: n(wish) }));
      if (way === 'agree') say(pick(t.take)); else if (way === 'meet') say(fill(pick(t.counter), { p: n(middle) })); else if (way === 'firm') { say(pick(t.never)); say(pick(t.fine)); } else if (way === 'leave') { say(pick(t.never)); say(fill(pick(t.drop), { g: name(g) })); continue; }
      say(fill(pick(t.then), { a })); lines.push([g.id, q, { flat: first, agree: wish, meet: middle, firm: first }[way]]);
    }
    if (lines.length > 1 && chance(0.15)) { const [[id]] = lines.splice(0, 1); say(fill(pick(t.drop), { g: name(goods.find((g) => g.id === id)) })); }
    if (!lines.length) continue;
    say(pick(t.total)); const how = pick(['cash', 'phone', 'phone', 'book']), who = how === 'book' ? pick(t.people) : null, sum = lines.reduce((s, [, q, p]) => s + Math.round(q * p + 1e-9), 0);
    say(fill(pick(t[how]), { x: who })); bills.push({ lines: lines.map((l) => l.join(' ')).sort(), total: sum, how, name: who && other ? rewrite(who, 'te') : who });
    for (const [id, q] of lines) stock[id] = Math.max(0, round(stock[id] - q)); if (who) { const k = bills.at(-1).name; book[k] = (book[k] ?? 0) + sum; }
    truth();
  }
  return { seed, language: code, steps };
}
