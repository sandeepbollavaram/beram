// Keeps the shops: for each day the shop as it opened, and the journal of what happened since. The journal only grows.
// Everybody who looks at a shop is told about every new entry.
//
// What can go wrong here, and what happens then:
//   the disk is full or away                       the shop goes on from memory, and is written down later in the old order
//   a sentence arrives a second time               it has a number, the journal knows it: nothing happens
//   ten devices come back in the same second       the shop is read once

import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { plainDigits } from '../core/letters.js';
import { MOST as FINGERS } from './finger.js';
import { apply, edits, openShop, product, tidy } from '../core/shop.js';

const hash = (key) => createHash('sha256').update(String(key)).digest(), same = (kept, key) => Boolean(kept && key) && timingSafeEqual(kept, hash(key)), secret = (bytes = 18) => randomBytes(bytes).toString('base64url');
export const SAFE = /^[\w-]{8,40}$/;
const PASS = 180_000, TRIES = 5, LOCK = 3_600_000; // milliseconds: how long a code on the screen lets somebody in; after so many wrong shop numbers nobody gets in for so long
const STAY = 900_000; // milliseconds: then the box wants to see the finger again
const AIDES = 10; // so many helpers have a key; the next one takes the place of the first
const AGAIN = 2000, IDLE = 30 * 60_000; // milliseconds: until the disk is tried again; until a shop nobody looks at is put away
/** The name of a shop that people can read to each other on the phone, "BR K7MQ 4T2X": no I, L, O, 0 or 1. It opens nothing. */
const SIGNS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function shopCode(id) { let n = createHash('sha256').update(`shop ${id}`).digest().readBigUInt64BE(), out = ''; for (let i = 0; i < 8; i++) { out += SIGNS[Number(n % 31n)]; n /= 31n; } return `BR ${out.slice(0, 4)} ${out.slice(4)}`; }
const PLAIN_PIN = /^(\d)\1{3}$|^1234$|^4321$/, purse = (f) => f.do === 'settings' && f.value.upi !== undefined; // purse: this fact says where the money goes
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** store: where shops are kept (disk.js, cloud/cellar.js); without one they live in memory only. report: see health.js. idle: shops nobody looks at are put away after so long */
export function shops({ store = null, clock = () => new Date(), report = () => {}, again = AGAIN, idle = IDLE } = {}) {
  const open = new Map(), coming = new Map(); // id -> { shop, opening, journal, key, owner, phone, watchers, owners, queue, unsaved }
  const room = (more) => ({ journal: [], edits: [], owner: null, phone: null, number: null, pin: null, counter: null, pass: null, tries: 0, locked: 0, aides: [], fingers: [], boss: null, knocks: new Map(), watchers: new Set(), owners: new Set(), helpers: new Set(), queue: Promise.resolve(), unsaved: [], used: Date.now(), ...more });

  // ---------- where it is kept ----------
  const HASHES = ['key', 'owner', 'phone', 'number', 'pin'], PLAIN = ['counter', 'pass', 'tries', 'locked', 'aides', 'fingers', 'boss'], hex = (it) => Object.fromEntries(HASHES.filter((h) => it[h]).map((h) => [h, it[h].toString('hex')]));
  const keep = (id, it) => { const text = JSON.stringify({ ...hex(it), ...Object.fromEntries(PLAIN.filter((p) => it[p]).map((p) => [p, it[p]])), opening: it.opening }); return () => store.keep(id, text); };
  const add = (id, date, entries) => { const all = entries.map((e) => ({ n: e.n, text: JSON.stringify(e) })); return () => store.add(id, date, all); };
  /** Does these jobs after all that are still waiting. -> is everything written down? */
  async function save(id, it, ...jobs) {
    if (!store) return true;
    it.unsaved.push(...jobs);
    while (it.unsaved.length) {
      try { await it.unsaved[0](); it.unsaved.shift(); } catch (e) {
        report('disk', 'failed', e.message);
        it.later ??= setTimeout(() => { it.later = null; it.queue = it.queue.then(() => save(id, it)); }, again); return false;
      }
    }
    report('disk', 'worked'); return true;
  }
  async function read(id) {
    const found = await store.read(id); if (!found) return null; const { main, broken } = found, journal = found.journal.filter((e) => e.n > main.opening.n);
    if (broken) report('disk', 'spare', `${broken} broken lines left out`);
    cross(journal); const it = room({ opening: main.opening, journal, ...Object.fromEntries(PLAIN.filter((p) => main[p]).map((p) => [p, main[p]])), ...Object.fromEntries(HASHES.filter((h) => main[h]).map((h) => [h, Buffer.from(main[h], 'hex')])) });
    it.shop = sumUp(it); return it;
  }
  async function load(id) {
    if (!SAFE.test(id)) return null;
    if (open.has(id) || !store) return open.get(id) ?? null;
    if (!coming.has(id)) coming.set(id, read(id).then((it) => { if (it) open.set(id, it); return it; }).finally(() => coming.delete(id)));
    return coming.get(id);
  }
  /** Shops that nobody has looked at for a while. A sample shop without a folder is kept by its phone. */
  if (idle) setInterval(() => { for (const [id, it] of open) if (!it.watchers.size && !it.unsaved.length && Date.now() - it.used > idle && (store || it.opening.sample)) open.delete(id); }, 60_000).unref?.();

  // ---------- the shop ----------
  const cross = (journal) => { for (const e of journal) for (const n of e.off ?? []) { const x = journal.find((y) => y.n === n); if (x) x.crossed = true; } };
  const ends = (a, b) => a.bill.status !== 'paid' && b.bill.status === 'paid';
  const sumUp = (it) => { let shop = it.opening; it.edits = []; it.closed = 0; for (const e of it.journal) if (!e.crossed && !e.off) { const next = apply(shop, e); it.edits.push(...edits(shop, next, e)); if (ends(shop, next)) it.closed = e.n; shop = next; } if (shop === it.opening) shop = { ...shop }; shop.n = Math.max(shop.n, last(it)); return shop; }, last = (it) => it.journal.at(-1)?.n ?? it.opening.n;
  const tell = (id, message, except) => { for (const w of open.get(id)?.watchers ?? []) if (w !== except) w(message); };
  /** What the phone of a sample shop keeps, together with the journal, so that another server can go on. */
  const seed = ({ kind, name, language, upi, goods, settings, book, day }) => ({ kind, name, language, upi, goods, settings, book, date: day.date });
  /** A new date: yesterday's bills stay in their journal, the shelf and the account book go on. -> what has to be written down */
  function turn(id, it) {
    const date = today(clock()); if (it.shop.day.date === date) return [];
    it.opening = { ...it.shop, n: 0, day: { date, bills: [] }, closing: null, asked: null }; it.journal = []; it.edits = []; it.closed = 0; it.shop = it.opening;
    if (it.opening.sample) tell(id, { t: 'opening', opening: seed(it.opening) });
    return [keep(id, it)];
  }
  /** Is this the key of somebody who helps in this shop? */
  const aide = (it, key) => it.aides.some((h) => same(Buffer.from(h, 'hex'), key));
  /** Is this the owner's PIN, or the number from the first slip? After five wrong ones not even the right one, for an hour. */
  async function guess(id, it, secret, which) {
    const now = clock().getTime(), digits = plainDigits(String(secret ?? '')).replace(/\D/g, ''); if (it.locked > now) return false;
    if (which.some((w) => same(it[w], w === 'pin' ? `${id} ${digits}` : digits))) { if (it.tries) { it.tries = 0; await save(id, it, keep(id, it)); } return true; }
    if (++it.tries >= TRIES) Object.assign(it, { tries: 0, locked: now + LOCK }); await save(id, it, keep(id, it)); return false;
  }
  /** One after the other: nobody else writes into this shop meanwhile. */
  function alone(id, what) { const it = open.get(id), next = it.queue.then(() => what(it)); it.queue = next.catch(() => {}); return next; }
  function enterOne(id, it, made) {
    const before = it.shop, entry = { n: last(it) + 1, at: clock().getTime(), ...made };
    const passer = !it.opening.sample && before.settings.answers === 'always' && !entry.hand && entry.by !== 'owner', theirs = (e) => !passer || (e.n > (it.closed ?? 0) && !e.hand && e.by !== 'owner'); // whoever stands at the counter takes back what was said there for this bill: no paid bill, and nothing that came from a phone
    if (entry.facts.at(-1)?.do === 'undo') { // cross out the last thing somebody did, together with what Beram said about it
      const from = it.journal.findLastIndex((e) => !e.crossed && !e.off && !['beram', 'phone'].includes(e.by) && !['confirm', 'stop'].includes(e.facts[0]?.do) && changes(e) && theirs(e) && (it.opening.sample || !e.facts.some((f) => f.do === 'settings'))); // what the owner has set is not taken back at the counter
      if (from < 0 && passer) entry.facts = [{ do: 'private' }]; if (from >= 0) { entry.off = it.journal.slice(from).filter((e) => !e.crossed && !e.off && !['order', 'quote'].includes(e.facts[0]?.do) && theirs(e)).map((e) => e.n); // an order by phone stays
      cross([...it.journal, entry]); }
    }
    it.journal.push(entry); if (entry.off) it.shop = sumUp(it); else { it.shop = apply(before, entry); it.edits.push(...edits(before, it.shop, entry)); if (ends(before, it.shop)) it.closed = entry.n; }
    if (it.opening.sample) tell(id, { t: 'entry', entry: { ...entry, crossed: undefined } });
    return entry;
  }

  return {
    /** `id`: the name that the device has chosen for it, or none. -> null if there is a shop of this name already */
    async create(options, id = randomBytes(8).toString('hex')) {
      if (await load(id)) return null; const key = secret(), opening = openShop({ ...options, date: today(clock()) });
      const it = room({ opening, shop: opening, key: hash(key) }); open.set(id, it);
      await save(id, it, keep(id, it));
      return { id, key, ...(opening.sample && { opening: seed(opening) }) };
    },
    /** The room of a shop, if the key fits. */
    async enter(id, key) { const it = await load(String(id)); if (it) it.used = Date.now(); return it && (same(it.key, key) || same(it.owner, key) || aide(it, key)) ? it : null; },
    load, at: (id) => open.get(id) ?? null,
    /** Whoever has the key of a sample shop may do everything in it. A real shop has a key for its counter and another one for its owner. */
    owns: (id, key) => { const it = open.get(id); return Boolean(it) && (it.owner ? same(it.owner, key) : same(it.key, key)); },

    /**
     * A box finds its owner. The sample shop becomes a real one in the same place, so whatever device is here now stays here.
     * All keys are new: a code that somebody has photographed before opens nothing any more. The number is for the day when
     * the owner's phone is lost. -> { key, owner, number }, or null if the shop has an owner already
     */
    claim: (id, options) => alone(id, async (it) => {
      if (!it.opening.sample) return null; const key = secret(), owner = secret(), number = String(randomInt(10_000_000, 100_000_000));
      it.opening = { ...openShop({ ...options, sample: false, date: today(clock()) }), n: last(it) }; it.journal = []; it.edits = []; it.shop = it.opening; Object.assign(it, { key: hash(key), counter: key, owner: hash(owner), number: hash(number), pin: null, pass: null, aides: [], fingers: [], boss: null });
      await save(id, it, keep(id, it)); return { key, owner, number };
    }),
    /** The code on the screen of a box that has an owner: for a few minutes it lets a phone knock. */
    pass: (id) => alone(id, async (it) => { const pass = secret(9); it.pass = { hash: hash(pass).toString('hex'), until: clock().getTime() + PASS }; await save(id, it, keep(id, it)); return pass; }),
    async passes(id, pass) { const it = await load(String(id)); return Boolean(it?.pass && pass && it.pass.until > clock().getTime() && timingSafeEqual(Buffer.from(it.pass.hash, 'hex'), hash(pass))); },
    /** The phone is lost, but the shop's number is there. The old phone is shut out. -> a new key for the owner, or null */
    recover: (id, number) => alone(id, async (it) => {
      if (!it.number || !(await guess(id, it, number, ['number']))) return null; const owner = secret(); Object.assign(it, { owner: hash(owner), pass: null, tries: 0, aides: [], fingers: [], boss: null }); await save(id, it, keep(id, it)); return owner;
    }),

    /** Where the money goes is changed only by somebody who knows the PIN or the number of the first slip: a phone that was let in to help is not enough. */
    proves: (id, secret) => alone(id, (it) => guess(id, it, secret, ['pin', 'number'])),
    /** A new PIN. `secret`: the one before, or the number. -> 'done', 'simple' (1111, 1234) or 'wrong_pin' */
    pin: (id, secret, own) => alone(id, async (it) => {
      const pin = plainDigits(own);
      if (!/^\d{4}$/.test(pin) || PLAIN_PIN.test(pin)) return 'simple'; if (it.opening.sample || !(await guess(id, it, secret, ['pin', 'number']))) return 'wrong_pin';
      it.pin = hash(`${id} ${pin}`); await save(id, it, keep(id, it)); return 'done';
    }),
    /** The fingers of the owners, see finger.js. A fourth takes the place of the first. null: all of them are forgotten. */
    finger: (id, one) => alone(id, async (it) => { it.fingers = one ? [...it.fingers.filter((f) => f.id !== one.id), one].slice(-FINGERS) : []; await save(id, it, keep(id, it)); }), fingers: (id) => open.get(id)?.fingers ?? [],
    /** The owner stands at the box, and it obeys for so many milliseconds; 0: it stops. Once let in, nobody stays longer than STAY. -> what is left */
    lift: (id, ms) => alone(id, async (it) => { const now = clock().getTime(), was = it.boss?.until > now ? it.boss : null, end = was?.end ?? now + STAY; it.boss = ms > 0 ? { until: Math.min(end, Math.max(was?.until ?? 0, now + ms)), end } : null; await save(id, it, keep(id, it)); return it.boss ? it.boss.until - now : 0; }),
    boss: (id) => Math.max(0, (open.get(id)?.boss?.until ?? 0) - clock().getTime()),
    /** A key for somebody who helps: it opens what the counter opens, and no books. -> the key, or null for a sample shop */
    help: (id) => alone(id, async (it) => { if (it.opening.sample) return null; const key = secret(); it.aides = [...it.aides, hash(key).toString('hex')].slice(-AIDES); await save(id, it, keep(id, it)); return key; }),
    helps: (id, key) => { const it = open.get(id); return Boolean(it) && aide(it, key); },
    /** All helpers give their keys back. */
    dismiss: (id) => alone(id, async (it) => { it.aides = []; await save(id, it, keep(id, it)); }),
    helpers: (id) => open.get(id)?.helpers ?? new Set(), aides: (id) => open.get(id)?.aides.length ?? 0,
    hasPin: (id) => Boolean(open.get(id)?.pin),

    /** A key for the owner's phone, so that it can report payments. The one before stops working. -> what the phone has to send */
    pair: (id) => alone(id, async (it) => { const key = secret(); it.phone = hash(key); await save(id, it, keep(id, it)); return `${id}.${key}`; }),
    async byPhone(token) { const [id, key] = String(token).split('.'), it = await load(id); return same(it?.phone, key) ? id : null; },
    look: (id) => open.get(id)?.shop ?? null,
    /** What the owner's page shows goes to those who have asked for it. */
    owners: (id) => open.get(id)?.owners ?? new Set(), said: (id) => new Map((open.get(id)?.journal ?? []).filter((e) => e.said).map((e) => [e.n, e.said])),
    /** Beram says something that nobody has asked for just now. The device that listens speaks. */
    speak(id, text, language, own = false) { const it = open.get(id); (it?.mouth ?? it?.pocket)?.(text, language, own); }, // the box, and only if there is none a phone
    edits: (id) => open.get(id)?.edits ?? [],
    knows: (id, k) => open.get(id)?.journal.some((e) => e.k === k) ?? false,
    /** Number k is in the hands of `who`: the newest line it has come on. */
    begin(id, k, who) { const it = open.get(id); if (!it || !k) return; it.gone?.delete(k); it.hands ??= new Map(); it.hands.delete(k); it.hands.set(k, who); if (it.hands.size > 300) it.hands.delete(it.hands.keys().next().value); },
    /** Is this sentence in other hands? A box that changes to a fresh line has sent it there as well. */
    elsewhere(id, k, who) { const now = open.get(id)?.hands?.get(k); return Boolean(k && now && now !== who); },
    /** Somebody is asked to say number k once more, so what may still come of the first time does not count. -> false: a newer line has it, the old one has nothing to say about it any more */
    forget(id, k, who) { const it = open.get(id); if (!it || it.hands?.get(k) !== who) return false; (it.gone ??= new Set()).add(k); return true; },

    /** A sample shop that nobody here knows, from the copy its phone has kept. Never for shops that are kept on disk. */
    restore(id, key, copy) {
      const { opening: o, journal } = copy ?? {}; if (store || !SAFE.test(id) || open.has(id) || typeof key !== 'string' || !o || !Array.isArray(journal) || journal.length > 1000) return null;
      try {
        const goods = o.goods.slice(0, 300).map(product), set = tidy({ do: 'settings', value: { ...o.settings, name: o.name, language: o.language, upi: o.upi } }); if (!set || !goods.length || goods.includes(null)) return null;
        const opening = apply(openShop({ kind: 'sample', name: o.name, language: o.language, upi: o.upi, goods, date: today(clock()), sample: true }), { n: 0, at: 0, facts: [set, ...Object.entries(o.book ?? {}).map(([name]) => tidy({ do: 'person', name }))].filter(Boolean) });
        for (const [name, rupees] of Object.entries(o.book ?? {})) if (Object.hasOwn(opening.book, name) && rupees > 0 && rupees < 1e7) opening.book[name] = rupees;
        const entries = journal.map((e) => ({ n: Number(e.n), at: Number(e.at), by: ['owner', 'customer', 'beram', 'phone'].includes(e.by) ? e.by : null, ...(typeof e.said === 'string' && { said: e.said.slice(0, 300) }), ...(e.k > 0 && { k: Number(e.k) }), ...(['owner', 'helper'].includes(e.hand) && { hand: e.hand }), facts: e.facts.map(tidy), ...(Array.isArray(e.off) && { off: e.off.map(Number) }) }));
        if (entries.some((e) => !(e.n > 0) || !Number.isFinite(e.at) || e.facts.includes(null))) return null;
        cross(entries); const it = room({ opening, journal: entries, key: hash(key) }); it.shop = sumUp(it); open.set(id, it); return it;
      } catch { return null; }
    },

    /**
     * Writes one entry. `make(shop)` gets the shop as it is at that moment and returns { facts, … } or null; one after the
     * other, so two devices never write at the same time. What Beram answers, `reply(before, after, entry)` -> { facts }, is
     * written in the same moment: nothing can come between the two. An entry with a number `k` that is there already is
     * left out. -> { before, after, entry, reply, saved }
     */
    write: (id, make, reply = null) => alone(id, async (it) => {
      it.used = Date.now();
      const jobs = turn(id, it), before = it.shop, asked = await make(before), made = asked ? { ...asked } : null, proved = made?.proved; delete made?.proved;
      if (made && !proved && !it.opening.sample && made.facts.some(purse)) made.facts = made.facts.map((f) => { if (!purse(f)) return f; const { upi, ...value } = f.value; return { do: 'settings', value }; }); // whichever way it has come
      if (!made || (made.k && (it.gone?.has(made.k) || it.journal.some((e) => e.k === made.k)))) return { before, after: before, entry: null, reply: null, saved: await save(id, it, ...jobs) };
      const entry = enterOne(id, it, made), answer = reply?.(before, it.shop, entry, entry) ?? null, all = [entry];
      if (answer?.facts.length) all.push(enterOne(id, it, { by: 'beram', facts: answer.facts }));
      const after = it.shop, saved = await save(id, it, ...jobs, add(id, before.day.date, all)); return { before, after, entry, reply: answer, saved };
    }),
    tell,
  };
}
const changes = (entry) => entry.facts.some((f) => !['topic', 'which'].includes(f.do));
