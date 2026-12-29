// One sentence in, facts out. No network, no memory: what was said before comes in as `now`.
//
//   now.topic       the product people talk about, or null
//   now.price(id)   what it costs at this moment of the talk
//   now.last(id)    the price that was named last, or undefined
//   now.theirs(id)  the same, if it was the customer who named it and nobody has agreed
//   now.qty(id)     how much of it is on the bill, 0 if nothing
//   now.bargained(id)  has a price been asked or named for it?
//   now.total       the sum, when the bill is ready to be paid, otherwise 0
//   now.asked       'amount', if Beram has just asked how much of now.topic somebody wants; 'price', if Beram has just asked what now.topic costs
//   now.sacks       { good, qty }, if Beram has just asked how much is in the sacks that came
//   now.empty       nobody is buying: a price that is named now is the price for everybody
//   now.closed      the last bill has just been paid
//
// Every number in a fact was said. The rules guess what a number is for, never how big it is.

import { alphabet, loose, sound, plainDigits } from './letters.js';
import { intake, noName } from './intake.js';
import { apart, goodAt, isEnding, isEnglish, LANGUAGES, meanings, oneWordPair, plainEnglish, together, OTHERS } from './lexicon.js';

const PLEASE = /^(?:ନା|না|ਨਾ|ના)$/u, ASKS = /(?:ନ୍ତୁ|ଦିଅ|କର|দিন|দাও|দেন|করুন|করো|কমান|কমাও|ਦਿਓ|ਦੇ|ਕਰੋ|ਕਰ|આપો|કરો|ઘટાડો)$/u;
/** "Thirty-five I give" is what a customer pays; "for thirty-five I give" is what a shop sells for. In every Indian language. */
const I_GIVE = /^(?:ఇస్తాను|ఇస్తా|ఇస్తాం|दूँगा|दूंगा|दूँगी|दूंगी|देंगे|தரேன்|தர்றேன்|குடுக்கிறேன்|குடுக்குறேன்|ಕೊಡ್ತೀನಿ|ಕೊಡ್ತೇನೆ|ಕೊಡುತ್ತೇನೆ|തരാം|देतो|देते|देईन|આપીશ|આપું|দেব|দেবো|দিচ্ছি|ਦੇਵਾਂਗਾ|ਦੇਵਾਂਗੀ|ਦਿਆਂਗਾ|ਦਿਆਂਗੀ|ଦେବି|ଦେଉଛି)$/u;
/** "I take two rupees off", says the shop. "Take two rupees off", says the customer. */
const I_CUT = /తగ్గిస్తా|कर दूँगा|कर दूंगा|कर दूँगी|कर दूंगी|कम करता|कम करती|குறைச்சுக்கறேன்|குறைச்சுக்குறேன்|குறைக்கிறேன்|குறைக்குறேன்|ಮಾಡ್ತೀನಿ|ಮಾಡ್ತೇನೆ|ಮಾಡುತ್ತೇನೆ|കുറച്ചു തരാം|കുറച്ച് തരാം|കുറയ്ക്കാം(?!ോ)|कमी करतो|कमी करते|कमी करेन|કરીશ|ઘટાડીશ|কমিয়ে দেব|কমাব|কমিয়ে দিচ্ছি|ਘਟਾ ਦਿਆਂਗ|ਘਟਾ ਦੇਵਾਂਗ|ਘੱਟ ਕਰ ਦਿਆਂਗ|କମାଇ ଦେବି|କମ୍ କରିଦେବି/u;
/** "Not so": what somebody says who corrects themselves. */
const NOT_SO = /^(?:కాదు|కాదులే|వద్దు|नहीं|नही|ना|नाही|नको|இல்ல|இல்லை|வேணாம்|ಅಲ್ಲ|ಇಲ್ಲ|ಬೇಡ|അല്ല|ഇല്ല|വേണ്ട|નહીં|નહિ|ના|না|নয়|ਨਹੀਂ|ਨਾ|ନୁହେଁ|ନା|ନାହିଁ|no|not|sorry|wait)$/iu;
const WORD = /\d+(?:,\d{2,3})*(?:\.\d+)?|[½¼¾]|[\p{L}\p{M}\u200c\u200d]+(?:['’][\p{L}]+)?/gu;
const FRACTION = { '½': 0.5, '¼': 0.25, '¾': 0.75, '1/2': '½', '1/4': '¼', '3/4': '¾' };
const ARTICLE = /^(ఒక|एक|ஒரு|ಒಂದು|ഒരു|একটা|এক|ਇੱਕ|એક|ଏକ|one)$/i; // "a half kilo", "some five kilos"
const EACH = /\b(?:each|apiece|per)\b|ఒక్కో|ఒక్కొక్క|(?<!\p{L})(?:(?:हर|ਹਰ)(?!\p{L}|\p{M})|हरेक|प्रत्येक|ਹਰੇਕ|દરેક)|ஒவ்வொ|ಒಂದೊಂದ|ಪ್ರತಿ|ഓരോ|প্রতি|ପ୍ରତି|ପ୍ରତ୍ୟେକ/iu; // the weight of one sack, not of all
/** "Some", "a few", "a little", "a lot": a wish without an amount. Nobody may put a one in its place. */
const SOME = /^(?:some|few|little|bit|lots?|plenty|several|కొన్ని|కొని|కొంచెం|కొంచం|కొంచము|కాస్త|కాసిన్ని|కొద్దిగా|కొన్నే|చాలా|ఎక్కువ|थोड़[ाीे]|थोड[ाीे]|थोड़[ाीे]|ज़?रा|जरा|कुछ|काफ़?ी|बहुत|खूब|கொஞ்சம்|கொஞ்சூண்டு|சில|நிறைய|ಸ್ವಲ್ಪ|ಕೆಲವು|ಒಂದಿಷ್ಟು|ಒಂಚೂರು|ತುಂಬಾ|കുറച്ച്|കുറച്ചു|കുറേ|കൊറച്ച്|അൽപം|അല്പം|थोडं|थोडेसे|थोडीशी|काही|जरासे|भरपूर|થોડ[ાીુંો]+|થોડાક|કેટલાક|જરાક?|ઘણા|কিছু|কয়েকটা|একটু|অল্প|খানিকটা|অনেক|ਥੋੜ੍ਹ[ਾੇੀ]|ਥੋੜ[ਾੇੀ]|ਕੁਝ|ਕੁੱਝ|ਜ਼ਰਾ|ਕਾਫ਼ੀ|ਬਹੁਤ|କିଛି|ଟିକେ|ଟିକିଏ|ଅଳ୍ପ|କେତେଟା|ବହୁତ)$/iu;
const SMALL = { g: ['kg', 0.001], ml: ['litre', 0.001] };

/** `cut`: a comma or another sign stands before the word. `glued`: nothing stands before it, as in "40కి". */
export function split(text) {
  const words = [];
  const plain = plainDigits(text.normalize('NFC')).replace(/\b[13]\/[24]\b/g, (f) => FRACTION[f] ?? f).replace(/(\d)-(?=\p{L})/gu, '$1').replace(/(?<!\p{L}|\p{M})([\p{L}\p{M}]{2,})ऐवजी/gu, (w, x) => (x === 'त्या' ? w : `${x} ऐवजी`)); // कांद्याऐवजी: instead of the onion
  for (const m of plain.matchAll(WORD)) {
    const end = words.at(-1)?.end ?? 0, gap = plain.slice(end, m.index);
    words.push({ text: m[0], start: m.index, end: m.index + m[0].length, cut: words.length > 0 && /[,.;:?!।\n]/.test(gap), glued: words.length > 0 && gap === '', rupee: /₹|\brs\.?\s*$/i.test(gap) });
  }
  return { words, plain, question: /[?？]\s*$/.test(plain) };
}

/** Words -> pieces: goods, amounts, prices, numbers and signs, in the order in which they were said. */
export function pieces(words, index) {
  const latin = words.filter((w) => /^[a-z'’]+$/i.test(w.text)), english = latin.length > 2 && latin.filter((w) => isEnglish(w.text) || goodAt([w.text], 0, index)).length >= latin.length * 0.6; // then "well" is no వేల
  const out = [], mean = words.map((w) => (/^\d/.test(w.text) ? [{ k: 'number', v: Number(w.text.replace(/,/g, '')), digits: true }] : FRACTION[w.text] ? [{ k: 'part', v: FRACTION[w.text] }] : english && /^[a-z'’]+$/i.test(w.text) ? plainEnglish(w.text) : meanings(w.text, index.at)));
  for (const [i, m] of mean.entries()) if (m.some((x) => x.guess)) { // a word that only resembles another one
    const own = alphabet(words[i].text), short = loose(sound(words[i].text)).length < 5, unit = mean[i + 1]?.some((x) => x.k === 'unit');
    mean[i] = m.filter((x) => !x.guess || ((unit || !['part', 'shift'].includes(x.k)) && !(short && x.k === 'sign' && ['hi', 'ta', 'kn'].includes(own) && x.language !== own))); // फ़ोन is no पौन, and पिला no பில்
  }
  for (let i = 1; i < words.length; i++) if (!words[i].cut && PLEASE.test(words[i].text) && ASKS.test(words[i - 1].text)) mean[i] = [{ k: 'fill', language: alphabet(words[i].text) }]; // ଦିଅ ନା, দিন না: "do give me", no refusal
  const has = (i, k) => mean[i]?.find((m) => m.k === k), sign = (i, s) => mean[i]?.some((m) => m.k === 'sign' && m.s === s);
  const put = (at, size, piece) => { out.push({ at, size, cut: words[at].cut, ...piece }); return at + size; };
  const texts = words.map((w) => w.text);

  for (let i = 0; i < words.length;) {
    const half = has(i, 'part') && !has(i, 'part').guess && has(i + 1, 'unit'); // আধ কেজি is half a kilo, though আদা is ginger
    const thing = mean[i].some((m) => m.k === 'sign' && !m.guess && ['sack', 'aside'].includes(m.s) && m.language === alphabet(texts[i])); // ಚೀಲ is a bag, and only sounds like chilli
    const count = has(i, 'number'), small = english && /^(?:and|an|a|all|of|the)$/i.test(texts[i]); // "and" is no అండా
    const like = (!count || count.guess) && !half && !thing && !small && !SOME.test(texts[i]) && goodAt(texts, i, index), word = like && !like.same && like.size === 1 && (OTHERS.has(texts[i].toLowerCase()) || mean[i].some((m) => !m.guess && [alphabet(texts[i]), index.at === 'mr' ? 'mr' : null, 'en'].includes(m.language))), good = like && !word && !(count && like.guess) ? like : null; // आटा is flour, and only sounds like आठ. কাল is yesterday, and only sounds like কলা, the banana
    if (good) { i = put(i, good.size, { k: 'good', id: good.ids.length === 1 ? good.ids[0] : null, ids: good.ids, guess: good.guess }); continue; }
    // the ear has cut a name in two: డోస్ అకాయ్
    const whole = words[i + 1] && !words[i + 1].cut && !mean[i].length && !mean[i + 1].length && goodAt([texts[i] + texts[i + 1]], 0, index);
    if (whole && !whole.guess && whole.ids.length === 1) { i = put(i, 2, { k: 'good', id: whole.ids[0], ids: whole.ids }); continue; }
    const pair = words[i + 1] && !words[i + 1].cut && (!has(i, 'number') || /^[a-z']+$/i.test(texts[i])) && together(texts[i], texts[i + 1], index.at); // "do you" is not दो
    const measure = pair && pair.find((m) => m.k === 'amount'); if (measure) { i = put(i, 2, { k: 'amount', qty: measure.qty, unit: measure.unit }); continue; } // ਪਾ ਕਿਲੋ
    if (pair) { i = put(i, 2, { k: 'sign', is: new Set(pair.map((m) => m.s).filter(Boolean)), kinds: new Set(pair.map((m) => m.k)) }); continue; }
    const n = number(i);
    if (n) { i = put(i, n.size, { ...n, guess: n.size === 1 && mean[i].every((m) => m.guess) }); continue; }
    const amount = has(i, 'amount');
    if (amount) { i = put(i, 1, { k: 'amount', qty: amount.qty, unit: amount.unit }); continue; }
    const unit = has(i, 'unit');
    if (unit && !unit.guess) { i = put(i, 1, { k: 'each', unit: unit.unit }); continue; } // ଭିଡ଼, a crowd, is no ବିଡ଼ା, a bundle
    const one = oneWordPair(texts[i], index.at), is = new Set([...mean[i], ...(one ?? [])].filter((m) => m.k === 'sign').map((m) => m.s));
    const kinds = new Set(mean[i].map((m) => m.k)), guess = mean[i].length > 0 && mean[i].every((m) => m.guess);
    i = put(i, 1, is.size ? { k: 'sign', is, kinds, guess } : { k: kinds.size ? 'known' : 'unknown', is, kinds, guess });
  }
  for (const [i, p] of out.entries()) if (p.k === 'number' && /^(నోటు|నోట్(?!\u200c?బు)|नोट(?!बु)|நோட்டு|notes?(?![a-z]))/i.test(texts[out[i + 1]?.at] ?? '')) Object.assign(p, silent, { v: undefined }); // "change for a five-hundred note?" That is no price
  return out;

  /** 45, "forty five", "two hundred and fifty", "three and a half", with its unit or its rupees. */
  function number(from) {
    let i = from, v = null, digits = false, price = words[from].rupee, by = false; // by: "for forty", "నలభైకి". "Forty rupees" is only a sum
    const shift = has(i, 'shift'), giving = (k) => has(k, 'number') && sign(k, 'want');
    if (shift) i++;
    for (; i < words.length; i++) {
      if (i > from + (shift ? 1 : 0) && (words[i].cut || words[i].rupee)) break;
      const [n, hundred, , part] = ['number', 'hundred', 'thousand', 'part'].map((k) => has(i, k));
      const thousand = has(i, 'thousand') && (!sign(i, 'want') || sign(i + 1, 'rupee') || has(i + 1, 'hundred') || (has(i + 1, 'number') && has(i + 2, 'hundred'))); // వెయ్యి is a thousand, and "put it in"
      if (n && giving(i) && !(v >= 100 && v % 100 === 0 && (i - from > 1 || sign(i + 1, 'rupee') || /^(में|मे|మేం|మెం)$/.test(texts[i + 1] ?? '')))) { // Hindi दो: "two" (एक सौ दो is 102), unless nothing follows that could be counted and something was counted already
        const go = i + 1 < words.length && !words[i + 1].cut, next = go && (['unit', 'number', 'hundred', 'part'].some((k) => has(i + 1, k)) || sign(i + 1, 'want') || sign(i + 1, 'rupee') || sign(i + 1, 'sack') || goodAt(texts, i + 1, index)); // "गाजर दे दो, प्याज़ की जगह"
        if (v !== null || (!next && (out.length > 1 || i > 0) && out.some((p) => p.k !== 'good'))) break;
      }
      if (n?.guess && v !== null && sign(i + 1, 'came')) break; // পঞ্চাশ ছাতা এসেছে: fifty umbrellas, not fifty-six
      if (n) {
        if (v === null || (v === 1 && ARTICLE.test(texts[i - 1]) && n.v > 1)) v = n.v;
        else if (digits || n.digits) break;
        else if (v >= 100 && v % 100 === 0 && n.v < 100) v += n.v;
        else if (v % 10 === 0 && v % 100 >= 20 && n.v < 10 && n.v >= 1) v += n.v;
        else break;
        digits ||= Boolean(n.digits);
        if (n.price) { price = by = true; i++; break; }
        if (n.digits && words[i + 1]?.glued) { if (isEnding(texts[i + 1])) price = by = !/^(lo|లో)/.test(texts[i + 1]); else if (mean[i + 1].length) continue; i += 2; break; }
      } else if (hundred) { if (digits && v !== null) break; const over = v >= 1000 ? Math.floor(v / 1000) * 1000 : 0, few = v === null ? null : v - over; v = over && !few ? over + hundred.v : over && hundred.v === 100 ? over + few * 100 : v === null || hundred.v > 100 ? hundred.v : v * 100; /* two thousand five hundred */ if (hundred.price) { price = by = true; i++; break; } } else if (thousand) v = has(i, 'thousand').v > 1000 ? has(i, 'thousand').v : (v ?? 1) * 1000; // ரெண்டாயிரம் is two thousand in one word
      else if (part) { if (v === null || (v === 1 && part.v < 1 && ARTICLE.test(texts[i - 1]))) v = part.v; else if (part.v === 0.25 && v <= 3 && /^(पाव|పావ్|pav|paav|পোয়া|પાવ|ਪਾਅ|ପାଆ)$/i.test(texts[i])) v *= 0.25; /* तीन पाव: three quarters */ else if (v >= 1 && v < 100 && part.v < 1) v += part.v; else break; } else if (v !== null && v >= 1 && /^(and|అండ్|एंड|अंड)$/i.test(texts[i])) { // "one and a half", "a hundred and eighty"
        const next = /^(an?|ఎ|ఏ)$/i.test(texts[i + 1] ?? '') ? i + 2 : i + 1;
        if (has(next, 'part')?.v < 1 && v < 100) { v += has(next, 'part').v; i = next; } else if (v >= 100 && v % 100 === 0 && has(next, 'number')?.v < 100) { v += has(next, 'number').v; i = next; } else break;
      } else break;
    }
    if (v === null && !shift) return null;
    v = (v ?? 1) + (shift ? shift.v * (v >= 100 ? 100 : 1) : 0);
    const before = /^an?$/i.test(texts[from - 1] ?? '') ? out.at(-2) : out.at(-1);
    if (before?.is?.has('before') && !(/^(?:kilos|kgs|kilograms|grams|gms|litres|liters|dozens|bunches|packets|packs|pieces)$/i.test(texts[i] ?? '') && /^for$/i.test(texts[from - 1] ?? ''))) price = by = true; // "for forty", "for a hundred"
    if (sign(i, 'rupee') && !words[i].cut) {
      const word = texts[i], genitive = /(?:ల|க்கு|चे|चा|ची|च्या|ના|ની|નું|નો|નાં|টাকার|ଟଙ୍କାର|ക്ക്|യുടെ|ಯಿದು|ಯಿನ|ಯಿಯ)$/.test(word), of = /^(का|की|के|of|worth)$/i.test(texts[i + 1] ?? '') || (/^(ਦਾ|ਦੇ|ਦੀ|ਦੀਆਂ)$/.test(texts[i + 1] ?? '') && !words[i + 1].cut && Boolean(texts[i + 2]) && !/^(ਦਿਓ|ਦੇ|ਦੇਵੋ|ਦਿਉ)$/.test(texts[i + 2])); // "of twenty rupees"
      return { k: 'price', v, sure: true, marked: by || /(కి|కు|க்கு|ಗೆ|യ്ക്ക്|ക്ക്|টাকায়|টাকায়|টাকাতে|માં|ରେ|ांना|ाला|यांत|यात)$/.test(word) || /^(?:में|ਵਿੱਚ|ਵਿਚ|for)$/i.test(texts[i + 1] ?? ''), worth: genitive || of, size: i + 1 - from };
    }
    if (price) return { k: 'price', v, sure: true, marked: by, size: i - from };
    if (/^(కి|కు|కే|చొప్పున|వీతం|வீதம்|में|మే|మేం|మెం|க்கு|mein|mai?n|ला|ना|માં|ਵਿੱਚ|ਵਿਚ|'?ਚ|ਨੂੰ|এ|তে|ରେ|ന്|നു)$/.test(texts[i] ?? '') && !words[i].cut) return { k: 'price', v, sure: true, marked: true, size: i + 1 - from };
    const skip = /^(a|an|of|ఎ|ఏ|ఆఫ్)$/i.test(texts[i] ?? '') && !words[i].cut && has(i + 1, 'unit') ? 1 : 0, unit = has(i + skip, 'unit');
    // "lemons five, a kilo of carrots": the comma keeps number and unit apart
    const apart = unit && words[i + skip].cut && out.at(-1)?.k === 'good' && goodAt(texts, i + skip + 1, index);
    if (unit && !apart) { if (skip && v > 12) return { k: 'price', v, sure: true, size: i - from }; return { k: 'amount', qty: v, unit: unit.unit, size: i + skip + 1 - from }; }
    return { k: 'number', v, size: i - from };
  }
}

const VERB = ['want', 'offer', 'no', 'came', 'add', 'out', 'total', 'code', 'phone', 'give', 'cannot', 'less', 'ask', 'khata', 'do', 'set', 'mine', 'away', 'enough', 'cost', 'same'], RULING = ['came', 'add', 'out', 'no', 'do', 'set', 'least'];
/** "One kilo of carrots, no no, two kilos, and a dozen bananas" -> "two kilos of carrots, and a dozen bananas": what somebody says last counts. */
export function corrected(text, index) {
  const { words, plain } = split(text); if (!words.some((w) => NOT_SO.test(w.text))) return text;
  const list = pieces(words, index), much = (p) => p && (p.k === 'amount' || p.k === 'each') && p.unit, from = (p) => words[p.at].start, to = (p) => { const w = words[p.at + p.size - 1]; return w.start + w.text.length; }, not = (p) => NOT_SO.test(words[p.at].text);
  for (const [i, first] of list.entries()) {
    if (!much(first)) continue; const thing = [i - 1, i + 1, i + 2].find((x) => list[x]?.k === 'good' && !list.slice(Math.min(x, i) + 1, Math.max(x, i) + 1).some((p) => p.cut)); if (thing === undefined) continue;
    let at = Math.max(i, thing) + 1, said = false; const no = at; while (list[at] && (not(list[at]) || kindsOnly(list[at], 'fill'))) said = not(list[at++]) || said;
    const last = list[at]; let next = at + 1; while (list[next] && !list[next].cut && kindsOnly(list[next], 'fill')) next++; if (!said || !much(last) || (list[next]?.k === 'good' && !list[next].cut)) continue; // "no, one kilo of onions" is something new
    return corrected(`${plain.slice(0, from(first))}${plain.slice(from(last), to(last))}${plain.slice(to(first), from(list[no]))}${plain.slice(to(last))}`.replace(/([,.;])\s*(?=[,.;])/g, ''), index);
  }
  return text;
}
/**
 * "Drop the onions, make the tomatoes three kilos and tell me the total": where one thing ends and the next begins.
 * A part must be able to stand alone. In "ten kilos of onions, five kilos of okra came" the verb at the end rules both.
 * -> the parts as texts, or null if it is one thing.
 */
export function clauses(text, index) {
  const { words, plain } = split(text); if (words.length < 5) return null; let parts = [], ends = true;
  for (const p of pieces(words, index)) { if (ends || p.cut || p.is?.has('and') || p.is?.has('but')) parts.push([]); parts.at(-1).push(p); ends = Boolean(p.is?.has('then')); }
  const has = (part, signs) => part.some((p) => signs.some((s) => p.is?.has(s))), k = (part, ...kinds) => part.some((p) => kinds.includes(p.k)), thing = (part) => k(part, 'good') && k(part, 'amount', 'number', 'price', 'each'), over = (part) => part === parts.at(-1) && parts.length > 1 && part[0].cut && has(part, ['only']) && part.every((p) => p.is?.has('only') || p.is?.has('rest') || p.is?.has('yes') || p.is?.has('nod') || kindsOnly(p, 'fill')) && !/^only$/i.test(words[part[0].at].text), /* "…, one kilo of onions, बस" */ whole = (part) => has(part, VERB) || thing(part) || over(part) || (part.some((p) => p.k === 'price' && p.sure) && k(part, 'amount'));
  const instead = (a, b) => b && !k(b, 'good') && k(b, 'amount', 'each') && a.some((p, i) => p.k === 'amount' && p.unit && a.slice(i).some((x) => x.is?.has('no') || x.is?.has('cannot')) && a.slice(0, i).some((x) => x.k === 'good')); // "tomatoes: not two kilos, make it three" is one thing
  for (let i = 1; i < parts.length;) if (parts[i][0].is?.has('again') && !k(parts[i], 'good', 'amount', 'number', 'price', 'each')) parts.splice(i - 1, 2, [...parts[i - 1], ...parts[i]]); else i++; // "a kilo of tomatoes और दे दो": nothing new begins there
  for (let i = 0; i < parts.length;) {
    const next = parts[i + 1]; if (whole(parts[i]) && !instead(parts[i], next) && !(next && thing(parts[i]) && !has(parts[i], VERB) && has(next, RULING) && !/^[a-z]/i.test(words[next[0].at].text))) { i++; continue; }
    if (next) parts.splice(i, 2, [...parts[i], ...next]); else if (i) { parts.splice(i - 1, 2, [...parts[i - 1], ...parts[i]]); break; } else break;
  }
  return parts.length < 2 ? null : parts.map((part, i) => plain.slice(words[part[0].at].start, parts[i + 1] ? words[parts[i + 1][0].at].start : undefined));
}

const far = (a, b) => Math.abs(Math.log(a / b));
/** "No GPay", "I have no PhonePe" */
const WITHOUT = /^(?:no|not|without|లేదు|లేద\S*|కాదు|नहीं|नही|नाही|இல்ல\S*|ಇಲ್ಲ\S*|ഇല്ല\S*|નથી|নেই|ਨਹੀਂ|ନାହିଁ)$/i;
const silent = { k: 'known', kinds: new Set(['fill']), is: new Set() }; // was said, but means nothing by itself
const near = (v, price) => price > 0 && far(v, price) < 0.75; // between half and double

/** In the unit in which the product is sold. */
export function inUnit(good, qty, unit) {
  if (SMALL[unit]) return qty * SMALL[unit][1];
  if (unit === 'dozen' && good.unit === 'piece') return qty * 12;
  if (unit === 'piece' && good.unit === 'dozen') return qty / 12;
  return qty;
}

/** -> { facts, sure, share, numbers, goods, strange }. `share`: how much of the sentence the rules understood, 0 to 1. */
/** In English the order of the words tells who names a price: "could I have …" is the customer, "you can have …" the shop. "I will give you 35" is money, "I will give it to you" is not. */
function whose(text) {
  const t = text.toLowerCase().replaceAll('’', "'"); if (/\b(will|would|can|could) you pay\b/.test(t)) return 'shop'; if (/\bfor\b.*\bplease\b/.test(t)) return 'customer'; // "potatoes for fifty, please"
  if (/\b(can|could|may|might|will|would|shall)\s+(you|i|we)\b/.test(t)) return 'customer';
  if (/\b(i|we)('ll|\s+will|\s+can)\s+(only\s+)?(give|pay)\s+you\s+(?!it|them|this|that|these|those)/.test(t)) return 'customer';
  if (/\b(i|we)('ll|\s+will|\s+can)\s+(take|knock)\b.*\boff\b/.test(t)) return 'shop'; // "I'll take three rupees off for you"
  if (/\byou\s+(can|could|may)\s+(have|take|get)\b/.test(t) || /\b(i|we)(\s+(can|could|will|would|shall)|'ll|'d)\s+(\w+\s+)?(sell\b|(give|let|do)\s+(you\s+)?(have\s+)?(it|them|this|that|these|those)\b)/.test(t)) return 'shop';
  return null;
}
const COUNTS = new Set(['good', 'number', 'price', 'amount', 'each', 'loose']), IDLE = new Set(['want', 'give', 'offer', 'ask', 'and', 'but', 'nod', 'sigh', 'mine', 'do', 'past', 'more']); // what may stand beside a bag without a word about the goods
/** "I will come at six", in every language: the hour is no price and no weight. */
const I_COME = /(?:^|[^\p{L}\p{M}])(?:వస్తాను|వస్తా|వస్తాం|వచ్చి|आऊँगा|आऊंगा|आऊँगी|आऊंगी|आता हूँ|आती हूँ|आएँगे|आएंगे|வர்றேன்|வரேன்|வருவேன்|வந்து|ಬರ್ತೀನಿ|ಬರ್ತೇನೆ|ಬರುತ್ತೇನೆ|ಬಂದು|വരാം|വരും|വന്ന്|येतो|येते|येईन|येऊन|આવીશ|આવું છું|આવીને|আসব|আসবো|আসছি|এসে|ਆਵਾਂਗਾ|ਆਵਾਂਗੀ|ਆਉਂਦਾ|ਆ ਕੇ|ଆସିବି|ଆସୁଛି|ଆସି|(?:i|we)(?: will|'ll| can|'m| am)? (?:come|coming|be there|be back|reach|drop by|pick))(?![\p{L}\p{M}])/iu;
function hours(list, words, written) {
  const breaths = list.reduce((all, p) => { if (p.cut || !all.length) all.push([]); all.at(-1).push(p); return all; }, []);
  for (const [i, b] of breaths.entries()) { const next = breaths[i + 1]?.[0], said = written.slice(words[b[0].at].start, next ? words[next.at].start : undefined); if (I_COME.test(said) && !b.some((p) => p.k === 'good' || p.k === 'each' || (p.k === 'amount' && p.unit) || p.is?.has('rupee'))) for (const p of b) if (['number', 'price', 'amount'].includes(p.k)) mute(p); }
}
const mute = (p) => Object.assign(p, { k: 'known', kinds: new Set(['fill']), is: new Set(), v: undefined, qty: undefined });
/** "House number twelve", "my number is 98480…", "the second street": nobody wants twelve kilos of anything there. */
function numbersThatAreNames(list) {
  const plain = (p) => p && ['number', 'price', 'amount'].includes(p.k) && !p.unit, idle = (p) => p && kindsOnly(p, 'fill') && !p.cut;
  for (const [i, p] of list.entries()) if (p.is?.has('door')) { let at = i + 1; while (idle(list[at])) at++; if (plain(list[at]) && (!list[at].cut || (list[at].v ?? list[at].qty) > 999)) { do mute(list[at++]); while (plain(list[at]) && !list[at].cut); } else if (plain(list[i - 1]) && !p.cut) mute(list[i - 1]); }
}
export function hear(text, now, shelf, joined = false) {
  const { words, plain: written, question } = split(text), list = pieces(words, shelf.index), good = (id) => shelf.goods.get(id);
  if (/(?:^|[^a-z])(?:i|we)(?:'ve| have)? c[oa]me (?:for|to)(?![a-z])/i.test(written)) for (const p of list) if (p.is?.has('came')) mute(p); // "I have come for two kilos" is no delivery
  if (/(?:^|[^a-z])i (?:want|need|would like|have) (?:to (?!buy|have|take|get|pay|order|see)|you |someone |somebody )/i.test(written) && !list.some((p) => p.k === 'good' && !p.guess)) for (const p of list) if (p.is?.has('want')) mute(p); // "I want to go home" is no wish for goods, and no yes
  for (const [i, p] of list.entries()) if (/^(?:आले|आलं)$/.test(words[p.at].text) && p.is?.has('came') && list[i - 1]?.k === 'amount' && list[i - 1].unit && list[i - 2]?.k !== 'good' && !p.cut && list.slice(i + 1).some((x) => x.k === 'good') && !list.some((x) => x !== p && x.is?.has('came'))) { const g = goodAt(['आलं'], 0, shelf.index) ?? goodAt(['अदरक'], 0, shelf.index); if (g?.ids.length === 1) Object.assign(p, { k: 'good', id: g.ids[0], ids: g.ids, is: undefined, kinds: undefined }); } // "half a kilo of आले, a kilo of carrots": in Marathi ginger, and also "has come"; what has come would have a name
  let some = false; // "some tomatoes": the word stands before the product, or right behind it, and is no "less" and no "nothing else"
  for (const [i, p] of list.entries()) if (SOME.test(words[p.at].text)) {
    const next = list.slice(i + 1).find((x) => !(x.k === 'known' || x.k === 'unknown' || x.is?.has('want'))), before = list[i - 1];
    if (next?.k === 'good' || (before?.k === 'good' && !next && !p.cut)) { some = true; (next?.k === 'good' ? next : before).vague = true; Object.assign(p, { k: 'known', kinds: new Set(['fill']), is: new Set(), v: undefined, qty: undefined }); }
  }
  const of = (k) => list.filter((p) => p.k === k), say = new Set(list.flatMap((p) => [...(p.is ?? [])]));
  if (/\b(?:does|will|do) (?:that|it|this|all that|they)(?: all)? come to\b/i.test(written)) say.add('owed'); // "what does that come to?", but not "has it come?"
  const kinds = new Set(list.flatMap((p) => [...(p.kinds ?? [])]));
  if (say.has('became') && !say.has('less') && (say.has('ask') || say.has('many') || (!of('unknown').length && !(say.has('yes') && now.topic && (now.theirs(now.topic) !== undefined || (!now.filled && now.bargained(now.topic))))))) say.add('total'); // "what has it come to?", but not "this note has come apart", and ಆಯ್ತು after a wish is "agreed"
  for (const p of list) if (['number', 'price', 'amount'].includes(p.k) && !p.unit && list[list.indexOf(p) + 1]?.is?.has('people')) { p.k = 'known'; p.kinds = new Set(['fill']); } // "enough for four people", "one minute": such a number is no price and no amount
  numbersThatAreNames(list); hours(list, words, written);
  if ((say.has('cannot') || kinds.has('pending')) && !say.has('want') && (say.has('out') || now.empty)) for (const [i, p] of list.entries()) if ((p.k === 'number' || p.k === 'amount') && (p.v ?? p.qty) === 1 && (!p.unit || p.unit === 'piece')) { const rest = list.slice(i + 1), end = rest.findIndex((x) => x.cut); if ((end < 0 ? rest : rest.slice(0, end)).some((x) => x.is?.has('cannot') || x.kinds?.has('pending'))) Object.assign(p, { k: 'known', kinds: new Set(['fill']), is: new Set(), v: undefined, qty: undefined }); } // "finished, not one is left"
  sumOff();
  const goods = of('good'), facts = [], strange = strangers();
  // రెండు వెయ్యి is "put in two", but వెయ్యి is also a thousand, and the ear writes 2000
  if (alphabet(text) === 'te' && (goods.length || now.topic) && !['came', 'add', 'khata', 'rupee'].some((s) => say.has(s)) && !kinds.has('gave') && !kinds.has('money')) for (const p of of('number')) if (p.v >= 1000 && p.v <= 20_000 && p.v % 1000 === 0) { if (p.v === 1000 && list[list.indexOf(p) - 1]?.k === 'amount') { p.k = 'known'; p.kinds = new Set(['fill']); } else p.v /= 1000; say.add('want'); }
  const numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k)).map((p) => p.v ?? p.qty);
  const content = list.filter((p) => !(p.k === 'known' && kindsOnly(p, 'fill')));
  const share = content.length ? 1 - of('unknown').length / content.length : 0;
  const listed = strange.length > 0 && of('unknown').every((p) => strange.includes(p)); // only the names of things that this shop does not have are unknown
  const done = (found, sure = true) => ({ facts: found, listed, sure: sure && !strange.length, share, numbers, goods: goods.map((g) => g.id).filter(Boolean), strange: strange.map((p) => words[p.at].text), kinds, say, complete: goods.length > 0 && say.has('want') && found.every((f) => f.qty > 0) });

  if (say.has('less') && alphabet(text) === 'ml') for (const p of list) if (p.k === 'number' && p.v === 1 && !p.unit && !list[list.indexOf(p) + 1]?.is?.has('rupee')) Object.assign(p, { k: 'known', kinds: new Set(['fill']), is: new Set(), v: undefined }); // ഒന്ന് കുറയ്ക്കാമോ: "just a little less"
  if (goods.length && !say.has('cannot') && !say.has('no')) for (const [i, p] of list.entries()) if (p.is?.has('rest') && ['amount', 'number'].includes(list[i + 1]?.k) && !list[i + 1].cut) { p.is = new Set(['again']); say.delete('rest'); say.add('again'); } // બીજું એક કિલો: another kilo
  const last = numbers.length > 1 && (say.has('cannot') || say.has('no') || say.has('stays') || say.has('least')) && list.find((p) => (p.v ?? p.qty) === 1 && (p.k === 'price' || p.k === 'number') && (p.sure || list[list.indexOf(p) + 1]?.is?.has('rupee')) && list.indexOf(p) > 0); // "forty-five, not a rupee less": the rupee is no price
  if (last) { Object.assign(last, { k: 'known', kinds: new Set(['fill']), is: new Set(), v: undefined, qty: undefined }); numbers.splice(numbers.indexOf(1), 1); if (now.empty && goods.length === 1 && goods[0].id && numbers.length === 1) return { ...done([{ do: 'tag', good: goods[0].id, rupees: numbers[0] }, { do: 'floor', good: goods[0].id, rupees: numbers[0] }]), intake: true, sure: true, strange: [], share: 1 }; }
  const arrives = list.findIndex((p) => p.is?.has('came') && !p.guess), before = list.findIndex((p) => ['number', 'amount'].includes(p.k) && !p.guess); // "twenty towels came": what stands between the amount and "came" is a name, whatever it sounds like
  if (now.empty && before >= 0 && arrives > before + 1 && !list.slice(before + 1, arrives).some((p) => (p.k === 'good' && !p.guess) || p.cut || (p.is?.has('sack') && !p.guess))) { const row = list.slice(before + 1, arrives).filter((p) => p.k !== 'each' && !(p.k === 'known' && kindsOnly(p, 'fill')) && !(['number', 'amount', 'price'].includes(p.k) && !p.guess)); for (const p of row) { const was = p.is ?? new Set(); Object.assign(p, { k: 'unknown', is: new Set(), v: undefined, qty: undefined, unit: undefined }); for (const s of was) if (!list.some((x) => x.is?.has(s))) say.delete(s); } }
  if (/^got$/i.test(words[0]?.text ?? '') && of('amount').some((a) => a.unit)) say.add('came'); // "got fifteen kilos of carrots"
  for (const [i, p] of list.entries()) if (/^ਦੇ$/.test(words[p.at].text) && ((list[i + 1]?.is?.has('noun') && list[i - 1]?.k === 'number') || (list[i - 1]?.is?.has('whole') && list[i + 1]?.k === 'number'))) { mute(p); if (!list.some((x) => x.is?.has('want'))) say.delete('want'); } // ਤੀਹ ਦੇ ਭਾਅ: at the rate of thirty, no "give"
  const rate = list.findIndex((p) => p.is?.has('noun')), named = list.findIndex((p, i) => p.k === 'price' || (p.k === 'number' && list.slice(i + 1, rate).every((x) => kindsOnly(x, 'fill') && !x.cut))); // "at the rate of eighteen" tells what was paid, "the rate is thirty-six" what it costs from now on
  if (now.empty && !question && !(rate >= 0 && !(named >= 0 && named < rate) && !say.has('cost') && !/^cost/i.test(words[list[rate].at].text)) && !['want', 'set', 'cannot', 'no', 'khata', 'undo'].some((s) => say.has(s)) && (say.has('came') || (kinds.has('took') && list.filter((p) => ['price', 'number', 'amount'].includes(p.k)).length > 1 && list.some((p) => ['number', 'amount'].includes(p.k) && (p.v ?? p.qty) >= 5)) || (say.has('add') && list.some((p) => /^sa?t[ao]c?k/.test(loose(sound(words[p.at].text))))))) { // the owner tells what has come, and what was paid for it
    const paid = intake(list, words, { good, plain: written, name: (p) => perhapsName(p) && !p.is?.has('came') && !p.is?.has('add') && !p.is?.has('sack'), price: (id) => now.price(id) }); if (paid) return { ...done(paid), intake: true, sure: true, strange: [], share: 1 };
  }
  if (say.has('left') && !question && !['want', 'offer', 'give', 'ask', 'khata'].some((s) => say.has(s)) && goods.some((g) => g.id)) return { ...done(say.has('out') ? [...new Set(goods.filter((g) => g.id).map((g) => g.id))].map((id) => ({ do: 'out', good: id })) : []), sure: true, nothing: !say.has('out'), strange: [], share: 1 }; // "only two or three are left": nobody buys them
  // "two sacks of potatoes came": how much is in a sack nobody has said, so two is no weight. Beram asks, and the next number is the answer
  const counted = list.map((p, i) => (p.is?.has('sack') ? [list[i - 1], list[i + 1]].find((x) => x && (x.k === 'number' || (x.k === 'amount' && !x.unit)) && !(x === list[i + 1] ? x.cut : p.cut)) : null)).find(Boolean), sacks = counted && (counted.v ?? counted.qty);
  if (now.sacks && !question && goods.every((g) => g.id === now.sacks.good) && !of('price').length && !['want', 'offer', 'ask', 'give', 'less', 'undo', 'khata'].some((s) => say.has(s))) {
    const heavy = list.filter((p) => ['number', 'amount'].includes(p.k) && (p.v ?? p.qty) > 0), count = counted ?? heavy.find((p) => p.k === 'number' && p.v === now.sacks.qty), said = heavy.length > 1 ? heavy.filter((p) => p !== count) : heavy, [one] = said, /* "both together eighty" */ g = good(now.sacks.good);
    if (g && said.length === 1) {
      const all = (sacks ?? 1) === 1 && (say.has('sack') || EACH.test(text)), qty = inUnit(g, one.v ?? one.qty, one.unit) * (all ? now.sacks.qty : 1);
      if (qty >= 5) return { ...done([{ do: 'stock', good: g.id, qty, ...(now.sacks.cost && { cost: Math.round((now.sacks.cost * now.sacks.qty * 100) / qty) / 100 }) }]), sure: true, strange: [], share: 1 }; // two sacks at 800, a hundred kilos: sixteen a kilo. Less than that is somebody who buys
    }
  }
  if (say.has('sack')) {
    for (const [i, p] of list.entries()) if (p.is?.has('sack') && (list[i - 1]?.k === 'number' || (list[i - 1]?.k === 'amount' && !list[i - 1].unit))) Object.assign(list[i - 1], silent, { v: undefined, qty: undefined });
    if (!of('amount').some((a) => a.unit)) {
      if (now.empty && !question && (say.has('came') || say.has('add')) && !say.has('want') && goods.length === 1 && goods[0].id && !goods[0].guess) return { ...done([{ do: 'sacks', good: goods[0].id, qty: sacks > 0 && sacks <= 200 ? sacks : 1, ...sackCost() }]), sure: true, strange: [], share: 1 };
      return { ...done([]), nothing: !say.has('want') };
    }
  }
  const every = (s) => list.length > 0 && list.every((p) => s.some((x) => p.is?.has(x)));
  if (say.has('mine')) say.add('want'); // "I will take three"
  if (list.some((p, i) => p.is?.has('cannot') && list[i - 1]?.k === 'amount' && list[i - 1].unit && list.slice(0, i).some((x) => x.k === 'good') && list.slice(i + 1).some((x) => x.k === 'amount') && !list.slice(i + 1).some((x) => x.k === 'good'))) say.delete('cannot'); // "tomatoes: not two kilos, three" refuses nothing
  if (say.has('khata') && !list.some((p) => p.is?.has('khata') && !p.guess) && list.some((p) => p.is?.size && !p.guess && !p.is.has('khata'))) say.delete('khata'); // a word that only resembles "account" gives way to one that is certain
  if (say.has('noun') && !question && numbers.length && !list.some((p) => p.is?.has('ask') && !p.is.has('noun'))) say.delete('ask'); // "the price is thirty-six" asks nothing
  if (say.has('away')) say.add('give'); // "take it with you": that is the shop
  if (every(['sigh'])) return { ...done([]), nothing: true };
  if (every(['nod', 'sigh'])) return done([{ do: 'yes', nod: true }]);
  if (say.has('people') && !goods.length && !numbers.length && !kinds.has('gave') && !['ask', 'total', 'code', 'enough', 'only', 'khata', 'want', 'offer', 'no', 'cannot', 'less', 'next', 'undo', 'print'].some((s) => say.has(s))) return { ...done([]), nothing: true }; // "yes, I will be there in twenty minutes"
  if (say.has('same')) return { ...done([]), nothing: true }; // "leave the tomatoes as they are"
  const firm = (s) => list.some((p) => !p.guess && p.is?.has(s)); // Priya is not free
  if (firm('free') || (say.has('total') && say.has('no') && !goods.length)) return { ...done([]), nothing: true }; // a gift is the owner's affair; "no bill, thanks"
  misplaced();
  for (const [i, p] of list.entries()) if (p.k === 'number' && [list[i - 1], list[i + 1]].some((x) => x?.is?.has('aside') && !(x === list[i + 1] ? x.cut : p.cut))) Object.assign(p, silent, { v: undefined }); // "one more bag"
  const plain = !goods.length && !of('amount').some((a) => a.unit) && !['code', 'phone', 'total', 'khata'].some(firm) && !kinds.has('gave'); // no goods, no kilos, no bill
  const breaths = list.reduce((all, p) => { if (p.cut || !all.length) all.push([]); all.at(-1).push(p); return all; }, []), names = (b, s) => b.some((p) => p.is?.has(s)), idle = (b) => b.every((p) => !COUNTS.has(p.k) && [...(p.kinds ?? [])].every((k) => ['fill', 'sign', 'number', 'pending'].includes(k)) && [...(p.is ?? [])].every((s) => IDLE.has(s))), other = (s) => breaths.some((b) => names(b, s)) && breaths.every((b) => names(b, s) || idle(b)); // "this note is torn, give me another one"
  if (plain && (other('change') || (other('aside') && !of('price').some((p) => p.marked)))) return { ...done([]), nothing: true }; // a bag, a glass of water, change for five hundred: people ask for more than goods
  if (plain && say.has('past') && say.has('less') && !numbers.length) return { ...done([]), nothing: true }; // "last time it was less"
  const then = numbers.length === 2 && now.topic && now.bargained(now.topic) ? numbers.filter((v) => v !== now.price(now.topic)) : numbers; // "yesterday it was thirty, why forty today?"
  if (plain && say.has('past') && then.length === 1 && !['want', 'offer', 'give', 'less', 'cannot', 'came', 'set'].some((s) => say.has(s))) { // "last month they were sixty"
    const id = now.topic, was = then[0]; if (id && now.bargained(id) && was < now.price(id) && was > now.price(id) / 3) return done([{ do: 'price', good: id, rupees: was, by: 'customer' }]); return { ...done([]), nothing: true };
  }
  // "last month onions were twenty", "yesterday I took two kilos, half of them were bad": people tell something, nobody buys
  const ended = content.some((p, i) => i > 0 && p.is?.has('past') && (content[i + 1]?.cut ?? true)), rotten = firm('bad'), wish = ['want', 'offer', 'less', 'set', 'no', 'more', 'total', 'code', 'khata', 'only', 'enough', 'mine', ...(ended ? [] : ['give', 'cannot'])].some((s) => (rotten ? firm(s) : say.has(s))); // ले गया था: he took it
  if (!wish && !kinds.has('gave') && (rotten || (say.has('past') && goods.length > 0 && numbers.length > 0 && !(say.has('came') && now.empty)))) {
    const id = goods[0]?.id, was = of('price')[0]?.v; if (!rotten && id && was && numbers.length === 1 && now.bargained(id) && was < now.price(id) && was > now.price(id) / 3) return done([{ do: 'price', good: id, rupees: was, by: 'customer' }]);
    return { ...done([]), nothing: true };
  }
  if (say.has('many') && say.has('want') && !numbers.length) return { ...done([]), nothing: true }; // "how many kilos do you want?"
  if (say.has('many') && !say.has('want') && goods.length === 1 && goods[0].id && !numbers.length) return done([{ do: 'tell', about: 'stock', good: goods[0].id }]); // "how many kilos are left?"
  if (say.has('cost') && !goods.length && now.topic && now.bargained(now.topic)) return { ...done([{ do: 'refuse' }]), share: 1 }; // "I paid thirty-six for it myself"
  if (say.has('less') && !goods.length && !numbers.length && (share === 1 || (now.total && share >= 0.5)) /* the bill is ready: a word that the ear got wrong does not matter */ && words.length <= 8 && (words.length > 1 || question) && !['past', 'cannot', 'no', 'khata', 'day', 'people', 'came', 'out', 'undo'].some((s) => say.has(s))) { // "can I get a discount?": on what, or on the whole bill
    if (now.total || (now.empty && !now.topic)) return { ...done([{ do: 'cheaper' }]), sure: true };
    if (now.filled && say.has('total')) return { ...done([{ do: 'code' }, { do: 'cheaper' }]), sure: true }; // "a discount on the total"
  }
  if (now.empty && !goods.length && !numbers.length && say.has('total') && !kinds.has('pending') && (say.has('day') || (!now.closed && !say.has('no')))) return done([{ do: 'tell', about: 'today' }]); // nobody is buying: "how much have we made?"
  if (now.topic && !now.total && now.bargained(now.topic) && !say.has('code') && !say.has('phone') && !goods.length && !list.some((p) => ['number', 'price', 'amount'].includes(p.k)) && ((question && say.has('cannot')) || (say.has('last') && (question || say.has('ask'))))) return done([{ do: 'cheaper', good: now.topic }]); // "won't it go lower?", "is that your best price?"
  // "that's all, how much?", "how much for everything?", "what do I owe you?" ask for the sum. "How much?" alone asks for a price
  const over = say.has('whole') || say.has('done') || say.has('only') || (say.has('rest') && (say.has('no') || say.has('cannot'))) || say.has('enough');
  if (now.filled && !now.total && !goods.length && !numbers.length && words.length <= 6 && !kinds.has('cash') && !words.some((w) => WITHOUT.test(w.text)) && ((['phone', 'code'].some((s) => say.has(s)) && !['no', 'cannot', 'khata', 'undo', 'next', 'less', 'mine'].some((s) => say.has(s))) || /^(?:okay,? |i'?m |all )?(?:done|finished)[.!]*$/i.test(written.trim()))) return { ...done([{ do: 'code', ...(say.has('phone') && { way: 'phone' }) }]), sure: true, strange: [], share: 1 }; // "I'll pay by GPay", "done": the bill stands and no code is there yet, so this is what they wait for, whatever the verb is
  if (now.filled && !goods.length && !numbers.length && (say.has('owed') || (say.has('ask') && over))) return { ...done([{ do: 'code' }]), sure: true, share: 1 };
  const which = goods.find((g) => !g.id);
  if (which && !goods.some((g) => g.id)) return done([{ do: 'which', goods: which.ids }]);
  if (say.has('undo') && !goods.length && !numbers.length) return done([{ do: 'undo' }]);
  if (say.has('next')) return done([{ do: 'next' }]);
  if (say.has('print')) return done([{ do: 'print' }]);

  if (now.asked === 'price' && now.topic && !goods.length && numbers.length === 1 && !of('amount').length) return done([{ do: 'tag', good: now.topic, rupees: numbers[0] }]);
  if ((say.has('came') || say.has('add')) && goods.every((g) => g.guess)) { const fresh = arrived(); if (fresh.length) return { ...done(fresh), sure: true, strange: [], share: Math.min(1, share + fresh.flatMap((f) => f.name.split(' ')).length / content.length) }; }

  // the bill is ready: a sum a little below the total is about the whole bill, other sums are money that changes hands
  if (now.total && !goods.length && !of('amount').length && numbers.length) {
    const [one] = numbers, wish = numbers.length === 1 && one < now.total && ['offer', 'less', 'last', 'only', 'do', 'mine'].some((s) => say.has(s)) && !['cash', 'gave', 'money'].some((k) => kinds.has(k)) && !say.has('phone') && !say.has('cannot') ? one : undefined; // "make it twenty": a wish for the whole bill, however low
    const sum = numbers.find((n) => n < now.total && n >= now.total * 0.75) ?? wish, rest = numbers.length === 2 && Math.abs(numbers[0] + numbers[1] - now.total) < 0.01; // "keep a hundred and ten, leave the five"
    const about = rest || say.has('offer') || say.has('less') || say.has('yes') || say.has('last') || say.has('want') || say.has('give') || numbers.length === 1;
    if (sum && about && (rest || (!kinds.has('cash') && !say.has('phone'))) && !kinds.has('gave')) return { ...done([{ do: 'round', rupees: sum, by: say.has('yes') && !say.has('cannot') ? 'both' : 'customer' }]), ...(rest && { share: 1 }) };
    if (!say.has('khata')) return done([]);
  }

  for (const p of of('price')) if (p.worth && (say.has('offer') || !goods.length || (goods.length === 1 && /(?:க்கு|ക്ക്)$/.test(words[p.at + p.size - 1].text) && of('amount').some((a) => a.unit)))) { p.worth = false; p.marked = true; } // "for forty rupees?" is about the kilo
  bareNumbers();
  loneUnits();
  const just = goods.length < 2 && of('amount').length > 1 && list.find((p) => p.is?.has('only')); // "one kilo is enough, two …": the amount next to "enough"
  if (just) { const far = (a) => Math.abs(list.indexOf(a) - list.indexOf(just)), [, ...rest] = of('amount').sort((a, b) => far(a) - far(b) || a.at - b.at); for (const p of rest) Object.assign(p, silent, { qty: undefined, v: undefined }); }
  const gone = dropped(), staying = goods.filter((g) => g.id && !gone.has(g.id)), about = [...new Set(staying.map((g) => g.id))];
  const amounts = belongs(of('amount')), prices = belongs(of('price').filter((p) => !p.worth));
  if (!about.length && now.topic && (amounts.size || prices.size)) about.push(now.topic);

  if (say.has('khata')) { const sold = say.has('cannot') || say.has('no') || say.has('came') ? [] : [...amounts].filter(([id]) => goods.some((g) => g.id === id)); return done([...sold.map(([id, a]) => ({ do: 'want', good: id, qty: inUnit(good(id), a.qty, a.unit) })), { do: 'book', name: nameBefore('khata') }]); } // "three kilos of onions, on Ramesh's account": the onions as well
  if (say.has('least') && about.length === 1 && prices.size === 1) { const [id] = about, rupees = [...prices.values()][0].v; return done([now.bargained(id) ? { do: 'price', good: id, rupees, by: 'shop' } : { do: 'floor', good: id, rupees }]); } // "never below fifty"
  if (!goods.length && !numbers.length && say.has('rest') && question) return { ...done([]), nothing: true }; // "anything else?"
  if (!goods.length && !numbers.length && !question && (say.has('enough') || (say.has('whole') && now.filled && /^(?:no|nope)[\s,.!]/i.test(written.trim())) || (say.has('only') && list.every((p) => p.is?.has('only') || p.is?.has('yes') || p.is?.has('rest') || p.is?.has('nod') || (p.kinds?.has('fill') && !p.is?.size))) || (say.has('rest') && (say.has('no') || say.has('cannot'))))) return done([{ do: 'code' }]); // "that is all"
  const store = words.some((w) => /^sa?t[ao]c?k/.test(loose(sound(w.text)))); // "add five kilos to the stock"
  if (say.has('came') && say.has('past') && say.has('only') && !goods.length) return { ...done([]), sure: true, nothing: true, strange: [], share: 1 }; // "I received only one kilo last time": a story, and no goods in it
  if ((say.has('came') || say.has('add')) && amounts.size) return done([...amounts].map(([id, a]) => ({ do: 'stock', good: id, qty: inUnit(good(id), a.qty, a.unit), ...(prices.has(id) && { rupees: prices.get(id).v }), ...(!say.has('came') && !store && { perhaps: true }) })));
  if (say.has('out') && goods.length && !amounts.size) return done(about.map((id) => ({ do: 'out', good: id })));
  if (!goods.length && !amounts.size && (say.has('code') || say.has('phone') || say.has('total'))) return done([{ do: 'code', ...(say.has('phone') && (words.some((w) => WITHOUT.test(w.text)) ? { way: 'cash' } : !kinds.has('cash') && { way: 'phone' })) }]); // "no GPay, cash"

  if (say.has('if') && amounts.size && say.has('ask')) return done([...amounts.keys()].map((id) => ({ do: 'cheaper', good: id })), false); // "and if I take five kilos?"
  const again = list.findIndex((p) => p.is?.has('again')); if (again >= 0 && list[again + 1]?.k === 'amount' && list[again + 2]?.k !== 'good') say.add('more'); // ଆଉ is "and", and "one kilo more"
  if (again >= (joined ? 1 : 0) && amounts.size === 1 && goods.length < 2 && now.qty([...amounts.keys()][0]) > 0 && !['do', 'set', 'only', 'less', 'no', 'cannot'].some((s) => say.has(s))) say.add('more'); // और joins two things. With one alone, which is on the bill already, it asks for more of it
  const lower = say.has('less') && !list.some((p) => p.is?.has('ask') && !p.is.has('noun') && !p.is.has('less')); // "reduce the price" does not ask for it
  if (say.has('ask') && !lower && !amounts.size && !(prices.size && goods.length && !question && !say.has('offer'))) { // "tomatoes, price fifty" asks nothing
    const named = goods.length ? about : now.topic && !strange.length && share === 1 ? [now.topic] : [];
    facts.push(...named.map((id) => ({ do: 'ask', good: id })));
    if (!prices.size) return done(facts, facts.length > 0);
  }
  facts.push(...[...gone].map((id) => ({ do: 'drop', good: id })));
  for (const p of of('price').filter((x) => x.worth)) { const id = beside(p); if (id) { facts.push({ do: 'worth', good: id, rupees: p.v }); about.splice(about.indexOf(id), about.includes(id) ? 1 : 0); } }
  for (const id of about) buying(id);
  const only = !goods.length && !numbers.length;
  if (say.has('no') && only) return done([{ do: 'no' }], share === 1); // "take it away" can also be said about a scooter
  if (say.has('cannot') && !prices.size) { if (!now.empty && (now.total || kinds.has('money') || (about[0] ?? now.topic ? now.bargained(about[0] ?? now.topic) : false))) facts.push({ do: 'refuse' }); } // where no price has been talked about, nothing is refused: "I cannot carry it"
  else if (say.has('less') && !prices.size && !(now.empty && !goods.length && !now.topic) /* "few customers today" */ && !facts.some((f) => f.do === 'only' || (f.do === 'want' && f.qty < now.qty(f.good)))) /* "a kilo is too much, make it half" */ facts.push({ do: 'cheaper', ...((about[0] ?? now.topic) && { good: about[0] ?? now.topic }) });
  else if ((say.has('yes') || (say.has('give') && (share === 1 || say.has('away')))) && !prices.size && !gone.size) facts.push({ do: 'yes' });
  else if ((say.has('want') || say.has('offer')) && only && share === 1) facts.push({ do: 'yes' }); // "give me that thing" is no yes
  if (numbers.length === 1 && !of('each').length) for (const f of facts) if (f.do === 'price' && f.by === 'customer' && goods.some((g) => g.id === f.good) && !now.bargained(f.good) && now.price(f.good) > 0 && f.rupees > now.price(f.good)) { f.do = 'worth'; delete f.by; } // "onions for fifty rupees", and a kilo costs 35: nobody offers more than the price, so it is a sum
  return done(facts, !of('loose').length && facts.length > 0);

  // ---------- the steps ----------
  /** "Two sacks of potatoes came, eight hundred a sack": what one of them has cost. "For sixteen hundred" and "in all" mean both together. */
  function sackCost() {
    const many = sacks > 0 && sacks <= 200 ? sacks : 1, paid = list.find((p) => p !== counted && !(p.is?.has('sack')) && ['price', 'number', 'amount'].includes(p.k) && (p.v ?? p.qty) > Math.max(20, many)); if (!paid) return {};
    const v = paid.v ?? paid.qty, both = many > 1 && !EACH.test(text) && (say.has('total') || (/^for$/i.test(words[paid.at - 1]?.text ?? '') && list.filter((p) => p.is?.has('sack')).length < 2)); return { cost: both ? Math.round((v * 100) / many) / 100 : v };
  }
  /** "Five rupees less": a small sum beside "less" is no price, it is taken off one. And "forty a kilo?!" after "forty" repeats the price, nobody wants forty kilos. */
  function sumOff() {
    const id = list.find((p) => p.k === 'good')?.id ?? now.topic, from = now.total || (id && now.price(id)), sums = list.filter((p) => p.k === 'price' || p.k === 'number'), [p] = sums; if (!from) return;
    if (p && /^off$/i.test(words[p.at + p.size]?.text ?? '')) say.add('less'); // "ten rupees off"
    const away = !sums.length && list.some((x) => x.k === 'good') && list.find((x) => /^off$/i.test(words[x.at + x.size - 1].text)); if (away) { away.is = new Set(['no']); say.delete('less'); say.add('no'); } // "take the onions off"
    if (!now.total && now.bargained(id)) for (const a of of('amount')) if (a.unit === 'kg' && a.qty > 12 && a.qty === from) Object.assign(a, { k: 'price', v: a.qty, sure: true, qty: undefined, unit: undefined });
    if (sums.length === 1 && p.v * 3 <= from && ['least', 'stays'].some((s) => say.has(s))) for (const s of ['least', 'stays']) if (say.delete(s)) say.add('less').add('cannot'); // "not five rupees less"
    if (sums.length === 1 && say.has('less') && !p.marked && !p.worth && p.v * 3 <= from && (p.k === 'price' || (p.v > 1 && (now.total || now.bargained(id))))) Object.assign(p, { k: 'price', v: from - p.v, sure: true, off: true });
    else if (p && !now.total && p.v === from && now.bargained(id) && say.has('less') && !say.has('cannot')) for (const x of list) if (x === p || x.k === 'each') Object.assign(x, silent, { v: undefined }); // "forty a kilo? That is too much": the price is only repeated
  }
  /** The ear puts a comma or a "one" into the wrong place. And some numbers are not meant as numbers. */
  function misplaced() {
    const counted = list.filter((p) => ['number', 'price', 'amount'].includes(p.k)), against = ['cannot', 'no', 'less', 'over', 'least', 'stays'].some((s) => say.has(s));
    for (const p of counted) { // "not one paisa less than forty", "make it two instead of one", "one kilo is enough, not two"
      const i = list.indexOf(p), coin = p.v === 1 && (p.k === 'price' || /^(పైస|रुपय|रुपए|पैस|பைசா|ரூபா|paisa|rupee)/i.test(words[p.at + p.size]?.text ?? '')), next = list[i + 1], swap = next?.is?.has('instead') || (list[i - 1]?.is?.has('instead') && /^[a-z]/i.test(words[list[i - 1].at].text)), not = next?.is?.has('no') && !next.cut && say.has('only') && counted.some((x) => x !== p && x.k === 'amount');
      if ((coin && against && counted.length > 1) || (swap && counted.length > 1) || not) Object.assign(p, silent, { v: undefined, qty: undefined }); if (not) { next.is = new Set([...next.is].filter((s) => s !== 'no')); say.delete('no'); }
    }
    if (!goods.length && now.topic && list.length === 2 && list[0].k === 'number' && list[1].k === 'amount' && list[1].qty === 1 && list[1].unit === 'kg' && near(list[0].v, now.price(now.topic))) { list[1].k = 'each'; list[1].unit = 'kg'; } // "45, 1 kilo" is 45 a kilo
    for (const [i, g] of list.entries()) { // "lemons 2 kilo, chillies": lemons are counted, so the kilo belongs to the chillies
      const a = list[i + 1], next = list[i + 2]; if (g.k !== 'good' || a?.k !== 'amount' || a.unit !== 'kg' || !Number.isInteger(a.qty) || next?.k !== 'good' || !next.cut || !g.id || !next.id) continue;
      if (['piece', 'dozen', 'bunch'].includes(good(g.id).unit) && good(next.id).unit === 'kg' && !['amount', 'number', 'price'].includes(list[i + 3]?.k)) { a.unit = null; list.splice(i + 2, 0, { k: 'amount', qty: 1, unit: 'kg', at: a.at + a.size - 1, size: 1, cut: true }); }
    }
  }
  /** "Kashmiri apples, ten kilos came, 180 a kilo": words that nobody knows, side by side, with an amount or a price. */
  function arrived() {
    const runs = [], amounts = of('amount'), costs = list.filter((p) => (p.k === 'price' || p.k === 'number') && !p.guess), out = [], place = (p) => list.indexOf(p);
    list.forEach((p, i) => { if (!perhapsName(p) || p.is?.has('came') || p.is?.has('add') || noName(words[p.at].text)) return; const last = runs.at(-1); if (last && last.to === i - 1 && !p.cut) last.to = i; else runs.push({ from: i, to: i }); });
    if (!amounts.length && say.has('came')) amounts.push(...costs.splice(0).map((p) => ({ ...p, qty: p.v, unit: 'piece', at: p.at, from: p }))); // "twenty lemons came"
    for (const [k, r] of runs.entries()) {
      const next = runs[k + 1]?.from ?? list.length, far = (a) => { const i = place(a.from ?? a); return i < r.from ? r.from - i : i - r.to; }, amount = amounts.filter((a) => a.unit && far(a) <= 3).sort((a, b) => far(a) - far(b))[0];
      if (amount) amounts.splice(amounts.indexOf(amount), 1);
      const cost = runs.length === 1 ? costs[0] : costs.find((p) => place(p) > r.to && place(p) < next); if (!amount && !cost) continue;
      out.push({ do: 'new', name: list.slice(r.from, r.to + 1).map((p) => words[p.at].text).join(' '), ...(amount && { qty: amount.qty, unit: amount.unit }), ...(cost && { rupees: cost.v }) });
    }
    return out;
  }
  /** A bare number is an amount or a price. Its neighbours, its size and the known price decide. */
  function bareNumbers() {
    for (const p of of('number')) {
      const i = list.indexOf(p), left = p.cut ? null : list[i - 1], right = list[i + 1]?.cut ? null : list[i + 1];
      const id = (right?.k === 'good' && right.id) || goods.filter((g) => g.at < p.at).at(-1)?.id || goods[0]?.id || now.topic, g = good(id);
      if (!g || (list[i + 1]?.k === 'unknown' && !list[i + 1].cut && !p.guess && p.v <= 60 && list[i + 1].at === p.at + p.size && !goods.length)) { p.k = 'loose'; continue; } // "one minute"
      const loose = g.unit === 'kg' || g.unit === 'litre', price = now.price(id), spoken = goods.some((x) => x.id === id);
      let cost;
      if (now.asked === 'amount' && id === now.topic && !goods.length && (!loose || !near(p.v, price)) && p.v <= 30 && !['offer', 'less', 'last', 'cannot'].some((s) => say.has(s))) cost = false; // "how much would you like?" "Fifteen"
      else if (now.bargained(id) && loose && p.v > 12 && near(p.v, price) && !say.has('came') && right?.k !== 'good') cost = true; // "thirty-seven, that's it"
      else if (right?.k === 'good' && left?.k !== 'each') cost = loose && p.v > 20 && near(p.v, price);
      else if (left?.k === 'each' || right?.k === 'each') cost = true;
      else if (say.has('only') && loose && p.v > 12 && (now.qty(id) > 0 || now.bargained(id)) && !say.has('more') && !say.has('came')) cost = true; // "I will pay only fifteen": after a kilo nobody wants fifteen
      else if (say.has('only') || say.has('more') || say.has('came')) cost = false;
      else if (say.has('offer') || say.has('last') || say.has('less')) cost = true;
      else if (left?.k === 'amount' || (say.has('cannot') && (near(p.v, price) || p.v > 12))) cost = true;
      else if (!loose && spoken && Number.isInteger(p.v) && p.v <= 60 && !now.bargained(id)) cost = false; // "lemons, six"
      else if (say.has('want')) cost = near(p.v, price) && (!loose || p.v > 20); // "give me forty" is no wish for forty kilos
      else cost = near(p.v, price) || p.v > 12;
      if (cost && p.v <= 12 && p.v * 5 < price) cost = false; // nobody sells a kilo for a fifth
      if (cost) p.k = 'price'; else Object.assign(p, { k: 'amount', qty: p.v, unit: null, ...((!Number.isInteger(p.v * 4) || (p.v > 100 && !say.has('came'))) && { k: 'loose' }) });
    }
  }
  /** "A kilo": one, if nobody talks about its price. "Two of those kilos": the number stands apart from its unit. */
  function loneUnits() {
    if (of('price').some((p) => !p.worth) || (say.has('ask') && !of('amount').length)) return;
    for (const p of of('each')) {
      const bare = of('amount').filter((a) => !a.unit && a.at < p.at && !goods.some((g) => g.at > a.at && g.at < p.at) && !words.slice(a.at + 1, p.at + 1).some((w) => w.cut)).at(-1);
      if (bare) { bare.unit = p.unit; p.k = 'known'; } else if (goods.length || now.topic) Object.assign(p, { k: 'amount', qty: 1 });
      if (SMALL[p.unit] && p.k === 'amount' && p.qty === 1) p.k = 'loose';
    }
  }
  /** "No tomatoes": the product before the "no", or else the one after it. */
  function dropped() {
    const out = new Set();
    for (const n of list.filter((p) => p.is?.has('no') || (p.is?.has('instead') && goods.length > 1))) {
      const before = goods.filter((g) => g.id && g.at < n.at).at(-1), after = goods.find((g) => g.id && g.at > n.at), english = n.is.has('instead') && /^[a-z]/i.test(words[n.at].text), g = english ? after ?? before : before ?? after; // "brinjal instead of the onions"
      const amount = !english && before && of('amount').some((a) => a.at > before.at && a.at < n.at) && of('amount').some((a) => a.at > n.at); // "not a kilo, half"
      const some = g?.id && of('amount').length === 1 && goods.length === 1 && inUnit(good(g.id), of('amount')[0].qty, of('amount')[0].unit); if (some && some < now.qty(g.id)) { say.add('less'); continue; } // "take half a kilo away"
      if (g && !amount) out.add(g.id);
    }
    return out;
  }
  /** Which amount belongs to which product? What stands between two commas or side by side. People change the order in the middle of a sentence. */
  function belongs(things) {
    const map = new Map();
    if (!things.length) return map;
    if (!staying.length && !strange.length) { if (now.topic && !goods.length) map.set(now.topic, things.at(-1)); return map; }
    // a product the shop does not have takes its amount along
    const counted = staying.filter((g) => !g.vague); // "some of this and two kilos of that"
    const all = [...(counted.length ? counted : staying), ...strange.map((p) => ({ ...p, k: 'good', id: Symbol('strange') }))];
    const part = (p) => words.slice(0, p.at + 1).filter((w) => w.cut).length, row = [...all, ...things].sort((a, b) => a.at - b.at), left = new Set(row);
    const join = (a, b) => { const [g, t] = a.k === 'good' ? [a, b] : [b, a]; if (map.has(g.id)) return; map.set(g.id, t); left.delete(a); left.delete(b); };
    for (const k of new Set(row.map(part))) { const here = row.filter((p) => part(p) === k); if (here.length === 2 && (here[0].k === 'good') !== (here[1].k === 'good')) join(...here); }
    let rest = row.filter((p) => left.has(p));
    for (let i = 0; i + 1 < rest.length; i++) if ((rest[i].k === 'good') !== (rest[i + 1].k === 'good')) { join(rest[i], rest[i + 1]); i++; }
    rest = row.filter((p) => left.has(p)); // "tomatoes and onions, a kilo each"
    const free = rest.filter((p) => p.k === 'good'), open = rest.filter((p) => p.k !== 'good');
    if (free.length && free.length === open.length) free.forEach((g, i) => join(g, open[i])); else if (open.length && all.length === 1) map.set(all[0].id, open.at(-1));
    for (const id of map.keys()) if (typeof id === 'symbol') map.delete(id);
    return map;
  }
  function beside(p) {
    const i = list.indexOf(p);
    return (list.slice(i + 1).find((x) => x.k === 'good') ?? list.slice(0, i).findLast((x) => x.k === 'good'))?.id ?? now.topic;
  }
  function buying(id) {
    const g = good(id), a = amounts.get(id), p = prices.get(id), qty = a && inUnit(g, a.qty, a.unit), spoken = goods.some((x) => x.id === id);
    if (p) {
      const many = qty || now.qty(id), price = now.price(id); // "two kilos, seventy": for one or for both? What lies nearer
      const both = p.marked && many > 1 && !of('each').length && !say.has('noun') && !say.has('yes') && (p.v > price || (p.v === price && a && !now.bargained(id))) && p.v / many >= price * 0.4; // "two kilos for sixty", and a kilo costs forty: nobody asks to pay more than the price, so it is sixty for both
      const each = both ? p.v / many : of('each').length || !many || many === 1 || far(p.v / many, price) + 0.12 >= far(p.v, price) ? p.v : p.v / many;
      const theirs = now.theirs(id), last = now.last(id), agreed = say.has('yes') && !(question && list.findLast((x) => !kindsOnly(x, 'fill'))?.is?.has('yes')) && !say.has('cannot') && !(say.has('away') && p.v !== now.theirs(id)) && (!say.has('want') || Math.abs(p.v - (last ?? price)) < 0.01);
      const more = !say.has('rival') && !p.off && p.v > now.theirs(id) && !p.marked && !say.has('mine') && !question; // "give thirty-nine" is said by whoever gets the money. "Give it for thirty-nine" is not
      const asks = !more && !(p.off && say.has('give') && !say.has('want')) && (say.has('rival') || (question && say.has('cannot')) || say.has('mine') || (say.has('do') && !now.empty && !say.has('away')) || (say.has('over') && say.has('cannot')) || (p.marked && a && !['give', 'away', 'cannot', 'last'].some((s) => say.has(s))) || (!p.marked && a && theirs === undefined && each < price && ['give', 'away'].some((s) => list[list.indexOf(p) + 1]?.is?.has(s))) || (p.marked && say.has('want') && !say.has('give') && !say.has('cannot')) || (a && say.has('noun') && say.has('want') && !say.has('cannot')) || say.has('offer') || (say.has('less') && !say.has('cannot')) || (say.has('want') && !a && !say.has('cannot')) || (question && !say.has('ask') && p.v < (last ?? price))) && !say.has('last');
      const answer = now.turn?.(id) === 'customer' && p.v < last && !a && !['last', 'cannot', 'give', 'away', 'yes', 'cost', 'stays'].some((s) => say.has(s)); // "forty." "Thirty-five." Nobody goes down before somebody has asked for it: that was the customer
      const against = say.has('cannot') && !question && !say.has('over') && !say.has('stays') && !now.empty && (say.has('less') || list.some((x) => x.is?.has('cannot') && (x.at > p.at || /^[a-z]/i.test(words[x.at].text)) && !words.slice(Math.min(x.at, p.at) + 1, Math.max(x.at, p.at) + 1).some((w) => w.cut)));
      if (say.has('less') && !say.has('cannot') && !a && p.v === price && now.bargained(id)) facts.push({ do: 'cheaper', good: id }); // "forty is too much"
      else if (say.has('cost') && now.bargained(id)) facts.push({ do: 'refuse' }); // "I paid thirty-six for it myself"
      else if (against && (p.off || p.v <= theirs || (theirs === undefined && p.sure && p.v < price))) { if (!facts.some((f) => f.do === 'refuse')) facts.push({ do: 'refuse' }); } // "not for thirty-five". But "no: thirty-five" names a price
      else if (((say.has('set') && !now.bargained(id)) || ((say.has('do') || (/^(?:make|set|put|change)\b/i.test(written) && (say.has('noun') || (list[1]?.id === id && /^(?:make|set)$/i.test(words[0].text))))) && now.empty)) && !a) facts.push({ do: 'tag', good: id, rupees: each }); // "make it thirty-eight"
      else { const pays = !p.marked && theirs === undefined && now.bargained(id) && p.v < price && I_GIVE.test(words[p.at + p.size]?.text ?? ''), cuts = p.off && I_CUT.test(written), by = agreed ? 'both' : whose(text) ?? (both && !I_GIVE.test(words[p.at + p.size]?.text ?? '') && !words.some((w) => I_GIVE.test(w.text)) ? 'customer' : null) ?? (pays ? 'customer' : cuts ? 'shop' : null) ?? (asks || answer ? 'customer' : 'shop'); if (by === 'customer' && each > 2 * price && !now.empty) of('price')[0].k = 'loose'; else facts.push({ do: 'price', good: id, rupees: each, by, ...(each !== p.v && { many: Math.round(many * 1000) / 1000 }) }); } // nobody offers more than double: "I have nothing smaller than a hundred"
    }
    if (a && !p && say.has('less') && now.qty(id) > qty && !say.has('ask')) facts.push({ do: 'only', good: id, qty: Math.round((now.qty(id) - qty) * 1000) / 1000 }); // "half a kilo less"
    else if (a) facts.push({ do: say.has('more') ? 'more' : say.has('only') ? 'only' : 'want', good: id, qty: Math.round(qty * 1000) / 1000 });
    else if (!p && spoken && !say.has('cannot') && !say.has('ask')) {
      const loose = g.unit === 'kg' || g.unit === 'litre';
      facts.push(!loose && !some && (say.has('want') || say.has('more') || goods.length > 1) ? { do: say.has('more') ? 'more' : 'want', good: id, qty: 1 } : { do: 'topic', good: id, ...((some || say.has('want') || say.has('more')) && { much: true }) });
    }
  }
  /** A word nobody knows, right beside an amount: a product this shop does not have. */
  function strangers() {
    const out = [];
    list.forEach((p, i) => {
      const vague = p.k !== 'unknown' && p.guess && [...p.is ?? []].every((s) => s === 'nod' || s === 'sigh') && p.kinds?.size > 0 && !p.kinds.has('unit'); // आम is a mango, and resembles the Tamil ஆம், "yes"
      if ((p.k !== 'unknown' && !vague) || words[p.at].text.length < (/^[a-z]/i.test(words[p.at].text) ? 3 : 2)) return;
      const back = list.slice(0, i).filter((x) => !kindsOnly(x, 'fill')); // "two kilos of mangoes"
      const alone = !goods.length, left = p.cut && !alone ? null : back.at(-1), right = list[i + 1]?.cut && !alone ? null : list[i + 1], after = list[i + 2]; // "mangoes, two kilos"
      const taken = back.at(-2)?.k !== 'good' || back.at(-3)?.k === 'amount'; // "half a kilo of tomatoes, two kilos of mangoes": the tomatoes have an amount already
      const item = !vague && (p.cut || i === 0) && right && !right.cut && (!after || after.cut) && (right.k === 'each' || (right.k === 'number' && goods.length > 0 && right.v <= 50)); // "a kilo of potatoes, carrots one kilo, beans four": the four belongs to the beans, though this shop has none. The test in a real shop found that
      if (item || (left?.k === 'amount' && taken) || (!vague && right?.k === 'amount' && !(after?.k === 'good' && !after.cut && list[i + 3]?.k !== 'amount'))) out.push(p);
    });
    return out;
  }
  /** "Write it on Ramu's account": the words nobody knows, right before the account. */
  function nameBefore(what) {
    const k = list.findIndex((p) => p.is?.has(what)), free = perhapsName, out = [];
    for (let i = k - 1; i >= 0 && (free(list[i]) || (!out.length && kindsOnly(list[i], 'fill'))); i--) if (free(list[i])) out.unshift(words[list[i].at].text);
    if (!out.length) for (let i = k + 1; i < list.length && out.length < 2; i++) if (free(list[i])) out.push(words[list[i].at].text);
    const english = /అకౌంట్|account/i.test(words[list[k]?.at]?.text ?? ''); // Fatima's, as a Telugu ear writes it: ఫాతిమాస్
    return bareName(out.join(' ').replace(/['’]s$/, '').replace(english ? /స్$/ : /$^/, '')) || null;
  }
}
/** "On Ramesh's account": the younger languages grow the 's onto the name, રમેશભાઈના, ബാലന്റെ, রমেশের. */
export function bareName(name) {
  const of = LANGUAGES[apart(name) ?? (alphabet(name) === 'hi' && 'mr')]?.of ?? {}; // रमेशच्या: no Hindi name ends like that
  for (const [end, own] of Object.entries(of)) { const bare = name.slice(0, -end.length); if (name.endsWith(end) && bare.length > 2 && !/[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0d4d]$/.test(bare)) return bare + own; } // મીના is a name, no મી
  return name;
}
/** "How much is it?" */
export const asks = (text, index) => /[?？]/.test(text) || pieces(split(text).words, index).some((p) => !p.guess && (p.is?.has('ask') || p.is?.has('many')));
/** A word that nobody knows, or one that only resembles a known word: రాధ is a name, రాదు is "no". */
const perhapsName = (p) => p.k === 'unknown' || Boolean(p.guess);
const kindsOnly = (p, kind) => p.kinds?.size > 0 && !p.is?.size && [...p.kinds].every((k) => k === kind);
