// "I got twenty kilos of tomatoes at twenty-five": goods come in, and somebody has paid for them. Which number is the
// amount, which one the cost, which one a margin or the price they shall be sold for? Known goods and any others.

import { inUnit } from './hear.js';

const PER = /^(?:each|apiece|per|ఒక్కో\S*|ఒక్కొక్క\S*|చొప్పున|हर|हरेक|प्रत्येक\S*|प्रति|ਹਰ|ਹਰੇਕ|ਪ੍ਰਤੀ|દરેક\S*|પ્રતિ|ஒவ்வொ\S*|ஒன்னு|ஒண்ணு|ಒಂದೊಂದ\S*|ತಲಾ|ಪ್ರತಿ|ഓരോ\S*|വീതം|প্রতি\S*|একটা|ପ୍ରତି|ପ୍ରତ୍ୟେକ|ଗୋଟିକୁ)$/iu;
const ALL = /^(?:total|altogether|all|whole|lot|everything|మొత్తం|అన్నీ|కలిపి|कुल|टोटल|मिलाकर|மொத்தம்|மொத்தமா|ಒಟ್ಟು|ആകെ|മൊത്തം|एकूण|કુલ|মোট|ਕੁੱਲ|ਕੁਲ|ମୋଟ)$/iu;
const PERCENT = /^(?:percent|percentage|పర్సెంట్|శాతం|प्रतिशत|परसेंट|फीसदी|फ़ीसदी|टक्के|टक्का|சதவீதம்|பர்சன்ட்|ಪರ್ಸೆಂಟ್|ಶೇಕಡಾ|ശതമാനം|പേർസെന്റ്|ટકા|પરસેન્ટ|শতাংশ|পার্সেন্ট|ਪ੍ਰਤੀਸ਼ਤ|ਫੀਸਦੀ|ਪਰਸੈਂਟ|ପ୍ରତିଶତ|ପରସେଣ୍ଟ)/iu;
const MARGIN = /^(?:margin|profit|మార్జిన్|లాభం|मार्जिन|मुनाफ़?ा|फ़?ायदा|नफ़?ा|மார்ஜின்|லாபம்|ಮಾರ್ಜಿನ್|ಲಾಭ|മാർജിൻ|ലാഭം|માર્જિન|નફો|মার্জিন|লাভ|ਮਾਰਜਨ|ਮੁਨਾਫ਼?ਾ|ମାର୍ଜିନ|ଲାଭ)/iu;
const SELL = /^(?:sell|selling|sale|అమ్మ(?!ా?$)\S*|అమ్ము\S*|बेच\S*|விக்\S*|விற்\S*|ಮಾರ(?!್ಜ)\S*|വിൽ\S*|വിറ്റ\S*|विक(?!्र?म)\S*|વેચ\S*|বেচ\S*|বিক্রি|ਵੇਚ\S*|ବିକ\S*)$/iu;
const HUNDREDWEIGHT = /^(?:quintals?|క్వింటా\S*|क्विंटल|குவிண்டால்|ಕ್ವಿಂಟಾಲ್|ക്വിന്റൽ|ક્વિન્ટલ|কুইন্টাল|ਕੁਇੰਟਲ|କ୍ୱିଣ୍ଟାଲ)$/iu;
const AND = /^(?:and|మరియు|और|மற்றும்|ಮತ್ತು|പിന്നെ|आणि|અને|আর|এবং|ਅਤੇ|ਤੇ|ଓ|ଆଉ)$/iu;
/** "It cost me", "I brought them at": what the owner did to get the goods */
const BROUGHT = /^(?:cost|costs|paid|bought|brought|took|పడ్డ\S*|పడింది|పడ్డాయి|కొన్నా\S*|తెచ్చా\S*|తీసుకొచ్చా\S*|पड़[ाीे]|पड़[ाीे]|पडल\S*|लाय[ाेी]|लाई|लिया|लिए|ख़?रीद\S*|आणल\S*|घेतल\S*|வாங்கி\S*|எடுத்\S*|ஆச்சு|ತಂದ\S*|ತಗೊಂಡ\S*|ಖರೀದಿ\S*|ಬಿತ್ತು|വാങ്ങി\S*|കൊണ്ടുവന്ന\S*|എടുത്ത\S*|પડ્ય\S*|લાવ્ય\S*|લીધ\S*|ખરીદ\S*|পড়েছে|পড়ল|পড়লো|এনেছি|কিনেছি|কিনলাম|ਪਿਆ|ਪਏ|ਪਈ|ਲਿਆਂਦ\S*|ਖਰੀਦ\S*|ਖ਼ਰੀਦ\S*|ପଡ଼ିଲା|ପଡ଼ିଛି|ଆଣିଛି|ଆଣିଲି|କିଣିଛି|କିଣିଲି)$/iu;
const OTHER = [PER, ALL, PERCENT, MARGIN, SELL, HUNDREDWEIGHT, AND, BROUGHT];
/** "Each", "in total", "margin": never the name of a product. */
export const noName = (word) => OTHER.some((re) => re.test(word));

