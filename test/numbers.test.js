// Every number a price can have, as it is said in five languages, with everything that hangs on it: "for thirty-eight",
// "thirty-eight rupees", "at thirty-eight a kilo?" Nothing is as bad as a wrong number.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goodsIndex, LANGUAGES } from '../core/lexicon.js';
import { pieces, split } from '../core/hear.js';

const index = goodsIndex(JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')).goods);
/** Reads the number out of a sentence: the only one in it. */
const read = (text) => { const all = pieces(split(text).words, index).filter((p) => ['number', 'price', 'amount'].includes(p.k)); return all.length === 1 ? all[0].v ?? all[0].qty : all.map((p) => p.v ?? p.qty); };
/** word for each number that has a word of its own, the first one in the list */
const own = (l) => { const out = {}; for (const [word, n] of Object.entries(LANGUAGES[l].numbers)) if (Number.isInteger(n)) out[n] ??= word; return out; };
const check = (cases) => { const wrong = cases.map(([text, n]) => [text, n, read(text)]).filter(([, n, got]) => got !== n); assert.deepEqual(wrong.slice(0, 12).map((x) => x.join(' ')), [], `${wrong.length} of ${cases.length} are wrong`); };
const upTo = (l, most) => { const w = own(l), hundred = { te: 'నూట', hi: 'एक सौ', en: 'a hundred and' }[l], say = (n) => w[n] ?? (n > 100 ? hundred && say(n - 100) && `${hundred} ${say(n - 100)}` : n > 20 && w[n - (n % 10)] && w[n % 10] ? (l === 'te' || l === 'en' ? `${w[n - (n % 10)]} ${w[n % 10]}` : null) : null); return Array.from({ length: most }, (_, i) => [i + 1, say(i + 1)]).filter(([, t]) => t); };

test('Telugu', () => { const all = upTo('te', 199); assert.ok(all.length > 190, `${all.length} numbers`); check(all.flatMap(([n, t]) => ['', ' రూపాయలు', 'కి', 'కే', 'కి ఇవ్వండి', 'కి ఇస్తారా?', ' చేసుకోండి'].filter((e) => !(n === 1 && e))
  .map((end) => [`${t}${end}`, n]))); });
test('Hindi', () => { const all = upTo('hi', 199); assert.ok(all.length > 90, `${all.length} numbers`); check(all.flatMap(([n, t]) => ['', ' रुपये', ' में', ' में दे दो', ' में दोगे?', ' लगा लो'].filter((e) => !(n <= 2 && e.length !== 6)).map((end) => [`${t}${end}`, n]))); });
test('Tamil', () => { const all = upTo('ta', 99); assert.ok(all.length > 60, `${all.length} numbers`); check(all.flatMap(([n, t]) => ['', ' ரூபாய்', 'க்கு', 'க்கு குடுங்க', 'க்கு தருவீங்களா?'].filter((e) => !(n === 1 && e)).map((end) => [`${t}${end}`, n]))); });
test('Kannada', () => { const all = upTo('kn', 99); assert.equal(all.length, 99); check(all.flatMap(([n, t]) => [t, `${t} ರೂಪಾಯಿ`, `${t} ರೂಪಾಯಿಗೆ ಕೊಡಿ`, ...(t.endsWith('ು') ? [`${t.slice(0, -1)}ಕ್ಕೆ`, `${t.slice(0, -1)}ಕ್ಕೆ ಕೊಡ್ತೀರಾ?`] : [])].filter((x) => !(n === 1 && x !== `${t} ರೂಪಾಯಿ`)).map((x) => [x, n]))); });
test('English', () => { const all = upTo('en', 199); assert.ok(all.length > 190, `${all.length} numbers`); check(all.flatMap(([n, t]) => [t, `${t} rupees`, `for ${t}`, `Give it for ${t}`, `Make it ${t}`].filter((x) => !(n === 1 && x !== `${t} rupees`)).map((x) => [x, n]))); });
test('digits, as the ear writes them', () => check(Array.from({ length: 300 }, (_, i) => i + 1).flatMap((n) => [`${n}`, `₹${n}`, `${n}కి`, `${n}-కి ఇవ్వు`, `${n} రూపాయలు`, `${n} में`, `${n} रुपये`, `${n}க்கு`, `${n} ரூபாய்`, `for ${n}`, `${n} rupees`].map((t) => [t, n]))));
