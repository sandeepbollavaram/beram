// "He gave the money." "Cash came." Every bill waits for these words, so the rules know them and nobody waits for a model.
// Only what has happened counts: no question, no promise, not "yesterday", and no sum smaller than the bill.

import { total } from './bill.js';
import { moment, shelfOf } from './shop.js';
import { pieces, split } from './hear.js';

const LONGEST = 8; // words. What is longer says something else as well

/** -> { do: 'paid', how: 'cash' | 'phone', landed } or null. `landed`: "it has arrived" is what the owner says, "I have sent it" is what the customer says. */
export function paid(text, shop) {
  const { bill } = shop;
  if (!bill.lines.length || bill.status === 'paid') return null;
  const { words, question } = split(text), list = pieces(words, shelfOf(shop).index);
  const kinds = new Set(list.flatMap((p) => [...(p.kinds ?? [])])), signs = new Set(list.flatMap((p) => [...(p.is ?? [])]));
  if (question || !words.length || words.length > LONGEST || kinds.has('pending') || signs.has('khata') || list.some((p) => p.k === 'good')) return null;
  const all = total(bill), numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k)).map((p) => p.v ?? p.qty);
  if (numbers.some((n) => n < all)) return null; // forty for a bill of eighty
  const wired = kinds.has('wired'), phone = signs.has('phone') || wired, cash = kinds.has('cash'), money = kinds.has('money') || cash || phone || kinds.has('joined') || numbers.length === 1;
  const gave = kinds.has('gave') || kinds.has('joined'), landed = kinds.has('landed'), moved = landed || kinds.has('sent') || (wired && bill.status === 'paying');
  const here = cash && !gave && !moved && moment(shop).total > 0 && list.every((p) => p.k !== 'unknown') && !signs.has('ask'); // "here, cash"
  const back = moment(shop).total > 0 && numbers.length === 1 && numbers[0] > all && words.some((w) => /^(చిల్లర|छुट्ट|சில்லறை|change)/i.test(w.text)); // "here is a hundred and twenty, the change please"
  if (!(kinds.has('alone') || here || back || (money && (gave || moved)))) return null;
  return { do: 'paid', how: phone ? 'phone' : cash || !shop.upi ? 'cash' : moved ? 'phone' : bill.way ?? 'cash', ...(landed && !cash && { landed }) };
}
