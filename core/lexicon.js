// Turns the word lists of all languages, and the goods of one shop, into something a spoken word can be looked up in.
import te from './words/te.js';
import hi from './words/hi.js';
import ta from './words/ta.js';
import kn from './words/kn.js';
import ml from './words/ml.js';
import gu from './words/gu.js';
import bn from './words/bn.js';
import pa from './words/pa.js';
import od from './words/od.js';
import mr from './words/mr.js';
import en from './words/en.js';
import { alphabet, loose, sound } from './letters.js';

export const LANGUAGES = { te, hi, ta, kn, ml, gu, bn, pa, od, mr, en };
const list = (text = '') => text.trim().split(/\s+/).filter(Boolean);
/** What can come as well as money: a son, the bus, the rain. None of it is for sale. */
export const OTHERS = new Set(Object.values(LANGUAGES).flatMap((l) => list(l.others)));

/**
 * An open ear in a Telugu shop writes Hindi, Tamil and Kannada in Telugu letters, so these are looked up together. The
 * younger languages stand each behind its own letters: নুন is salt in Bengali, and must never touch the Telugu నూనె, which
 * is oil. If a word is not found there it may still be Hindi or English.
 */
const TOGETHER = new Set(['te', 'hi', 'ta', 'kn', 'en']), OWN_ONLY = new Set(['ml', 'bn', 'pa', 'gu', 'od']), LOANS = new Set(['hi', 'en']), MARATHI = new Set(['mr']);
export const apart = (word) => { const a = alphabet(word); return OWN_ONLY.has(a) ? a : null; };
const only = (found, may) => found?.filter((m) => may.has(m.language)) ?? [];
const exact = new Map(), soft = new Map(), hard = new Map(), stems = [], hardStems = [], pairs = new Map();
/** Tamil has one letter for g and k, for d and t: a Telugu ear writes குடுத்தாரு as గుద్దుత్తారు. */
const harden = (key) => key.replace(/r/g, 'l').replace(/g/g, 'k').replace(/d/g, 't').replace(/b/g, 'p').replace(/j/g, 'c');
const COUNTING = new Set(['number', 'hundred', 'thousand', 'part', 'shift']);
function learn(word, what) {
  const meaning = { ...what, from: word };
  if (word.includes('_')) { // two words that belong together
    const key = word.replace('*', '').split('_').map((w) => loose(sound(w))).join(' ');
    pairs.set(key, [...(pairs.get(key) ?? []), meaning]);
    pairs.set(key.replace(' ', ''), [...(pairs.get(key.replace(' ', '')) ?? []), meaning]);
    return;
  }
  if (word.endsWith('*')) { stems.push([sound(word.slice(0, -1)), meaning]); const h = harden(loose(sound(word.slice(0, -1)))); if (meaning.language === 'ta' && h.length > 3) hardStems.push([h, meaning]); return; }
  for (const [map, key] of [[exact, sound(word)], [soft, loose(sound(word))], ...(meaning.language === 'ta' ? [[hard, harden(loose(sound(word)))]] : [])]) map.set(key, [...(map.get(key) ?? []), meaning]);
}
for (const l of Object.values(LANGUAGES)) {
  const is = (k, more) => ({ k, language: l.code, ...more });
  const written = (word) => (l.code === 'ml' && word.endsWith('്') ? [word, `${word.slice(0, -1)}ു`] : [word]); // നൂറ് and നൂറു are the same hundred
  for (const [word, v] of Object.entries(l.numbers)) for (const w of written(word)) if (w === word || (v > 1 && !(w in l.numbers))) learn(w, is('number', { v })); /* but ഒന്നു is "just" */
  for (const [word, v] of Object.entries(l.prices ?? {})) learn(word, is('number', { v, price: true })); // ಮೂವತ್ತೆಂಟಕ್ಕೆ: for thirty-eight
  for (const [word, v] of Object.entries(l.hundreds)) for (const w of written(word)) if (w === word || !(w in l.hundreds)) learn(w, is('hundred', { v }));
  // दीडशे, દોઢસો: one and a half hundred, in one word. साडेतीनशे: three and a half
  const ones = Object.entries(l.numbers).filter(([, v]) => v >= 2 && v <= 9 && Number.isInteger(v));
  const grown = (word, v) => { learn(word, is('number', { v })); for (const end of list(l.ends)) learn(word + end, is('number', { v, price: true })); }; // दीडशेला: for a hundred and fifty
  for (const hundred of list(l.glue)) { for (const [word, v] of Object.entries(l.parts)) if (v > 1) grown(word + hundred, v * 100); for (const [half, v] of Object.entries(l.shifts ?? {})) { if (v === 0.25) grown(half + hundred, 125); for (const [word, n] of ones) grown(half + word + hundred, (n + v) * 100); } }
  for (const [word, v] of Object.entries(l.thousands)) learn(word, is('thousand', { v }));
  for (const [word, v] of Object.entries(l.parts)) learn(word, is('part', { v }));
  for (const [word, v] of Object.entries(l.shifts ?? {})) learn(word, is('shift', { v }));
  for (const [unit, words] of Object.entries(l.units)) for (const word of list(words)) {
    learn(word, is('unit', { unit }));
    if (l.quarter && unit === 'kg') learn(`${l.quarter}_${word}`, is('amount', { unit, qty: 0.25 })); // ਪਾ ਕਿਲੋ. Alone the word means "put"
    if (l.half) learn(word + l.half, is('amount', { unit, qty: 1.5 })); // కిలోన్నర
    for (const [part, qty] of Object.entries(l.parts)) if (qty < 1 && unit === 'kg') learn(part + word, is('amount', { unit, qty })); // అరకిలో
  }
  for (const [s, words] of Object.entries(l.signs)) for (const word of list(words)) { learn(word, is('sign', { s })); if (/ाओ$/.test(word)) learn(word.replace(/ाओ$/, 'ावु'), is('sign', { s })); } // a Telugu ear hears जाओ as జావు
  for (const k of ['money', 'cash', 'gave', 'joined', 'pending', 'alone', 'fill', 'took']) for (const word of list(l[k])) learn(word, is(k));
  for (const word of list(l.door)) learn(word, is('sign', { s: 'door' })); // house number twelve, the second street: a number that is a name
  for (const word of list(l.came)) learn(word, is('landed')); // money that has arrived, says the owner
  for (const word of list(l.wired)) learn(word, is('wired')); // sent through the phone, nothing else can be meant
  for (const word of list(l.sent)) learn(word, is('sent')); // or was sent, says the customer
  if (l.both) learn(l.both, is('sign', { s: 'want' }));
}
const FOR = ['ki', 'ku', 'ke', 'kku', 'ukku', 'kki', 'nnu', 'nnaa']; // నలభైకి: for forty; முப்பத்தெட்டுன்னு: "to thirty-eight"
const ENGLISH = new Set('about after again all already also always am an any around as back bad because been before best better big both but by come could day did does down each else even every few first from fresh get go going gone good got had has have he her him his home how if in into it just know last later let like little long made many me more most mr mrs need never new next nice night no now of off old on once only or our out over own pack people put quite really right said same say see she should since small so some still such sure tell than thank thanks that the their them then there these they thing think this those through till time to today together tomorrow too try two under until up us use very want was way we week well went were what when where which while who why will with without work would year yes yet you your'.split(' '));

