// What the owner wants to know. A shopkeeper who does not read needs no page with figures: they ask the box, and it answers.
// Here a question becomes a fact like { do: 'tell', about: 'sold', good: 'onion' }; what is told stands in answer.js, and
// every number comes out of the books of the shop. Only for owners: see line.js, and strict() in shop.js for all others.

import { pieces, split } from './hear.js';
import { personIn } from './ledger.js';
import { isEnglish } from './lexicon.js';
import { shelfOf } from './shop.js';

const any = (...words) => new RegExp(words.join('|'), 'iu');
/** People mix their languages, so each idea stands here once, in all of them. The beginnings of words are enough. */
export const ASKS = any('[?？]', 'ఎన్ని', 'ఎంత', 'ఏమ', 'ఏం', 'ఏది', 'ఎవర', 'कित', 'क्या', 'कौन', 'किस', 'எத்தன', 'எவ்வள', 'எது', 'எதெ', 'யார்', 'என்ன', 'ಎಷ್ಟು', 'ಏನ', 'ಯಾರ', 'ಯಾವ', 'എത്ര', 'എന്ത', 'ആര', 'ഏത', 'किती', 'काय', 'कोण', 'કેટલ', 'શું', 'કોની', 'કોણ', 'কত', 'কী', 'কার ', 'ਕਿੰਨ', 'ਕੀ ', 'ਕਿਸ', 'ਕੌਣ', 'କେତେ', 'କଣ', 'କାହା', 'କିଏ', '\\b(?:how|what|who|which|any)\\b',
  'చెప్పు', 'చెప్పండి', 'बताओ', 'बताइए', 'बता ', 'சொல்லு', 'ಹೇಳು', 'ಹೇಳಿ', 'പറയൂ', 'പറ ', 'सांगा', 'सांग', 'કહો', 'বলো', 'বলুন', 'ਦੱਸ', 'କୁହ', '\\btell\\b', '\\breport\\b');
