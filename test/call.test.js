// "Call the shop" on a page. The key stays here, a call costs money, and not everything of a day may go into calls.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phone } from '../server/call.js';
import { house } from '../server/house.js';

test('the page gets an address for one call, never the key', async () => {
  const asked = [], line = phone({ key: 'secret-key', request: async (url, { headers }) => { asked.push([url, headers['x-api-key']]); return new Response(JSON.stringify({ url: 'wss://apps.sarvam.ai/x?sig=1', reference_id: 'r' })); } }), url = new URL(await line('caller-1'));
  assert.match(asked[0][0], /^https:\/\/apps\.sarvam\.ai\/api\/app-runtime\/orgs\/[\w-]+\/workspaces\/[\w-]+\/apps\/[\w-]+\/url\?interaction_type=call$/); assert.equal(asked[0][1], 'secret-key'); assert.ok(!url.href.includes('secret')); assert.deepEqual([url.searchParams.get('sig'), url.searchParams.get('user_identifier'), url.searchParams.get('input_sample_rate')], ['1', 'caller-1', '16000']);
  await assert.rejects(phone({ key: 'k', request: async () => new Response('{}', { status: 401 }) })('x'), /401/); await assert.rejects(phone({ key: 'k', request: async () => new Response('{"url":"https://evil.example"}') })('x'), /no address/);
});
test('without a key the phone rests, and calls take at most half of the day', async () => {
  const id = 'beram-on-the-phone'; assert.equal(await house({ service: {} }).call(null, '', id), null); let calls = 0;
  const home = house({ service: {}, phone: async () => { calls++; return 'wss://x'; }, limits: { day: 60, guest: 5 } }); for (let i = 0; i < 6; i++) await home.call(null, '', id); assert.equal(calls, 2); // 21 of 60 rupees; the third one would be more than half
  assert.equal(await home.call(null, '', '../x'), null);
});
