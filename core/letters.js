// One key for a word, whatever letters it is written in.
//
// The alphabets of India were built alike, and Unicode keeps the same sound at the same place in each of them. That
// matters here: speech recognition that listens in Telugu writes Hindi words in Telugu letters, ప్యాజ్ for प्याज. With
// one key for both, a single open ear is enough for a counter where people change the language in every sentence.

/** २, ২, ୨, ௨: every script has digits of its own, and all of them stand at the same place of their block. */
export const plainDigits = (text) => text.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (d) => String((d.charCodeAt(0) & 0x7f) - 0x66));

const BLOCKS = { hi: 0x0900, ta: 0x0b80, te: 0x0c00, kn: 0x0c80, ml: 0x0d00, bn: 0x0980, pa: 0x0a00, gu: 0x0a80, od: 0x0b00 };

const table = (text) => Object.fromEntries(text.trim().split(/\s+/).map((pair) => {
  const [place, letters] = pair.split(':');
  return [parseInt(place, 16), letters];
}));
const CONSONANTS = table(`15:k 16:kh 17:g 18:gh 19:n 1a:c 1b:ch 1c:j 1d:jh 1e:n 1f:T 20:Th 21:D 22:Dh 23:N 24:t 25:th
  26:d 27:dh 28:n 29:n 2a:p 2b:ph 2c:b 2d:bh 2e:m 2f:y 30:r 31:r 32:l 33:L 34:L 35:v 36:s 37:s 38:s 39:h 5f:y`);
const ENDS = { 'ൺ': 'N', 'ൻ': 'n', 'ർ': 'r', 'ൽ': 'l', 'ൾ': 'L', 'ൿ': 'k', 'ৎ': 't', 'ੰ': 'n', 'ୱ': 'v' }; // letters that never carry a vowel; each alphabet has a few of its own
const VOWELS = table('05:a 06:aa 07:i 08:ii 09:u 0a:uu 0b:ri 0d:e 0e:e 0f:e 10:ai 11:o 12:o 13:o 14:au');
const SIGNS = table('3e:aa 3f:i 40:ii 41:u 42:uu 43:ri 45:e 46:e 47:e 48:ai 49:o 4a:o 4b:o 4c:au');
const SILENT = 0x4d; // no vowel after this consonant

const blockOf = (code) => Object.values(BLOCKS).find((start) => code >= start && code < start + 0x80);
/** Dots under Hindi letters and invisible joiners change nothing. */
const clean = (word) => word.normalize('NFD').replace(/[\u093c\u09bc\u0a3c\u0a71\u0abc\u0b3c\u200b-\u200d\ufeff]/g, '').normalize('NFC').replace(/’/g, "'").replaceAll('റ്റ', 'ട്ട');

/** What was worked out for a word once is kept: the names of the goods and the everyday words come again and again. */
const once = (work, most = 20_000) => { const kept = new Map(); return (word) => { let it = kept.get(word); if (it === undefined) { if (kept.size >= most) kept.clear(); kept.set(word, it = work(word)); } return it; }; };
/** How a word sounds, in Latin letters. The short a at the end is left out: Hindi does not speak it. */
export const sound = once(spell);
function spell(word) {
  let out = '', waiting = false; // a consonant waits for its vowel
  const vowel = (v) => { if (waiting) out += 'a'; out += v; waiting = false; };
  if (/^[a-z'’]+$/i.test(word)) return word.replace(/’/g, "'").toLowerCase().replace(/ee/g, 'ii').replace(/oo/g, 'uu'); // typed in Latin letters
  for (const letter of clean(word)) {
    const code = letter.codePointAt(0), start = blockOf(code), place = code - start;
    if (ENDS[letter]) vowel(ENDS[letter]);
    else if (start === undefined) vowel(letter.toLowerCase());
    else if (CONSONANTS[place]) { if (waiting) out += 'a'; out += CONSONANTS[place]; waiting = true; }
    else if (SIGNS[place]) { out += SIGNS[place]; waiting = false; }
    else if (place === SILENT) waiting = false;
    else if (VOWELS[place]) vowel(VOWELS[place]);
    else if (place <= 0x02) vowel('n');
    else if (place >= 0x66 && place <= 0x6f) vowel(String(place - 0x66));
  }
  return out;
}

/** The same without what speech recognition and people who type often mix up: long and short, hard and soft, double. */
export const loose = once((heard) => heard.toLowerCase()
  .replace(/w/g, 'v').replace(/z/g, 'j').replace(/f/g, 'p')
  .replace(/ai(?=.)/g, 'e').replace(/au(?=.)/g, 'o').replace(/uv(?=[aeio])/g, 'u').replace(/([kgcjtdpbs])h/g, '$1').replace(/([a-z])\1+/g, '$1').replace(/(?<=.)a$/, ''));

/** "దో కిలో ప్యాజ్" -> "दो किलो प्याज": the words of one language, back in its own letters. */
export function rewrite(text, wanted) {
  const language = wanted === 'mr' ? 'hi' : wanted, to = BLOCKS[language]; // Marathi writes like Hindi
  if (!to) return text;
  const long = { 0x0e: 0x0f, 0x12: 0x13, 0x46: 0x47, 0x4a: 0x4b }; // Hindi writes no short e and o
  const hard = { 0x16: 0x15, 0x17: 0x15, 0x18: 0x15, 0x1b: 0x1a, 0x1d: 0x1c, 0x20: 0x1f, 0x21: 0x1f, 0x22: 0x1f, 0x25: 0x24, 0x26: 0x24, 0x27: 0x24, 0x2b: 0x2a, 0x2c: 0x2a, 0x2d: 0x2a, 0x0b: 0x07, 0x43: 0x3f, 0x03: null }; // Tamil writes one letter for k and g, for t and d, for p and b
  const nose = (next) => { const p = next === undefined ? 0 : next.codePointAt(0) - blockOf(next.codePointAt(0)); return p >= 0x15 && p <= 0x18 ? 'ங்' : p >= 0x1a && p <= 0x1d ? 'ஞ்' : p >= 0x1f && p <= 0x22 ? 'ண்' : p >= 0x24 && p <= 0x27 ? 'ந்' : 'ம்'; };
  const letters = [...text.normalize('NFC')].map((letter, i, all) => {
    const code = letter.codePointAt(0), start = blockOf(code);
    if (start === undefined || start === to || code === start + 0x64) return letter;
    const place = code - start;
    if (language === 'ta' && place === 0x02) return nose(all[i + 1]);
    if (language === 'ta' && place in hard) return hard[place] === null ? '' : String.fromCodePoint(to + hard[place]);
    return String.fromCodePoint(to + (language === 'hi' ? long[place] ?? place : place));
  }).join('');
  return language === 'hi' ? letters.replace(/\u094d(?=[\s.,!?]|$)/g, '') : letters;
}

/** The alphabet of most of its letters, or null. */
export const alphabet = once(script);
function script(text) {
  const count = {};
  for (const letter of text) {
    const code = letter.codePointAt(0), name = Object.keys(BLOCKS).find((k) => code >= BLOCKS[k] && code < BLOCKS[k] + 0x80);
    if (name) count[name] = (count[name] ?? 0) + 1; else if (/[a-z]/i.test(letter)) count.en = (count.en ?? 0) + 1;
  }
  return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
