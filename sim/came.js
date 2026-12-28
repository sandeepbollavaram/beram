// "Ten kilos of onions came." And only then, in a second breath: "thirty a kilo", "three hundred in all". The owner of the
// first real shop spoke like this. The number is what was paid, exactly as if it had been said in one sentence.
// Written before anybody looked at what Beram makes of it.
//
//   node sim/came.js [later] [show]

import { readFileSync } from 'node:fs';
import { apply, openShop, strict, understand } from '../core/shop.js';

/** came: ten kilos have arrived. paid: thirty a kilo, or three hundred for all. not: a customer who comes next, and says a number too */
export const CAME = {
  te: { came: '{g} పది కిలోలు వచ్చాయి', paid: ['కిలో ముప్పై', 'కిలో ముప్పై రూపాయలు పడింది', 'మొత్తం మూడు వందలు', 'ముప్పై రూపాయల లెక్కన తెచ్చాను'], not: ['{g} రెండు కిలోలు ఇవ్వండి', '{g} కిలో ఎంత?', '{g} ముప్పైకి ఇస్తారా?'] },
  hi: { came: '{g} दस किलो आया है', paid: ['तीस रुपये किलो', 'किलो का तीस पड़ा', 'कुल तीन सौ रुपये', 'तीस के भाव से लाया हूँ'], not: ['{g} दो किलो दे दो', '{g} कैसे किलो?', '{g} तीस में दोगे?'] },
  ta: { came: '{g} பத்து கிலோ வந்திருக்கு', paid: ['கிலோ முப்பது ரூபாய்', 'கிலோ முப்பதுக்கு வாங்கினேன்', 'மொத்தம் முந்நூறு ரூபாய்', 'முப்பது ரூபாய்னு எடுத்தேன்'], not: ['{g} ரெண்டு கிலோ குடுங்க', '{g} கிலோ எவ்வளவு?', '{g} முப்பதுக்கு தருவீங்களா?'] },
  kn: { came: '{g} ಹತ್ತು ಕೆಜಿ ಬಂದಿದೆ', paid: ['ಕೆಜಿಗೆ ಮೂವತ್ತು ರೂಪಾಯಿ', 'ಕೆಜಿ ಮೂವತ್ತಕ್ಕೆ ತಂದೆ', 'ಒಟ್ಟು ಮುನ್ನೂರು ರೂಪಾಯಿ', 'ಮೂವತ್ತು ರೂಪಾಯಿ ಹಾಗೆ ತಂದಿದ್ದೇನೆ'], not: ['{g} ಎರಡು ಕೆಜಿ ಕೊಡಿ', '{g} ಕೆಜಿ ಎಷ್ಟು?', '{g} ಮೂವತ್ತಕ್ಕೆ ಕೊಡ್ತೀರಾ?'] },
  ml: { came: '{g} പത്ത് കിലോ വന്നു', paid: ['കിലോ മുപ്പത് രൂപ', 'കിലോയ്ക്ക് മുപ്പത് രൂപയ്ക്ക് വാങ്ങി', 'ആകെ മുന്നൂറ് രൂപ', 'മുപ്പത് രൂപ വെച്ച് വാങ്ങിയതാ'], not: ['{g} രണ്ട് കിലോ തരൂ', '{g} കിലോ എത്രയാ?', '{g} മുപ്പതിന് തരുമോ?'] },
  mr: { came: '{g} दहा किलो आले', paid: ['तीस रुपये किलो', 'किलोला तीस पडले', 'एकूण तीनशे रुपये', 'तीस रुपयांनी आणले'], not: ['{g} दोन किलो द्या', '{g} कसे किलो?', '{g} तीसला देणार का?'] },
  gu: { came: '{g} દસ કિલો આવ્યા', paid: ['ત્રીસ રૂપિયા કિલો', 'કિલોના ત્રીસ પડ્યા', 'કુલ ત્રણસો રૂપિયા', 'ત્રીસના ભાવે લાવ્યો'], not: ['{g} બે કિલો આપો', '{g} કેટલાના કિલો?', '{g} ત્રીસમાં આપશો?'] },
  bn: { came: '{g} দশ কেজি এসেছে', paid: ['কেজি তিরিশ টাকা', 'কেজিতে তিরিশ টাকা পড়েছে', 'মোট তিনশো টাকা', 'তিরিশ টাকা দরে এনেছি'], not: ['{g} দুই কেজি দিন', '{g} কত করে কেজি?', '{g} তিরিশে দেবেন?'] },
  pa: { came: '{g} ਦਸ ਕਿਲੋ ਆਏ', paid: ['ਤੀਹ ਰੁਪਏ ਕਿਲੋ', 'ਕਿਲੋ ਦਾ ਤੀਹ ਪਿਆ', 'ਕੁੱਲ ਤਿੰਨ ਸੌ ਰੁਪਏ', 'ਤੀਹ ਦੇ ਭਾਅ ਲਿਆਂਦਾ'], not: ['{g} ਦੋ ਕਿਲੋ ਦੇ ਦਿਓ', '{g} ਕਿਵੇਂ ਕਿਲੋ?', '{g} ਤੀਹ ਵਿੱਚ ਦਿਓਗੇ?'] },
  od: { came: '{g} ଦଶ କିଲୋ ଆସିଛି', paid: ['କିଲୋ ତିରିଶ ଟଙ୍କା', 'କିଲୋକୁ ତିରିଶ ଟଙ୍କା ପଡ଼ିଲା', 'ମୋଟ ତିନିଶହ ଟଙ୍କା', 'ତିରିଶ ଟଙ୍କା ଦରରେ ଆଣିଛି'], not: ['{g} ଦୁଇ କିଲୋ ଦିଅନ୍ତୁ', '{g} କିଲୋ କେତେ?', '{g} ତିରିଶରେ ଦେବେ?'] },
  en: { came: 'ten kilos of {g} came', paid: ['thirty a kilo', 'I paid thirty a kilo', 'three hundred in all', 'it cost me thirty per kilo'], not: ['two kilos of {g} please', 'how much is a kilo of {g}?', 'will you give me {g} for thirty?'] },
};
/** The second list, written after the first one had taught Beram, and again before looking: twenty-five a kilo, two hundred and fifty for all. */
export const LATER = {
  te: { paid: ['ఇరవై ఐదుకి కొన్నాను', 'కిలో ఇరవై ఐదు చొప్పున ఇచ్చాను', 'అన్నిటికీ రెండు వందల యాభై ఇచ్చాను'], not: ['ఇరవై ఐదుకి వస్తుందా', 'ఇరవై ఐదు చేసుకోండి'] },
  hi: { paid: ['पच्चीस में खरीदा', 'पच्चीस रुपये के हिसाब से मिला', 'सबका ढाई सौ दिया'], not: ['पच्चीस लगाओ', 'पच्चीस में दे दो ना'] },
  ta: { paid: ['இருபத்தஞ்சு ரூபாய்க்கு வாங்கினது', 'கிலோ இருபத்தஞ்சு ஆச்சு', 'எல்லாம் சேர்த்து இருநூத்தம்பது ரூபாய்'], not: ['இருபத்தஞ்சுக்கு குடுங்க', 'இருபத்தஞ்சு போட்டுக்கோங்க'] },
  kn: { paid: ['ಇಪ್ಪತ್ತೈದಕ್ಕೆ ತಗೊಂಡೆ', 'ಕೆಜಿಗೆ ಇಪ್ಪತ್ತೈದು ಬಿತ್ತು', 'ಎಲ್ಲಾ ಸೇರಿ ಇನ್ನೂರ ಐವತ್ತು ರೂಪಾಯಿ'], not: ['ಇಪ್ಪತ್ತೈದಕ್ಕೆ ಕೊಡಿ', 'ಇಪ್ಪತ್ತೈದು ಮಾಡಿ'] },
  ml: { paid: ['ഇരുപത്തഞ്ച് രൂപയ്ക്ക് കിട്ടി', 'കിലോയ്ക്ക് ഇരുപത്തഞ്ച് ആയി', 'എല്ലാം കൂടി ഇരുനൂറ്റമ്പത് രൂപ'], not: ['ഇരുപത്തഞ്ചിന് തരൂ', 'ഇരുപത്തഞ്ച് ആക്കൂ'] },
  mr: { paid: ['पंचवीसला घेतले', 'पंचवीस रुपये किलोने मिळाले', 'सगळ्याचे अडीचशे दिले'], not: ['पंचवीसला द्या ना', 'पंचवीस लावा'] },
  gu: { paid: ['પચ્ચીસમાં ખરીદ્યા', 'પચ્ચીસ રૂપિયે કિલો મળ્યા', 'બધાના અઢીસો આપ્યા'], not: ['પચ્ચીસમાં આપો ને', 'પચ્ચીસ કરો'] },
  bn: { paid: ['পঁচিশ টাকায় কিনেছি', 'পঁচিশ টাকা করে পড়ল', 'সব মিলিয়ে আড়াইশো টাকা'], not: ['পঁচিশে দিন না', 'পঁচিশ করুন'] },
  pa: { paid: ['ਪੱਚੀ ਵਿੱਚ ਖਰੀਦੇ', 'ਪੱਚੀ ਰੁਪਏ ਕਿਲੋ ਮਿਲੇ', 'ਸਾਰਿਆਂ ਦੇ ਢਾਈ ਸੌ ਦਿੱਤੇ'], not: ['ਪੱਚੀ ਵਿੱਚ ਦੇ ਦਿਓ', 'ਪੱਚੀ ਲਾ ਲਓ'] },
  od: { paid: ['ପଚିଶ ଟଙ୍କାରେ କିଣିଛି', 'କିଲୋ ପଚିଶ ଟଙ୍କାରେ ମିଳିଲା', 'ସବୁ ମିଶି ଅଢ଼େଇ ଶହ ଟଙ୍କା'], not: ['ପଚିଶରେ ଦିଅନ୍ତୁ', 'ପଚିଶ କରନ୍ତୁ'] },
  en: { paid: ['got them for twenty-five a kilo', 'at twenty-five each kilo', 'paid two hundred and fifty for the lot'], not: ['twenty-five is enough', 'make it twenty-five'] },
};
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const say = (shop, said, by = null) => { const heard = understand(shop, said); return apply(shop, { n: shop.n + 1, at: shop.n * 4000, said, by, facts: strict(shop, heard.facts, by) }); };
const start = (language) => openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-28', settings: { intake: true } });

