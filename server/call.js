// "Call the shop" from any phone with a browser, without a phone number: the voice agent of phone/agent.md answers, in
// Sarvam Voice Agents. The page may not see the key. So this server asks for a signed address that is good for one call,
// and the page talks to Sarvam directly (box/call.js).
// https://docs.sarvam.ai/voice-agents/deploy/deploy-with-code

const HOST = 'https://apps.sarvam.ai/api/app-runtime';
const AGENT = { org: '01a2a3c2-5894-7430-8e25-1add93c7f1d7', workspace: '01a2a3c2-5899-720d-80fc-f3f8d2174027', app: 'Beram-on-th-fafc94f6-1270' }; // where the agent lives. These are no secrets, the key is
const RATE = { input: 16_000, output: 16_000 };
export const CALL = 10.5; // rupees: three minutes, longer than that the agent does not talk

/** key: a key of Voice Agents, which is another one than for the models. -> (caller) => the address for one call, or an error */
export const phone = ({ key, agent = AGENT, request = fetch }) => async (caller) => {
  const res = await request(`${HOST}/orgs/${agent.org}/workspaces/${agent.workspace}/apps/${agent.app}/url?interaction_type=call`, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Voice Agents answered ${res.status}`); const url = new URL((await res.json()).url); if (url.protocol !== 'wss:') throw new Error('Voice Agents: no address');
  for (const [k, v] of Object.entries({ user_identifier: caller, user_identifier_type: 'custom', input_sample_rate: RATE.input, output_sample_rate: RATE.output, interaction_type: 'call' })) url.searchParams.set(k, v);
  return url.href;
};
