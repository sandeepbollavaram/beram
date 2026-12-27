import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isUpiId, total } from '../core/bill.js';
import { roman } from '../core/roman.js';
import { paid } from '../core/money.js';
import { apply, counter, openShop, replay, understand } from '../core/shop.js';
import { goods, play } from '../sim/play.js';
import { morning } from '../sim/people.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
function shop(settings = {}) {
  const opening = openShop({ ...kind, name: 'Test', language: 'te', upi: 'test@upi', date: '2026-12-26' }), journal = []; Object.assign(opening.settings, settings);
  let now = opening;
  const put = (facts, more = {}) => { journal.push({ n: journal.length + 1, at: journal.length * 1000, by: null, facts, ...more }); now = apply(now, journal.at(-1)); return now; };
  return { put, journal, opening, say: (...all) => all.map((text) => { const fact = paid(text, now); return put(fact ? [fact] : understand(now, text).facts, { said: text }); }).at(-1), get now() { return now; } };
}

test('a price is talked over and agreed', () => {
  const s = shop(); s.say('టమాటా ఎంత?', 'కిలో 45', '35కి ఇస్తారా?'); assert.deepEqual(counter(s.now).talk.offers, [45, 35]);
  s.say('రాదండి, 40', 'సరే రెండు కిలోలు ఇవ్వండి'); const view = counter(s.now); assert.deepEqual([view.bill.total, view.bill.lines[0].offers, view.talk], [80, [45, 35, 40], null]); assert.match(view.bill.upi, /am=80\.00/);
  assert.equal(s.now.goods.find((g) => g.id === 'tomato').price, 40, 'what one customer hears is not the price for everybody');
});
test('no code while a price is still open', () => {
  const s = shop(); s.say('ఉల్లిపాయ మూడు కిలోలు'); assert.ok(counter(s.now).bill.upi); s.say('25కి ఇస్తారా?'); assert.deepEqual([counter(s.now).bill.open, counter(s.now).bill.upi], [true, null]);
  s.say('రాదు'); s.say('సరే'); assert.equal(counter(s.now).bill.total, 105);
});
test('undo crosses a line out, and every line knows its sentences', () => {
  const s = shop(); s.say('టమాటా కిలో', 'ఉల్లిపాయ రెండు కిలోలు', 'ఉల్లిపాయ మూడు చాలు'); assert.deepEqual(s.now.bill.lines.map((l) => l.from), [[1], [2, 3]]);
  s.journal[2].off = true; assert.equal(total(replay(s.opening, s.journal).bill), 110); s.journal[2].off = false; assert.deepEqual(replay(s.opening, s.journal), s.now, 'the journal adds up to the same shop');
});
test('the whole bill is rounded', () => { const s = shop(); s.say('ఉల్లిపాయ మూడు కిలోలు', 'మొత్తం ఎంత?', 'వంద చేసుకోండి'); assert.deepEqual([counter(s.now).bill.total, counter(s.now).bill.was, counter(s.now).bill.upi], [100, 105, null]); s.say('సరే'); assert.deepEqual([total(s.now.bill), s.now.bill.off], [100, 5]); });
test('money: a moment to say no, then the day and the stock', () => {
  const s = shop(); s.say('టమాటా రెండు కిలోలు', 'క్యాష్ ఇచ్చాడు'); assert.deepEqual([s.now.closing.how, s.now.bill.status], ['cash', 'paying']);
  s.say('ఒక కట్ట కొత్తిమీర కూడా ఇవ్వండి'); assert.equal(s.now.closing, null, 'it was said about another sum'); s.put([{ do: 'confirm' }]); assert.notEqual(s.now.bill.status, 'paid');
  s.say('క్యాష్ ఇచ్చాడు'); s.put([{ do: 'confirm' }]); assert.deepEqual([s.now.day.bills[0].total, s.now.goods[0].stock], [90, 38]); s.say('ఉల్లిపాయ కిలో'); assert.equal(s.now.bill.no, 2);
});
test('what is no payment', () => {
  const s = shop(); s.say('టమాటా రెండు కిలోలు');
  for (const text of ['డబ్బులు ఇచ్చాడా?', 'డబ్బులు ఇచ్చాడా', 'నిన్న డబ్బులు ఇచ్చాడు', 'డబ్బులు ఇస్తాను', 'నలభై ఇచ్చాడు', 'पैसे दे दो', 'पैसे नहीं आए', 'பணம் வரல', 'He has not paid', 'Did he pay?', 'I will pay by phone']) assert.equal(paid(text, s.now), null, text);
  for (const [text, how] of [['వాడు డబ్బులిచ్చేసాడు', 'cash'], ['వంద ఇచ్చాడు', 'cash'], ['ఫోన్ పే వచ్చింది', 'phone'], ['పేమెంట్ వచ్చింది', 'phone'], ['पैसे दे दिए', 'cash'], ['கேஷ் குடுத்துட்டாரு', 'cash'], ['He paid', 'cash']]) assert.equal(paid(text, s.now)?.how, how, text);
});
test('the account book: a name, no name, the wrong name', () => {
  const s = shop({ check: 'none' }); s.say('టమాటా కిలో', 'రమణ గారి ఖాతాలో రాయండి'); assert.deepEqual(s.now.book, { 'రమణ': 40 });
  s.put([{ do: 'person', name: 'పద్మ' }]); assert.deepEqual(s.now.book, { 'పద్మ': 40 }); s.put([{ do: 'back', name: 'పద్మ', rupees: 15 }]); assert.deepEqual(s.now.book, { 'పద్మ': 25 });
  s.say('ఉల్లిపాయ కిలో'); s.put([{ do: 'book' }]); assert.equal(counter(s.now).asked, 'name');
});
test('"add five kilos" is stock, unless a customer is buying', () => { const s = shop(); s.say('టమాటా 5 కిలోలు యాడ్ చెయ్'); assert.deepEqual([s.now.goods[0].stock, s.now.bill.lines.length], [45, 0]); s.say('ఉల్లిపాయ కిలో', 'టమాటా 2 కిలోలు యాడ్ చెయ్'); assert.deepEqual([s.now.goods[0].stock, total(s.now.bill)], [45, 115]); });
test('payment addresses', () => { assert.deepEqual(['shop@upi', 'a.b-1@okaxis', 'no', 'x@', 'a b@upi'].map(isUpiId), [true, true, false, false, false]); });

test('three hundred invented mornings, and not one wrong rupee', () => {
  const wrong = []; for (let seed = 70_001; seed <= 70_300; seed++) { const story = morning(seed, goods), done = play(story); if (done.wrong) wrong.push(`${seed}: ${done.wrong.k}`); }
  assert.deepEqual(wrong, []);
});
test('the name in the payment code, in Latin letters', () => { assert.deepEqual(['శ్రీ లక్ష్మి కూరగాయలు', 'श्री गणेश', 'Raju & Sons'].map((n) => roman(n)), ['Sri Lakshmi Kuragayalu', 'Sri Ganesh', 'Raju & Sons']); });
