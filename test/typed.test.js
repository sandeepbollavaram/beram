// People type their own language with English letters. And whoever types English stays in English.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { typed } from '../core/typed.js';
import { LANGUAGES } from '../core/lexicon.js';
import { roman } from '../core/roman.js';
import { think } from '../server/mind.js';
import { before, LATER, LATIN, latin } from '../sim/latin.js';
import { boss, BOSS, LATER as BOSS2 } from '../sim/latinboss.js';
import * as WRITTEN from '../sim/sentences.js';

test('"tamatar kitne ka hai", in eleven languages, each in its own spelling', async () => { assert.equal(LATIN.length + LATER.length, 93); assert.deepEqual((await latin([...LATIN, ...LATER])).filter((x) => x.wrong), []); });
test('English stays English, and what is written in its own letters stays as it is', () => {
  for (const text of ['can you do it for 30', 'no, that is all', 'how much is it in all?', 'hi, one kilo of onions', 'do you have any mirch', 'Write it on Venu\'s account', 'I will pay by GPay', 'two kilos of aloo please', 'రెండు కిలోలు tomatoes ఇవ్వండి', 'किलो 40']) for (const at of ['en', 'te', 'hi']) assert.equal(typed(text, at), text);
  const all = Object.values(WRITTEN.LISTS).flat().map((x) => x.text).filter((t) => t && /^[\x20-\x7e]+$/.test(t)); assert.ok(all.length > 100); const changed = all.filter((t) => typed(t, 'en') !== t); assert.ok(changed.length <= all.length / 50, changed.join(' | '));
});
test('the owner types with English letters too: what was sold, what is left, what has come', async () => { assert.equal(BOSS.length + BOSS2.length, 70); assert.deepEqual((await boss([...BOSS, ...BOSS2])).filter((x) => x.wrong), []); });
test('every number up to sixty, in ten languages: no kilo too many and none too few', async () => {
  const SAY = { te: '# kilolu ullipaya ivvandi', hi: '# kilo pyaz dijiye', ta: '# kilo vengayam kudunga', kn: '# kilo eerulli kodi', ml: '# kilo savala tharu', mr: '# kilo kanda pahije', gu: '# kilo dungli aapo', bn: '# keji peyaj lagbe', pa: '# kilo gande chahide deo', od: '# kilo piaja darkar' }, wrong = []; let all = 0;
  for (const [l, say] of Object.entries(SAY)) for (const [own, v] of Object.entries(LANGUAGES[l].numbers)) { const word = roman(own).toLowerCase(); if (v < 1 || v > 60 || !Number.isInteger(v) || ['tu', 'for', 'atta'].includes(word)) continue; all++; const { facts } = await think(say.replace('#', word), before(l, 'want')), [f] = facts; if (facts.length !== 1 || f.good !== 'onion' || f.qty !== v) wrong.push(`${l} ${word} ${v} ${JSON.stringify(facts)}`); }
  assert.ok(all > 1400); assert.deepEqual(wrong, []);
});
