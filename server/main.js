// Starts Beram on this computer and keeps it running.   npm start
//
// Two processes: this one only watches (guard.js), the other one does the work. When that falls over it is started again.
// Nothing is lost by it: every sentence is in the journal of its shop, and the devices call again by themselves.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, root } from './app.js';
import { guard, watched } from './guard.js';
import { health } from './health.js';
import { phone } from './call.js';
import { sarvam } from './sarvam.js';

const TAKEN = 3; // the port belongs to somebody else: starting again would not help

function work() {
  if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
  const { SARVAM_API_KEY: key, VOICE_AGENTS_KEY: line, PORT = '4830', HOST = '127.0.0.1', DATA = join(root, 'data') } = process.env, state = health(); watched();
  process.on('unhandledRejection', (e) => { console.error(e); state.report('counter', 'failed', e?.message); }); // the trouble of one shop is not the trouble of all
  const server = app({ phone: line ? phone({ key: line }) : null, service: key ? sarvam({ key, report: state.report }) : null, folder: DATA === 'memory' ? null : DATA, state });
  server.on('error', (e) => { const taken = e.code === 'EADDRINUSE'; console.error(taken ? `Port ${PORT} is taken. Is Beram running already? Another one: PORT=4831` : e); process.exit(taken ? TAKEN : 1); });
  server.listen(Number(PORT), HOST, () => console.log(`Beram: http://localhost:${PORT}${key ? '' : '   (no SARVAM_API_KEY yet: typing works, listening does not)'}`));
}

if (process.argv[2] === 'work') work(); else { const it = guard(fileURLToPath(import.meta.url), ['work'], { giveUp: TAKEN }); for (const end of ['SIGINT', 'SIGTERM']) process.on(end, () => it.stop()); }