/** list: the pieces of the sentence. -> facts, or null: then the ordinary rules read it */
export function intake(list, words, { good, name, price, plain }) {
  const text = (p) => words[p.at].text, is = (p, re) => Boolean(p) && re.test(text(p)), counts = (p) => ['number', 'amount', 'price'].includes(p.k) && (p.v ?? p.qty) > 0, thing = (p) => (p.k === 'good' && p.id && !p.guess) || (name(p) && !OTHER.some((re) => is(p, re))) || (p.k === 'known' && p.kinds?.has('phone')); // "ten mobile phones"
  for (const p of list) if (counts(p) && /^1,00,\d{3}$/.test(text(p))) Object.assign(p, { k: 'price', v: (p.v ?? p.qty) % 100_000, qty: undefined, unit: undefined, one: true }); // the ear writes ఒక్కోటి మూడు వందలు ("each three hundred") as 1,00,300
  const parts = [[]]; list.forEach((p, i) => { const here = parts.at(-1); if ((p.cut || is(p, AND)) && here.some(thing) && here.some(counts) && list.slice(i).some(thing) && list.slice(i).some((x) => counts(x) && x.k !== 'price')) parts.push([p]); else here.push(p); });
  const facts = parts.map((part) => one(part)); return facts.every(Boolean) && facts.some((f) => f.cost || f.margin) ? facts : null;

  function one(part) {
    const at = (p) => part.indexOf(p), near = (p, re, most = 1) => part.some((x) => is(x, re) && Math.abs(at(x) - at(p)) <= most), value = (p) => p.v ?? p.qty;
    let left = part.filter(counts); const take = (p) => { left = left.filter((x) => x !== p); return p ? value(p) : null; };
    const margin = take(left.find((p) => is(part[at(p) + 1], PERCENT) || /^\s*%/.test(plain.slice(words[p.at + p.size - 1].end))) ?? left.find((p) => near(p, MARGIN) && !p.unit));
    const sold = part.find((p) => is(p, SELL)), after = sold && (/^[a-z]/i.test(text(sold)) || part[at(sold) - 1]?.is?.has('rupee')), aside = (p) => !p.unit && (after ? at(p) > at(sold) : at(p) < at(sold)), sell = sold && left.length > 1 ? take(left.filter(aside).sort((a, b) => Math.abs(at(a) - at(sold)) - Math.abs(at(b) - at(sold)))[0] ?? left.filter((p) => !p.unit).at(-1)) : null;
    const known = part.find((p) => p.k === 'good' && p.id && !p.guess), runs = []; if (!known) part.forEach((p, i) => { if (!thing(p)) return; const last = runs.at(-1); if (last && last.to === i - 1 && !p.cut) last.to = i; else runs.push({ from: i, to: i }); });
    const middle = known ? at(known) : null, many = left.find((p) => part[at(p) + 1]?.is?.has('sack') && !p.cut) ?? left.find((p) => p.k === 'amount' && p.unit) ?? left.filter((p) => p.k !== 'price').sort((a, b) => { const far = (p) => (known ? Math.abs(at(p) - middle) : Math.min(...runs.map((r) => (at(p) < r.from ? r.from - at(p) : at(p) - r.to + 0.5)))); return far(a) - far(b); })[0];
    if (!many || (!known && !runs.length)) return null; let qty = take(many), unit = many.unit ?? null; const next = part[at(many) + 1];
    if (is(next, HUNDREDWEIGHT) || is(part[at(many) - 1], HUNDREDWEIGHT)) { qty *= 100; unit = 'kg'; }
    const bag = next?.is?.has('sack'); if (bag && known && ['kg', 'litre'].includes(good(known.id).unit)) return null; // how much is in a sack: Beram asks
    const paid = left.find((p) => p.k === 'price' && value(p) !== 1) ?? left.find((p) => !p.unit && value(p) !== 1); let cost = paid ? value(paid) : null;
    if (known) { const g = good(known.id); qty = inUnit(g, qty, unit); } else unit = unit === 'g' ? (qty /= 1000, 'kg') : unit === 'ml' ? (qty /= 1000, 'litre') : unit ?? 'piece';
    if (cost !== null) {
      const each = part.some((p) => p !== many && (p.k === 'each' || is(p, PER) || (p.k === 'price' && value(p) === 1) || (p.k === 'amount' && value(p) === 1 && at(p) !== at(many)) || (p.k === 'number' && value(p) === 1 && p !== paid && at(p) > at(paid)))) || (paid.unit ?? null) !== null || paid.one, together = part.some((p) => is(p, ALL)), usual = known && price(known.id);
      const whole = cost / qty; if (qty !== 1 && !each && (together || (usual ? Math.abs(Math.log(whole / usual)) < Math.abs(Math.log(cost / usual)) : /^for$/i.test(words[paid.at - 1]?.text ?? '') && whole >= 1))) cost = whole;
      cost = Math.round(cost * 100) / 100;
    }
    const more = { ...(cost && { cost }), ...(margin && { margin }), ...(sell && { rupees: sell }) }; if (known) return { do: 'stock', good: known.id, qty: Math.round(qty * 1000) / 1000, ...more };
    const far = (r) => Math.min(Math.abs(r.from - at(many)), Math.abs(r.to - at(many))), run = runs.sort((a, b) => far(a) - far(b) || (b.to - b.from) - (a.to - a.from))[0];
    return { do: 'new', name: part.slice(run.from, run.to + 1).map(text).join(' '), qty: Math.round(qty * 1000) / 1000, unit, ...more };
  }
}
