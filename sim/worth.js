// "Potatoes for twenty rupees": a sum, and Beram works out how much that is. "Will you give them for twenty rupees?" is a price
// for the kilo. In many languages only an ending, or the verb, makes the difference. Written before anybody looked at what
// Beram makes of it.
//
//   node sim/worth.js [later] [show]        the rules alone

import { think } from '../server/mind.js';
import { before, CHILLI } from './latin.js';

/** [language, sentence, what, good, rupees]. Potatoes cost 30, onions 35, tomatoes 40; tomatoes were asked for before where a price is named */
export const WORTH = [
  ['mr', 'वीस रुपयांचे बटाटे द्या', 'worth', 'potato', 20], ['mr', 'पन्नास रुपयांचे कांदे द्या', 'worth', 'onion', 50], ['mr', 'टोमॅटो तीस रुपयांचे द्या', 'worth', 'tomato', 30], ['mr', 'दहा रुपयाची कोथिंबीर द्या', 'worth', 'coriander', 10], ['mr', 'तीस रुपयांना द्याल का?', 'price', 'tomato', 30], ['mr', 'टोमॅटो तीस रुपयाने देता का?', 'price', 'tomato', 30],
  ['gu', 'વીસ રૂપિયાના બટાકા આપો', 'worth', 'potato', 20], ['gu', 'પચાસ રૂપિયાની ડુંગળી આપો', 'worth', 'onion', 50], ['gu', 'દસ રૂપિયાની કોથમીર', 'worth', 'coriander', 10], ['gu', 'ત્રીસ રૂપિયામાં આપશો?', 'price', 'tomato', 30],
  ['bn', 'কুড়ি টাকার আলু দিন', 'worth', 'potato', 20], ['bn', 'পঞ্চাশ টাকার পেঁয়াজ দেবেন', 'worth', 'onion', 50], ['bn', 'দশ টাকার ধনেপাতা দিন', 'worth', 'coriander', 10], ['bn', 'ত্রিশ টাকায় দেবেন?', 'price', 'tomato', 30],
  ['pa', 'ਵੀਹ ਰੁਪਏ ਦੇ ਆਲੂ ਦਿਓ', 'worth', 'potato', 20], ['pa', 'ਪੰਜਾਹ ਰੁਪਏ ਦੇ ਪਿਆਜ਼ ਦੇ ਦਿਓ', 'worth', 'onion', 50], ['pa', 'ਦਸ ਰੁਪਏ ਦਾ ਧਨੀਆ', 'worth', 'coriander', 10], ['pa', 'ਤੀਹ ਰੁਪਏ ਵਿੱਚ ਦਿਓਗੇ?', 'price', 'tomato', 30],
  ['od', 'କୋଡ଼ିଏ ଟଙ୍କାର ଆଳୁ ଦିଅନ୍ତୁ', 'worth', 'potato', 20], ['od', 'ପଚାଶ ଟଙ୍କାର ପିଆଜ ଦିଅ', 'worth', 'onion', 50], ['od', 'ତିରିଶ ଟଙ୍କାରେ ଦେବେ କି?', 'price', 'tomato', 30],
  ['ml', 'ഇരുപത് രൂപയ്ക്ക് ഉരുളക്കിഴങ്ങ് തരൂ', 'worth', 'potato', 20], ['ml', 'അമ്പത് രൂപയുടെ സവാള തരൂ', 'worth', 'onion', 50], ['ml', 'പത്ത് രൂപയ്ക്ക് മല്ലിയില', 'worth', 'coriander', 10], ['ml', 'മുപ്പത് രൂപയ്ക്ക് തരുമോ?', 'price', 'tomato', 30], ['ml', 'തക്കാളി മുപ്പത് രൂപയ്ക്ക് തരുമോ?', 'price', 'tomato', 30],
  ['kn', 'ಇಪ್ಪತ್ತು ರೂಪಾಯಿದು ಆಲೂಗಡ್ಡೆ ಕೊಡಿ', 'worth', 'potato', 20], ['kn', 'ಐವತ್ತು ರೂಪಾಯಿಗೆ ಈರುಳ್ಳಿ ಕೊಡಿ', 'worth', 'onion', 50], ['kn', 'ಮೂವತ್ತು ರೂಪಾಯಿಗೆ ಕೊಡ್ತೀರಾ?', 'price', 'tomato', 30],
  ['te', 'ఇరవై రూపాయల బంగాళాదుంప ఇవ్వండి', 'worth', 'potato', 20], ['te', 'యాభై రూపాయలకి ఉల్లిపాయలు ఇవ్వండి', 'worth', 'onion', 50], ['te', 'ముప్పై రూపాయలకి ఇస్తారా?', 'price', 'tomato', 30],
  ['hi', 'बीस रुपये के आलू देना', 'worth', 'potato', 20], ['hi', 'दस रुपये का धनिया', 'worth', 'coriander', 10], ['hi', 'तीस रुपये में दोगे?', 'price', 'tomato', 30], ['ta', 'இருபது ரூபாய்க்கு உருளைக்கிழங்கு குடுங்க', 'worth', 'potato', 20], ['ta', 'முப்பது ரூபாய்க்கு தருவீங்களா?', 'price', 'tomato', 30],
  ['en', 'twenty rupees worth of potatoes', 'worth', 'potato', 20], ['en', 'give me onions for fifty rupees', 'worth', 'onion', 50], ['en', 'will you give it for thirty?', 'price', 'tomato', 30],
];
/** The second list, written after the repair and before trying it. The last ones are traps: "of" without a sum */
export const LATER = [
  ['mr', 'शंभर रुपयांचे टोमॅटो', 'worth', 'tomato', 100], ['mr', 'मला वीस रुपयांची मिरची हवी', 'worth', 'chilli', 20], ['mr', 'पंचवीस रुपयांचा कांदा द्या', 'worth', 'onion', 25], ['mr', 'पस्तीस रुपयाला द्या ना', 'price', 'tomato', 35],
  ['gu', 'ત્રીસ રૂપિયાનાં ટામેટાં આપજો', 'worth', 'tomato', 30], ['gu', 'મારે ચાલીસ રૂપિયાના બટાકા જોઈએ', 'worth', 'potato', 40], ['gu', 'પાંત્રીસમાં આપો ને', 'price', 'tomato', 35],
  ['bn', 'ত্রিশ টাকার টমেটো দিন', 'worth', 'tomato', 30], ['bn', 'আমাকে একশো টাকার আলু দিন', 'worth', 'potato', 100], ['bn', 'পঁয়ত্রিশ টাকা করে দিন', 'price', 'tomato', 35],
  ['pa', 'ਤੀਹ ਰੁਪਏ ਦੇ ਟਮਾਟਰ ਚਾਹੀਦੇ ਹਨ', 'worth', 'tomato', 30], ['pa', 'ਸੌ ਰੁਪਏ ਦੇ ਗੰਢੇ ਦੇ ਦਿਓ', 'worth', 'onion', 100], ['pa', 'ਪੈਂਤੀ ਰੁਪਏ ਦੇ ਦਿਓ', 'price', 'tomato', 35],
  ['od', 'ତିରିଶ ଟଙ୍କାର ଟମାଟୋ ଦିଅନ୍ତୁ', 'worth', 'tomato', 30], ['od', 'ମୋତେ ଶହେ ଟଙ୍କାର ଆଳୁ ଦରକାର', 'worth', 'potato', 100], ['ml', 'നൂറ് രൂപയ്ക്ക് തക്കാളി വേണം', 'worth', 'tomato', 100], ['ml', 'മുപ്പത് രൂപയുടെ ഉരുളക്കിഴങ്ങ് എടുക്കൂ', 'worth', 'potato', 30],
  ['kn', 'ನೂರು ರೂಪಾಯಿಗೆ ಟೊಮೆಟೊ ಕೊಡಿ', 'worth', 'tomato', 100], ['kn', 'ಇಪ್ಪತ್ತು ರೂಪಾಯಿದು ಈರುಳ್ಳಿ ಬೇಕು', 'worth', 'onion', 20], ['te', 'వంద రూపాయలకి టమాటా ఇవ్వండి', 'worth', 'tomato', 100], ['te', 'నలభై రూపాయల బంగాళాదుంప కావాలి', 'worth', 'potato', 40], ['ta', 'நூறு ரூபாய்க்கு தக்காளி வேணும்', 'worth', 'tomato', 100],
  ['en', 'hundred rupees of tomatoes', 'worth', 'tomato', 100], ['en', 'potatoes for fifty please', 'worth', 'potato', 50], ['hi', 'सौ रुपये के टमाटर दे दो', 'worth', 'tomato', 100],
  ['hi', 'आलू पच्चीस रुपये किलो दे दो', 'price', 'potato', 25], ['mr', 'बटाटे पंचवीस रुपये किलो द्या', 'price', 'potato', 25], ['gu', 'બટાકા પચ્ચીસ રૂપિયે કિલો આપો', 'price', 'potato', 25], ['bn', 'আলু পঁচিশ টাকা কেজি দিন', 'price', 'potato', 25],
];
export async function worth(list = WORTH) { const out = []; for (const [language, said, what, good, rupees] of list) { const { facts } = await think(said, before(language, what === 'price' ? 'price' : 'want')), f = facts.at(-1); out.push({ language, said, wrong: facts.length === 1 && f.do === what && f.good === (good === 'chilli' ? CHILLI : good) && f.rupees === rupees ? null : JSON.stringify(facts) }); } return out; }
if (process.argv[1]?.endsWith('worth.js')) { const all = await worth(process.argv.includes('later') ? LATER : WORTH), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
