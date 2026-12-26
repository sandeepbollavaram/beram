// "Call the shop" on a page. The key stays here, a call costs money, and not everything of a day may go into calls.
import { daily } from '../server/purse.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phone } from '../server/call.js';
import { house } from '../server/house.js';

const json = (x, status = 200) => new Response(JSON.stringify(x), { status }), at = '2026-12-26T06:00:00Z';
test('the page gets an address for one call, never the key', async () => {
  const asked = [], { line } = phone({ key: 'secret-key', request: async (url, { headers }) => { asked.push([url, headers['x-api-key']]); return json({ url: 'wss://apps.sarvam.ai/x?sig=1', reference_id: 'r' }); } }), url = new URL(await line('caller-1'));
  assert.match(asked[0][0], /^https:\/\/apps\.sarvam\.ai\/api\/app-runtime\/orgs\/[\w-]+\/workspaces\/[\w-]+\/apps\/[\w-]+\/url\?interaction_type=call$/); assert.equal(asked[0][1], 'secret-key'); assert.ok(!url.href.includes('secret')); assert.deepEqual([url.searchParams.get('sig'), url.searchParams.get('user_identifier'), url.searchParams.get('input_sample_rate')], ['1', 'caller-1', '16000']);
  await assert.rejects(phone({ key: 'k', request: async () => json({}, 401) }).line('x'), /401/); await assert.rejects(phone({ key: 'k', request: async () => json({ url: 'https://evil.example' }) }).line('x'), /no address/);
});
test('calls cost what they really lasted, every minute that has begun', async () => {
  let now = new Date(at); const seen = [], p = phone({ key: 'k', clock: () => now, request: async (url) => { seen.push(url); return url.includes('/url?') ? json({ url: 'wss://x' }) : json({ data: [{ duration: 30.9 }, { duration: 0.5 }, { duration: 75 }, { duration: 600, is_debug_call: 1 }] }); } });
  assert.equal(await p.spent(), 14); assert.match(decodeURIComponent(seen[0]), /start_datetime=2026-12-25T18:30:00\.000Z/); // midnight in India
  await p.line('a'); assert.equal(await p.spent(), 21); now = new Date(now.getTime() + 200_000); assert.equal(await p.spent(), 14); // a call that has just begun may still become two minutes long
  await assert.rejects(phone({ key: 'k', request: async () => json({ strange: 1 }) }).spent(), /strange/);
});
test('without a key the phone rests, and calls take at most half of the day', async () => {
  const id = 'beram-on-the-phone'; assert.equal(await house({ service: {} }).call(null, '', id), null); let cost = 0;
  const home = house({ service: {}, phone: { spent: async () => cost, line: async () => { cost += 3.5; return 'wss://x'; } }, limits: { day: 60, guest: 5 } }); let calls = 0; for (let i = 0; i < 12; i++) if (await home.call(null, '', id)) calls++; assert.equal(calls, 7); // the eighth one could lift it above thirty rupees
  cost = 0; calls = 0; const days = house({ service: {}, phone: { spent: async () => cost, line: async () => { cost += 3.5; return 'wss://x'; } }, limits: { day: daily('60'), guest: 5 } }); for (let i = 0; i < 12; i++) if (await days.call(null, '', id)) calls++; assert.equal(calls, 7, 'also when the limit depends on the day');
  assert.equal(await home.call(null, '', '../x'), null); assert.equal(await house({ service: {}, phone: { spent: async () => { throw new Error('nobody knows'); }, line: async () => 'wss://x' } }).call(null, '', id), null);
});