const IDEA = {
  profit: any('లాభ', 'मुनाफ', 'फ़ायदा', 'फायदा', 'नफा', 'नफ़ा', 'லாப', 'ಲಾಭ', 'ലാഭ', 'નફ', 'લાભ', 'লাভ', 'ਮੁਨਾਫ', 'ਲਾਭ', 'ଲାଭ', '\\bprofit', '\\bearn'),
  orders: any('ఆర్డర', 'ऑर्डर', 'ஆர்டர்', 'ಆರ್ಡರ್', 'ഓർഡർ', 'ઓર્ડર', 'অর্ডার', 'ਆਰਡਰ', 'ଅର୍ଡର', '\\border'),
  debts: any('బాకీ', 'ఖాతా', 'అప్పు', 'उधार', 'बाकी', 'बाक़ी', 'கடன்', 'பாக்கி', 'ಸಾಲ', 'ಬಾಕಿ', 'കടം', 'ઉધાર', 'বাকি', 'ধার', 'ਉਧਾਰ', 'ବାକି', 'ଉଧାର', '\\bowe', '\\bdebt', '\\bcredit'),
  cost: any('కొన్నా', 'కొన్న ', 'ख़रीद', 'खरीद', 'வாங்கின', 'வாங்குன', 'ಕೊಂಡ', 'ಖರೀದಿ', 'വാങ്ങി', 'घेतल', 'ખરીદ', 'কিনে', 'কিনল', 'কেনা', 'ਖਰੀਦ', 'ਖ਼ਰੀਦ', 'କିଣ', '\\b(?:pay|paid|bought|buy)\\b'),
  sold: any('అమ్మాం', 'అమ్మాను', 'అమ్మారు', 'అమ్ముడు', 'అమ్మక', 'बिक्री', 'बिका', 'बिके', 'बिकी', 'बेच', 'வித்த', 'வித்து', 'விற்', 'வியாபார', 'ವ್ಯಾಪಾರ', 'ಮಾರಾಟ', 'ಮಾರಿ', 'വിറ്റ', 'വിൽപ', 'विक्री', 'विकल', 'વેચ', 'বিক্রি', 'বেচ', 'ਵਿਕਰੀ', 'ਵਿਕ', 'ਵੇਚ', 'ବିକ୍ରି', '\\b(?:sell|sells|sold|sales?)\\b', 'వ్యాపారం'),
  most: any('ఎక్కువ', 'ज़्यादा', 'ज्यादा', 'அதிக', 'ಹೆಚ್ಚು', 'കൂടുതൽ', 'जास्त', 'વધાર', 'বেশি', 'ਜ਼ਿਆਦਾ', 'ਵੱਧ', 'ଅଧିକ', 'ବେଶି', '\\b(?:most|best)\\b'),
  low: any('అయిపోతు', 'అయిపోవ', 'తక్కువ', 'ख़त्म', 'खत्म', 'कम ', 'தீர', 'குறை', 'ಖಾಲಿ', 'ಮುಗಿ', 'ಕಡಿಮೆ', 'തീര', 'കുറവ', 'संपत', 'कमी', 'ખલાસ', 'ઓછ', 'শেষ', 'ফুরি', 'কম', 'ਮੁੱਕ', 'ਘੱਟ', 'ସରି', 'କମ', 'running out', '\\blow\\b'),
  left: any('మిగిల', 'ఉన్నా', 'ఉంది', 'నిల్వ', 'ఎన్ని', 'बच', 'बाकी', 'किलो', 'மீதி', 'இருக்', 'ಉಳಿ', 'ಇದೆ', 'ಇವೆ', 'ഉണ്ട', 'ബാക്കി', 'शिल्लक', 'उरल', 'आहे', 'બચ', 'બાકી', 'છે', 'আছে', 'ਬਚ', 'ਬਾਕੀ', 'ଅଛି', '\\b(?:left|have|stock)\\b', 'how many'),
  day: any('ఈరోజు', 'ఇవాళ', 'ఇయ్యాల', 'आज', 'இன்னைக்கு', 'இன்று', 'ಇವತ್ತು', 'ഇന്ന്', 'આજ', 'আজ', 'ਅੱਜ', 'ଆଜି', '\\btoday'),
  deal: any('లెక్క', 'వ్యాపార', 'हिसाब', 'कमाई', 'धंधा', 'கணக்கு', 'வியாபார', 'ಲೆಕ್ಕ', 'ವ್ಯಾಪಾರ', 'കണക്ക്', 'കച്ചവട', 'हिशोब', 'धंदा', 'હિસાબ', 'ધંધ', 'હિસાબ', 'হিসাব', 'ব্যবসা', 'ਹਿਸਾਬ', 'ਕਮਾਈ', 'ହିସାବ', 'ବେପାର', '\\b(?:business|takings|collection)\\b'),
  people: any('కస్టమర్', 'ग्राहक', 'गिर्हाइक', 'வாடிக்கையாள', 'கஸ்டமர்', 'ಗ್ರಾಹಕ', 'ಗಿರಾಕಿ', 'ಕಸ್ಟಮರ್', 'കസ്റ്റമർ', 'ગ્રાહક', 'খদ্দের', 'কাস্টমার', 'ਗਾਹਕ', 'ଗ୍ରାହକ', '\\bcustomers\\b'),
  price: any('ధర', 'రేటు', 'दाम', 'भाव', 'रेट', 'விலை', 'ಬೆಲೆ', 'വില', 'किंमत', 'ભાવ', 'দাম', 'ਭਾਅ', 'ਮੁੱਲ', 'ଦାମ', '\\b(?:price|rate|cost)\\b'),
};
const PLACE = any('షాపు', 'దుకాణ', 'दुकान', 'கடை', 'ಅಂಗಡಿ', 'കട', 'દુકાન', 'দোকান', 'ਦੁਕਾਨ', 'ଦୋକାନ', '\\bshop');
export const SECRET = new Set(['today', 'profit', 'best', 'debts']); // only for the owner. In a sample shop everybody is the owner
/** -> [{ do: 'tell', about, good, name }], or [] if this is no question to the books. */
export function questions(text, shop) {
  if (!ASKS.test(text)) return []; const index = shelfOf(shop).index, { words } = split(text), list = pieces(words, index), is = (idea) => IDEA[idea].test(text), tell = (about, more = {}) => ({ do: 'tell', about, ...more });
  if (list.some((p) => ['price', 'amount'].includes(p.k) || (p.k === 'number' && p.v > 1 && !ASKS.test(words[p.at].text)))) return []; // "twenty kilos came, what do you say?" brings something
  const goods = [...new Set(list.filter((p) => p.k === 'good' && p.id && !p.guess).map((p) => p.id))].slice(0, 3), name = personIn(words, Object.keys(shop.book));
  if (is('profit')) return [tell('profit')]; if (is('orders')) return [tell('orders')]; if (name && !goods.length) return [tell('book', { name })];
  if (goods.length) { const about = is('sold') ? 'sold' : is('cost') && !is('price') ? 'cost' : is('left') && !is('price') ? 'stock' : is('price') ? 'price' : null; return about ? goods.map((good) => tell(about, { good })) : []; }
  if (is('people') && /ఎంత|ఎన్ని|कितने|किती|எத்தன|எவ்வள|ಎಷ್ಟು|എത്ര|કેટલ|কত|ਕਿੰਨ|କେତେ|how many/iu.test(text)) return [tell('today')]; // "how many customers came?": as many as there are bills
  if (is('sold') || (is('day') && is('deal'))) return [tell(is('most') ? 'best' : 'today')]; if (is('low')) return [tell('low')]; if (is('debts') && !/\bI owe\b/i.test(text)) return [tell('debts')];
  if (!is('left')) return []; const other = list.filter((p) => p.k === 'unknown' && !isEnglish(words[p.at].text) && !/^(?:do|does|is|are|there|any)$/i.test(words[p.at].text) && !ASKS.test(words[p.at].text) && !Object.values(IDEA).some((r) => r.test(words[p.at].text))).map((p) => words[p.at].text);
  return !other.length || PLACE.test(text) ? [tell('all')] : other.length === 1 ? [tell('none', { name: other[0] })] : []; // "how much rice is there?", and the shop has none
}
