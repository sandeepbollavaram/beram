// Turns the word lists of all languages, and the goods of one shop, into something a spoken word can be looked up in.
import te from './words/te.js';
import hi from './words/hi.js';
import ta from './words/ta.js';
import en from './words/en.js';
import { loose, sound } from './letters.js';

export const LANGUAGES = { te, hi, ta, en };
const list = (text = '') => text.trim().split(/\s+/).filter(Boolean);

const exact = new Map(), soft = new Map(), stems = [], pairs = new Map();
function learn(word, meaning) {
  if (word.includes('_')) { // two words that belong together
    const key = word.replace('*', '').split('_').map((w) => loose(sound(w))).join(' ');
    pairs.set(key, [...(pairs.get(key) ?? []), meaning]);
    pairs.set(key.replace(' ', ''), [...(pairs.get(key.replace(' ', '')) ?? []), meaning]);
    return;
  }
  if (word.endsWith('*')) { stems.push([sound(word.slice(0, -1)), meaning]); return; }
  for (const [map, key] of [[exact, sound(word)], [soft, loose(sound(word))]]) map.set(key, [...(map.get(key) ?? []), meaning]);
}
for (const l of Object.values(LANGUAGES)) {
  const is = (k, more) => ({ k, language: l.code, ...more });
  for (const [word, v] of Object.entries(l.numbers)) learn(word, is('number', { v }));
  for (const [word, v] of Object.entries(l.hundreds)) learn(word, is('hundred', { v }));
  for (const [word, v] of Object.entries(l.thousands)) learn(word, is('thousand', { v }));
  for (const [word, v] of Object.entries(l.parts)) learn(word, is('part', { v }));
  for (const [word, v] of Object.entries(l.shifts ?? {})) learn(word, is('shift', { v }));
  for (const [unit, words] of Object.entries(l.units)) for (const word of list(words)) {
    learn(word, is('unit', { unit }));
    if (l.half) learn(word + l.half, is('amount', { unit, qty: 1.5 })); // కిలోన్నర
    for (const [part, qty] of Object.entries(l.parts)) if (qty < 1 && unit === 'kg') learn(part + word, is('amount', { unit, qty })); // అరకిలో
  }
  for (const [s, words] of Object.entries(l.signs)) for (const word of list(words)) learn(word, is('sign', { s }));
  for (const k of ['money', 'cash', 'gave', 'joined', 'pending', 'alone', 'fill']) for (const word of list(l[k])) learn(word, is(k));
  for (const word of list(l.came)) learn(word, is('landed')); // money that has arrived
  if (l.both) learn(l.both, is('sign', { s: 'want' }));
}
const FOR = ['ki', 'ku', 'ke', 'kku', 'ukku', 'kki']; // నలభైకి: for forty

/** Everything one spoken word can mean. */
export function meanings(word) {
  const s = sound(word), l = loose(s);
  const english = /^[a-z']+$/i.test(word) && exact.get(s)?.filter((m) => m.language === 'en');
  if (english?.length) return english; // "ok" is no ఒక
  const found = [...(exact.get(s) ?? []), ...stems.filter(([stem]) => s.startsWith(stem)).map(([, m]) => m)];
  if (found.length) return found;
  const near = [...(soft.get(l) ?? []), ...stems.filter(([stem]) => stem.length > 3 && l.startsWith(loose(stem))).map(([, m]) => m)];
  if (near.length) return near;
  for (const end of FOR) {
    const bare = s.endsWith(end) && s.slice(0, -end.length), n = bare && (exact.get(bare) ?? exact.get(`${bare}u`) ?? soft.get(loose(bare)) ?? []).filter((m) => m.k === 'number' || m.k === 'hundred');
    if (n?.length) return n.map((m) => ({ ...m, price: true }));
  }
  return [];
}
/** Two words that mean one thing: "phone pe". */
export const together = (a, b) => pairs.get(`${loose(sound(a))} ${loose(sound(b))}`) ?? null;
export const oneWordPair = (word) => pairs.get(loose(sound(word))) ?? null;
export const isEnding = (word) => /^(ki|ku|ke|kku|ukku|lo|la|lu|ni|nu|men|mem)$/.test(loose(sound(word)));

// ---------- the goods of a shop ----------
const ENDINGS = new Set(Object.values(LANGUAGES).flatMap((l) => list(l.endings).map((e) => loose(sound(e)))).concat(''));
const trunk = (key) => key.replace(/[aeiou]+$/, ''); // the last vowel changes with the ending

export function goodsIndex(goods) {
  const names = [];
  for (const g of goods) for (const name of [...Object.values(g.names), ...(g.also ?? [])]) {
    const words = name.trim().split(/\s+/);
    names.push({ id: g.id, words: words.map((w) => loose(sound(w))), size: words.length });
  }
  return names.sort((a, b) => b.size - a.size || b.words.join('').length - a.words.join('').length);
}
function fits(spoken, name) {
  if (spoken === name) return 0;
  const stem = trunk(name);
  if (stem.length >= 3 && spoken.startsWith(stem)) { const rest = spoken.slice(stem.length).replace(/^[aeiou]+/, ''); if (ENDINGS.has(rest) || ENDINGS.has(spoken.slice(stem.length))) return 0; }
  const most = name.length >= 9 ? 2 : name.length >= 5 ? 1 : 0;
  return most && distance(spoken, name, most) <= most ? 1 : null;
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
/** The product that begins at word `at`. Two products with the same short name are both returned: "apples" -> which ones? */
export function goodAt(words, at, index) {
  const said = words.slice(at, at + 3).map((w) => loose(sound(w)));
  for (const slack of [0, 1]) {
    let best = null;
    for (const name of index) {
      if (best && name.size < best.size) break;
      if (name.size > said.length) continue;
      const marks = name.words.map((w, i) => fits(said[i], w));
      if (marks.some((m) => m === null || m > slack)) continue;
      if (slack && meanings(words[at]).length) continue; // a word that means something else is not misheard goods
      if (!best) best = { ids: [name.id], size: name.size }; else if (!best.ids.includes(name.id)) best.ids.push(name.id);
    }
    if (best) return best;
  }
  return null;
}
