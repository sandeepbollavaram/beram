// "Potatoes for twenty rupees" is a sum, "will you give them for twenty?" a price for the kilo.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply } from '../core/shop.js';
import { think } from '../server/mind.js';
import { before } from '../sim/latin.js';
import { LATER, worth, WORTH } from '../sim/worth.js';

test('a sum or a price, in eleven languages', async () => { assert.equal(WORTH.length + LATER.length, 69); assert.deepEqual((await worth([...WORTH, ...LATER])).filter((x) => x.wrong), []); });
test('the sum is the sum on the bill, and no price of the shop has changed', async () => {
  for (const [language, said, good, rupees] of [['mr', 'वीस रुपयांचे बटाटे द्या', 'potato', 20], ['en', 'potatoes for fifty please', 'potato', 50], ['hi', 'सौ रुपये के टमाटर दे दो', 'tomato', 100]]) {
    const shop = before(language, 'want'), { facts } = await think(said, shop), after = apply(shop, { n: 9, at: 9000, facts }), [line] = after.bill.lines, price = shop.goods.find((g) => g.id === good).price;
    assert.equal(line.good, good, said); assert.equal(Math.round(line.qty * line.price), rupees, said); assert.equal(after.goods.find((g) => g.id === good).price, price, said);
  }
});
