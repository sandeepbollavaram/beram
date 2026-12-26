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
