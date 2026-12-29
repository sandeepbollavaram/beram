// Somebody is in a hurry: the whole purchase in one breath. "Two kilos of tomatoes, one of onions, that's all, I'll pay by GPay."
// Written before anybody looked at what Beram makes of it.
//
//   node sim/breath.js [later] [show]        the rules alone, no model

import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { before, CHILLI } from './latin.js';

/** [language, sentence, the bill afterwards, over?]. over: '' the talk goes on, code: the code is shown, phone: it is said how, a name: into the account book. Said to an empty counter */
export const BREATH = [
  ['te', 'రెండు కిలోల టమాటా, కిలో ఉల్లిపాయ, అంతే', 'tomato 2, onion 1', 'code'], ['te', 'కిలో బంగాళాదుంప, అర కిలో పచ్చిమిర్చి ఇవ్వండి, ఫోన్‌పే చేస్తాను', 'potato 1, chilli 0.5', 'phone'], ['te', 'మూడు కిలోల ఉల్లిపాయ ఇచ్చి రమేష్ ఖాతాలో రాసుకోండి', 'onion 3', 'రమేష్'], ['te', 'రెండు కిలోల టమాటా ఇవ్వండి, మొత్తం ఎంత?', 'tomato 2', 'code'],
  ['hi', 'दो किलो टमाटर, एक किलो प्याज, बस', 'tomato 2, onion 1', 'code'], ['hi', 'एक किलो आलू और आधा किलो हरी मिर्च दे दो, फ़ोनपे कर दूँगा', 'potato 1, chilli 0.5', 'phone'], ['hi', 'तीन किलो प्याज दे दो, रमेश के खाते में लिख देना', 'onion 3', 'रमेश'], ['hi', 'दो किलो टमाटर दे दो, कितना हुआ?', 'tomato 2', 'code'],
  ['ta', 'ரெண்டு கிலோ தக்காளி, ஒரு கிலோ வெங்காயம், அவ்வளவுதான்', 'tomato 2, onion 1', 'code'], ['ta', 'ஒரு கிலோ உருளைக்கிழங்கு, அரை கிலோ பச்சை மிளகாய் குடுங்க, ஜிபே பண்றேன்', 'potato 1, chilli 0.5', 'phone'], ['ta', 'மூணு கிலோ வெங்காயம் குடுத்துட்டு ரமேஷ் கணக்குல எழுதிக்கோங்க', 'onion 3', 'ரமேஷ்'],
  ['kn', 'ಎರಡು ಕಿಲೋ ಟೊಮೆಟೊ, ಒಂದು ಕಿಲೋ ಈರುಳ್ಳಿ, ಅಷ್ಟೇ', 'tomato 2, onion 1', 'code'], ['kn', 'ಒಂದು ಕಿಲೋ ಆಲೂಗಡ್ಡೆ ಕೊಡಿ, ಫೋನ್‌ಪೇ ಮಾಡ್ತೀನಿ', 'potato 1', 'phone'], ['kn', 'ಮೂರು ಕಿಲೋ ಈರುಳ್ಳಿ ಕೊಡಿ, ರಮೇಶ್ ಖಾತೆಗೆ ಬರೆದುಕೊಳ್ಳಿ', 'onion 3', 'ರಮೇಶ್'],
  ['ml', 'രണ്ട് കിലോ തക്കാളി, ഒരു കിലോ സവാള, അത്രമതി', 'tomato 2, onion 1', 'code'], ['ml', 'ഒരു കിലോ ഉരുളക്കിഴങ്ങ് തരൂ, ജിപേ ചെയ്യാം', 'potato 1', 'phone'],
  ['mr', 'दोन किलो टोमॅटो, एक किलो कांदा, बस', 'tomato 2, onion 1', 'code'], ['mr', 'एक किलो बटाटे द्या, फोनपे करतो', 'potato 1', 'phone'], ['mr', 'तीन किलो कांदे द्या आणि रमेशच्या खात्यात लिहा', 'onion 3', 'रमेश'],
  ['gu', 'બે કિલો ટામેટાં, એક કિલો ડુંગળી, બસ', 'tomato 2, onion 1', 'code'], ['gu', 'એક કિલો બટાકા આપો, ફોનપે કરું છું', 'potato 1', 'phone'], ['bn', 'দুই কেজি টমেটো, এক কেজি পেঁয়াজ, ব্যস', 'tomato 2, onion 1', 'code'], ['bn', 'এক কেজি আলু দিন, ফোনপে করছি', 'potato 1', 'phone'],
  ['pa', 'ਦੋ ਕਿਲੋ ਟਮਾਟਰ, ਇੱਕ ਕਿਲੋ ਗੰਢੇ, ਬੱਸ', 'tomato 2, onion 1', 'code'], ['pa', 'ਇੱਕ ਕਿਲੋ ਆਲੂ ਦਿਓ, ਫ਼ੋਨਪੇ ਕਰਦਾ ਹਾਂ', 'potato 1', 'phone'], ['od', 'ଦୁଇ କିଲୋ ଟମାଟୋ, ଏକ କିଲୋ ପିଆଜ, ସେତିକି', 'tomato 2, onion 1', 'code'], ['od', 'ଏକ କିଲୋ ଆଳୁ ଦିଅନ୍ତୁ, ଫୋନପେ କରୁଛି', 'potato 1', 'phone'],
  ['en', "two kilos of tomatoes, one kilo of onions, that's all", 'tomato 2, onion 1', 'code'], ['en', "give me a kilo of potatoes and half a kilo of green chillies, I'll pay by GPay", 'potato 1, chilli 0.5', 'phone'], ['en', "three kilos of onions, put it on Ramesh's account", 'onion 3', 'Ramesh'], ['en', 'two kilos of tomatoes please, how much is that?', 'tomato 2', 'code'], ['en', 'one kilo of tomatoes, two of onions and three of potatoes', 'tomato 1, onion 2, potato 3', ''],
  ['hi', 'do kilo tamatar, ek kilo pyaz, bas', 'tomato 2, onion 1', 'code'], ['te', 'rendu kilolu tamata, kilo ullipaya, anthe', 'tomato 2, onion 1', 'code'],
];
/** The second list, written after the repair and before trying it. The last ones: "only" that means only, and a name with no goods */
export const LATER = [
  ['te', 'అర కిలో అల్లం, పావు కిలో వెల్లుల్లి, ఇక చాలు', 'ginger 0.5, garlic 0.25', 'code'], ['te', 'కిలో టమాటా, రెండు కిలోల బంగాళాదుంప సీత ఖాతాలో రాయండి', 'tomato 1, potato 2', 'సీత'], ['te', 'నాకు రెండు కిలోల ఉల్లిపాయ కావాలి, ఎంత అవుతుంది?', 'onion 2', 'code'],
  ['hi', 'मुझे दो किलो आलू, एक किलो गाजर चाहिए, इतना ही', 'potato 2, carrot 1', 'code'], ['hi', 'एक किलो टमाटर और दो किलो आलू सीता के खाते में लिख दो', 'tomato 1, potato 2', 'सीता'], ['hi', 'आधा किलो अदरक दे दो बस, जीपे करता हूँ', 'ginger 0.5', 'phone'],
  ['ta', 'அரை கிலோ இஞ்சி, ஒரு கிலோ கேரட், போதும்', 'ginger 0.5, carrot 1', 'code'], ['ta', 'ரெண்டு கிலோ உருளைக்கிழங்கு சீதா கணக்குல எழுதுங்க', 'potato 2', 'சீதா'], ['kn', 'ಅರ್ಧ ಕಿಲೋ ಶುಂಠಿ, ಒಂದು ಕಿಲೋ ಕ್ಯಾರೆಟ್, ಸಾಕು', 'ginger 0.5, carrot 1', 'code'], ['kn', 'ಎರಡು ಕಿಲೋ ಆಲೂಗಡ್ಡೆ ಸೀತಾ ಖಾತೆಗೆ ಬರೆಯಿರಿ', 'potato 2', 'ಸೀತಾ'],
  ['ml', 'അര കിലോ ഇഞ്ചി, ഒരു കിലോ കാരറ്റ്, മതി', 'ginger 0.5, carrot 1', 'code'], ['ml', 'രണ്ട് കിലോ തക്കാളി സീതയുടെ കണക്കിൽ എഴുതിക്കോ', 'tomato 2', 'സീത'], ['mr', 'अर्धा किलो आले, एक किलो गाजर, बास', 'ginger 0.5, carrot 1', 'code'], ['mr', 'दोन किलो बटाटे सीताच्या खात्यात लिहा', 'potato 2', 'सीता'],
  ['gu', 'અડધો કિલો આદુ, એક કિલો ગાજર, આટલું જ', 'ginger 0.5, carrot 1', 'code'], ['gu', 'બે કિલો બટાકા સીતાના ખાતામાં લખો', 'potato 2', 'સીતા'], ['bn', 'আধা কেজি আদা, এক কেজি গাজর, এইটুকুই', 'ginger 0.5, carrot 1', 'code'], ['bn', 'দুই কেজি আলু সীতার খাতায় লিখুন', 'potato 2', 'সীতা'], ['pa', 'ਅੱਧਾ ਕਿਲੋ ਅਦਰਕ, ਇੱਕ ਕਿਲੋ ਗਾਜਰ, ਬੱਸ ਜੀ', 'ginger 0.5, carrot 1', 'code'], ['od', 'ଅଧା କିଲୋ ଅଦା, ଏକ କିଲୋ ଗାଜର, ବାସ୍', 'ginger 0.5, carrot 1', 'code'],
  ['en', 'half a kilo of ginger and a kilo of carrots, nothing else', 'ginger 0.5, carrot 1', 'code'], ['en', "write two kilos of potatoes on Sita's account", 'potato 2', 'Sita'], ['en', 'I want three kilos of onions, what does that come to?', 'onion 3', 'code'],
  ['hi', 'बस एक किलो प्याज दे दो', 'onion 1', ''], ['en', 'just one kilo of onions', 'onion 1', ''], ['te', 'ఒక కిలో ఉల్లిపాయ చాలు', 'onion 1', ''], ['ta', 'ஒரு கிலோ வெங்காயம் மட்டும்', 'onion 1', ''],
];
const bill = (shop) => shop.bill.lines.map((l) => `${l.good === CHILLI ? 'chilli' : l.good} ${l.qty}`).join(', ');
export async function breath(list = BREATH) {
  const out = []; for (const [language, said, lines, over] of list) {
    const shop = before(language, 'want'), { facts } = await think(said, shop), after = apply(shop, { n: 1, at: 1000, said, facts }), ends = after.closing?.name ?? (after.bill.status === 'paid' ? after.bill.name : null);
    const right = bill(after) === lines && (over === '' ? after.bill.status === 'open' : over === 'code' ? after.bill.status === 'paying' : over === 'phone' ? after.bill.status === 'paying' && after.bill.way === 'phone' && !after.closing : ends === over);
    out.push({ language, said, wrong: right ? null : `${bill(after)} | ${after.bill.status} ${after.bill.way ?? ''} ${ends ?? ''} | ${JSON.stringify(facts)}` });
  } return out;
}
if (process.argv[1]?.endsWith('breath.js')) { const all = await breath(process.argv.includes('later') ? LATER : BREATH), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}\n      ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
