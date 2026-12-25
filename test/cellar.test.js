// The database of a shop at Cloudflare, tried with the same SQLite that Node brings along.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { cellar, common, ledger, phrases } from '../cloud/cellar.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), room = () => { const db = new DatabaseSync(':memory:'); return { exec: (what, ...with_) => { const all = db.prepare(what).all(...with_); return { toArray: () => all }; } }; };

test('a shop is still there after the room has slept, with its bill, its people and its keys', async () => {
  const sql = room(), one = shops({ store: cellar(sql), idle: 0 }), { id, key } = await one.create({ ...kind, name: 'A', language: 'te', sample: true }, 'shop-0001'); assert.equal(id, 'shop-0001');
  await one.write(id, () => ({ said: 'old', facts: [{ do: 'want', good: 'onion', qty: 9 }] })); const keys = await one.claim(id, { ...kind, name: 'B', language: 'hi' }); assert.equal(await one.enter(id, key), null, 'the old key is worth nothing');
  await one.write(id, () => ({ said: 'two kilos', facts: [{ do: 'want', good: 'tomato', qty: 2 }] })); const pass = await one.pass(id);
  const two = shops({ store: cellar(sql), idle: 0 }), it = await two.enter(id, keys.key); assert.deepEqual([it.shop.name, it.shop.bill.lines.map((l) => [l.good, l.qty]), two.owns(id, keys.key), two.owns(id, keys.owner), await two.passes(id, pass), await two.passes(id, 'something')], ['B', [['tomato', 2]], false, true, true, false]);
  assert.equal(await two.create({ ...kind, name: 'C', language: 'te' }, id), null, 'the name is taken'); assert.equal((await two.recover(id, keys.number)).length, 24);
});
test('a room holds one shop, and nobody moves in on top of it', async () => {
  const sql = room(); await shops({ store: cellar(sql), idle: 0 }).create({ ...kind, name: 'A', language: 'te' }, 'shop-0001'); const other = shops({ store: cellar(sql), idle: 0, report() {}, again: 1e6 });
  await assert.rejects(() => other.create({ ...kind, name: 'B', language: 'te' }, 'shop-0002')); assert.equal((await shops({ store: cellar(sql), idle: 0 }).load('shop-0001')).shop.name, 'A');
});
test('spoken sentences: the newest stay', () => {
  const sql = room(); let now = 0; const kept = phrases(sql, { clock: () => ++now }); for (let i = 0; i < 181; i++) kept.keep(`te ${i}`, [Buffer.alloc(3000, i), Buffer.alloc(9000, i)]); kept.keep('short', [Buffer.alloc(10)]);
  assert.deepEqual([kept.get('te 0'), kept.get('short')], [null, null]); assert.deepEqual([Buffer.concat(kept.get('te 169')).length, kept.get('te 169')[0][0]], [12000, 169]);
});
test('a sentence without a name is paid for once, one with a name does not leave the shop', async () => {
  const all = phrases(room()), far = () => ({ whole: async (k) => all.whole(k), keep: async (k, sound) => all.keep(k, [Buffer.from(sound)]) }), one = common(phrases(room()), far), two = common(phrases(room()), far), wait = () => new Promise((r) => { setTimeout(r, 10); });
  one.keep('te 72', [Buffer.alloc(9000, 7)], false); one.keep('te Sita 72', [Buffer.alloc(5000, 8)], true); await wait();
  assert.equal(Buffer.concat(await two.get('te 72', false)).length, 9000); assert.deepEqual([await two.get('te Sita 72', true), await two.get('te Sita 72', false)], [null, null]); assert.equal((await one.get('te Sita 72', true))[0][0], 8);
  const lost = common(phrases(room()), () => ({ whole: () => new Promise(() => {}), keep: async () => { throw new Error('away'); } }), 30), before = Date.now(); assert.equal(await lost.get('te 72', false), null); assert.ok(Date.now() - before < 200, 'Beram does not wait for it');
});
test('what a day has cost', () => { const book = ledger(room()); assert.equal(book.get('2026-12-25'), 0); book.add('2026-12-25', 1.5); assert.equal(book.add('2026-12-25', 1), 2.5); assert.equal(book.get('2026-12-26'), 0); });
