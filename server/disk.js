// Shops as files on a computer: a folder for each, with shop.json (the shop as it opened) and a journal for every day. The
// other place where shops can be kept is cloud/cellar.js; both know the same three things: read, keep and add.
//
// The power may go at any moment. shop.json is written beside the old one and then takes its place. A line of the journal
// that was only half written is left out, and the next one starts on a line of its own.

import { mkdir, open, readFile, rename } from 'node:fs/promises';
import { join } from 'node:path';

const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };
const write = async (path, how, text) => { const f = await open(path, how); try { await f.appendFile(text); await f.datasync(); } finally { await f.close(); } };

export function disk(folder) {
  const torn = new Set(), file = (id, name) => join(folder, id, name); // torn: shops whose journal may end in the middle of a line
  return {
    /** -> { main, journal, broken } or null if there is no such shop. Throws if there is one that cannot be read. */
    async read(id) {
      const text = (name) => readFile(file(id, name), 'utf8').catch((e) => { if (e.code === 'ENOENT') return null; throw e; });
      const first = await text('shop.json'), main = parse(first) ?? parse(await text('shop.json.new'));
      if (!main) { if (first === null) return null; throw new Error(`The shop ${id} cannot be read`); } // it is there: nobody may believe that it is not
      const lines = await text(`${main.opening.day.date}.jsonl`) ?? '', all = lines.split('\n').filter(Boolean), journal = all.map(parse).filter((e) => e?.n > 0 && Array.isArray(e.facts));
      if (lines !== '' && !lines.endsWith('\n')) torn.add(id); return { main, journal, broken: all.length - journal.length };
    },
    /** The shop as it opened, as text. */
    async keep(id, main) { await mkdir(join(folder, id), { recursive: true }); await write(file(id, 'shop.json.new'), 'w', main); await rename(file(id, 'shop.json.new'), file(id, 'shop.json')); },
    /** Entries of one day: [{ n, text }] */
    async add(id, date, entries) { const text = entries.map((e) => `${e.text}\n`).join(''), line = torn.has(id) ? `\n${text}` : text; torn.add(id); await write(file(id, `${date}.jsonl`), 'a', line); torn.delete(id); },
  };
}
