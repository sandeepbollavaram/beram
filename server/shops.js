// Keeps the shops: for each day the shop as it opened, and the journal of what happened since. The journal only grows.
// Everybody who looks at a shop is told about every new entry.

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { apply, openShop, replay } from '../core/shop.js';

const hash = (key) => createHash('sha256').update(String(key)).digest(), SAFE = /^[\w-]{8,40}$/;
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

/** folder: where shops are kept; without one they live in memory only. */
export function shops({ folder = null, clock = () => new Date() } = {}) {
  const open = new Map(); // id -> { shop, opening, journal, key, watchers, line }
  const file = (id, name) => join(folder, id, name);
  async function put(id, name, text) { if (!folder) return; await writeFile(file(id, `${name}.new`), text); await rename(file(id, `${name}.new`), file(id, name)); }

  async function load(id) {
    if (!SAFE.test(id)) return null;
    if (open.has(id)) return open.get(id);
    if (!folder) return null;
    const kept = await readFile(file(id, 'shop.json'), 'utf8').then(JSON.parse, () => null);
    if (!kept) return null;
    const lines = await readFile(file(id, `${kept.opening.day.date}.jsonl`), 'utf8').catch(() => ''), journal = lines.split('\n').filter(Boolean).map((l) => JSON.parse(l));
    for (const e of journal) for (const n of e.off ?? []) journal.find((x) => x.n === n).crossed = true;
    const room = { opening: kept.opening, journal, key: Buffer.from(kept.key, 'hex'), watchers: new Set(), queue: Promise.resolve() };
    room.shop = sumUp(room); open.set(id, room); return room;
  }
  const sumUp = (room) => replay(room.opening, room.journal.filter((e) => !e.crossed && !e.off));
  /** A new date: yesterday's bills stay in their journal, the shelf and the account book go on. */
  async function turn(id, room) {
    const date = today(clock()); if (room.shop.day.date === date) return;
    const { shop } = room; room.opening = { ...shop, day: { date, bills: [] }, closing: null, asked: null }; room.journal = []; room.shop = room.opening;
    await put(id, 'shop.json', JSON.stringify({ key: room.key.toString('hex'), opening: room.opening }));
  }

  return {
    async create(options) {
      const id = randomBytes(8).toString('hex'), key = randomBytes(18).toString('base64url'), opening = openShop({ ...options, date: today(clock()) });
      if (folder) { await mkdir(join(folder, id), { recursive: true }); await put(id, 'shop.json', JSON.stringify({ key: hash(key).toString('hex'), opening })); }
      open.set(id, { opening, shop: opening, journal: [], key: hash(key), watchers: new Set(), queue: Promise.resolve() });
      return { id, key };
    },
    /** The room of a shop, if the key fits. */
    async enter(id, key) { const room = await load(String(id)); return room && key && timingSafeEqual(room.key, hash(key)) ? room : null; },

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
          const from = room.journal.findLastIndex((e) => !e.crossed && !e.off && e.by !== 'beram' && !['confirm', 'stop'].includes(e.facts[0]?.do) && changes(e));
          if (from >= 0) { entry.off = room.journal.slice(from).filter((e) => !e.crossed && !e.off).map((e) => e.n); for (const e of room.journal) if (entry.off.includes(e.n)) e.crossed = true; }
        }
        room.journal.push(entry); room.shop = entry.off ? { ...sumUp(room), n: entry.n } : apply(before, entry);
        if (folder) await appendFile(file(id, `${before.day.date}.jsonl`), `${JSON.stringify(entry)}\n`);
        return { before, after: room.shop, entry };
      });
      room.queue = next.catch(() => {});
      return next;
    },
    tell(id, message, except) { for (const w of open.get(id)?.watchers ?? []) if (w !== except) w(message); },
  };
}
const changes = (entry) => entry.facts.some((f) => !['topic', 'which'].includes(f.do));