// നൂറ്റി and അമ്പത് grow together to നൂറ്റമ്പത്, ನೂರ and ಐವತ್ತು to ನೂರೈವತ್ತು. Such a word is taken apart when it is heard: to learn them all takes half a second.
const JOIN = {
  ml: { end: /(റ്റ)ി$/, glide: 'യ', vowels: { 'അ': '', 'ആ': 'ാ', 'ഇ': 'ി', 'എ': 'െ', 'ഏ': 'േ', 'ഒ': 'ൊ' } }, kn: { end: /(ರ)$/, vowels: { 'ಅ': '', 'ಆ': 'ಾ', 'ಇ': 'ಿ', 'ಎ': 'ೆ', 'ಏ': 'ೇ', 'ಐ': 'ೈ', 'ಒ': 'ೊ' } },
  ta: { end: /(த்த|ற்ற)ி$/, glide: 'ய', vowels: { 'அ': '', 'ஆ': 'ா', 'இ': 'ி', 'எ': 'ெ', 'ஏ': 'ே', 'ஐ': 'ை', 'ஒ': 'ொ' } }, te: { end: /(నూట)$/, vowels: { 'అ': '', 'ఆ': 'ా', 'ఇ': 'ి', 'ఎ': 'ె', 'ఏ': 'ే', 'ఐ': 'ై', 'ఒ': 'ొ' } },
};
const STEMS = Object.entries(JOIN).flatMap(([l, { end, glide, vowels }]) => { const back = Object.fromEntries(Object.entries(vowels).filter(([, sign]) => sign).map(([vowel, sign]) => [sign, vowel])), [a] = Object.keys(vowels); return Object.entries(LANGUAGES[l].hundreds).filter(([stem, v]) => v < 1000 && end.test(stem)).map(([stem, v]) => ({ stem, v, short: stem.replace(end, '$1'), glide, back, a })); });
function grown(word, at) {
  for (const { stem, v, short, glide, back, a } of STEMS) {
    const rest = []; if (word.length > stem.length + 2 && word.startsWith(stem)) { const tail = word.slice(stem.length); rest.push(tail); if (glide && tail.startsWith(glide)) rest.push(back[tail[1]] ? back[tail[1]] + tail.slice(2) : a + tail.slice(1)); }
    if (word.length > short.length + 2 && word.startsWith(short)) { const tail = word.slice(short.length); rest.push(back[tail[0]] ? back[tail[0]] + tail.slice(1) : a + tail); }
    for (const x of rest) { const n = meanings(x, at).find((m) => m.k === 'number' && !m.guess && m.v >= 1 && m.v < 100); if (n) return [{ ...n, v: v + n.v }]; }
  }
  return null;
}
/**
 * Everything one spoken word can mean. `guess`: only if it was heard or written a little differently, as రాధ (a name) and
 * రాదు (no). at: the language of the shop. It matters for Hindi and Marathi, which share their letters: the shop's own
 * language is asked first, and the other one only about words that it does not know.
 */
