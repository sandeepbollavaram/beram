// The lock between the owner's finger and the box, with a pretend phone that signs as a real one does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dare, fits, shown, unwrap } from '../server/finger.js';
import { phone } from '../sim/finger.js';

const HERE = 'https://beram.example';
test('the finger that was shown opens, on phones and on Windows, many times', async () => { for (const alg of [-7, -257]) { const p = phone(alg), asked = dare(), kept = await shown(p.make(asked, HERE), asked, HERE); assert.deepEqual(Object.keys(kept), ['id', 'key', 'alg']); for (let i = 0; i < (alg === -7 ? 60 : 3); i++) { const again = dare(); assert.equal(await fits([kept], p.use(again, HERE), again, HERE), true); } } });
test('nothing else opens', async () => {
  const p = phone(), other = phone(), asked = dare(), kept = await shown(p.make(asked, HERE), asked, HERE), now = dare(), good = p.use(now, HERE);
  assert.equal(await fits([kept], good, dare(), HERE), false, 'an answer to another question'); assert.equal(await fits([kept], good, null, HERE), false, 'no question at all'); assert.equal(await fits([kept], p.use(now, 'https://beram.evil'), now, HERE), false, 'on another page'); assert.equal(await fits([kept], other.use(now, HERE), now, HERE), false, 'another phone'); assert.equal(await fits([kept], { ...other.use(now, HERE), id: p.id }, now, HERE), false, 'another phone that says it is this one');
  assert.equal(await fits([kept], p.use(now, HERE, 1), now, HERE), false, 'the phone has not checked who it was'); assert.equal(await fits([kept], { ...good, auth: Buffer.alloc(37).toString('base64url') }, now, HERE), false); assert.equal(await fits([kept], {}, now, HERE), false); assert.equal(await fits([kept], undefined, now, HERE), false); assert.equal(await fits([], good, now, HERE), false);
  assert.equal(await shown(p.make(asked, HERE), dare(), HERE), null); assert.equal(await shown({ ...p.make(asked, HERE), key: 'x'.repeat(60) }, asked, HERE), null); assert.equal(await shown({ ...p.make(asked, HERE), alg: 5 }, asked, HERE), null); assert.equal(await shown(undefined, asked, HERE), null);
});
test('wrapped numbers of every length', () => { const der = (r, s) => { const n = (x) => { const b = Buffer.from(x[0] & 0x80 ? [0, ...x] : x); return Buffer.concat([Buffer.from([2, b.length]), b]); }, all = Buffer.concat([n(r), n(s)]); return Buffer.concat([Buffer.from([0x30, all.length]), all]); }; assert.equal(unwrap(der([1], [0x80, 2]))[31], 1); assert.deepEqual([...unwrap(der([1], [0x80, 2])).subarray(62)], [0x80, 2]); assert.equal(unwrap(Buffer.from([0x30, 2, 2, 9])), null); assert.equal(unwrap(Buffer.from('hello')), null); });
