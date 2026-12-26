// Everything behind the door, whichever building it stands in: server/app.js on a computer, cloud/worker.js at Cloudflare.

import kirana from '../shops/kirana.json' with { type: 'json' };
import vegetables from '../shops/vegetables.json' with { type: 'json' };
import { arrived } from '../core/notice.js';
import TALK from '../core/talk/all.js';
import { counters } from './counter.js';
import { CALL, MINUTE } from './call.js';
import { health } from './health.js';
import { boxOf, order } from './order.js';
import { session } from './line.js';
import { purse } from './purse.js';
import { SAFE as SAFE_ID, shops, today } from './shops.js';

const KINDS = { vegetables, kirana, empty: { kind: 'empty', goods: [] } };

/** What every page may do and what not: no strange scripts, no frames, the microphone and the camera only for Beram itself. */
export const SAFE = {
  'content-security-policy': "default-src 'self'; connect-src 'self' ws: wss:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
  'permissions-policy': 'microphone=(self), camera=(self), geolocation=()', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff',
};

/**
 * service: Sarvam, or null if there is no key. store: where shops are kept, or null for memory only. spoken: the sentences
 * that Beram has said before. limits: { life, idle } in seconds and { day, guest } in rupees, for a server that strangers may use.
 */
export function house({ service = null, phone = null, store = null, spoken, limits = {}, state = health(), idle }) {
  const { report } = state, rooms = shops({ store, report, idle }), desk = counters({ rooms, state }), bag = service && purse(service, limits);
  /** A shop for somebody who only wants to look. Its name is made up, Beram may come down a little in price, and one can pretend to pay: no payment app knows "@sample", so nobody can really send money to a stranger. */
  const EVENING = { tomato: 9, okra: 3, coriander: 4, banana: 3, lemon: 20, chilli: 2 }; // as shelves look at the end of a day, so that there is something to buy tomorrow
  const sample = (language, id) => rooms.create({ ...vegetables, goods: vegetables.goods.map((g) => ({ ...g, stock: EVENING[g.id] ?? g.stock, floor: Math.ceil(g.price * 0.88) })), name: TALK[language].sample, language, upi: 'beram@sample', sample: true, settings: { phone: true } }, id);
  const claim = (id, { kind, ...options }) => rooms.claim(id, { ...KINDS[kind] ?? vegetables, ...options });
  return {
    rooms, desk, state,
    /** A device is on the line. more: { door, resume, remember }, see line.js */
    answer: (line, more = {}) => session(line, { rooms, counters: desk, service: bag, sample, claim, limits, spoken, report, ...more }),
    /** The owner's phone passes on what the bank or the payment app says. Nothing but the sum is kept. -> { rupees } or null: whose phone is this? */
    /** A voice agent on the phone passes on what somebody wants to have. See order.js -> what it costs, or null: whose shop is this? open: a sample shop, which anybody may call without a key */
    async order(authorization, body, open = null) {
      const key = /^Bearer (\S+)$/i.exec(authorization ?? '')?.[1]; let id = key && await rooms.byPhone(key), all = null; try { all = JSON.parse(body); } catch { /* said below */ }
      if (!id && open && SAFE_ID.test(open)) { const box = boxOf(all?.caller); if (!await rooms.load(box ?? open)) { if (box) return null; await sample('te', open); } if (rooms.at(box ?? open)?.opening.sample) id = box ?? open; }
      if (!id) return null; return all ? order(id, all, { rooms, desk, service: bag?.(rooms.at(id)) ?? null }) : { trouble: 'JSON please: { said, name, sure }' };
    },
    /** Somebody lifts the receiver on the page /call, and may say which box they came from: { shop } -> { url } for one call, or null: the phone is resting */
    async call(_, body, id) {
      if (!phone || !bag || !SAFE_ID.test(id ?? '')) return null; if (!await rooms.load(id)) await sample('te', id); if (!rooms.at(id)?.opening.sample) return null;
      try { const cost = await phone.spent(), day = typeof limits.day === 'function' ? limits.day(today()) : limits.day ?? Infinity; if (!(cost + CALL <= day / 2) || !bag(rooms.at(id)).take(MINUTE)) { report('phone', 'spare', `₹${cost} today`); return null; } let box = null; try { box = JSON.parse(body)?.shop; } catch { /* from nowhere */ } return { url: await phone.line(SAFE_ID.test(box ?? '') ? `box-${box}` : `caller-${crypto.randomUUID().slice(0, 8)}`) }; } catch (e) { console.error(e.message); report('phone', 'failed', e.message); return null; }
    },
    async money(authorization, body) {
      const key = /^Bearer (\S+)$/i.exec(authorization ?? '')?.[1], id = key && await rooms.byPhone(key); if (!id) return null;
      let text = body; try { const all = JSON.parse(body); if (all && typeof all === 'object') text = Object.values(all).filter((x) => typeof x === 'string').join(' '); } catch { /* it was plain text */ }
      const notice = arrived(text); if (notice) await desk.money(id, notice); return { rupees: notice?.rupees ?? null };
    },
  };
}
