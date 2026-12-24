// Puts the pages together for a host that serves files by itself: box/ and core/ into public/.
import { cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'public');
rmSync(out, { recursive: true, force: true }); cpSync(join(root, 'box'), out, { recursive: true }); cpSync(join(root, 'core'), join(out, 'core'), { recursive: true });
