// Somebody tries Beram for the first time and says what everybody says: "Can I get a discount?" before anything is named,
// "how much is it in all?", and then "that is all". Silence is the wrong answer to each of them.
// Written before anybody looked at what Beram makes of it.
//
//   node sim/judge.js [later] [show]
//   LIST=judge node sim/voices.js judge; VOICES=judge node sim/spoken.js; node sim/judge.js heard      spoken in shop noise

import { readFileSync } from 'node:fs';
import { answer } from '../core/answer.js';
import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { standing } from './part.js';

/** Two kilos of tomatoes and one of onions, 115 rupees. The sum has been asked for, the code is there. Now it is over. */
export const OVER = [
  ['te', 'అంతే'], ['te', 'ఇక చాలు, అంతే'], ['hi', 'बस, हो गया'], ['hi', 'बस इतना ही'], ['ta', 'அவ்வளவுதான்'], ['ta', 'போதும், அவ்வளவு தான்'], ['kn', 'ಅಷ್ಟೇ'], ['kn', 'ಸಾಕು, ಅಷ್ಟೇ'],
  ['ml', 'അത്രയേ ഉള്ളൂ'], ['ml', 'മതി, അത്ര മതി'], ['mr', 'बस, एवढंच'], ['mr', 'झालं, एवढेच'], ['gu', 'બસ, આટલું જ'], ['gu', 'બસ, થઈ ગયું'], ['bn', 'ব্যাস, এইটুকুই'], ['bn', 'আর কিছু না'],
  ['pa', 'ਬੱਸ, ਇੰਨਾ ਹੀ'], ['pa', 'ਬੱਸ, ਹੋ ਗਿਆ'], ['od', 'ସେତିକି'], ['od', 'ବାସ୍, ହେଇଗଲା'], ['en', "that's it"], ['en', 'ok, that will be all'],
];
/** Said twice: as the very first sentence, and when the bill is added up. */
export const LESS = [
  ['te', 'కాస్త తగ్గించండి'], ['te', 'డిస్కౌంట్ ఇస్తారా?'], ['hi', 'थोड़ा कम करो'], ['hi', 'डिस्काउंट मिलेगा?'], ['ta', 'கொஞ்சம் குறைச்சுக்கோங்க'], ['kn', 'ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ'], ['ml', 'കുറച്ച് കുറയ്ക്കാമോ?'], ['mr', 'थोडं कमी करा'],
  ['gu', 'થોડું ઓછું કરો'], ['bn', 'একটু কমান'], ['pa', 'ਥੋੜ੍ਹਾ ਘੱਟ ਕਰੋ'], ['od', 'ଟିକେ କମ୍ କରନ୍ତୁ'], ['en', 'Can I get a discount?'], ['en', 'can you do a better price?'], ['en', 'Give me a discount on the total'],
];
/** The second lists, written after the repair and before trying them. */
export const OVER2 = [
  ['te', 'చాలండి'], ['te', 'ఇంకేం వద్దు'], ['te', 'అయిపోయింది, అంతే'], ['hi', 'और कुछ नहीं'], ['hi', 'बस भैया'], ['hi', 'हाँ बस, इतना काफ़ी है'], ['ta', 'வேற ஒண்ணும் வேண்டாம்'], ['ta', 'சரி, போதும்'], ['kn', 'ಬೇರೆ ಏನೂ ಬೇಡ'], ['kn', 'ಇಷ್ಟೇ ಸಾಕು'], ['ml', 'വേറെ ഒന്നും വേണ്ട'], ['ml', 'ശരി, അത്രമതി'],
  ['mr', 'आणखी काही नको'], ['mr', 'हो, बस झालं'], ['gu', 'બીજું કંઈ નહીં'], ['gu', 'હા બસ'], ['bn', 'ব্যস, হয়ে গেছে'], ['bn', 'এতেই হবে'], ['pa', 'ਹੋਰ ਕੁਝ ਨਹੀਂ'], ['pa', 'ਬੱਸ ਜੀ'], ['od', 'ଆଉ କିଛି ନାହିଁ'], ['od', 'ବାସ୍ ସେତିକି'], ['en', 'nothing else, thanks'], ['en', "no, that's everything"], ['en', "that's all for today"],
];
export const LESS2 = [
  ['te', 'కొంచెం తక్కువకి ఇవ్వండి'], ['te', 'ధర తగ్గిస్తారా?'], ['hi', 'कुछ डिस्काउंट दो ना'], ['hi', 'थोड़ा सस्ता लगाओ'], ['ta', 'டிஸ்கவுண்ட் கிடைக்குமா?'], ['ta', 'விலையை குறைங்க'], ['kn', 'ಡಿಸ್ಕೌಂಟ್ ಕೊಡ್ತೀರಾ?'], ['kn', 'ಬೆಲೆ ಕಡಿಮೆ ಮಾಡಿ'], ['ml', 'ഡിസ്കൗണ്ട് തരുമോ?'], ['ml', 'വില കുറയ്ക്കൂ'],
  ['mr', 'डिस्काउंट देणार का?'], ['gu', 'ડિસ્કાઉન્ટ આપશો?'], ['bn', 'ডিসকাউন্ট দেবেন?'], ['pa', 'ਡਿਸਕਾਊਂਟ ਮਿਲੇਗਾ?'], ['od', 'ଡିସକାଉଣ୍ଟ ଦେବେ କି?'], ['en', 'Any discount?'], ['en', 'could you reduce it a little?'], ['en', "that's too expensive"],
];
/** People talk beside an empty counter. None of this asks the shop for anything. */
export const BESIDE = [['te', 'ఈరోజు జనం తక్కువ'], ['te', 'నిన్న ఎండ ఎక్కువ'], ['hi', 'आज ग्राहक कम हैं'], ['hi', 'पानी कम पियो'], ['ta', 'இன்னைக்கு வெயில் ஜாஸ்தி'], ['kn', 'ಇವತ್ತು ಜನ ಕಡಿಮೆ'], ['ml', 'ഇന്ന് തിരക്ക് കുറവാ'], ['mr', 'आज गर्दी कमी आहे'], ['gu', 'આજે ગરમી વધારે છે'], ['bn', 'আজ লোক কম'], ['pa', 'ਅੱਜ ਭੀੜ ਘੱਟ ਹੈ'], ['od', 'ଆଜି ଗରମ ବେଶି'], ['en', 'fewer people today'], ['en', 'talk less, work more']];
const TOTAL = { te: 'మొత్తం ఎంత?', hi: 'कुल कितना हुआ?', ta: 'மொத்தம் எவ்வளவு?', kn: 'ಒಟ್ಟು ಎಷ್ಟು?', ml: 'ആകെ എത്രയായി?', mr: 'एकूण किती झाले?', gu: 'કુલ કેટલા થયા?', bn: 'মোট কত হলো?', pa: 'ਕੁੱਲ ਕਿੰਨੇ ਹੋਏ?', od: 'ମୋଟ କେତେ ହେଲା?', en: 'how much is it in all?' };

