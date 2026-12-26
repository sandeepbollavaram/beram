// The owner tells the box what has come and what was paid: any goods of the world, not only vegetables. Beram has to find
// the amount, the cost, a margin, and make the price. Sentences put together by a program, in eleven languages.
//
//   node sim/intake.js [how many of each language] [show] [te,hi,…]

import { readFileSync } from 'node:fs';
import { apply, openShop, strict, understand } from '../core/shop.js';
import { round, usual } from '../core/trade.js';
import { dice } from './people.js';

/** world: things no vegetable shop sells. {a} amount, {g} goods, {c} what one costs, {t} what all cost, {m} percent, {s} the price they shall be sold for. n: numbers in words. */
export const SAY = {
  te: { world: ['చొక్కాలు', 'చెప్పులు', 'నోట్‌బుక్కులు', 'గొడుగులు', 'హెల్మెట్లు', 'బొమ్మలు', 'చార్జర్లు', 'దుప్పట్లు'], kilo: 'కిలోల', one: ['{a} {g} వచ్చాయి, ఒక్కోటి {c} రూపాయలు', '{a} {g} తెచ్చాను ఒక్కోటి {c}'], loose: ['{a} {g} వచ్చాయి కిలో {c} రూపాయలు', '{a} {g} తెచ్చాను {c} రూపాయలకి'], all: ['{a} {g} వచ్చాయి మొత్తం {t} రూపాయలు'], margin: ['{a} {g} తెచ్చాను ఒక్కోటి {c}, మార్జిన్ {m} శాతం'], n: { 10: 'పది', 20: 'ఇరవై', 30: 'ముప్పై', 50: 'యాభై' } },
  hi: { world: ['शर्ट', 'चप्पल', 'छाते', 'हेलमेट', 'खिलौने', 'चार्जर', 'कंबल', 'तौलिए'], kilo: 'किलो', one: ['{a} {g} आए, हर एक {c} रुपये', '{a} {g} लाया {c} रुपये की एक'], loose: ['{a} {g} आए {c} रुपये किलो', '{a} {g} लाया {c} रुपये किलो'], all: ['{a} {g} आए कुल {t} रुपये'], margin: ['{a} {g} लाया हर एक {c} रुपये, मार्जिन {m} प्रतिशत'], n: { 10: 'दस', 20: 'बीस', 30: 'तीस', 50: 'पचास' } },
  ta: { world: ['சட்டைகள்', 'செருப்புகள்', 'குடைகள்', 'ஹெல்மெட்', 'பொம்மைகள்', 'சார்ஜர்', 'போர்வைகள்', 'துண்டுகள்'], kilo: 'கிலோ', one: ['{a} {g} வந்துச்சு, ஒவ்வொன்னும் {c} ரூபாய்'], loose: ['{a} {g} வந்துச்சு கிலோ {c} ரூபாய்', '{a} {g} வாங்கினேன் கிலோ {c} ரூபாய்'], all: ['{a} {g} வந்துச்சு மொத்தம் {t} ரூபாய்'], margin: ['{a} {g} வந்துச்சு, ஒவ்வொன்னும் {c} ரூபாய், மார்ஜின் {m} சதவீதம்'], n: { 10: 'பத்து', 20: 'இருபது', 30: 'முப்பது', 50: 'அம்பது' } },
  kn: { world: ['ಶರ್ಟ್‌ಗಳು', 'ಚಪ್ಪಲಿಗಳು', 'ಕೊಡೆಗಳು', 'ಹೆಲ್ಮೆಟ್', 'ಗೊಂಬೆಗಳು', 'ಚಾರ್ಜರ್', 'ಕಂಬಳಿಗಳು', 'ಟವೆಲ್‌ಗಳು'], kilo: 'ಕೆಜಿ', one: ['{a} {g} ಬಂತು, ಒಂದೊಂದು {c} ರೂಪಾಯಿ'], loose: ['{a} {g} ಬಂತು ಕೆಜಿ {c} ರೂಪಾಯಿ', '{a} {g} ತಂದಿದ್ದೀನಿ ಕೆಜಿ {c} ರೂಪಾಯಿ'], all: ['{a} {g} ಬಂತು ಒಟ್ಟು {t} ರೂಪಾಯಿ'], margin: ['{a} {g} ಬಂತು, ಒಂದೊಂದು {c} ರೂಪಾಯಿ, ಮಾರ್ಜಿನ್ {m} ಪರ್ಸೆಂಟ್'], n: { 10: 'ಹತ್ತು', 20: 'ಇಪ್ಪತ್ತು', 30: 'ಮೂವತ್ತು', 50: 'ಐವತ್ತು' } },
  ml: { world: ['ഷർട്ടുകൾ', 'ചെരിപ്പുകൾ', 'കുടകൾ', 'ഹെൽമെറ്റ്', 'കളിപ്പാട്ടങ്ങൾ', 'ചാർജർ', 'പുതപ്പുകൾ', 'തോർത്തുകൾ'], kilo: 'കിലോ', one: ['{a} {g} വന്നു, ഓരോന്നിനും {c} രൂപ'], loose: ['{a} {g} വന്നു കിലോ {c} രൂപ', '{a} {g} കൊണ്ടുവന്നു കിലോ {c} രൂപ'], all: ['{a} {g} വന്നു ആകെ {t} രൂപ'], margin: ['{a} {g} വന്നു, ഓരോന്നിനും {c} രൂപ, മാർജിൻ {m} ശതമാനം'], n: { 10: 'പത്ത്', 20: 'ഇരുപത്', 30: 'മുപ്പത്', 50: 'അമ്പത്' } },
  mr: { world: ['शर्ट', 'चपला', 'छत्र्या', 'हेल्मेट', 'खेळणी', 'चार्जर', 'चादरी', 'टॉवेल'], kilo: 'किलो', one: ['{a} {g} आले, प्रत्येकी {c} रुपये'], loose: ['{a} {g} आले {c} रुपये किलो', '{a} {g} आणले {c} रुपये किलो'], all: ['{a} {g} आले एकूण {t} रुपये'], margin: ['{a} {g} आले, प्रत्येकी {c} रुपये, मार्जिन {m} टक्के'], n: { 10: 'दहा', 20: 'वीस', 30: 'तीस', 50: 'पन्नास' } },
  gu: { world: ['શર્ટ', 'ચંપલ', 'છત્રી', 'હેલ્મેટ', 'રમકડાં', 'ચાર્જર', 'ધાબળા', 'ટુવાલ'], kilo: 'કિલો', one: ['{a} {g} આવ્યા, દરેક {c} રૂપિયા'], loose: ['{a} {g} આવ્યા {c} રૂપિયે કિલો', '{a} {g} લાવ્યો {c} રૂપિયા કિલો'], all: ['{a} {g} આવ્યા કુલ {t} રૂપિયા'], margin: ['{a} {g} આવ્યા, દરેક {c} રૂપિયા, માર્જિન {m} ટકા'], n: { 10: 'દસ', 20: 'વીસ', 30: 'ત્રીસ', 50: 'પચાસ' } },
  bn: { world: ['শার্ট', 'চপ্পল', 'ছাতা', 'হেলমেট', 'খেলনা', 'চার্জার', 'কম্বল', 'তোয়ালে'], kilo: 'কেজি', one: ['{a} {g} এসেছে, প্রতিটা {c} টাকা'], loose: ['{a} {g} এসেছে {c} টাকা কেজি', '{a} {g} এনেছি {c} টাকা কেজি'], all: ['{a} {g} এসেছে মোট {t} টাকা'], margin: ['{a} {g} এসেছে, প্রতিটা {c} টাকা, মার্জিন {m} শতাংশ'], n: { 10: 'দশ', 20: 'কুড়ি', 30: 'ত্রিশ', 50: 'পঞ্চাশ' } },
  pa: { world: ['ਕਮੀਜ਼ਾਂ', 'ਚੱਪਲਾਂ', 'ਛਤਰੀਆਂ', 'ਹੈਲਮੇਟ', 'ਖਿਡੌਣੇ', 'ਚਾਰਜਰ', 'ਕੰਬਲ', 'ਤੌਲੀਏ'], kilo: 'ਕਿਲੋ', one: ['{a} {g} ਆਏ, ਹਰੇਕ {c} ਰੁਪਏ'], loose: ['{a} {g} ਆਏ {c} ਰੁਪਏ ਕਿਲੋ', '{a} {g} ਲਿਆਂਦੇ {c} ਰੁਪਏ ਕਿਲੋ'], all: ['{a} {g} ਆਏ ਕੁੱਲ {t} ਰੁਪਏ'], margin: ['{a} {g} ਆਏ, ਹਰੇਕ {c} ਰੁਪਏ, ਮਾਰਜਨ {m} ਪ੍ਰਤੀਸ਼ਤ'], n: { 10: 'ਦਸ', 20: 'ਵੀਹ', 30: 'ਤੀਹ', 50: 'ਪੰਜਾਹ' } },
  od: { world: ['ସାର୍ଟ', 'ଚପଲ', 'ଛତା', 'ହେଲମେଟ', 'ଖେଳଣା', 'ଚାର୍ଜର', 'କମ୍ବଳ', 'ଗାମୁଛା'], kilo: 'କିଲୋ', one: ['{a} {g} ଆସିଛି, ପ୍ରତ୍ୟେକ {c} ଟଙ୍କା'], loose: ['{a} {g} ଆସିଛି {c} ଟଙ୍କା କିଲୋ', '{a} {g} ଆଣିଛି {c} ଟଙ୍କା କିଲୋ'], all: ['{a} {g} ଆସିଛି ମୋଟ {t} ଟଙ୍କା'], margin: ['{a} {g} ଆସିଛି, ପ୍ରତ୍ୟେକ {c} ଟଙ୍କା, ମାର୍ଜିନ {m} ପ୍ରତିଶତ'], n: { 10: 'ଦଶ', 20: 'କୋଡ଼ିଏ', 30: 'ତିରିଶ', 50: 'ପଚାଶ' } },
  en: { world: ['shirts', 'sandals', 'umbrellas', 'helmets', 'toy cars', 'chargers', 'blankets', 'cricket bats'], kilo: 'kilos of', one: ['I got {a} {g} at {c} rupees each', '{a} {g} came, {c} rupees each', 'we bought {a} {g}, {c} rupees a piece'], loose: ['I got {a} {g} worth {c} rupees', 'I got {a} {g} at {c} rupees a kilo', '{a} {g} came at {c}'], all: ['I got {a} {g} for {t} rupees in total', 'we bought {a} {g}, {t} rupees altogether'], margin: ['I got {a} {g} at {c} rupees each with {m} percent margin', 'I got {a} {g} at {c} rupees each, sell at {s}'], n: { 10: 'ten', 20: 'twenty', 30: 'thirty', 50: 'fifty' } },
};
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));