/** -> [{ language, kind, first, then, wrong }], wrong: null or what went wrong */
export function came(which = ['onion', 'tomato', 'okra'], list = CAME, cost = 30) {
  const out = [];
  for (const [language, w] of Object.entries(list)) for (const id of which) {
    const g = kind.goods.find((x) => x.id === id), first = CAME[language].came.replace('{g}', g.names[language]), after = say(start(language), first), got = after.goods.find((x) => x.id === id);
    if (got.stock !== g.stock + 10) { out.push({ language, kind: 'came', first, then: '', wrong: `stock ${g.stock} -> ${got.stock}` }); continue; }
    for (const then of w.paid) { const end = say(after, then), x = end.goods.find((y) => y.id === id); out.push({ language, kind: 'paid', first, then, wrong: end.bill.lines.length ? 'sold' : x.stock !== got.stock ? `stock ${x.stock}` : x.cost !== cost ? `cost ${x.cost ?? 0}, price ${x.price}` : null }); }
    for (const then of w.not.flatMap((t) => [t.replace('{g}', g.names[language]), t.replace(/(?: a kilo)? of \{g\}|\{g\} ?/, ''), t.replace(/(?: a kilo)? of \{g\}|\{g\} ?/, '').replace('?', '')])) { const x = say(after, then).goods.find((y) => y.id === id); out.push({ language, kind: 'not', first, then, wrong: x.cost !== got.cost || x.price !== got.price || x.stock !== got.stock ? `the shelf has changed: ${x.cost} ${x.price} ${x.stock}` : null }); }
  }
  return out;
}
if (process.argv[1]?.endsWith('came.js')) {
  const all = process.argv.includes('later') ? came(undefined, LATER, 25) : came(), wrong = all.filter((x) => x.wrong), of = (k) => `${all.filter((x) => x.kind === k && !x.wrong).length} of ${all.filter((x) => x.kind === k).length}`;
  if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.first} | ${x.then}  ->  ${x.wrong}`);
  console.log(`paid: ${of('paid')}, customers afterwards: ${of('not')}${all.some((x) => x.kind === 'came') ? `, not even arrived: ${all.filter((x) => x.kind === 'came').length}` : ''}`); process.exitCode = wrong.length ? 1 : 0;
}
