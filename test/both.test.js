// "Two kilos for sixty": sixty for both, not for each. This is about money, so the bill is asked as well.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { sum } from '../core/bill.js';
import { apply, openShop, understand } from '../core/shop.js';
import { LISTS, MOMENT } from '../sim/sentences.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), at = (language, ...facts) => facts.reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'Test', language, upi: 'a@upi', date: '2026-12-27' }));
const says = (shop, said) => understand(shop, said).facts.filter((f) => f.do !== 'topic'), told = (facts) => facts.map((f) => [f.do, f.good, f.rupees ?? f.qty, f.by].filter((x) => x !== undefined).join(' ')).sort().join(' & ');
test('a price for several kilos and a price for one, in eleven languages', () => {
  for (const { where, text, right } of [...LISTS.thirtyfifth, ...LISTS.thirtysixth]) { const [language, moment] = where.split(' '), said = told(says(at(language, ...MOMENT[moment]), text)), quiet = said.replace(/^price (\w+) (\d+) shop$/, 'tag $1 $2'); assert.ok(right.some((r) => r.split(' & ').sort().join(' & ') === quiet), `${text} -> ${said}`); }
});
test('when the shop agrees, both kilos together cost what was said', () => {
  for (const [language, said, total] of [['en', 'two kilos of tomatoes for sixty rupees please', 60], ['te', 'అరవై రూపాయలకి రెండు కిలోల టమాటా ఇవ్వండి', 60], ['hi', 'पाँच किलो आलू सौ रुपये में दे दीजिए', 100], ['ml', 'മുന്നൂറു രൂപയ്ക്ക് പത്തു കിലോ സവാള തരൂ', 300]]) {
    let s = at(language); s = apply(s, { n: 1, at: 1, facts: says(s, said) }); s = apply(s, { n: 2, at: 2, facts: says(s, { en: 'okay', te: 'సరే', hi: 'ठीक है', ml: 'ശരി' }[language]) }); assert.equal(sum(s.bill), total, said);
  }
});
test('"okay?" is a question, "okay" is a yes', () => {
  const asked = at('en', ...MOMENT.asked); assert.equal(told(says(asked, 'thirty five, okay?')), 'price tomato 35 customer'); assert.equal(told(says(asked, 'okay, thirty five')), 'price tomato 35 both');
});
test('a hundred in Malayalam, written both ways', () => { for (const word of ['നൂറ്', 'നൂറു']) assert.equal(told(says(at('ml'), `അഞ്ചു കിലോ ഉരുളക്കിഴങ്ങ് ${word} രൂപയ്ക്ക് തരുമോ?`)), 'price potato 20 customer & want potato 5'); });