async function say(shop, said) { const { facts, strange } = await think(said, shop), entry = { n: shop.n + 1, at: (shop.n + 1) * 1000, said, facts }, after = apply(shop, entry); return { shop: after, facts, plan: answer(shop, after, entry, { strange })?.plan ?? null }; }
/** -> [{ language, said, when, wrong }] */
export async function judge(over = OVER, less = LESS, beside = []) {
  const out = [], empty = (l) => { const s = standing(l); return apply(s, { n: s.n + 1, at: 5000, facts: [{ do: 'next' }] }); }, summed = async (l) => (await say(standing(l), TOTAL[l])).shop;
  const look = async (when, [language, said], shop, right) => { const { facts, plan } = await say(shop, said); out.push({ language, said, when, wrong: right(plan) ? null : `${JSON.stringify(facts)} ${JSON.stringify(plan)}` }); };
  for (const x of over) await look('over', x, await summed(x[0]), (p) => p?.act === 'total' && p.sum === 115);
  for (const x of less) { await look('first', x, empty(x[0]), (p) => p?.act === 'onwhat'); await look('summed', x, await summed(x[0]), (p) => p?.act === 'roundNo' && p.sum === 115); }
  for (const x of beside) await look('beside', x, empty(x[0]), (p) => p === null);
  return out;
}
if (process.argv[1]?.endsWith('judge.js') && process.argv.includes('heard')) { // what the ear has written down, in the place of what was said
  const ear = JSON.parse(readFileSync(new URL('../data/voices/judge/heard.json', import.meta.url), 'utf8')), as = (list) => list.map(([l, text]) => [l, ear[text] || '', text]), all = await judge(as(OVER2), as(LESS2)), wrong = all.filter((x) => x.wrong);
  for (const x of wrong) console.log(`${x.language} (${x.when}) ${[...OVER2, ...LESS2].find(([l, t]) => l === x.language && (ear[t] || '') === x.said)?.[1]}  ~  ${x.said || '(nothing)'}  ->  ${x.wrong.slice(0, 160)}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(0);
}
if (process.argv[1]?.endsWith('judge.js')) { const all = await (process.argv.includes('later') ? judge(OVER2, LESS2, BESIDE) : judge()), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} (${x.when}) ${x.said}  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