/** -> [{ language, said, good, name, qty, cost, price }] */
export function* sentences(language) {
  const w = SAY[language], fill = (t, x) => t.replace(/\{(\w)\}/g, (_, k) => x[k]), known = kind.goods.filter((g) => g.unit === 'kg');
  for (const [q, spoken] of Object.entries(w.n)) for (const written of [spoken, q]) {
    for (const name of w.world) for (const c of [45, 120, 350, 1500]) for (const kindOf of ['one', 'all', 'margin']) for (const t of w[kindOf]) { const s = round(c * 1.5), m = kindOf === 'margin' && t.includes('{m}') ? 20 : null; yield { language, said: fill(t, { a: written, g: name, c, t: c * q, m, s }), name, qty: Number(q), cost: c, price: t.includes('{s}') ? s : round(c * (1 + (m ?? usual(c, 'piece', kind.kind)) / 100)) }; }
    for (const g of known) { const usually = Math.round(g.price / 1.3); for (const c of [usually, usually + 3]) for (const kindOf of ['loose', 'all']) for (const t of w[kindOf]) yield { language, said: fill(t, { a: `${written} ${w.kilo}`, g: g.names[language], c, t: c * q }), good: g.id, qty: Number(q), cost: c, price: round(c * 1.3) }; }
  }
}
const same = (a, b) => a.replace(/\s/g, '') === b.replace(/\s/g, '');
/** -> null, or what went wrong. by: 'owner' on the owner's page, null at a box that is allowed to */
export function bring(x, by = null) {
  let shop = openShop({ ...kind, name: 'S', language: x.language, upi: 's@upi', date: '2026-12-26', settings: { intake: true } }); const had = x.good ? shop.goods.find((g) => g.id === x.good).stock : 0, heard = understand(shop, x.said), facts = strict(shop, heard.facts, by); shop = apply(shop, { n: 1, at: 1, by, facts });
  if (shop.bill.lines.length) return 'sold to a customer'; const g = x.good ? shop.goods.find((y) => y.id === x.good) : shop.goods[kind.goods.length]; if (!g) return `nothing came (${JSON.stringify(heard.facts)})`; if (shop.goods.length > kind.goods.length + (x.good ? 0 : 1)) return `too much came (${JSON.stringify(heard.facts)})`;
  if (!x.good && !same(Object.values(g.names)[0], x.name)) return `is called "${Object.values(g.names)[0]}"`; if (g.stock - had !== x.qty || g.cost !== x.cost || g.price !== x.price || g.floor > g.price || g.floor < g.cost) return `${g.stock - had} pieces at ${g.cost}, sold for ${g.price}, not below ${g.floor}; right: ${x.qty} at ${x.cost}, ${x.price}`; return null;
}
if (process.argv[1]?.endsWith('intake.js')) {
  const each = Number(process.argv[2]) || Infinity, show = Number(process.argv[3]), wrong = []; let all = 0; const line = [];
  for (const l of process.argv[4]?.split(',') ?? Object.keys(SAY)) { const { roll } = dice(l.charCodeAt(0) * 7 + l.charCodeAt(1)), list = [...sentences(l)].map((x) => [roll(), x]).sort((a, b) => a[0] - b[0]).slice(0, each).map(([, x]) => x); let good = 0; for (const x of list) { all++; const why = bring(x); if (why) wrong.push({ ...x, why }); else good++; } line.push(`${l} ${good} of ${list.length}`); }
  if (show) { const by = {}; for (const x of wrong) (by[`${x.language} ${x.why.replace(/["(].*|\d+/g, '')}`] ??= []).push(x); for (const v of Object.values(by).sort((a, b) => b.length - a.length).slice(0, show)) console.log(`${String(v.length).padStart(5)}  ${v[0].language} ${v[0].said}\n         ${v[0].why.slice(0, 210)}`); }
  console.log(`${line.join('   ')}\n${all - wrong.length} of ${all} right`); process.exitCode = wrong.length ? 1 : 0;
}
