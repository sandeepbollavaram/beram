// An order by phone. A voice agent (Sarvam Voice Agents, see phone/) answers the call and passes on what the caller wants,
// in the caller's own words. It knows no price: the rules of this shop read the words, as they do at the counter, and the
// agent only reads out what comes back.
//
//   POST /order  Authorization: Bearer <key of the shop>  { said, name, sure }
//   -> { lines: [{ name, amount, rupees }], total, missing: ["…"], short: ["…"], say: "2 kilos tomato 80, … 115 rupees in total.", noted }
//   A sample shop takes orders without a key: POST /order?shop=<its name>
//   sure: false   only asks what it would cost.  true: write it down

import { amount, sum } from '../core/bill.js';
import { amountOf, nameOf, say } from '../core/say.js';
import { apply, buying, quiet, shelfOf } from '../core/shop.js';
import { tongue } from '../core/tongue.js';
import { think } from './mind.js';

const TAKES = new Set(['want', 'more', 'only', 'worth', 'drop']);

export async function order(id, { said, name = null, sure = false } = {}, { rooms, desk, service = null }) {
  const shop = rooms.look(id), text = typeof said === 'string' ? said.trim().slice(0, 400) : ''; if (!shop || !text) return { trouble: 'What does the caller want? { said: "two kilos of tomatoes" }' };
  const empty = quiet(shop), { facts, strange } = await think(text, empty, { service, by: 'customer' }), language = tongue(text, shelfOf(shop)) ?? shop.language;
  const { bill } = apply(empty, { n: empty.n + 1, at: 0, facts: facts.filter((f) => TAKES.has(f.do)) }), goods = shelfOf(shop).goods, called = (l) => nameOf(goods.get(l.good), language);
  const lines = bill.lines.filter((l) => l.qty > 0 && l.price > 0), total = sum({ lines }), who = typeof name === 'string' && name.trim() ? name.trim().slice(0, 40) : null;
  if (sure === true && lines.length) { const { text: aloud, language: l } = await desk.press(id, [{ do: 'order', ...(who && { name: who }), lines: lines.map(({ good, qty, price }) => ({ good, qty, price })) }], { by: 'phone' }); if (aloud && !buying(shop)) rooms.speak(id, aloud, l, true); } // nobody is interrupted by it
  return {
    lines: lines.map((l) => ({ name: called(l), amount: amountOf(l.qty, goods.get(l.good).unit, language), rupees: amount(l) })), total, missing: strange.slice(0, 5), short: lines.filter((l) => goods.get(l.good).stock < l.qty).map(called),
    say: lines.length ? `${lines.map((l) => `${amountOf(l.qty, goods.get(l.good).unit, language)} ${called(l)} ${amount(l)}`).join(', ')}. ${say({ act: 'total', sum: total }, language, 0)}` : '', noted: sure === true && lines.length > 0,
  };
}
