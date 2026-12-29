// An order by phone. A voice agent (Sarvam Voice Agents, see phone/) answers the call and passes on what the caller wants,
// in the caller's own words. It knows no price: the rules of this shop read the words, as they do at the counter, and the
// agent only reads out what comes back.
//
//   POST /order  Authorization: Bearer <key of the shop>  { said, name, sure, caller }
//   -> { lines: [{ name, amount, rupees }], total, missing: ["…"], short: ["…"], say: "2 kilos tomato 80, … 115 rupees in total.", noted }
//   A sample shop takes orders without a key: POST /order?shop=<its name>
//   caller: the number that rings. Who calls from the page /call has none: there it is "box-" and the name of the box on the
//   counter of that visitor, and the order goes to that box
//   sure: false   only asks what it would cost.  true: write it down. That only happens if the caller has been told exactly
//   this price before: an agent that forgets to read out the new total gets noted: false, and the price to read out.

import { amount, sum, telOf } from '../core/bill.js';
import { amountOf, nameOf, say } from '../core/say.js';
import { apply, buying, markOf, quiet, shelfOf } from '../core/shop.js';
import { tongue } from '../core/tongue.js';
import { typed } from '../core/typed.js';
import { think } from './mind.js';

const HEARD = 15 * 60_000; // so long a price that was read out on the phone stands
const yes = (x) => x === true || /^(true|yes|1)$/i.test(String(x).trim()); // some send the word
const TAKES = new Set(['want', 'more', 'only', 'worth', 'drop']);

/** Which box on a counter has rung the shop? -> its name, or null: it was a real phone */
export const boxOf = (caller) => /^box-([\w-]{8,40})$/.exec(caller ?? '')?.[1] ?? null;

export async function order(id, { said, name = null, sure = false, caller = null } = {}, { rooms, desk, service = null, now = Date.now }) {
  const shop = rooms.look(id), text = typeof said === 'string' ? typed(said.trim().slice(0, 400), shop?.language) : ''; if (!shop || !text) return { trouble: 'What does the caller want? { said: "two kilos of tomatoes" }' };
  const empty = quiet(shop), { facts, strange } = await think(text, empty, { service, by: 'customer' }), language = tongue(text, shelfOf(shop)) ?? shop.language;
  const { bill } = apply(empty, { n: empty.n + 1, at: 0, facts: facts.filter((f) => TAKES.has(f.do)) }), goods = shelfOf(shop).goods, called = (l) => nameOf(goods.get(l.good), language);
  const lines = bill.lines.filter((l) => l.qty > 0 && l.price > 0), total = sum({ lines }), who = typeof name === 'string' && name.trim() ? name.trim().slice(0, 40) : null;
  const mark = markOf(lines), kept = lines.map(({ good, qty, price }) => ({ good, qty, price })), noted = yes(sure) && lines.length > 0 && (shop.quotes ?? []).some((q) => q.mark === mark && now() - q.at < HEARD);
  if (!noted && lines.length) await desk.press(id, [{ do: 'quote', lines: kept }], { by: 'phone' }); // in the journal, because the room of a shop falls asleep between two sentences of a call
  const tel = /^\+?\d{10,14}$/.test(caller ?? '') ? telOf(caller) : null;
  if (noted) { const { text: aloud, language: l } = await desk.press(id, [{ do: 'order', ...(who && { name: who }), ...(tel && tel !== shop.settings.tel && { tel }), lines: kept }], { by: 'phone' }); if (aloud && !buying(shop)) rooms.speak(id, aloud, l, true); } // nobody is interrupted by it
  return {
    lines: lines.map((l) => ({ name: called(l), amount: amountOf(l.qty, goods.get(l.good).unit, language), rupees: amount(l) })), total, missing: strange.slice(0, 5), short: lines.filter((l) => goods.get(l.good).stock < l.qty).map(called),
    say: lines.length ? `${lines.map((l) => `${amountOf(l.qty, goods.get(l.good).unit, language)} ${called(l)} ${amount(l)}`).join(', ')}. ${say({ act: 'total', sum: total }, language, 0)}` : '', noted,
  };
}
