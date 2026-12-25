// Keeps the shops: for each day the shop as it opened, and the journal of what happened since. The journal only grows.
// Everybody who looks at a shop is told about every new entry.

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { apply, openShop, product, replay, tidy } from '../core/shop.js';

const hash = (key) => createHash('sha256').update(String(key)).digest(), SAFE = /^[\w-]{8,40}$/;
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** folder: where shops are kept; without one they live in memory only. */
export function shops({ folder = null, clock = () => new Date() } = {}) {
  const open = new Map(); // id -> { shop, opening, journal, key, watchers, line }
  const file = (id, name) => join(folder, id, name);
  async function put(id, name, text) { if (!folder) return; await writeFile(file(id, `${name}.new`), text); await rename(file(id, `${name}.new`), file(id, name)); }

  const keep = (id, { key, phone, opening }) => put(id, 'shop.json', JSON.stringify({ key: key.toString('hex'), ...(phone && { phone: phone.toString('hex') }), opening }));

  async function load(id) {
    if (!SAFE.test(id)) return null;
    if (open.has(id)) return open.get(id);
    if (!folder) return null;
    const kept = await readFile(file(id, 'shop.json'), 'utf8').then(JSON.parse, () => null);
    if (!kept) return null;
    const lines = await readFile(file(id, `${kept.opening.day.date}.jsonl`), 'utf8').catch(() => ''), journal = lines.split('\n').filter(Boolean).map((l) => JSON.parse(l));
    for (const e of journal) for (const n of e.off ?? []) journal.find((x) => x.n === n).crossed = true;
    const room = { opening: kept.opening, journal, key: Buffer.from(kept.key, 'hex'), phone: kept.phone ? Buffer.from(kept.phone, 'hex') : null, watchers: new Set(), queue: Promise.resolve() };
    room.shop = sumUp(room); open.set(id, room); return room;
  }
  const tell = (id, message, except) => { for (const w of open.get(id)?.watchers ?? []) if (w !== except) w(message); };
  /** What the phone of a sample shop keeps, together with the journal, so that another server can go on. */
  const seed = ({ kind, name, language, upi, goods, settings, book, day }) => ({ kind, name, language, upi, goods, settings, book, date: day.date });
  const sumUp = (room) => replay(room.opening, room.journal.filter((e) => !e.crossed && !e.off));
  /** A new date: yesterday's bills stay in their journal, the shelf and the account book go on. */
  async function turn(id, room) {
    const date = today(clock()); if (room.shop.day.date === date) return;
    const { shop } = room; room.opening = { ...shop, day: { date, bills: [] }, closing: null, asked: null }; room.journal = []; room.shop = room.opening;
    await keep(id, room); if (room.opening.sample) tell(id, { t: 'opening', opening: seed(room.opening) });
  }

  return {
    async create(options) {
      const id = randomBytes(8).toString('hex'), key = randomBytes(18).toString('base64url'), opening = openShop({ ...options, date: today(clock()) });
      const room = { opening, shop: opening, journal: [], key: hash(key), phone: null, watchers: new Set(), queue: Promise.resolve() }; open.set(id, room);
      if (folder) { await mkdir(join(folder, id), { recursive: true }); await keep(id, room); }
      return { id, key, ...(opening.sample && { opening: seed(opening) }) };
    },
    /** The room of a shop, if the key fits. */
    async enter(id, key) { const room = await load(String(id)); return room && key && timingSafeEqual(room.key, hash(key)) ? room : null; },

    /** A key for the owner's phone, so that it can report payments. The one before stops working. -> what the phone has to send */
    async pair(id) { const room = open.get(id), secret = randomBytes(18).toString('base64url'); room.phone = hash(secret); await keep(id, room); return `${id}.${secret}`; },
    async byPhone(token) { const [id, secret] = String(token).split('.'), room = await load(id); return room?.phone && secret && timingSafeEqual(room.phone, hash(secret)) ? id : null; },
    look: (id) => open.get(id)?.shop ?? null,
    /** Beram says something that nobody has asked for just now. The device that listens speaks. */
    speak(id, text, language) { open.get(id)?.mouth?.(text, language); },

    /** A sample shop that nobody here knows, from the copy its phone has kept. Never for shops that are kept on disk. */
    restore(id, key, copy) {
      const { opening: o, journal } = copy ?? {}; if (folder || !SAFE.test(id) || open.has(id) || typeof key !== 'string' || !o || !Array.isArray(journal) || journal.length > 1000) return null;
      try {
        const goods = o.goods.slice(0, 300).map(product), set = tidy({ do: 'settings', value: { ...o.settings, name: o.name, language: o.language, upi: o.upi } }); if (!set || !goods.length || goods.includes(null)) return null;
        const opening = apply(openShop({ kind: 'sample', name: o.name, language: o.language, upi: o.upi, goods, date: today(clock()), sample: true }), { n: 0, at: 0, facts: [set, ...Object.entries(o.book ?? {}).map(([name]) => tidy({ do: 'person', name }))].filter(Boolean) });
        for (const [name, rupees] of Object.entries(o.book ?? {})) if (Object.hasOwn(opening.book, name) && rupees > 0 && rupees < 1e7) opening.book[name] = rupees;
        const entries = journal.map((e) => ({ n: Number(e.n), at: Number(e.at), by: ['owner', 'customer', 'beram', 'phone'].includes(e.by) ? e.by : null, ...(typeof e.said === 'string' && { said: e.said.slice(0, 300) }), ...(e.k > 0 && { k: Number(e.k) }), facts: e.facts.map(tidy), ...(Array.isArray(e.off) && { off: e.off.map(Number) }) }));
        if (entries.some((e) => !(e.n > 0) || !Number.isFinite(e.at) || e.facts.includes(null))) return null;
        for (const e of entries) for (const n of e.off ?? []) { const x = entries.find((y) => y.n === n); if (x) x.crossed = true; }
        const room = { opening, journal: entries, key: hash(key), watchers: new Set(), queue: Promise.resolve() }; room.shop = sumUp(room); room.shop.n = Math.max(room.shop.n, entries.at(-1)?.n ?? 0); open.set(id, room); return room;
      } catch { return null; }
    },

    /**
     * Writes one entry. `make(shop)` gets the shop as it is at that moment and returns { facts, ... } or null; one after
     * the other, so two devices never write at the same time. -> { before, after, entry }
     */
    write(id, make) {
      const room = open.get(id);
      const next = room.queue.then(async () => {
        await turn(id, room);
        const before = room.shop, made = await make(before); if (!made) return { before, after: before, entry: null };
        const entry = { n: (room.journal.at(-1)?.n ?? 0) + 1, at: clock().getTime(), ...made };
        if (entry.facts.at(-1)?.do === 'undo') { // cross out the last thing somebody did, together with what Beram said about it
          const from = room.journal.findLastIndex((e) => !e.crossed && !e.off && !['beram', 'phone'].includes(e.by) && !['confirm', 'stop'].includes(e.facts[0]?.do) && changes(e));
          if (from >= 0) { entry.off = room.journal.slice(from).filter((e) => !e.crossed && !e.off).map((e) => e.n); for (const e of room.journal) if (entry.off.includes(e.n)) e.crossed = true; }
        }
        room.journal.push(entry); room.shop = entry.off ? { ...sumUp(room), n: entry.n } : apply(before, entry);
        if (room.opening.sample) tell(id, { t: 'entry', entry: { ...entry, crossed: undefined } });
        if (folder) await appendFile(file(id, `${before.day.date}.jsonl`), `${JSON.stringify(entry)}\n`);
        return { before, after: room.shop, entry };
      });
      room.queue = next.catch(() => {});
      return next;
    },
    tell,
  };
}
const changes = (entry) => entry.facts.some((f) => !['topic', 'which'].includes(f.do));
