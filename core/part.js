// "Sixty by UPI, the rest on Ramesh's account." One bill, paid in two halves: some now, the rest goes into the account book.
// Without this the whole bill went into the book. Three things have to be there: a number smaller than the bill, "the rest",
// and a sign that the rest waits: the account book, credit, tomorrow. "Here is five hundred, give me the rest" is change.

import { total } from './bill.js';
import { hear, pieces, split } from './hear.js';
import { personIn } from './ledger.js';
import { moment, shelfOf } from './shop.js';

const REST = /^(?:మిగతా\S*|మిగిలిన\S*|మిగిలింది|మిగిలేది|బాకీ\S*|बाकी|बाक़ी|बचा|बचे|மீதி\S*|மிச்ச\S*|பாக்கி\S*|ಉಳಿದ\S*|ಉಳಿಕೆ|ಬಾಕಿ\S*|ബാക്കി\S*|उरले\S*|राहिले\S*|બાકી\S*|বাকি\S*|ਬਾਕੀ|ਰਹਿੰਦੇ|ବାକି\S*|rest|remaining|remainder|balance)$/iu;
const LATER = /^(?:రేపు|తర్వాత|తరువాత|ఎల్లుండి|कल|परसों|बाद|நாளைக்கு|நாளை|அப்புறம்|பிறகு|ನಾಳೆ|ಆಮೇಲೆ|ನಂತರ|നാളെ|പിന്നെ|പിന്നീട്|उद्या|नंतर|કાલે|પછી|কাল|কালকে|পরে|ਕੱਲ੍ਹ|ਕੱਲ|ਬਾਅਦ|କାଲି|ପରେ|tomorrow|later|afterwards|next)$/iu;

/** -> { do: 'part', rupees, how, name } or null. how and name are missing if nobody has said them. */
export function part(text, shop) {
  const { bill } = shop; if (!bill.lines.length || bill.status === 'paid') return null;
  const { words, question, plain } = split(text), at = words.findIndex((w) => REST.test(w.text)); if (at < 0 || question || words.length > 16) return null;
  const who = personIn(words, Object.keys(shop.book)), shelf = shelfOf(shop), list = pieces(words, shelf.index), sign = (s) => list.some((p) => p.is?.has(s) && !p.guess), kind = (k) => list.some((p) => p.kinds?.has(k) && !p.guess), numbers = list.filter((p) => ['number', 'price', 'amount'].includes(p.k) && !p.guess && !p.unit);
  if (numbers.length !== 1 || list.some((p) => p.k === 'good' && !p.guess) || !(sign('khata') || who || words.some((w) => LATER.test(w.text)))) return null;
  const rupees = numbers[0].v ?? numbers[0].qty; if (!(rupees >= 1 && rupees < total(bill))) return null;
  const how = sign('phone') || sign('code') ? 'phone' : kind('cash') ? 'cash' : null, tail = words[at + 1] ? plain.slice(words[at + 1].start) : '';
  const name = who ?? (tail && hear(tail, moment(shop), shelf).facts.find((f) => f.do === 'book')?.name) ?? null;
  return { do: 'part', rupees, ...(how && { how }), ...(name && { name }) };
}
