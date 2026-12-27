// The account book without a language model: who has paid something back, how much somebody owes, whose bill it is. A name is the
// one thing that no list of words can know. So it is found by its place, or because the book knows it already.

import { bareName, pieces, split } from './hear.js';
import { loose, sound } from './letters.js';

/** The word for "name", also "in the name of". */
const NAME = /^(?:పేరు|పేర|పేరుతో|పేరున|नाम|नाव|नावाने|नावावर|பேரு|பேர்|பெயர்|பேர்ல|பெயரில்|ಹೆಸರು|ಹೆಸರಲ್ಲಿ|ಹೆಸರಿಗೆ|ಹೆಸರಿನಲ್ಲಿ|പേര്|പേരിൽ|નામ|નામે|নাম|নামে|ਨਾਮ|ਨਾਂ|ନାଁ|ନାମ|ନାମରେ|name|name's)$/iu;
const WRITE = /^(?:రాయ|రాస|లిఖ|लिख|लिह|எழுத|ಬರೆ|ಬರ್ಕ|എഴുത|લખ|লিখ|লেখ|ਲਿਖ|ଲେଖ|writ|put)/iu, IS = /^(?:మీద|మీదే|పైన|పై|मे|में|पर|से|वर|ਤੇ|ਉੱਤੇ|પર|উপর|ଉପରେ|ಮೇಲೆ|മേൽ|of|in|under|है|आहे|છે|ਹੈ|ଅଟେ|is|my|the|मेरा|मेरी|माझं|माझे|మా|నా|எங்க|என்|ನನ್ನ|എന്റെ|મારું|আমার|ਮੇਰਾ|ମୋର)$/iu;
/** What a language hangs onto a name: सीताने, సీతకి, সীতার, സീതയുടെ. As it sounds, and without a last "a". */
const END = /^(?:n|ne|ni|nu|nun|no|k|ki|ku|kku|kki|ke|ko|l|s|si|se|sy|r|er|re|d|di|de|nte|inte|nt|int|nre|inre|nr|inr|yute|ute|yud|ud|e|ye|ge|ige|kke|in|inu|vuku|vukku|uku|ukku|nku|nkr|nkar|gari|gariki|garu|gar)$/;
const raw = (word) => loose(sound(word.replace(/['’]s$/, ''))).replace(/c/g, 's').replace(/nm|mm/g, 'm'), key = (word) => raw(word).replace(/m$/, 'n');
/** సీత and सीता end in a vowel, రమేష్ and रमेश do not: सीतान… is Sita, but Raman is not Ram. */
const open = (name) => { const last = [...name.trim()].at(-1); return /[aeiou]/i.test(last) || (/\p{M}/u.test(last) ? !/[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0bcd\u0c4d\u0ccd\u0d4d]/.test(last) : /[\u0b00-\u0d7f]/.test(last)); };
/** -> the one person of the account book who is named in these words, or null */
export function personIn(words, people) {
  const said = words.map((w) => key(w.text)), full = words.map((w) => raw(w.text)), bare = words.map((w) => key(bareName(w.text) || w.text)), found = people.filter((name) => {
    const parts = name.split(/\s+/).map(key); if (parts.join('').length < 3) return false;
    return said.some((_, i) => parts.every((p, k) => { const s = said[i + k]; if (!s) return false; if (s === p || bare[i + k] === p) return true; const stem = raw(name.split(/\s+/)[k]), long = full[i + k]; if (k < parts.length - 1 || !long.startsWith(stem)) return false; const rest = long.slice(stem.length); return END.test(rest) || (open(name) && rest === 'a') || (rest[0] === 'a' && (open(name) || rest.length > 2) && END.test(rest.slice(1))); })); // रमेशने is heard as rames-a-ne
  });
  return found.length === 1 ? found[0] : null; // two of the same name: nobody guesses
}

const AND = /^(?:and|మరియు|और|மற்றும்|ಮತ್ತು|പിന്നെ|आणि|અને|আর|এবং|ਅਤੇ|ਤੇ|ଓ|ଆଉ)$/iu;
/** "Sita has paid sixty, how much does Ramulamma owe?" -> its thoughts, one by one, or null if there is only one */
export function thoughts(text) {
  const { words, plain } = split(text), parts = []; let from = 0;
  for (const [i, w] of words.entries()) if (i > from && (w.cut || AND.test(w.text))) { parts.push([from, i]); from = AND.test(w.text) ? i + 1 : i; }
  parts.push([from, words.length]); const all = parts.filter(([a, b]) => b > a).map(([a, b]) => plain.slice(words[a].start, words[b]?.start ?? plain.length).replace(/[\s,;]+$/u, ''));
  return all.length > 1 && all.length < 5 ? all : null;
}

/** quiet: nobody buys. -> { do: 'back' | 'tell' | 'book', … } or null */
export function ledger(text, { people, buying, index }) {
  const { words, question } = split(text); if (words.length < 2 || words.length > 14) return null;
  const list = pieces(words, index), has = (kind) => list.some((p) => p.kinds?.has(kind) && !p.guess), sign = (s) => list.some((p) => p.is?.has(s) && !p.guess), much = sign('ask') || sign('many') || sign('owed'), goods = list.some((p) => p.k === 'good' && !p.guess), numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k) && !p.guess);
  if (goods) return null; const who = personIn(words, people);
  if (who && !numbers.length && (question || much) && (buying ? has('pending') || sign('many') || sign('khata') : !sign('total'))) return much || has('pending') ? { do: 'tell', about: 'book', name: who } : null;
  if (who && !buying && !question && numbers.length === 1 && !numbers[0].unit && (numbers[0].v ?? numbers[0].qty) >= 1 && (has('gave') || has('alone') || has('landed')) && !list.some((p, i) => p.is?.has('want') && !p.kinds?.has('gave') && !list[i + 1]?.kinds?.has('gave'))) return { do: 'back', name: who, rupees: numbers[0].v ?? numbers[0].qty };
  const at = words.findIndex((w) => NAME.test(w.text)); if (at < 0 || !buying || question || numbers.length) return null;
  if (!has('pending') && !sign('khata') && !words.some((w) => WRITE.test(w.text))) return null;
  const meant = new Map(list.map((p) => [p.at, p])), free = (i) => { const w = words[i], p = meant.get(i); return w && !IS.test(w.text) && !NAME.test(w.text) && !WRITE.test(w.text) && (!p || p.k === 'unknown' || p.guess); };
  const after = [], before = []; for (let i = at + 1; i < words.length && after.length < 2; i++) { if (free(i) && !(after.length && words[i].cut)) after.push(words[i].text); else if (after.length || !IS.test(words[i].text)) break; }
  for (let i = at - 1; i >= 0 && before.length < 2; i--) { if (!free(i)) { if (IS.test(words[i].text) && !before.length) continue; break; } before.unshift(words[i].text); if (words[i].cut) break; }
  const said = after.length ? after : words[at].cut ? [] : before; if (!said.length) return null;
  return { do: 'book', name: personIn(said.map((t) => ({ text: t })), people) ?? bareName(said.join(' ').replace(/['’]s$/, '')) };
}
