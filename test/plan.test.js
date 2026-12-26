// Tomorrow's market list comes from an agent. What it says is checked like everything that a model says.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vegetables from '../shops/vegetables.json' with { type: 'json' };
import { apply, openShop } from '../core/shop.js';
import { cowork } from '../server/cowork.js';
import { checked, plan, question } from '../server/plan.js';

function shop() { let s = openShop({ ...vegetables, name: 'Test', language: 'te', upi: 'a@upi', date: '2027-01-13' }); s.settings.check = 'none'; [[{ do: 'want', good: 'tomato', qty: 3 }], [{ do: 'book', name: 'రమేష్' }], [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'lemon', qty: 6 }], [{ do: 'paid', how: 'cash' }]].forEach((facts, i) => { s = apply(s, { n: i + 1, at: i * 60_000, facts }); }); return s; }

test('the agent gets the numbers of the day, and nobody\'s name', () => {
  const q = question(shop()), tomato = q.goods.find((g) => g.id === 'tomato'); assert.deepEqual([q.tomorrow, q.weekday, q.language], ['2027-01-14', 'Thursday', 'Telugu']); assert.equal(tomato.sold, 5); assert.equal(q.goods.find((g) => g.id === 'lemon').sold, 6); assert.ok(!JSON.stringify(q).includes('రమేష్'));
});
test('only what the shop sells, in amounts that somebody can carry, and no invented number', () => {
  const s = shop(), q = question(s), { note, lines } = checked({ tomorrow: 'రేపు సంక్రాంతి పండుగ.', buy: [{ id: 'tomato', qty: 24.8, why: 'పండుగ వంటలకు' }, { id: 'tomato', qty: 5, why: '' }, { id: 'mango', qty: 5, why: 'x' }, { id: 'okra', qty: 9000, why: 'అయిపోయింది' }, { id: 'lemon', qty: 12.4, why: 'ధర ₹40' }, { id: 'onion', qty: -3, why: '' }] }, q, s);
  assert.equal(note, 'రేపు సంక్రాంతి పండుగ.'); assert.deepEqual(lines, [{ good: 'tomato', qty: 25, unit: 'kg', why: 'పండుగ వంటలకు' }, { good: 'lemon', qty: 12, unit: 'piece', why: '' }]);
  assert.deepEqual(checked({ tomorrow: 'Tomorrow is a festival', buy: 'nothing' }, q, s), { note: '', lines: [] }); assert.deepEqual(checked(null, q, s), { note: '', lines: [] });
  assert.equal(checked({ tomorrow: '<a href="https://x.y">పండుగ</a>', buy: [] }, q, s).note, '');
});
test('Cowork is asked in a session of its own, and waited for', async () => {
  const seen = []; let polls = 0; const answer = { buy: [{ id: 'tomato', qty: 10, why: '' }], tomorrow: '' };
  const request = async (url, { method, headers, body }) => { seen.push(`${method} ${new URL(url).pathname}`); assert.equal(headers.authorization, 'Bearer k'); const data = url.endsWith('/v1/conversations') ? { id: 'c1' } : url.endsWith('/v1/responses') ? { responseId: 'r1', got: JSON.parse(body) } : url.endsWith('/status') ? { status: ++polls < 3 ? 'in_progress' : 'completed' } : { status: 'completed', structuredOutput: answer, usage: { inputTokens: 10, outputTokens: 5 } }; return new Response(JSON.stringify(data)); };
  const turn = await cowork({ key: 'k', request, wait: async () => {} }).ask('agent', 'hello'); assert.deepEqual(turn.structuredOutput, answer); assert.deepEqual(seen, ['POST /v1/conversations', 'POST /v1/responses', 'GET /v1/conversations/c1/responses/r1/status', 'GET /v1/conversations/c1/responses/r1/status', 'GET /v1/conversations/c1/responses/r1/status', 'GET /v1/conversations/c1/responses/r1']);
  await assert.rejects(cowork({ key: 'k', request: async () => new Response('no', { status: 409 }), wait: async () => {} }).ask('agent', 'x'), /409/);
  assert.deepEqual((await plan(shop(), { agent: async (which, text) => { assert.equal(which, 'market'); assert.ok(JSON.parse(text).goods.length > 5); return { found: answer }; } })).lines, [{ good: 'tomato', qty: 10, unit: 'kg', why: '' }]);
});
