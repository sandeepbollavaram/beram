import assert from 'node:assert/strict';
import test from 'node:test';
import { piece } from '../cloud/film.js';

const film = () => new Response(Uint8Array.from({ length: 100 }, (_, i) => i), { headers: { 'content-type': 'video/mp4', etag: '"a"' } });
const ask = async (range) => { const got = await piece(film(), range), bytes = [...new Uint8Array(await got.arrayBuffer())]; return [got.status, got.headers.get('content-range'), bytes.length, bytes[0], bytes.at(-1)]; };

test('a browser that wants a film in pieces gets the piece it has asked for', async () => {
  assert.deepEqual(await ask('bytes=0-1'), [206, 'bytes 0-1/100', 2, 0, 1]);
  assert.deepEqual(await ask('bytes=40-'), [206, 'bytes 40-99/100', 60, 40, 99]);
  assert.deepEqual(await ask('bytes=90-500'), [206, 'bytes 90-99/100', 10, 90, 99]);
  assert.deepEqual(await ask('bytes=-10'), [206, 'bytes 90-99/100', 10, 90, 99]);
  assert.deepEqual(await ask('bytes=100-'), [416, 'bytes */100', 0, undefined, undefined]);
});
test('everybody else gets the whole film', async () => {
  for (const range of [null, 'bytes=-', 'lines=1-2', 'bytes=0-1,5-6']) assert.deepEqual(await ask(range), [200, null, 100, 0, 99], String(range));
  const got = await piece(film(), null); assert.equal(got.headers.get('accept-ranges'), 'bytes'); assert.equal(got.headers.get('content-type'), 'video/mp4');
  assert.equal((await piece(new Response(null, { status: 404 }), 'bytes=0-1')).status, 404);
  assert.equal((await piece(new Response(null, { status: 304 }), 'bytes=0-1')).status, 304);
});