export function meanings(word, at = null) {
  const whole = grown(word, at); if (whole) return whole;
  const own = apart(word), sure = (m) => !m.guess;
  if (!own) {
    if (alphabet(word) !== 'hi') return means(word, TOGETHER); const [here, there] = at === 'mr' ? [MARATHI, TOGETHER] : [TOGETHER, MARATHI], first = means(word, here);
    if (first.some(sure)) return first; const second = means(word, there).filter(sure); return second.length ? second : first;
  }
  const mine = new Set([own]); let found = means(word, mine);
  if (!found.some(sure)) for (const end of list(LANGUAGES[own]?.peel)) if (word.endsWith(end) && word.length > end.length + 2) { const bare = means(word.slice(0, -end.length), mine).filter((m) => sure(m) && m.k !== 'number'); if (bare.length) { found = bare; break; } } // স্ক্যানারটা: the scanner
  return found.length ? found : means(word, LOANS).filter(sure);
}
function means(word, may) {
  const s = sound(word), l = loose(s);
  const english = /^[a-z']+$/i.test(word) && exact.get(s)?.filter((m) => m.language === 'en');
  if (english?.length) return english; // "ok" is no ఒక
  const found = only([...(exact.get(s) ?? []), ...stems.filter(([stem]) => s.startsWith(stem) && s[stem.length] !== 'h').map(([, m]) => m)], may);
  if (found.length) { const home = found.filter((m) => m.language === alphabet(word)), mine = home.length ? home : found, said = mine.some((m) => m.from === word && !COUNTING.has(m.k)); return said ? mine.filter((m) => m.from === word || !COUNTING.has(m.k)) : mine; } // சார் is "sir" in Tamil letters, and only by chance a Hindi four. ആര് is "who", and only sounds like ആറ്, six
  if (may === TOGETHER) for (const end of FOR) { // before anything that is only similar: ఎనిమిదికి is "for eight", not ఎన్ని
    const bare = s.endsWith(end) && s.slice(0, -end.length), n = bare && [exact.get(bare), exact.get(`${bare}u`), soft.get(loose(bare))].map((x) => only(x, may)).find((x) => x.length)?.filter((m) => m.k === 'number' || m.k === 'hundred');
    if (n?.length) return n.map((m) => ({ ...m, price: true, guess: undefined }));
  }
  const m = /n$/.test(l) && !only(soft.get(l), may).length && only(soft.get(`${l.slice(0, -1)}m`), may).filter((x) => x.k === 'sign'); if (m?.length) return m.map((x) => ({ ...x, guess: true })); // போதும், heard as పోథుం. Kiran is no gram
  const near = only([...(soft.get(l) ?? []), ...stems.filter(([stem]) => stem.length > 3 && l.startsWith(loose(stem))).map(([, m]) => m)], may);
  if (near.length) { const home = near.filter((m) => m.language === alphabet(word)); return (home.length ? home : near).map((m) => ({ ...m, guess: true })); }
  for (const bare of [/yaa$/.test(s) && s.slice(0, -3), /aa$/.test(s) && `${s.slice(0, -2)}u`]) { const n = bare && only(exact.get(bare), may).filter((m) => m.k === 'number' || m.k === 'hundred'); if (n?.length) return n; } // పదిహేనా: "fifteen?"
  if (may !== TOGETHER || !['te', 'ta'].includes(alphabet(word))) return []; const h = harden(l); return h.length > 3 ? [...(hard.get(h) ?? []), ...hardStems.filter(([stem]) => h.startsWith(stem)).map(([, m]) => m)].map((m) => ({ ...m, guess: true })) : []; // in Kannada, ಬಿಲ್ಲಿಂದ is "from the bill" and no Tamil "print"
}
/** Is this word on the English list? */
export const isEnglish = (word) => Boolean(exact.get(sound(word))?.some((m) => m.language === 'en')) || ENGLISH.has(word.toLowerCase());
/** What a word of an English sentence means: nothing else than in English. */
export const plainEnglish = (word) => { const found = exact.get(sound(word))?.filter((m) => m.language === 'en') ?? []; return found.length ? found : ENGLISH.has(word.toLowerCase()) ? [{ k: 'fill', language: 'en' }] : []; };
/** Two words that mean one thing: "phone pe". */
const paired = (key, word, at) => {
  const own = apart(word), hindi = !own && alphabet(word) === 'hi';
  for (const may of own ? [new Set([own])] : !hindi ? [TOGETHER] : at === 'mr' ? [MARATHI, TOGETHER] : [TOGETHER, MARATHI]) { const found = only(pairs.get(key), may); if (found.length) return found; } return null;
};
export function together(a, b, at) {
  const key = (x) => `${loose(sound(a))} ${loose(sound(x))}`, found = paired(key(b), a, at); if (found) return found;
  for (const end of list(LANGUAGES[apart(a)]?.peel)) if (b.endsWith(end) && b.length > end.length + 2) { const bare = paired(key(b.slice(0, -end.length)), a, at); if (bare) return bare; } // બાજુની દુકાનમાં: in the shop next door
  return null;
}
export const oneWordPair = (word, at) => paired(loose(sound(word)), word, at);
const AFTER = { ml: /^(n|in|inu|nu|kk)$/, bn: /^(e|te|ye|y|ay)$/, pa: /^(c|vic|nun|cu)$/, gu: /^(man|ma|e|nun|na)$/, od: /^(re|ku|ro)$/ }; // 38ന്, 38-এ, 38માં: for thirty-eight
export const isEnding = (word) => (AFTER[apart(word)] ?? /^(ki|ku|ke|kku|ukku|lo|la|lu|ni|nu|men|mem)$/).test(loose(sound(word)));

// ---------- the goods of a shop ----------
const endings = (l) => list(l.endings).map((e) => loose(sound(e))), ENDINGS = new Set(Object.values(LANGUAGES).filter((l) => TOGETHER.has(l.code)).flatMap(endings).concat('')), YOUNG = Object.fromEntries([...OWN_ONLY].filter((l) => LANGUAGES[l]).map((l) => [l, new Set(endings(LANGUAGES[l]).concat(''))])), long = (l) => endings(l).filter((e) => e.length > 1), OWN = { te: new Set(long(te)), ta: new Set(long(ta)), kn: new Set(long(kn)), en: new Set(['s']), hi: new Set() };
const trunk = (key) => key.replace(/[aeiou]+$/, ''); // the last vowel changes with the ending

const MARATHI_ENDINGS = new Set(endings(LANGUAGES.mr).concat('', ...ENDINGS));
/** at: the language of the shop. Marathi names count only there: मीठ is salt, but मीठा is something sweet in Hindi. */
export function goodsIndex(goods, at = null) {
  const names = [];
  for (const g of goods) for (const name of [...Object.entries(g.names).filter(([l]) => l !== 'mr' || at === 'mr').map(([, n]) => n), ...(g.also ?? [])]) {
    const words = name.trim().split(/\s+/), theirs = at === 'mr' && alphabet(name) === 'hi' ? MARATHI_ENDINGS : null; // कांद्याचं: of the onion
    const one = { id: g.id, words: words.map((w) => loose(sound(w))), full: words.map((w) => sound(w)), size: words.length, own: OWN[alphabet(name)] ?? YOUNG[apart(name)] ?? ENDINGS, ends: theirs ?? YOUNG[apart(name)] ?? ENDINGS, letters: alphabet(name) }; names.push(one); if (alphabet(name) === 'ta') {
      names.push({ ...one, words: one.words.map(harden), hard: true });
      const bent = words.at(-1).replace(/ம்$/, 'த்து'); if (bent !== words.at(-1)) { const its = [...one.words.slice(0, -1), loose(sound(bent))]; names.push({ ...one, words: its }, { ...one, words: its.map(harden), hard: true }); } // வெங்காயத்துக்கு: for the onion
    }
    if (one.letters === 'gu' && /ં$/.test(name)) names.push({ ...one, words: [...one.words.slice(0, -1), loose(sound(words.at(-1).slice(0, -1)))], full: [...one.full.slice(0, -1), sound(words.at(-1).slice(0, -1))] }); // ટામેટાં is as often written ટામેટા
    if (one.size > 1) names.push({ ...one, words: one.words.slice(-1), full: one.full.slice(-1), size: 1, part: true }); // Kashmiri apple: "apples"
  }
  return Object.assign(names.sort((a, b) => b.size - a.size || b.words.join('').length - a.words.join('').length), { at });
}
/** 0: this is the name, perhaps with an ending. 1: almost. null: no. Half of all vegetables end in కాయ, so that part says nothing. */
function fits(spoken, name, own, ENDINGS) {
  if (spoken === name) return 0;
  const stem = trunk(name), end = spoken.slice(stem.length), bare = end.replace(/^[aeiou]+/, '');
  if (stem.length > 3 && spoken.startsWith(stem) && (ENDINGS.has(bare) || ENDINGS.has(end))) return 0;
  if (stem.length === 3 && spoken.startsWith(stem) && (/^[aeiou]?$/.test(end) || own.has(end) || (bare && own.has(bare)))) return 0; // Kiran is not खीरा with an ending
  if (stem.length === 2 && name.length === 3 && spoken.startsWith(name) && spoken.length > 3 && own.has(spoken.slice(3))) return 0; // আলুর: of the potato
  const long = name.replace(/kay$/, '').length, most = long >= 8 ? 2 : long >= 6 ? 1 : 0; // કરે is "does", করব "will do", and neither is a bitter gourd
  return most && spoken[0] === name[0] && distance(spoken, name, most) <= most ? 1 : null;
}
/** How many letters differ, or more than `most`. */
export function distance(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
/** The product that begins at word `at`: by its name, by the last word of its name, or by something close to it. Two that fit are both returned: "apples" -> which ones? */
export function goodAt(words, at, index) { // the same three words are looked up many times while a sentence is understood
  const seen = index.seen ??= new Map(), key = words.slice(at, at + 3).join(' '); let found = seen.get(key); if (found === undefined) { if (seen.size > 4000) seen.clear(); seen.set(key, found = seek(words, at, index)); }
  return found && { ...found, ids: [...found.ids] };
}
function seek(words, at, index) {
  const said = words.slice(at, at + 3).map((w) => loose(sound(/[\u0980-\u09ff]{3}ও$/u.test(w) && !meanings(w, index.at).length ? w.slice(0, -1) : w))), /* লেবুও: lemons too */ mine = apart(words[at]), harder = mine ? [] : said.map(harden), may = (name) => (mine ? name.letters === mine || LOANS.has(name.letters) : !OWN_ONLY.has(name.letters));
  const own = alphabet(words[at]); // गुड़ is jaggery in Hindi letters, whatever గుడ్డు is in Telugu
  for (const [slack, part, hard] of [[0, false, false], [0, true, false], [1, false, false], [0, false, true]]) {
    let best = null;
    for (const name of index) {
      if (best && name.size < best.size) break; if (!may(name) || (mine && hard)) continue;
      if (name.size > said.length || Boolean(name.part) !== part || Boolean(name.hard) !== hard) continue;
      const marks = name.words.map((w, i) => (mine && name.letters !== mine ? (said[i] === w ? 0 : null) : fits((hard ? harder : said)[i], w, name.own, name.ends))); // a borrowed name fits exactly or not at all: ബിന്ദു is a woman, no भिंडी
      if (marks.some((m) => m === null || m > slack)) continue; if (slack && name.letters !== own && name.words.join('').length < 7) continue; // காலைல is "in the morning", and only almost करेला: a short name in other letters has to fit
      if ((slack || hard) && meanings(words[at], index.at).length) continue; // a word that means something else is not misheard goods
      if (!best) best = { ids: [name.id], size: name.size, guess: slack > 0 || hard, same: name.full.every((w, i) => sound(words[at + i]) === w), mine: new Set() }; else if (!best.ids.includes(name.id)) best.ids.push(name.id); if (name.letters === own) best.mine.add(name.id);
    }
    if (best) { const { mine: ours, ...it } = best; return it.ids.length > 1 && ours.size ? { ...it, ids: it.ids.filter((id) => ours.has(id)) } : it; }
  }
  return null;
}
