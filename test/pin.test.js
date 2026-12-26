// Where the money goes. Somebody who was let in to help, or who holds the owner's phone for a minute, tries to change it.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { app } from '../server/app.js';
import { Line } from '../box/line.js';
import { shopCode, shops } from '../server/shops.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), ends = [], folder = mkdtempSync(join(tmpdir(), 'beram-pin-'));
async function until(what, ms = 4000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const start = (server) => new Promise((r) => { const all = new Set(); server.on('connection', (s) => all.add(s)); server.listen(0, '127.0.0.1', () => r(server.address().port)); server.end = () => { server.close(); for (const s of all) s.destroy(); }; ends.push(server.end); });
after(() => { for (const e of ends.reverse()) try { e(); } catch { /* gone already */ } rmSync(folder, { recursive: true, force: true }); setTimeout(() => process.exit(), 200).unref(); });
function device(port, { owner = false, link = null, kept = new Map() } = {}) {
  if (link) { const [id, key] = link.split('.'); kept.set(owner ? 'beram-owner' : 'beram', JSON.stringify({ id, key })); }
  const it = { all: [], view: null, books: null, kept }, on = new Proxy({}, { get: (_, t) => (['ready', 'away', 'gone'].includes(t) ? undefined : t === 'sound' ? () => {} : (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; if (m.t === 'books') it.books = m.books; }) });
  it.line = new Line(on, { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, owner, patience: 800 }); ends.push(() => it.line.close()); it.got = (t) => it.all.findLast((m) => m.t === t); it.why = () => it.all.filter((m) => m.t === 'trouble' && m.why !== 'no_key').at(-1)?.why; return it;
}
const code = async (box) => { box.all.length = 0; box.line.send({ t: 'door' }); const { key } = await until(() => box.got('door')); return `${box.line.shop.id}.${key ?? box.line.shop.key}`; };
const upi = (to, proof) => ({ t: 'press', by: 'owner', facts: [{ do: 'settings', value: { upi: to } }], ...(proof && { proof }) }), claim = { t: 'claim', name: 'Lakshmi', language: 'en', upi: 'lakshmi@okaxis', kind: 'kirana' };
/** A real shop: its box, the owner's phone, and the phone of a helper whom the owner has let in. */
async function shop(server = app({ folder })) {
  const port = await start(server), box = device(port); await until(() => box.view); const phone = device(port, { owner: true, link: await code(box) }); await until(() => phone.books); phone.line.send(claim); const { number } = await until(() => phone.got('shop')); await until(() => box.view.name === claim.name);
  const helper = device(port, { owner: true, link: await code(box) }); await until(() => helper.why() === 'ask_owner'); const { pass } = await until(() => phone.got('knock')); phone.line.send({ t: 'allow', pass, key: phone.line.shop.key }); await until(() => helper.books); return { server, box, phone, helper, number };
}
const ask = async (who, message) => { who.all.length = 0; who.line.send(message); await until(() => who.why() || who.got('changed') || who.got('pin')); return who.why() ?? (who.got('changed') ? 'changed' : 'pin'); };

test('the UPI ID changes only with the PIN or the number of the first slip, and every phone of the owner hears of it', async () => {
  const { server, box, phone, helper, number } = await shop(); assert.equal(phone.books.upi, 'lakshmi@okaxis'); assert.equal(phone.books.pin, false);
  assert.equal(await ask(helper, upi('thief@upi')), 'pin'); assert.equal(await ask(helper, upi('thief@upi', '4711')), 'wrong_pin');
  box.line.send(upi('thief@upi', number)); await wait(80); assert.equal(phone.books.upi, 'lakshmi@okaxis', 'never from the counter, not even with the number');
  assert.equal(await ask(phone, { t: 'pin', proof: number, pin: '1234' }), 'simple'); assert.equal(await ask(helper, { t: 'pin', proof: '0815', pin: '4712' }), 'wrong_pin'); assert.equal(await ask(phone, { t: 'pin', proof: number, pin: '7391' }), 'pin'); await until(() => phone.books.pin);
  helper.all.length = 0; assert.equal(await ask(phone, upi('new@okaxis', '7391')), 'changed'); assert.deepEqual([(await until(() => helper.got('changed'))).before, phone.got('changed').upi], ['lakshmi@okaxis', 'new@okaxis']); await until(() => phone.books.upi === 'new@okaxis'); assert.equal(phone.books.was.upi, 'lakshmi@okaxis');
  assert.equal(await ask(phone, { t: 'pin', proof: '7391', pin: '2580' }), 'pin'); assert.equal(await ask(phone, upi('other@upi', '7391')), 'wrong_pin', 'the old PIN is of no use any more');
  // the rest of the settings needs no PIN, and nothing secret is written down
  helper.line.send({ t: 'press', by: 'owner', facts: [{ do: 'settings', value: { print: false } }] }); await until(() => phone.books.settings.print === false); const all = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name), 'utf8')).join('\n'); assert.ok(all.includes('new@okaxis')); for (const secret of ['7391"', '2580"', number, '"proof"', '"proved"']) assert.ok(!all.includes(secret), secret);
  // and all of it is still there after a new start
  server.end(); const again = device(await start(app({ folder })), { owner: true, kept: phone.kept }); await until(() => again.books); assert.deepEqual([again.books.upi, again.books.pin, again.books.was.upi], ['new@okaxis', true, 'lakshmi@okaxis']); assert.equal(await ask(again, upi('third@upi', '2580')), 'changed');
});
test('nobody guesses four digits', async () => {
  const { phone, helper, number } = await shop(); assert.equal(await ask(phone, { t: 'pin', proof: number, pin: '7391' }), 'pin');
  for (let i = 0; i < 5; i++) assert.equal(await ask(helper, upi('thief@upi', String(2000 + i))), 'wrong_pin');
  assert.equal(await ask(helper, upi('thief@upi', '7391')), 'wrong_pin', 'after five wrong ones not even the right one, for an hour'); assert.equal(phone.books.upi, 'lakshmi@okaxis');
});
test('"undo" at the counter does not bring back an old UPI ID', async () => {
  const { box, phone, number } = await shop(); assert.equal(await ask(phone, upi('new@okaxis', number)), 'changed'); await until(() => phone.books.upi === 'new@okaxis');
  box.line.send({ t: 'press', facts: [{ do: 'undo' }] }); box.line.send({ t: 'text', text: 'undo that' }); await wait(120); assert.equal(phone.books.upi, 'new@okaxis');
});
test('whichever way a new UPI ID comes, without a proof it is left out; a sample shop is free', async () => {
  const rooms = shops({ store: null }), goods = [{ id: 'tomato', unit: 'kg', price: 40, stock: 9, names: { en: 'tomato' } }], make = async (sample) => (await rooms.create({ kind: 'kirana', name: 'A', language: 'en', upi: 'a@upi', goods, sample })).id, set = { by: 'owner', facts: [{ do: 'settings', value: { upi: 'thief@upi', voice: false } }] };
  const real = await make(false), sample = await make(true); await rooms.write(real, () => set); await rooms.write(sample, () => set);
  assert.deepEqual([rooms.look(real).upi, rooms.look(real).settings.voice, rooms.look(sample).upi], ['a@upi', false, 'thief@upi']);
});
test('a shop has an ID that people can read out, and that opens nothing', () => {
  const ids = Array.from({ length: 20000 }, (_, i) => `shop-number-${i}`), codes = ids.map(shopCode); assert.equal(new Set(codes).size, ids.length); assert.ok(codes.every((c) => /^BR [A-HJKMNP-Z2-9]{4} [A-HJKMNP-Z2-9]{4}$/.test(c))); assert.equal(shopCode('a-shop'), shopCode('a-shop')); assert.ok(!codes.some((c, i) => c.includes(ids[i])));
});
test('a PIN in the digits of one\'s own script opens the same door', async () => {
  const { box, phone, number } = await shop(), telugu = (n) => String(n).replace(/\d/g, (d) => String.fromCharCode(0x0c66 + Number(d)));
  assert.equal(await ask(phone, { t: 'pin', proof: telugu(number), pin: telugu('7391') }), 'pin'); assert.equal(await ask(phone, upi('new@okaxis', '7391')), 'changed'); assert.equal(await ask(phone, upi('other@okaxis', '७३९१')), 'changed'); assert.equal(await ask(phone, upi('thief@okaxis', '৭৩৯২')), 'wrong_pin'); await until(() => phone.books.upi === 'other@okaxis'); assert.equal(box.view.name, 'Lakshmi');
});
