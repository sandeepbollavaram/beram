import test from 'node:test';
import assert from 'node:assert/strict';
import { alphabet, loose, rewrite, sound } from '../core/letters.js';

test('one word, one key, whatever the letters', () => {
  for (const [telugu, hindi] of [['ప్యాజ్', 'प्याज'], ['దో', 'दो'], ['కిలో', 'किलो'], ['ఆలూ', 'आलू'], ['పాంచ్', 'पाँच'], ['దేనా', 'देना'], ['టమాటర్', 'टमाटर']]) {
    assert.equal(sound(telugu), sound(hindi), `${telugu} ${hindi}`);
  }
  assert.equal(sound('पांच'), sound('पाँच'));
  assert.equal(sound('साढ़े'), sound('साढे'), 'the dot under a letter');
});

test('seven stays seven and sixty stays sixty', () => {
  assert.notEqual(sound('सात'), sound('साठ'));
  assert.equal(loose(sound('टमाटा')), loose(sound('టమాట')));
  assert.equal(loose('ivvandi'), loose(sound('ఇవ్వండి')), 'typed in Latin letters');
  assert.equal(loose('entha'), loose(sound('ఎంత')));
});

test('Hindi that was written down in Telugu letters gets its own letters back', () => {
  assert.equal(rewrite('దో కిలో ప్యాజ్ దే దో', 'hi'), 'दो किलो प्याज दे दो');
  assert.equal(rewrite('2 kilo, ₹40', 'hi'), '2 kilo, ₹40');
  assert.deepEqual(['టమాటా ఎంత', 'प्याज', 'வெங்காயம்', 'onion', '42'].map(alphabet), ['te', 'hi', 'ta', 'en', null]);
});
