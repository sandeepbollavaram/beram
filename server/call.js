// "Call the shop" from any phone with a browser, without a phone number: the voice agent of phone/agent.md answers, in
// Sarvam Voice Agents. The page may not see the key. So this server asks for a signed address that is good for one call,
// and the page talks to Sarvam directly (box/call.js).
// https://docs.sarvam.ai/voice-agents/deploy/deploy-with-code

import { today } from './shops.js';

const HOST = 'https://apps.sarvam.ai/api';
const AGENT = { org: '01a2a3c2-5894-7430-8e25-1add93c7f1d7', workspace: '01a2a3c2-5899-720d-80fc-f3f8d2174027', app: 'Beram-on-th-fafc94f6-1270' }; // where the agent lives. These are no secrets, the key is
const RATE = { input: 16_000, output: 16_000 }, FRESH = 150_000; // milliseconds: a call that began just now may still go on
export const MINUTE = 3.5, CALL = 2 * MINUTE; // rupees. After two minutes the agent says goodbye

/** key: a key of Voice Agents, which is another one than for the models */
export function phone({ key, agent = AGENT, request = fetch, clock = () => new Date() }) {
  const begun = []; const get = async (path) => { const res = await request(`${HOST}/${path}`, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(8000) }); if (!res.ok) throw new Error(`Voice Agents answered ${res.status}`); return res.json(); };
  return {
    /** -> the address for one call */
    async line(caller) {
      const url = new URL((await get(`app-runtime/orgs/${agent.org}/workspaces/${agent.workspace}/apps/${agent.app}/url?interaction_type=call`)).url); if (url.protocol !== 'wss:') throw new Error('Voice Agents: no address'); begun.push(clock().getTime());
      for (const [k, v] of Object.entries({ user_identifier: caller, user_identifier_type: 'custom', input_sample_rate: RATE.input, output_sample_rate: RATE.output, interaction_type: 'call' })) url.searchParams.set(k, v);
      return url.href;
    },
    /** -> rupees: what the calls of this day have cost, by their real length, and what the ones that have just begun may cost */
    async spent() {
      const now = clock(), from = new Date(`${today(now)}T00:00:00+05:30`), ask = new URLSearchParams({ start_datetime: from.toISOString(), end_datetime: now.toISOString(), limit: '1000', offset: '0' }), all = await get(`analytics/v1/${agent.org}/${agent.workspace}/${agent.app}/interactions?${ask}`);
      const rows = [all, all.data, all.items, all.interactions, all.results].find(Array.isArray); if (!rows) throw new Error(`Voice Agents: ${Object.keys(all).join(' ')}`);
      const long = (row) => Number(row.duration ?? row.duration_seconds ?? row.duration_in_seconds ?? row.call_duration ?? 60) || 0; while (begun.length && now - begun[0] > FRESH) begun.shift();
      return rows.filter((row) => Number(row.is_debug_call) !== 1).reduce((sum, row) => sum + Math.max(1, Math.ceil(long(row) / 60)) * MINUTE, 0) + begun.length * CALL; // every minute that has begun is paid. Tries from Sarvam's own page are no visitors
    },
  };
}
