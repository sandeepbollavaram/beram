// "Yesterday" was a banana in Bengali (কাল, কলা), a husband was tea in Hindi, and "brother" was an eight in Malayalam. So every
// everyday word of the eleven languages is held against the goods of every shop. Found on 27 December 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { pieces, split } from '../core/hear.js';
import { goodsIndex, LANGUAGES } from '../core/lexicon.js';
import { apply, openShop, understand } from '../core/shop.js';
import { MOMENT } from '../sim/sentences.js';

const root = new URL('../shops/', import.meta.url), all = readdirSync(root).filter((f) => f.endsWith('.json')).map((f) => [f, JSON.parse(readFileSync(new URL(f, root), 'utf8'))]).filter(([, k]) => k.goods);
test('no everyday word is taken for something on the shelf', () => {
  const ghosts = all.flatMap(([f, kind]) => Object.values(LANGUAGES).flatMap((l) => { const shelf = goodsIndex(kind.goods, l.code), words = new Set([l.fill, l.others, l.pending, l.money, l.cash, l.took, l.left, ...Object.values(l.signs)].join(' ').split(/\s+/).filter((w) => w && !/[_*]/.test(w))); return [...words].filter((w) => pieces(split(w).words, shelf)[0]?.k === 'good').map((w) => `${f} ${l.code} ${w}`); }));
  assert.ok(all.length >= 2); assert.deepEqual(ghosts, []);
});
test('and the goods are still found, by every name that they have', () => { for (const [f, kind] of all) for (const g of kind.goods) for (const [l, name] of Object.entries(g.names)) { const [p] = pieces(split(name).words, goodsIndex(kind.goods, l)); assert.ok(p.k === 'good' && p.ids.includes(g.id), `${f} ${l} ${name}`); } });
const kind = all.find(([f]) => f === 'vegetables.json')[1], say = (language, moment, text) => understand(MOMENT[moment].reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-27' })), text).facts.filter((f) => f.do !== 'topic').map((f) => [f.do, f.good, f.qty ?? f.rupees].filter((x) => x !== undefined).join(' ')).join(' & ');
test('yesterday, brother, and lemons too', () => {
  assert.equal(say('bn', 'asked', 'কাল তো তিরিশ ছিল, আজ চল্লিশ কেন?'), 'price tomato 30'); assert.equal(say('bn', 'buying', 'কাল আসব'), ''); assert.equal(say('bn', 'buying', 'এক ডজন কলা দিন'), 'want banana 1');
  assert.equal(say('ml', 'empty', 'ഇന്ന് അഞ്ച് കിലോ കാരറ്റ് വന്നു ഏട്ടാ'), 'stock carrot 5'); assert.equal(say('ml', 'buying', 'നാരങ്ങയും നാലെണ്ണം തരൂ'), 'want lemon 4'); assert.equal(say('bn', 'buying', 'লেবুও চারটে দিন'), 'want lemon 4'); assert.equal(say('ml', 'asked', 'വില ഒന്ന് കുറയ്ക്കാമോ'), 'cheaper tomato');
});
test('no everyday word is a number, only because it sounds like one', () => {
  const twice = new Set(['दो']); // "give" and "two" are one word in Hindi: the sentence decides
  assert.deepEqual(Object.values(LANGUAGES).flatMap((l) => { const shelf = goodsIndex(kind.goods, l.code); return [...new Set([l.fill, l.others, l.pending, l.money, l.cash, l.took, l.left, ...Object.values(l.signs)].join(' ').split(/\s+/).filter((w) => w && !/[_*]/.test(w) && !twice.has(w)))].filter((w) => { const [p] = pieces(split(w).words, shelf); return ['number', 'amount', 'price'].includes(p?.k) && !p.guess; }).map((w) => `${l.code} ${w}`); }), []);
});
test('the digits of every script count', () => { for (const [l, text] of [['hi', '१२ किलो'], ['mr', '१२ किलो'], ['bn', '১২ কেজি'], ['pa', '੧੨ ਕਿਲੋ'], ['gu', '૧૨ કિલો'], ['od', '୧୨ କିଲୋ'], ['ta', '௧௨ கிலோ'], ['te', '౧౨ కిలోలు'], ['kn', '೧೨ ಕೆಜಿ'], ['ml', '൧൨ കിലോ'], ['en', '12 kilos']]) { const [p] = pieces(split(text).words, goodsIndex(kind.goods, l)); assert.equal(p.qty, 12, text); assert.equal(p.unit, 'kg', text); } });
test('"thirty-five I give" is what a customer pays, "for thirty-five I give" what a shop sells for', () => {
  const by = (l, moment, text) => understand(MOMENT[moment].reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language: l, upi: 's@upi', date: '2026-12-27' })), text).facts.filter((f) => f.do === 'price').map((f) => `${f.rupees} ${f.by}`).join();
  for (const [l, pays, sells] of [['te', 'ముప్పై ఐదు ఇస్తాను', 'ముప్పై ఎనిమిదికి ఇస్తాను'], ['hi', 'पैंतीस दूँगा', 'अड़तीस में दूँगा'], ['ta', 'முப்பத்தஞ்சு தரேன்', 'முப்பத்தெட்டுக்கு தரேன்'], ['kn', 'ಮೂವತ್ತೈದು ಕೊಡ್ತೀನಿ', 'ಮೂವತ್ತೆಂಟಕ್ಕೆ ಕೊಡ್ತೀನಿ'], ['ml', 'മുപ്പത്തഞ്ച് തരാം', 'മുപ്പത്തെട്ടിന് തരാം'], ['mr', 'पस्तीस देतो', 'अडतीसला देतो'], ['gu', 'પાંત્રીસ આપીશ', 'આડત્રીસમાં આપીશ'], ['bn', 'পঁয়ত্রিশ দেব', 'আটত্রিশে দেব'], ['pa', 'ਪੈਂਤੀ ਦੇਵਾਂਗਾ', 'ਅਠੱਤੀ ਵਿੱਚ ਦੇਵਾਂਗਾ'], ['od', 'ପଞ୍ଚତିରିଶ ଦେବି', 'ଅଠତିରିଶରେ ଦେବି'], ['en', 'I will give thirty five', 'I will give it for thirty eight']]) { assert.equal(by(l, 'asked', pays), '35 customer', pays); assert.equal(by(l, 'offered', sells), '38 shop', sells); }
});
test('"not a rupee less" is no price', () => { assert.equal(say('te', 'offered', 'ఒక్క రూపాయి కూడా తగ్గదు'), 'refuse'); assert.equal(say('te', 'empty', 'టమాటా నలభై ఐదు, ఒక్క రూపాయి కూడా తగ్గదు'), 'tag tomato 45 & floor tomato 45'); assert.equal(say('od', 'asked', 'ଟିକେ କମ୍ କରନ୍ତୁ ନା'), 'cheaper tomato'); });
test('few customers are no wish for a lower price, and the shop takes its two rupees off itself', () => {
  for (const [l, text] of [['te', 'ఇవాళ జనం తక్కువ'], ['hi', 'आज ग्राहक कम हैं'], ['gu', 'આજે ઘરાક ઓછા છે']]) assert.equal(say(l, 'empty', text), '', text); assert.equal(say('hi', 'asked', 'थोड़ा कम करो'), 'cheaper tomato');
  const who = (l, text) => understand(MOMENT.offered.reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'S', language: l, upi: 's@upi', date: '2026-12-27' })), text).facts.map((f) => `${f.rupees} ${f.by}`).join();
  assert.equal(who('te', 'రెండు రూపాయలు తగ్గిస్తాను'), '38 shop'); assert.equal(who('te', 'రెండు రూపాయలు తగ్గించండి'), '38 customer'); assert.equal(say('gu', 'buying', 'બીજું એક કિલો ટામેટાં'), 'more tomato 1');
});
