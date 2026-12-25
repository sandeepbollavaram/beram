// Keeps the shops: for each day the shop as it opened, and the journal of what happened since. The journal only grows.
// Everybody who looks at a shop is told about every new entry.
//
// What can go wrong here, and what happens then:
//   the power goes while a line is being written   that line is left out, the next one starts on a line of its own
//   the disk is full or away                       the shop goes on from memory, and is written down later in the old order
//   a sentence arrives a second time               it has a number, the journal knows it: nothing happens
//   ten devices come back in the same second       the shop is read once

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, open as openFile, readFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { apply, openShop, product, replay, tidy } from '../core/shop.js';

const hash = (key) => createHash('sha256').update(String(key)).digest(), SAFE = /^[\w-]{8,40}$/;
const AGAIN = 2000, IDLE = 30 * 60_000; // milliseconds: until the disk is tried again; until a shop nobody looks at is put away
export const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };

/** folder: where shops are kept; without one they live in memory only. report: see health.js */
export function shops({ folder = null, clock = () => new Date(), report = () => {}, again = AGAIN } = {}) {
  const open = new Map(), coming = new Map(); // id -> { shop, opening, journal, key, watchers, owners, queue, unsaved }
  const file = (id, name) => join(folder, id, name);
  const room = (more) => ({ journal: [], phone: null, watchers: new Set(), owners: new Set(), queue: Promise.resolve(), unsaved: [], torn: false, used: Date.now(), ...more });

  // ---------- the disk ----------
  const flush = async (path, how, text) => { const f = await openFile(path, how); try { await f.appendFile(text); await f.datasync(); } finally { await f.close(); } };
  const keep = (id, { key, phone, opening }) => { const text = JSON.stringify({ key: key.toString('hex'), ...(phone && { phone: phone.toString('hex') }), opening }); return async () => { await flush(file(id, 'shop.json.new'), 'w', text); await rename(file(id, 'shop.json.new'), file(id, 'shop.json')); }; };
  const add = (id, it, date, entries) => { const text = entries.map((e) => `${JSON.stringify(e)}\n`).join(''); return async () => { const line = it.torn ? `\n${text}` : text; it.torn = true; await flush(file(id, `${date}.jsonl`), 'a', line); it.torn = false; }; };
  /** Does these jobs after all that are still waiting. -> is everything written down? */
  async function save(id, it, ...jobs) {
    if (!folder) return true;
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
    const text = (name) => readFile(file(id, name), 'utf8').catch((e) => { if (e.code === 'ENOENT') return null; throw e; });
    const main = await text('shop.json'), kept = parse(main) ?? parse(await text('shop.json.new'));
    if (!kept) { if (main === null) return null; throw new Error(`The shop ${id} cannot be read`); } // it is there: nobody may believe that it is not
    const lines = await text(`${kept.opening.day.date}.jsonl`) ?? '', all = lines.split('\n').filter(Boolean), journal = all.map(parse).filter((e) => e?.n > 0 && Array.isArray(e.facts));
    if (journal.length < all.length) report('disk', 'spare', `${all.length - journal.length} broken lines left out`);
    cross(journal); const it = room({ opening: kept.opening, journal, key: Buffer.from(kept.key, 'hex'), phone: kept.phone ? Buffer.from(kept.phone, 'hex') : null, torn: lines !== '' && !lines.endsWith('\n') });
    it.shop = sumUp(it); return it;
  }
  async function load(id) {
    if (!SAFE.test(id)) return null;
    if (open.has(id) || !folder) return open.get(id) ?? null;
    if (!coming.has(id)) coming.set(id, read(id).then((it) => { if (it) open.set(id, it); return it; }).finally(() => coming.delete(id)));
    return coming.get(id);
  }
  /** Shops that nobody has looked at for a while. A sample shop without a folder is kept by its phone. */
  setInterval(() => { for (const [id, it] of open) if (!it.watchers.size && !it.unsaved.length && Date.now() - it.used > IDLE && (folder || it.opening.sample)) open.delete(id); }, 60_000).unref();

  // ---------- the shop ----------
  const cross = (journal) => { for (const e of journal) for (const n of e.off ?? []) { const x = journal.find((y) => y.n === n); if (x) x.crossed = true; } };
  const sumUp = (it) => { const shop = replay(it.opening, it.journal.filter((e) => !e.crossed && !e.off)); shop.n = Math.max(shop.n, it.journal.at(-1)?.n ?? 0); return shop; };
  const tell = (id, message, except) => { for (const w of open.get(id)?.watchers ?? []) if (w !== except) w(message); };
  /** What the phone of a sample shop keeps, together with the journal, so that another server can go on. */
  const seed = ({ kind, name, language, upi, goods, settings, book, day }) => ({ kind, name, language, upi, goods, settings, book, date: day.date });
  /** A new date: yesterday's bills stay in their journal, the shelf and the account book go on. -> what has to be written down */
  function turn(id, it) {
    const date = today(clock()); if (it.shop.day.date === date) return [];
    it.opening = { ...it.shop, n: 0, day: { date, bills: [] }, closing: null, asked: null }; it.journal = []; it.shop = it.opening;
    if (it.opening.sample) tell(id, { t: 'opening', opening: seed(it.opening) });
    return [keep(id, it)];
  }
  function enterOne(id, it, made) {
    const before = it.shop, entry = { n: (it.journal.at(-1)?.n ?? 0) + 1, at: clock().getTime(), ...made };
    if (entry.facts.at(-1)?.do === 'undo') { // cross out the last thing somebody did, together with what Beram said about it
      const from = it.journal.findLastIndex((e) => !e.crossed && !e.off && !['beram', 'phone'].includes(e.by) && !['confirm', 'stop'].includes(e.facts[0]?.do) && changes(e));
      if (from >= 0) { entry.off = it.journal.slice(from).filter((e) => !e.crossed && !e.off).map((e) => e.n); cross([...it.journal, entry]); }
    }
    it.journal.push(entry); it.shop = entry.off ? sumUp(it) : apply(before, entry);
    if (it.opening.sample) tell(id, { t: 'entry', entry: { ...entry, crossed: undefined } });
    return entry;
  }

  return {
    async create(options) {
      const id = randomBytes(8).toString('hex'), key = randomBytes(18).toString('base64url'), opening = openShop({ ...options, date: today(clock()) });
      const it = room({ opening, shop: opening, key: hash(key) }); open.set(id, it);
      if (folder) { await mkdir(join(folder, id), { recursive: true }); await save(id, it, keep(id, it)); }
      return { id, key, ...(opening.sample && { opening: seed(opening) }) };
    },
    /** The room of a shop, if the key fits. */
    async enter(id, key) { const it = await load(String(id)); if (it) it.used = Date.now(); return it && key && timingSafeEqual(it.key, hash(key)) ? it : null; },

    /** A key for the owner's phone, so that it can report payments. The one before stops working. -> what the phone has to send */
    async pair(id) { const it = open.get(id), secret = randomBytes(18).toString('base64url'); it.phone = hash(secret); await save(id, it, keep(id, it)); return `${id}.${secret}`; },
    async byPhone(token) { const [id, secret] = String(token).split('.'), it = await load(id); return it?.phone && secret && timingSafeEqual(it.phone, hash(secret)) ? id : null; },
    look: (id) => open.get(id)?.shop ?? null,
    /** What the owner's page shows goes to those who have asked for it. */
    owners: (id) => open.get(id)?.owners ?? new Set(), said: (id) => new Map((open.get(id)?.journal ?? []).filter((e) => e.said).map((e) => [e.n, e.said])),
    /** Beram says something that nobody has asked for just now. The device that listens speaks. */
    speak(id, text, language) { open.get(id)?.mouth?.(text, language); },
    knows: (id, k) => open.get(id)?.journal.some((e) => e.k === k) ?? false,

    /** A sample shop that nobody here knows, from the copy its phone has kept. Never for shops that are kept on disk. */
    restore(id, key, copy) {
      const { opening: o, journal } = copy ?? {}; if (folder || !SAFE.test(id) || open.has(id) || typeof key !== 'string' || !o || !Array.isArray(journal) || journal.length > 1000) return null;
      try {
        const goods = o.goods.slice(0, 300).map(product), set = tidy({ do: 'settings', value: { ...o.settings, name: o.name, language: o.language, upi: o.upi } }); if (!set || !goods.length || goods.includes(null)) return null;
        const opening = apply(openShop({ kind: 'sample', name: o.name, language: o.language, upi: o.upi, goods, date: today(clock()), sample: true }), { n: 0, at: 0, facts: [set, ...Object.entries(o.book ?? {}).map(([name]) => tidy({ do: 'person', name }))].filter(Boolean) });
        for (const [name, rupees] of Object.entries(o.book ?? {})) if (Object.hasOwn(opening.book, name) && rupees > 0 && rupees < 1e7) opening.book[name] = rupees;
        const entries = journal.map((e) => ({ n: Number(e.n), at: Number(e.at), by: ['owner', 'customer', 'beram', 'phone'].includes(e.by) ? e.by : null, ...(typeof e.said === 'string' && { said: e.said.slice(0, 300) }), ...(e.k > 0 && { k: Number(e.k) }), facts: e.facts.map(tidy), ...(Array.isArray(e.off) && { off: e.off.map(Number) }) }));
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
    write(id, make, reply = null) {
      const it = open.get(id); it.used = Date.now();
      const next = it.queue.then(async () => {
        const jobs = turn(id, it), before = it.shop, made = await make(before);
        if (!made || (made.k && it.journal.some((e) => e.k === made.k))) return { before, after: before, entry: null, reply: null, saved: await save(id, it, ...jobs) };
        const entry = enterOne(id, it, made), answer = reply?.(before, it.shop, entry, entry) ?? null, all = [entry];
        if (answer?.facts.length) all.push(enterOne(id, it, { by: 'beram', facts: answer.facts }));
        const after = it.shop, saved = await save(id, it, ...jobs, add(id, it, before.day.date, all)); return { before, after, entry, reply: answer, saved };
      });
      it.queue = next.catch(() => {});
      return next;
    },
    tell,
  };
}
const changes = (entry) => entry.facts.some((f) => !['topic', 'which'].includes(f.do));
