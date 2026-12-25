// What Beram has said before is kept, so that it starts at once, costs nothing the second time, and is there even when no
// voice can be reached.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** folder: where they are kept, or null for memory only. most: how many. */
export function phrases({ folder = null, most = 400 } = {}) {
  const sounds = new Map(), name = (key) => createHash('sha1').update(key).digest('hex');
  if (folder) try { mkdirSync(folder, { recursive: true }); for (const f of readdirSync(folder).filter((x) => x.endsWith('.pcm')).map((x) => [x, statSync(join(folder, x)).mtimeMs]).sort((a, b) => a[1] - b[1]).slice(-most)) sounds.set(f[0].slice(0, -4), null); } catch { folder = null; }
  return {
    /** -> pieces of sound, or null */
    get(key) { const k = name(key); if (!sounds.has(k)) return null; let all = sounds.get(k); if (!all) try { all = readFileSync(join(folder, `${k}.pcm`)); } catch { sounds.delete(k); return null; } sounds.delete(k); sounds.set(k, all); const parts = []; for (let i = 0; i < all.length; i += 8192) parts.push(all.subarray(i, i + 8192)); return parts; },
    keep(key, parts) {
      const k = name(key), all = Buffer.concat(parts); if (all.length < 2000) return; sounds.set(k, all);
      if (folder) try { writeFileSync(join(folder, `${k}.pcm`), all); } catch { /* the disk is full: then only as long as Beram runs */ }
      while (sounds.size > most) { const old = sounds.keys().next().value; sounds.delete(old); if (folder) try { unlinkSync(join(folder, `${old}.pcm`)); } catch { /* gone already */ } }
    },
  };
}
