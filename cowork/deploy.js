// Puts the agents of cowork/agents.js into Sarvam Cowork, or brings them up to date, and makes them live.
//   node --env-file=.env cowork/deploy.js [market | examiner]
// Their numbers go into cowork/live.json: the server and the exam ask them by it. A number is no secret, the key is.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cowork } from '../server/cowork.js';
import { AGENTS } from './agents.js';

const file = new URL('live.json', import.meta.url), live = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, { call } = cowork({ key: process.env.SARVAM_API_KEY });
for (const which of process.argv[2] ? [process.argv[2]] : Object.keys(AGENTS)) {
  const { name, instructions, settings } = AGENTS[which];
  if (live[which]) { await call('PUT', `/v1/agents/${live[which]}/instructions`, { data: instructions }); await call('PUT', `/v1/agents/${live[which]}/settings`, settings); } else live[which] = (await call('POST', '/v2/agents', { name, instructions, settings })).id;
  await call('POST', `/v2/agents/${live[which]}/versions`, { note: new Date().toISOString().slice(0, 16) }).catch((e) => { if (!/NO_CHANGES/.test(e.message)) throw e; }); const done = await call('POST', `/v2/agents/${live[which]}/deploy`, {});
  writeFileSync(file, `${JSON.stringify(live, null, 2)}\n`); console.log(name, 'is live', done?.version ?? '');
}
