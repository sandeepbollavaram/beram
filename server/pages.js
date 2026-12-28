// Puts the pages together for a host that serves files by itself: box/ and core/ into public/, the films, and what a page may do.
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAFE } from './house.js';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'public');
rmSync(out, { recursive: true, force: true }); cpSync(join(root, 'box'), out, { recursive: true }); cpSync(join(root, 'core'), join(out, 'core'), { recursive: true });
cpSync(join(root, 'film'), join(out, 'film'), { recursive: true }); for (const film of ['talk.mp4', 'claim.mp4', 'ask.mp4']) cpSync(join(root, 'docs', film), join(out, film));
writeFileSync(join(out, '_headers'), `/*\n${Object.entries(SAFE).map(([k, v]) => `  ${k}: ${v}\n`).join('')}\n/pictures/*\n  cache-control: public, max-age=86400\n`);
