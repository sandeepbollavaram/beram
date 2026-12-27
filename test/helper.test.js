// Somebody who helps in the shop sells with a key of their own. What they must not see is never sent to them, and what they
// must not do is refused, whatever their phone says.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { app } from '../server/app.js';
import { Line } from '../box/line.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), ends = [], folder = mkdtempSync(join(tmpdir(), 'beram-helper-'));
async function until(what, ms = 4000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const start = (server) => new Promise((r) => { const all = new Set(); server.on('connection', (s) => all.add(s)); server.listen(0, '127.0.0.1', () => r(server.address().port)); server.end = () => { server.close(); for (const s of all) s.destroy(); }; ends.push(server.end); });
after(() => { for (const e of ends.reverse()) try { e(); } catch { /* gone already */ } rmSync(folder, { recursive: true, force: true }); setTimeout(() => process.exit(), 200).unref(); });
function device(port, { owner = false, link = null, kept = new Map() } = {}) {
  if (link) { const [id, key] = link.split('.'); kept.set(owner ? 'beram-owner' : 'beram', JSON.stringify({ id, key })); }
  const it = { all: [], view: null, books: null, kept }, on = new Proxy({}, { get: (_, t) => (['ready', 'away', 'gone'].includes(t) ? undefined : t === 'sound' ? () => {} : (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; if (m.t === 'books') it.books = m.books; }) });
  it.line = new Line(on, { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, owner, patience: 800 }); ends.push(() => it.line.close()); it.got = (t) => it.all.findLast((m) => m.t === t); it.why = () => it.all.filter((m) => m.t === 'trouble' && m.why !== 'no_key').at(-1)?.why; return it;
}
const code = async (box) => { box.all.length = 0; box.line.send({ t: 'door' }); const { key } = await until(() => box.got('door')); return `${box.line.shop.id}.${key ?? box.line.shop.key}`; };
const claim = { t: 'claim', name: 'Lakshmi', language: 'en', upi: 'lakshmi@okaxis', kind: 'kirana' }, press = (...facts) => ({ t: 'press', by: 'owner', facts }), price = (books) => books.goods.find((g) => g.id === 'sugar').price;
/** The box, the owner's phone, and the phone of a helper. The owner has paid 37.11 for the sugar, and Ramesh has an account. */
async function shop(server = app({ folder })) {
  const port = await start(server), box = device(port); await until(() => box.view); const phone = device(port, { owner: true, link: await code(box) }); await until(() => phone.books); phone.line.send(claim); const { number } = await until(() => phone.got('shop')); await until(() => box.view.name === claim.name);
  phone.line.send(press({ do: 'stock', good: 'sugar', qty: 5, cost: 37.11 }, { do: 'tag', good: 'sugar', rupees: 46 }, { do: 'floor', good: 'sugar', rupees: 41.5 })); await until(() => phone.books.goods.find((g) => g.id === 'sugar').cost);
  const helper = device(port, { owner: true, link: await code(box) }); await until(() => helper.why() === 'ask_owner'); const { pass } = await until(() => phone.got('knock')); phone.line.send({ t: 'allow', pass, key: phone.line.shop.key, as: 'helper' }); await until(() => helper.books); return { server, port, box, phone, helper, number };
}

test('a helper sells and sees the goods; what the owner earns never reaches their phone', async () => {
  const { box, phone, helper } = await shop(); assert.equal(helper.books.helper, true); assert.equal(price(helper.books), 46); assert.notEqual(helper.line.shop.key, phone.line.shop.key); assert.notEqual(helper.line.shop.key, box.line.shop.key); assert.equal(phone.books.helpers, 1);
  helper.line.send({ t: 'text', text: 'two kilos of sugar' }); await until(() => box.view.bill.total === 92); helper.line.send(press({ do: 'paid', how: 'cash', sure: true })); await until(() => phone.books.day.bills.length === 1); box.line.send({ t: 'text', text: 'a kilo of sugar' }); await until(() => box.view.bill.lines.length === 1); await until(() => helper.books.goods.find((g) => g.id === 'sugar').stock === phone.books.goods.find((g) => g.id === 'sugar').stock); await wait(60);
  const all = JSON.stringify(helper.all.filter((m) => m.t === 'books')), seen = JSON.stringify(helper.all); assert.equal(helper.books.day.bills.length, 0); for (const secret of ['37.11', '41.5', '"cost"', '"floor"', '"margin"', '"helpers"']) assert.ok(!seen.includes(secret), secret); assert.ok(!all.includes('okaxis') && !all.includes('"was"'));
});
test('what only the owner may do is refused, also when the helper says it is the owner who speaks', async () => {
  const { port, box, phone, helper, number } = await shop(), before = JSON.stringify([phone.books.goods, phone.books.upi, phone.books.settings, phone.books.name]); helper.all.length = 0;
  for (const m of [press({ do: 'tag', good: 'sugar', rupees: 1 }), press({ do: 'stock', good: 'sugar', qty: 100 }), press({ do: 'gone', id: 'sugar' }), press({ do: 'settings', value: { name: 'Mine', trust: true } }), press({ do: 'floor', good: 'sugar', rupees: 1 }), press({ do: 'back', name: 'Ramesh', rupees: 512 }), { t: 'pair' }, { t: 'pair', proof: number }, { t: 'pin', proof: number, pin: '7391' }, { t: 'plan' }, { t: 'dismiss' }, { ...claim, name: 'Mine' }]) helper.line.send(m);
  for (const who of [helper, box]) who.line.send({ t: 'text', by: 'owner', text: 'sugar 5' }); await wait(200); assert.equal(JSON.stringify([phone.books.goods, phone.books.upi, phone.books.settings, phone.books.name]), before); assert.equal(helper.got('paired'), undefined); assert.equal(helper.got('pin'), undefined); assert.equal(helper.got('plan'), undefined); assert.equal(phone.books.helpers, 1);
  const friend = device(port, { owner: true, link: await code(box) }); await until(() => friend.why() === 'ask_owner'); const { pass } = await until(() => phone.got('knock')); for (const as of ['helper', 'owner']) helper.line.send({ t: 'allow', pass, key: helper.line.shop.key, as }); await wait(100); assert.equal(friend.books, null, 'a helper lets nobody in');
});
test('the owner may trust helpers with the prices, but never with what was paid', async () => {
  const { phone, helper } = await shop(); phone.line.send(press({ do: 'settings', value: { trust: true } })); await until(() => helper.books.settings.trust); helper.line.send(press({ do: 'tag', good: 'sugar', rupees: 48 })); await until(() => price(phone.books) === 48);
  helper.line.send(press({ do: 'stock', good: 'sugar', qty: 1, cost: 1 })); helper.line.send(press({ do: 'settings', value: { upi: 'thief@upi' } })); await wait(120); assert.deepEqual([phone.books.goods.find((g) => g.id === 'sugar').cost, phone.books.upi, price(phone.books)], [37.11, 'lakshmi@okaxis', 48]);
});
test('the owner takes the keys back; after a new start they still open nothing', async () => {
  const { server, box, phone, helper } = await shop(); phone.line.send({ t: 'dismiss' }); await until(() => helper.why() === 'shut'); await until(() => phone.books.helpers === 0); helper.line.send(press({ do: 'undo' })); server.end();
  const port = await start(app({ folder })), late = device(port, { owner: true, kept: helper.kept }); await until(() => late.why() === 'shut'); assert.equal(late.books, null); const again = device(port, { owner: true, kept: phone.kept }), counter = device(port, { kept: box.kept }); await until(() => again.books && counter.view); assert.equal(again.books.name, claim.name);
});
test('a helper stays a helper when the server starts again; who finds the lost phone loses every key', async () => {
  const { server, box, phone, helper, number } = await shop(); server.end(); const port = await start(app({ folder })), kept = device(port, { owner: true, kept: helper.kept }); await until(() => kept.books); assert.equal(kept.books.helper, true);
  const counter = device(port, { kept: box.kept }); await until(() => counter.view); const fresh = device(port, { owner: true, link: await code(counter) }); await until(() => fresh.why() === 'ask_owner'); fresh.line.prove(number); await until(() => fresh.books); await until(() => kept.why() === 'shut'); assert.equal(fresh.books.helpers, 0); assert.ok(phone);
});
test('a key for payment messages needs the PIN: whoever has it can say that money has come', async () => {
  const { phone, number } = await shop(); phone.all.length = 0; phone.line.send({ t: 'pair' }); await until(() => phone.why() === 'pin'); phone.line.send({ t: 'pair', proof: '4711' }); await until(() => phone.why() === 'wrong_pin'); assert.equal(phone.got('paired'), undefined); phone.line.send({ t: 'pair', proof: number }); await until(() => phone.got('paired'));
});
test('the owner sees who has changed what, and nobody signs with another name', async () => {
  const { box, phone, helper } = await shop(); phone.line.send(press({ do: 'settings', value: { trust: true } })); await until(() => helper.books.settings.trust); helper.line.send(press({ do: 'tag', good: 'sugar', rupees: 48 })); await until(() => price(phone.books) === 48);
  assert.deepEqual(phone.books.edits.map((e) => [e.hand, e.good, e.price ?? null]), [['owner', 'sugar', null], ['helper', 'sugar', [46, 48]]]); assert.equal(phone.books.edits[0].stock[1] - phone.books.edits[0].stock[0], 5); assert.equal(helper.books.edits, undefined); assert.ok(!JSON.stringify(box.all).includes('"edits"'));
});
test('the box thanks the customer when a phone says "paid"', async () => {
  const { box, phone, helper } = await shop(); for (const [who, how] of [[phone, 'phone'], [helper, 'cash']]) {
    box.line.send({ t: 'text', text: 'a kilo of sugar' }); await until(() => box.view.bill.total > 0 && box.view.bill.status === 'open'); box.line.send({ t: 'text', text: 'that is all' }); await until(() => box.view.bill.status === 'paying'); box.all.length = 0;
    who.line.send(press({ do: 'paid', how, sure: true })); await until(() => box.view.bill.status === 'paid'); const thanks = (d) => /thank/i.test(d.got('say')?.text ?? ''); await until(() => thanks(box) && thanks(who)); await wait(150); assert.ok(thanks(box), 'the last word of the box'); // the total may still be on its way
  }
});
test('a box device cannot forge what only a phone of the shop may say', async () => {
  const { box, phone } = await shop(), stock = () => phone.books.goods.find((g) => g.id === 'sugar').stock, had = stock(); box.line.send({ t: 'text', text: 'two kilos of sugar' }); await until(() => box.view.bill.total === 92);
  for (const facts of [[{ do: 'fix', good: 'sugar', qty: 2, rupees: 1 }], [{ do: 'tag', good: 'sugar', rupees: 1 }], [{ do: 'out', good: 'sugar' }]]) box.line.send({ t: 'press', by: 'owner', facts }); await wait(120); assert.equal(box.view.bill.total, 92); assert.equal(stock(), had); assert.equal(price(phone.books), 46);
  phone.line.send(press({ do: 'settings', value: { check: 'touch' } })); await until(() => phone.books.settings.check === 'touch'); box.line.send({ t: 'text', text: 'that is all' }); await until(() => box.view.bill.status === 'paying');
  box.line.send({ t: 'press', by: 'owner', facts: [{ do: 'paid', how: 'cash', sure: true }] }); await until(() => box.view.closing?.until === 'money'); box.line.send({ t: 'press', facts: [{ do: 'confirm' }] }); await wait(120); assert.equal(box.view.bill.status, 'paying'); phone.line.send(press({ do: 'paid', how: 'cash', sure: true })); await until(() => box.view.bill.status === 'paid');
});
