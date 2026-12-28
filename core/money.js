// "He gave the money." "Cash came." Every bill waits for these words, so the rules know them and nobody waits for a model.
// Only what has happened counts: no question, no promise, not "yesterday", and no sum smaller than the bill.

import { total } from './bill.js';
import { moment, shelfOf } from './shop.js';
import { pieces, split } from './hear.js';
import { OTHERS } from './lexicon.js';

/** The payment code stands on the screen. Now "it has come" and "done" can only be about the money. */
const shows = ({ bill, upi }) => bill.status === 'paying' && Boolean(upi), SHORT = 5; // words
/** Words that may stand next to it: about the money, or about nothing. Not a boy, a shop or the power. */
const QUIET = ['landed', 'sent', 'gave', 'joined', 'money', 'cash', 'wired', 'alone', 'fill'], SOFT = ['rupee', 'phone', 'code', 'nod', 'yes', 'sigh', 'give', 'total'], quiet = (p) => p.k !== 'unknown' && (QUIET.some((k) => p.kinds?.has(k)) || SOFT.some((s) => p.is?.has(s)) || ['number', 'price', 'amount'].includes(p.k));
const LONGEST = 8; // words. What is longer says something else as well

/** -> { do: 'paid', how: 'cash' | 'phone', landed } or null. `landed`: "it has arrived" is what the owner says, "I have sent it" is what the customer says. */
export function paid(text, shop) {
  const { bill } = shop;
  if (!bill.lines.length || bill.status === 'paid') return null;
  const { words, question } = split(text), list = pieces(words, shelfOf(shop).index);
  const kinds = new Set(list.flatMap((p) => [...(p.kinds ?? [])])), signs = new Set(list.flatMap((p) => [...(p.is ?? [])]));
  if (question || !words.length || words.length > LONGEST || kinds.has('pending') || signs.has('khata') || list.some((p) => p.k === 'good')) return null; if (words.some((w) => OTHERS.has(w.text.toLowerCase())) && !['money', 'cash', 'joined'].some((k) => kinds.has(k)) && !signs.has('phone')) return null; // "my son has paid" is said with the money, "my son has come" is not
  if (/(?:ता|ती|ते|ਦਾ|ਦੀ|ਦੇ) (?:हूँ|हूं|हैं|ਹਾਂ|ਹਨ)|(?:दूँ|दूं|ਦਿਆਂ)(?=[\s.,!?]|$)/u.test(text)) return null; // "I am going to pay" is not paid yet
  const all = total(bill), numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k)).map((p) => p.v ?? p.qty);
  if (numbers.some((n) => n < all)) return null; // forty for a bill of eighty
  const wired = kinds.has('wired'), phone = signs.has('phone') || wired, cash = kinds.has('cash'), money = kinds.has('money') || cash || phone || kinds.has('joined') || numbers.length === 1;
  const about = shows(shop) && words.length <= SHORT && list.every(quiet) && (kinds.has('landed') || kinds.has('sent'));
  const gave = kinds.has('gave') || kinds.has('joined'), landed = kinds.has('landed'), moved = landed || kinds.has('sent') || (wired && bill.status === 'paying');
  const here = cash && !gave && !moved && moment(shop).total > 0 && list.every((p) => p.k !== 'unknown') && !signs.has('ask'); // "here, cash"
  const back = moment(shop).total > 0 && numbers.length === 1 && numbers[0] > all && words.some((w) => /^(చిల్లర|छुट्ट|சில்லறை|change)/i.test(w.text)); // "here is a hundred and twenty, the change please"
  if (!(kinds.has('alone') || here || back || ((money || about) && (gave || moved)))) return null;
  return { do: 'paid', how: phone ? 'phone' : cash || !shop.upi ? 'cash' : moved || (kinds.has('alone') && shows(shop)) ? 'phone' : bill.way ?? 'cash', ...(landed && !cash && { landed }) };
}
/** "It has not come yet", while the code stands on the screen. */
export function unpaid(text, shop) {
  if (!shows(shop)) return false; const { words, question } = split(text), list = pieces(words, shelfOf(shop).index), has = (kind) => list.some((p) => p.kinds?.has(kind));
  return !question && words.length <= LONGEST && has('pending') && has('landed') && !list.some((p) => ['good', 'number', 'price', 'amount'].includes(p.k));
}
