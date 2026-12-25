// A box finds its owner, keeps strangers out, and lets the owner in again when the phone is lost.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Line } from '../box/line.js';
import { app } from '../server/app.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), ends = [], folder = mkdtempSync(join(tmpdir(), 'beram-claim-'));
async function until(what, ms = 4000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const start = (server) => new Promise((r) => { const all = new Set(); server.on('connection', (s) => all.add(s)); server.listen(0, '127.0.0.1', () => r(server.address().port)); server.end = () => { server.close(); for (const s of all) s.destroy(); }; ends.push(server.end); });
after(() => { for (const e of ends.reverse()) try { e(); } catch { /* gone already */ } rmSync(folder, { recursive: true, force: true }); setTimeout(() => process.exit(), 200).unref(); });
/** A browser: what it keeps outlasts the page. link: "shop.key" from a code on a screen. */
function device(port, { owner = false, kept = new Map(), link = null } = {}) {
  if (link) { const [id, key] = link.split('.'); kept.set(owner ? 'beram-owner' : 'beram', JSON.stringify({ id, key })); }
  const it = { all: [], view: null, books: null, kept }, on = new Proxy({}, { get: (_, t) => (['ready', 'away', 'gone'].includes(t) ? undefined : t === 'sound' ? () => {} : (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; if (m.t === 'books') it.books = m.books; }) });
  it.line = new Line(on, { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, owner, patience: 800 }); ends.push(() => it.line.close());
  it.say = (text) => it.line.send({ t: 'text', text }); it.got = (t) => it.all.findLast((m) => m.t === t); it.trouble = () => it.all.filter((m) => m.t === 'trouble' && m.why !== 'no_key').map((m) => m.why).at(-1); return it;
}
/** The box shows its code; what a phone reads from it. */
async function code(box) { box.all.length = 0; box.line.send({ t: 'door' }); const { key } = await until(() => box.got('door')), { shop } = box.line; return `${shop.id}.${key ?? shop.key}`; }
const claim = { t: 'claim', name: 'లక్ష్మి కిరాణా', language: 'te', upi: 'lakshmi@okaxis', kind: 'kirana' };

test('a phone reads the code on the box, and the box is its own from then on', async () => {
  const port = await start(app({ folder })), box = device(port); await until(() => box.view); assert.equal(box.view.sample, true); box.say('టమాటా కిలో'); await until(() => box.view.bill.lines.length);
  const old = await code(box), phone = device(port, { owner: true, link: old }); await until(() => phone.books); phone.line.send(claim); const { number, key } = await until(() => phone.got('shop'));
  assert.match(number, /^\d{8}$/); await until(() => box.view.name === claim.name); assert.deepEqual([box.view.sample, box.view.bill.lines.length, phone.books.goods.length > 20], [false, 0, true]); assert.equal((await until(() => box.got('slip'))).number, number); await until(() => /లక్ష్మి కిరాణా/.test(box.got('say')?.text));
  assert.notEqual(box.line.shop.key, key, 'the box has a key of its own'); assert.equal(phone.kept.has('beram-owner'), true);
  box.say('చక్కెర రెండు కిలోలు'); await until(() => box.view.bill.total === 92); // and it works at once

  // what somebody has photographed before opens nothing
  const thief = device(port, { owner: true, link: old }); await until(() => thief.trouble() === 'shut'); assert.equal(thief.books, null);
  // the counter's key does not open the books, and changes no price
  const nosy = device(port, { owner: true, link: `${box.line.shop.id}.${box.line.shop.key}` }); await until(() => nosy.view); await wait(80); assert.equal(nosy.books, null);
  box.line.send({ t: 'press', facts: [{ do: 'tag', good: 'sugar', rupees: 1 }] }); box.line.send({ t: 'pair' }); box.line.send({ t: 'claim', name: 'Mine', language: 'en' }); await until(() => box.trouble() === 'not_here'); assert.equal(phone.books.goods.find((g) => g.id === 'sugar').price, 46); assert.equal(box.got('paired'), undefined);
});
test('a second phone knocks, and the owner lets it in, or not', async () => {
  const port = await start(app({ folder })), box = device(port); await until(() => box.view); const phone = device(port, { owner: true, link: await code(box) }); await until(() => phone.books); phone.line.send(claim); await until(() => box.view.name === claim.name);
  const other = device(port, { owner: true, link: await code(box) }); await until(() => other.trouble() === 'ask_owner'); const { pass } = await until(() => phone.got('knock')); await wait(50); assert.equal(other.books, null);
  other.line.next.send(JSON.stringify({ t: 'allow', pass, key: 'let me in' })); await wait(50); assert.equal(other.books, null, 'nobody lets himself in');
  phone.line.send({ t: 'allow', pass, key: phone.line.shop.key }); await until(() => other.books); assert.equal(other.books.name, claim.name); other.line.send({ t: 'press', facts: [{ do: 'tag', good: 'sugar', rupees: 48 }] }); await until(() => phone.books.goods.find((g) => g.id === 'sugar').price === 48);
});
test('the phone is lost: the number of the shop opens the door, and shuts out the old phone', async () => {
  const server = app({ folder }), port = await start(server), box = device(port); await until(() => box.view); const phone = device(port, { owner: true, link: await code(box) }); await until(() => phone.books); phone.line.send(claim); const { number } = await until(() => phone.got('shop'));
  const fresh = device(port, { owner: true, link: await code(box) }); await until(() => fresh.trouble() === 'ask_owner'); fresh.line.prove('12345678'); await until(() => fresh.trouble() === 'wrong_number'); assert.equal(fresh.books, null);
  fresh.line.prove(`${number.slice(0, 4)} ${number.slice(4)}`); await until(() => fresh.books); await until(() => phone.trouble() === 'shut'); phone.line.send({ t: 'press', facts: [{ do: 'tag', good: 'sugar', rupees: 1 }] }); await wait(80); assert.equal(fresh.books.goods.find((g) => g.id === 'sugar').price, 46);
  // everything is still there after the server has started again
  server.end(); const next = await start(app({ folder })), again = device(next, { owner: true, kept: fresh.kept }), counter = device(next, { kept: box.kept }); await until(() => again.books); await until(() => counter.view); assert.deepEqual([again.books.name, counter.view.name], [claim.name, claim.name]);
  const late = device(next, { owner: true, kept: phone.kept }); await until(() => late.trouble() === 'shut');
});
test('nobody guesses the number', async () => {
  const port = await start(app({ folder })), box = device(port); await until(() => box.view); const phone = device(port, { owner: true, link: await code(box) }); await until(() => phone.books); phone.line.send(claim); const { number } = await until(() => phone.got('shop'));
  const thief = device(port, { owner: true, link: await code(box) }); await until(() => thief.trouble() === 'ask_owner'); for (let i = 0; i < 5; i++) { thief.all.length = 0; thief.line.prove(String(20_000_000 + i)); await until(() => thief.trouble() === 'wrong_number'); }
  thief.all.length = 0; thief.line.prove(number); await until(() => thief.trouble() === 'wrong_number'); assert.equal(thief.books, null, 'after five wrong ones not even the right one, for an hour');
});
