// What the owner brings to the shop besides words: the photo of a supplier's bill, and tomorrow's market list spoken into
// the phone. Nothing of it is written down by itself: the owner sees what was read, and says yes.

import { goodAt, LANGUAGES, meanings } from '../core/lexicon.js';
import { inUnit, split } from '../core/hear.js';
import { nameOf } from '../core/say.js';
import { shelfOf } from '../core/shop.js';

const number = (description) => ({ type: 'number', description }), string = (description) => ({ type: 'string', description });
const SCHEMA = { type: 'object', properties: { lines: { type: 'array', description: 'Every row of goods on the bill, in its order. Never totals, taxes, porter, freight or commission.', items: { type: 'object', properties: {
  name: string('The goods, exactly as printed or written, in its own letters, without the amount'), quantity: number('How much was delivered, only the number'), unit: string('The unit of the quantity as written: kg, g, bag, dozen, bunch, litre, packet, piece. Empty if there is none'),
  pack: number('If goods come in bags or boxes and the weight of one bag is written: how many kg are in one'), rate: number('Price of one unit'), amount: number('Price of the whole row'),
} } } } };
const plain = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Math.round(Number(n) * 1000) / 1000 : null);

/** One row of the paper -> { said, good, qty, unit, cost }. good: which product of the shop that is, or null: a new one. qty: null when it cannot be known */
export function row({ name, quantity, unit, pack, amount, rate }, shop) {
  const said = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 40), words = split(said).words.map((w) => w.text), { index, goods } = shelfOf(shop); let found = null;
  for (let i = 0; i < words.length && !found; i++) { const g = goodAt(words, i, index); if (g?.ids.length === 1) [found] = g.ids; }
  const good = found && goods.get(found), written = String(unit ?? '').trim(), known = written ? meanings(written.replace(/[.\s]+$/, ''), shop.language).find((m) => m.k === 'unit')?.unit ?? null : good?.unit ?? 'piece', many = plain(quantity);
  const inKg = plain(pack) ?? plain(/(\d+(?:\.\d+)?)\s*(?:kg|కిలో|किलो|கிலோ|ಕೆಜಿ)/i.exec(said)?.[1]); let qty = many, as = known;
  if (!known || (known === 'piece' && inKg)) { qty = many && inKg ? many * inKg : null; as = 'kg'; } // "2 bags": of how much?
  if (good && qty) { const own = inUnit(good, qty, as); qty = own > 0 && (as === good.unit || [as, good.unit].every((u) => ['kg', 'g'].includes(u)) || [as, good.unit].every((u) => ['piece', 'dozen'].includes(u))) ? own : null; } // bunches of tomatoes are no kilos
  return { said, good: found, qty: plain(qty), unit: good?.unit ?? as ?? 'kg', cost: plain(amount) ?? plain(plain(rate) * many) };
}
/** A photo -> the rows of goods on it */
export async function paper(photo, type, shop, service) {
  const { found } = await service.paper(photo, type, SCHEMA, LANGUAGES[shop.language].speech);
  return (found?.lines ?? []).slice(0, 60).map((l) => row(l ?? {}, shop)).filter((l) => l.said);
}

const RULES = 'A shopping list for the wholesale market, in the language and the letters of the speaker. One line for each item: the goods, then the amount in digits with its unit. No bullets, no numbering, no other words. If the speaker corrects an amount, keep only the last one.';
/** The voice of the owner -> the lines of a market list */
export async function list(sound, shop, service) {
  const { text } = await service.dictate(sound, LANGUAGES[shop.language].speech, RULES, shop.goods.map((g) => nameOf(g, shop.language)));
  return String(text ?? '').split(/\n|,|;/).map((l) => l.replace(/^\s*(?:[-•*]+|\d+[.)])\s+/, '').replace(/[.।]+$/, '').trim()).filter(Boolean).slice(0, 40);
}
