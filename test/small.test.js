// The small words of every day. Found on 27 December 2026 by an examiner who had never seen the rules: "sir" was a four in Tamil,
// "give!" was the payment code in Kannada, and "brinjal instead of the onions" threw the brinjal out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apply, openShop, understand } from '../core/shop.js';
import { MOMENT } from '../sim/sentences.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), say = (language, moment, text) => understand(MOMENT[moment].reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-27' })), text).facts.filter((f) => f.do !== 'topic').map((f) => [f.do, f.good, f.qty ?? f.rupees].filter((x) => x !== undefined).join(' ')).sort().join(' & ');
test('"sir" is no number, in no language', () => {
  for (const [l, text] of [['ta', 'ரெண்டு கிலோ குடுங்க சார்'], ['ta', 'சார், ரெண்டு கிலோ குடுங்க'], ['te', 'రెండు కిలోలు ఇవ్వండి సార్'], ['kn', 'ಎರಡು ಕೆಜಿ ಕೊಡು ಸಾರ್'], ['ml', 'രണ്ട് കിലോ തരൂ സാർ'], ['hi', 'दो किलो दे दो सर'], ['mr', 'दोन किलो द्या साहेब'], ['gu', 'બે કિલો આપો સર'], ['bn', 'দু কেজি দিন স্যার'], ['pa', 'ਦੋ ਕਿਲੋ ਦੇ ਦਿਓ ਸਰ'], ['od', 'ଦୁଇ କିଲୋ ଦିଅ ସାର'], ['en', 'two kilos please, sir']]) assert.equal(say(l, 'asked', text), 'want tomato 2', text);
});
test('instead of: what stands before the word goes, in English what stands behind it', () => {
  for (const [l, text] of [['en', 'a kilo of brinjal instead of the onions'], ['en', 'instead of the onions a kilo of brinjal'], ['te', 'ఉల్లిపాయల బదులు ఒక కిలో వంకాయలు'], ['ta', 'வெங்காயத்துக்குப் பதிலா ஒரு கிலோ கத்திரிக்காய்'], ['mr', 'कांद्याऐवजी एक किलो वांगी'], ['gu', 'ડુંગળીને બદલે એક કિલો રીંગણ']]) assert.equal(say(l, 'buying', text), 'drop onion & want brinjal 1', text);
});
test('what is left over is not sold, and "I cannot carry it" refuses nothing', () => {
  assert.equal(say('en', 'empty', 'only two dozen bananas are left'), ''); assert.equal(say('te', 'empty', 'క్యాబేజీ అయిపోయింది, రెండు మూడు మాత్రమే మిగిలాయి'), 'out cabbage'); assert.equal(say('kn', 'buying', 'ಕೈಲಿ ಹಿಡಿಯೋಕೆ ಆಗಲ್ಲ, ಒಂದು ಬ್ಯಾಗ್ ಕೊಡು'), ''); assert.equal(say('kn', 'offered', 'ಆಗಲ್ಲ'), 'refuse');
});
