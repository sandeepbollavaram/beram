// The memory of one shop at Cloudflare: a small database of its own, inside the room where the shop lives (a Durable Object).
// What is written here is safe before anybody hears of it: the room holds its messages back until the disk has said yes.
// The other place where shops can be kept is server/disk.js.

const PHRASES = 160, SHORT = 2000, DAY = 86_400_000; // so many spoken sentences a shop keeps for itself; what has fewer bytes is not worth it

/** sql: ctx.storage.sql. -> what shops() needs: read, keep, add */
export function cellar(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS shop (one INTEGER PRIMARY KEY CHECK (one = 1), id TEXT NOT NULL, main TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS journal (date TEXT NOT NULL, n INTEGER NOT NULL, entry TEXT NOT NULL, PRIMARY KEY (date, n)) WITHOUT ROWID');
  const mine = (id) => { const [row] = sql.exec('SELECT id, main FROM shop').toArray(); if (row && row.id !== id) throw new Error('Another shop lives here'); return row; };
  return {
    async read(id) { const row = mine(id); if (!row) return null; const main = JSON.parse(row.main); return { main, broken: 0, journal: sql.exec('SELECT entry FROM journal WHERE date = ? ORDER BY n', main.opening.day.date).toArray().map((r) => JSON.parse(r.entry)) }; },
    async keep(id, main) { mine(id); sql.exec('INSERT INTO shop (one, id, main) VALUES (1, ?, ?) ON CONFLICT (one) DO UPDATE SET main = excluded.main', id, main); },
    async add(id, date, entries) { mine(id); for (const { n, text } of entries) sql.exec('INSERT OR IGNORE INTO journal (date, n, entry) VALUES (?, ?, ?)', date, n, text); },
  };
}

/** Spoken sentences. most: how many are kept; those that nobody has asked for lately go first. */
export function phrases(sql, { most = PHRASES, clock = Date.now } = {}) {
  sql.exec('CREATE TABLE IF NOT EXISTS voice (words TEXT PRIMARY KEY, sound BLOB NOT NULL, used INTEGER NOT NULL) WITHOUT ROWID'); let some = 0;
  return {
    /** -> the sound in one piece, or null */
    whole(key) { const [row] = sql.exec('SELECT sound, used FROM voice WHERE words = ?', key).toArray(); if (!row) return null; if (clock() - row.used > DAY) sql.exec('UPDATE voice SET used = ? WHERE words = ?', clock(), key); return Buffer.from(row.sound); },
    get(key) { const all = this.whole(key); return all && pieces(all); },
    keep(key, parts) {
      const all = Buffer.concat(parts); if (all.length < SHORT) return; sql.exec('INSERT OR REPLACE INTO voice (words, sound, used) VALUES (?, ?, ?)', key, new Uint8Array(all), clock());
      if (some++ % 20 === 0) sql.exec('DELETE FROM voice WHERE words IN (SELECT words FROM voice ORDER BY used DESC LIMIT -1 OFFSET ?)', most);
    },
  };
}
const pieces = (all) => { const parts = []; for (let i = 0; i < all.length; i += 8192) parts.push(all.subarray(i, i + 8192)); return parts; };

/**
 * "That is 72 rupees. What else?" sounds the same in every shop. One shop pays for it, all others use it. What has a name in
 * it stays at home. near: phrases() of this shop. far(key): the place for all, { whole(key), keep(key, sound) }, may be slow or away.
 */
export function common(near, far, late = 250) {
  const soon = (p) => Promise.race([p, new Promise((r) => { setTimeout(r, late, null); })]);
  return {
    async get(key, own) { if (own) return near.get(key); try { const all = await soon(far(key).whole(key)); return all ? pieces(Buffer.from(all)) : null; } catch { return null; } },
    keep(key, parts, own) { if (own) near.keep(key, parts); else Promise.resolve().then(() => far(key).keep(key, new Uint8Array(Buffer.concat(parts)))).catch((e) => console.error('The common voice:', e.message)); },
  };
}

/** How much a shop has cost today, so that it is not forgotten while the room sleeps. */
export function ledger(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS spent (day TEXT PRIMARY KEY, rupees REAL NOT NULL) WITHOUT ROWID');
  return {
    get: (day) => sql.exec('SELECT rupees FROM spent WHERE day = ?', day).toArray()[0]?.rupees ?? 0,
    /** -> all of the day so far */
    add: (day, rupees) => sql.exec('INSERT INTO spent (day, rupees) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET rupees = rupees + excluded.rupees RETURNING rupees', day, rupees).toArray()[0].rupees,
  };
}
