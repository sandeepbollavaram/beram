import assert from 'node:assert/strict';
import test from 'node:test';
import { piece } from '../cloud/film.js';

/** A film of a hundred bytes that comes in seven parts, as from a network. */
const film = (long = { 'content-length': '100' }) => new Response(new ReadableStream({ start(out) { for (let i = 0; i < 100; i += 15) out.enqueue(Uint8Array.from({ length: Math.min(15, 100 - i) }, (_, k) => i + k)); out.close(); } }), { headers: { 'content-type': 'video/mp4', etag: '"a"', ...long } });
const ask = async (range) => { const got = await piece(film(), range), bytes = [...new Uint8Array(await got.arrayBuffer())]; return [got.status, got.headers.get('content-range'), bytes.length, bytes[0], bytes.at(-1)]; };

test('a browser that wants a film in pieces gets the piece it has asked for', async () => {
  assert.deepEqual(await ask('bytes=0-1'), [206, 'bytes 0-1/100', 2, 0, 1]);
  assert.deepEqual(await ask('bytes=40-'), [206, 'bytes 40-99/100', 60, 40, 99]);
  assert.deepEqual(await ask('bytes=90-500'), [206, 'bytes 90-99/100', 10, 90, 99]);
  assert.deepEqual(await ask('bytes=-10'), [206, 'bytes 90-99/100', 10, 90, 99]);
  assert.deepEqual(await ask('bytes=14-16'), [206, 'bytes 14-16/100', 3, 14, 16]);
  assert.deepEqual(await ask('bytes=100-'), [416, 'bytes */100', 0, undefined, undefined]);
  const got = await piece(film({}), 'bytes=20-29'); assert.deepEqual([got.headers.get('content-range'), (await got.arrayBuffer()).byteLength], ['bytes 20-29/100', 10], 'also when nobody has said how long it is');
});
test('everybody else gets the whole film', async () => {
  for (const range of [null, 'bytes=-', 'lines=1-2', 'bytes=0-1,5-6']) assert.deepEqual(await ask(range), [200, null, 100, 0, 99], String(range));
  const got = await piece(film(), null); assert.equal(got.headers.get('accept-ranges'), 'bytes'); assert.equal(got.headers.get('content-type'), 'video/mp4');
  assert.equal((await piece(new Response(null, { status: 404 }), 'bytes=0-1')).status, 404);
  assert.equal((await piece(new Response(null, { status: 304 }), 'bytes=0-1')).status, 304);
});
