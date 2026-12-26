// Sarvam Cowork: agents that need more than one thought. They live at Sarvam, with their instructions and their tools
// (cowork/agents.js); Beram sends one message and gets an answer in the form that was agreed.
// https://docs.sarvam.ai/managed-agents/overview

const HOST = 'https://chat.sarvamclaw.sarvam.ai';

export function cowork({ key, host = HOST, request = fetch, pause = 1500, wait = (ms) => new Promise((done) => { setTimeout(done, ms); }) }) {
  const headers = { authorization: `Bearer ${key}`, 'x-panja-origin': 'managed_agents', 'content-type': 'application/json' };
  async function call(method, path, body) {
    const res = await request(host + path, { method, headers, signal: AbortSignal.timeout(20_000), ...(body && { body: JSON.stringify(body) }) });
    if (!res.ok) throw new Error(`Cowork answered ${res.status} to ${path.replace(/[0-9a-f-]{20,}/g, '…')}: ${(await res.text()).slice(0, 200)}`); return res.status === 204 ? null : res.json();
  }
  /** One message in a session of its own -> the answer, an object as the agent's output_schema wants it. patience: milliseconds */
  async function ask(agentId, message, { patience = 60_000 } = {}) {
    const until = Date.now() + patience, { id } = await call('POST', '/v1/conversations', { agentId });
    const { responseId } = await call('POST', '/v1/responses', { id, stream: false, message: { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text: message }] } }); let status = 'in_progress';
    while (status === 'in_progress') { if (Date.now() > until) { call('POST', `/v1/conversations/${id}/stop`, {}).catch(() => {}); throw new Error('Cowork takes too long'); } await wait(pause); ({ status } = await call('GET', `/v1/conversations/${id}/responses/${responseId}/status`)); }
    const turn = await call('GET', `/v1/conversations/${id}/responses/${responseId}`); if (status !== 'completed') throw new Error(`Cowork: ${status} ${JSON.stringify(turn.error ?? '').slice(0, 200)}`);
    return turn;
  }
  return { call, ask };
}
