// People type their own language with English letters. And whoever types English stays in English.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { typed } from '../core/typed.js';
import { LATER, LATIN, latin } from '../sim/latin.js';
import * as WRITTEN from '../sim/sentences.js';

test('"tamatar kitne ka hai", in eleven languages, each in its own spelling', async () => { assert.equal(LATIN.length + LATER.length, 93); assert.deepEqual((await latin([...LATIN, ...LATER])).filter((x) => x.wrong), []); });
test('English stays English, and what is written in its own letters stays as it is', () => {
  for (const text of ['can you do it for 30', 'no, that is all', 'how much is it in all?', 'hi, one kilo of onions', 'do you have any mirch', 'Write it on Venu\'s account', 'I will pay by GPay', 'two kilos of aloo please', 'రెండు కిలోలు tomatoes ఇవ్వండి', 'किलो 40']) for (const at of ['en', 'te', 'hi']) assert.equal(typed(text, at), text);
  const all = Object.values(WRITTEN.LISTS).flat().map((x) => x.text).filter((t) => t && /^[\x20-\x7e]+$/.test(t)); assert.ok(all.length > 100); const changed = all.filter((t) => typed(t, 'en') !== t); assert.ok(changed.length <= all.length / 50, changed.join(' | '));
});
