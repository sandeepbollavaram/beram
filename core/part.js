// "Sixty by UPI, the rest on Ramesh's account." One bill, paid in two halves: some now, the rest goes into the account book.
// Without this the whole bill went into the book. Three things have to be there: a number smaller than the bill, "the rest",
// and a sign that the rest waits: the account book, credit, tomorrow. "Here is five hundred, give me the rest" is change.

import { total } from './bill.js';
import { hear, pieces, split } from './hear.js';
import { personIn } from './ledger.js';
import { moment, shelfOf } from './shop.js';

const REST = /^(?:మిగతా\S*|మిగిలిన\S*|మిగిలింది|మిగిలేది|బాకీ\S*|बाकी\S*|बाक़ी|बचा|बचे|மீதி\S*|மிச்ச\S*|பாக்கி\S*|ಉಳಿದ\S*|ಉಳಿಕೆ|ಬಾಕಿ\S*|ബാക്കി\S*|उरले\S*|राहिले\S*|બાકી\S*|বাকি\S*|ਬਾਕੀ|ਰਹਿੰਦੇ|ବାକି\S*|rest|remaining|remainder|balance)$/iu;
/** These can only mean "what is left of this bill". బాకీ and बाकी are also the word for a debt: "write the debt on Ramesh" is the whole bill. */
const ONLY = /^(?:మిగ\S*|बचे|बचा|மீதி\S*|மிச்ச\S*|ಉಳಿ\S*|उरले\S*|राहिले\S*|বাকিটা\S*|ਰਹਿੰਦੇ|rest|remaining|remainder|balance)$/iu;
const LATER = /^(?:రేపు|రేపి\S*|తర్వాత|తరువాత|ఎల్లుండి|कल|परसों|बाद|நாளைக்கு|நாளை|அப்புறம்|பிறகு|ನಾಳೆ|ಆಮೇಲೆ|ನಂತರ|നാളെ|പിന്നെ|പിന്നീട്|उद्या|नंतर|કાલે|પછી|কাল|কালকে|পরে|ਕੱਲ੍ਹ|ਕੱਲ|ਬਾਅਦ|କାଲି|ପରେ|tomorrow|later|afterwards|next)$/iu;

/** Which way of paying stands next to this number? "PhonePe … a hundred in cash" is cash. */
function wayOf(list, number) {
  const ways = list.filter((p) => !p.guess && (p.is?.has('phone') || p.kinds?.has('cash'))).sort((a, b) => Math.abs(a.at - number.at - 0.5) - Math.abs(b.at - number.at - 0.5)); return ways.length ? (ways[0].is?.has('phone') ? 'phone' : 'cash') : null;
}
/** Three rupees now, for a bill of 115? In a loud shop that was a hundred. Beram asks once; whoever says it again means it. */
const tiny = (rupees, all) => rupees < 10 && all >= 50;
/** "Half" is half of the bill, in whole rupees, and no fifty paise. */
const worth = (p, all) => { const n = p.v ?? p.qty; return n === 0.5 ? Math.round(all / 2) : n; };
/** "Sixty in cash, the rest by GPay", "fifty cash and sixty-five by UPI": nothing goes into the book. -> { do: 'part', rupees, how, rest } or null */
function mixed(words, list, numbers, at, all) {
  const way = (p) => (p.guess ? null : p.is?.has('phone') ? 'phone' : p.kinds?.has('cash') ? 'cash' : null), other = { phone: 'cash', cash: 'phone' }, value = (p) => worth(p, all);
  if (list.some((p) => p.is?.has('cannot') || p.kinds?.has('pending') && /^(?:లేదు|नहीं|नाही|இல்ல\S*|ಇಲ್ಲ|ഇല്ല|નથી|নেই|ਨਹੀਂ|ନାହିଁ|no|not)$/iu.test(words[p.at].text))) return null;
  const said = (from, to) => { const ways = new Set(list.filter((p) => p.at >= from && p.at < to).map(way).filter(Boolean)); return ways.size === 1 ? [...ways][0] : null; };
  if (at >= 0 && numbers.length > 0 && numbers.every((p) => value(p) === value(numbers[0])) && numbers[0].at < at) { const how = said(0, at), rest = said(at, words.length); if (!rest || how === rest || !(value(numbers[0]) < all)) return null; return tiny(value(numbers[0]), all) ? { do: 'half', how: how ?? other[rest], rest } : { do: 'part', rupees: value(numbers[0]), how: how ?? other[rest], rest }; }
  if (at >= 0 || numbers.length !== 2 || (Math.abs(value(numbers[0]) + value(numbers[1]) - all) > 0.005 && !numbers.every((p) => (p.v ?? p.qty) === 0.5))) return null; // two numbers that make up the bill
  const [a, b] = numbers, ways = list.filter(way); if (ways.length !== 2 || way(ways[0]) === way(ways[1])) return null; const first = ways[0]; // "fifty cash, sixty-five GPay" and "cash fifty, GPay sixty-five": in the same order
  return { do: 'part', rupees: value(a), how: way(first), rest: way(ways[1]) };
}
/** -> { do: 'part', rupees, how, name } or null. how and name are missing if nobody has said them. */
export function part(text, shop) {
  const { bill } = shop, asked = shop.asked === 'half' ? shop.half : null; if (!bill.lines.length || bill.status === 'paid') return null;
  const { words, question, plain } = split(text), at = words.findIndex((w) => REST.test(w.text)); if (words.length > 16) return null;
  const who = personIn(words, Object.keys(shop.book)), shelf = shelfOf(shop), list = pieces(words, shelf.index), sign = (s) => list.some((p) => p.is?.has(s) && !p.guess), kind = (k) => list.some((p) => p.kinds?.has(k) && !p.guess), numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k) && !p.guess && !p.unit);
  if (list.some((p) => p.k === 'good' && !p.guess)) return null; if (asked && numbers.length === 1 && at < 0 && !question) { const now = worth(numbers[0], total(bill)); return now >= 1 && now < total(bill) ? { do: 'part', ...asked, rupees: now, ...(wayOf(list, numbers[0]) && { how: wayOf(list, numbers[0]) }) } : null; } // "how much now?" "Sixty"
  const two = !sign('khata') && !who && !words.some((w) => LATER.test(w.text)) && mixed(words, list, numbers, at, total(bill)); if (two) return two; if (at < 0 || question) return null; // "shall I pay the rest by UPI?" is a yes; "the rest tomorrow?" is for the owner to answer
  if (list.some((p) => p.k === 'good' && !p.guess) || !(sign('khata') || who || words.some((w) => LATER.test(w.text)))) return null;
  const rupees = numbers.length && numbers.every((p) => worth(p, total(bill)) === worth(numbers[0], total(bill))) ? worth(numbers[0], total(bill)) : 0, lost = !(rupees >= 1 && rupees < total(bill)) || tiny(rupees, total(bill)); if (lost && !(sign('khata') || who)) return null;
  const how = (!lost && wayOf(list, numbers[0])) || (sign('phone') || sign('code') ? 'phone' : kind('cash') ? 'cash' : null), tail = words[at + 1] ? plain.slice(words[at + 1].start) : '';
  const name = who ?? (tail && hear(tail, moment(shop), shelf).facts.find((f) => f.do === 'book')?.name) ?? null;
  if (lost) return how || ONLY.test(words[at].text) ? { do: 'half', ...(how && { how }), ...(name && { name }) } : null; // the noise has swallowed the number: Beram asks, and never writes the whole bill into the book
  return { do: 'part', rupees, ...(how && { how }), ...(name && { name }) };
}
