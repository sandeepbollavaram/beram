// For a server that strangers may use. Every rupee that goes to Sarvam is counted: for the whole day, and for each guest.
// When a purse is empty Beram goes on without Sarvam: one can type, the rules understand, and it answers in writing.
//
// At Cloudflare every shop has a room of its own, and none of them knows what the others have spent. So they tell it to one
// place. A server that does not reach this place is careful and spends only a quarter of the day.

import { PRICE } from './sarvam.js';
import { today } from './shops.js';

/**
 * day, guest: rupees. day may also be a function of the date: some days may cost more, see daily(). store: () => { add(date, rupees) } -> what all have spent on that day; the place that all servers share.
 * ledger: { get(date), add(date, rupees) }, for a server with a single guest that may fall asleep: what this guest has spent.
 * visitor: () => the same kind of place, for everybody behind one connection to the internet, or null; network: rupees for them.
 *         Without it a new sample shop would be a new purse.
 * -> (guest) => { ear, mind, translate, judge, paper, dictate, agent, voice, empty(), spent }, where `guest` is any object that stays the same for one visitor;
 *    and .meet(): hear what the others have spent, and tell them
 */
export function purse(service, { day: most = Infinity, guest: each = Infinity, store = null, ledger = null, visitor = null, network = Infinity, every = 1000, clock = () => new Date() } = {}) {
  let date = '', known = 0, fresh = 0, theirs = 0, owed = 0, alone = Boolean(store), later = null, queue = Promise.resolve(); const own = new WeakMap(); // known: spent by all. fresh: by this server, and the others have not heard of it yet. theirs, owed: the same for one connection
  const limit = () => { const day = typeof most === 'function' ? most(date) : most; return alone ? day / 4 : day; };
  const roll = () => { const now = today(clock()); if (now !== date) { date = now; known = fresh = theirs = owed = 0; } }, had = (guest) => own.get(guest) ?? ledger?.get(today(clock())) ?? 0;
  async function share() {
    const place = store?.(), home = visitor?.(); roll(); const then = date;
    if (home) { const mine = owed; try { const all = Number(await home.add(then, mine)); if (then === date) { theirs = all; owed -= mine; } } catch (e) { console.error('The purse of a connection:', e.message); } }
    if (!place) return; const mine = fresh;
    try { const all = Number(await place.add(then, mine)); alone = false; if (then === date) { known = all; fresh -= mine; } } catch (e) { alone = true; console.error('The shared purse:', e.message); }
  }
  const meet = () => { clearTimeout(later); later = null; queue = queue.then(share); return queue; };
  const pay = (guest, rupees) => { roll(); fresh += rupees; owed += rupees; if (ledger) ledger.add(date, rupees); else own.set(guest, had(guest) + rupees); if (store || visitor) later ??= setTimeout(meet, every); };
  return Object.assign((guest) => {
    const empty = () => { roll(); return known + fresh >= limit() || had(guest) >= each || theirs + owed >= network; };
    return {
      empty, get spent() { return had(guest); },
      /** Something that costs a fixed sum, like a minute of a call. -> is there enough for it? */
      take(rupees) { roll(); if (known + fresh + rupees > limit()) return false; pay(guest, rupees); return true; },
      ear(options) { const e = service.ear(options); return { ...e, sound(bytes) { pay(guest, (bytes.length / 32_000) * PRICE.second); e.sound(bytes); } }; },
      ...Object.fromEntries(['mind', 'translate', 'judge', 'paper', 'dictate', 'agent'].filter((k) => service[k]).map((k) => [k, async (...a) => { if (empty()) throw new Error('The purse is empty'); const r = await service[k](...a); pay(guest, r.rupees); return r; }])),
      async* voice(text, language) { if (empty()) return; pay(guest, text.length * PRICE.letter); yield* service.voice(text, language); },
    };
  }, { meet });
}

/** "75 until 2026-12-29": more than usual for some days, and afterwards the usual again, without anybody having to remember it. */
export function daily(usual, more = '') { const [, rupees, last] = /^(\d+) until (\d{4}-\d\d-\d\d)$/.exec(more) ?? []; return (date) => (last && date <= last ? Number(rupees) : Number(usual)); }
