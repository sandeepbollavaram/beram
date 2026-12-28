// The owner stands at the box. The phone says so, with a finger or a PIN, and for a moment the box obeys and tells everything.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server/app.js';
import { adopt, Line } from '../box/line.js';
import { phone as finger } from '../sim/finger.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), ends = [];
async function until(what, ms = 4000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const start = (server) => new Promise((r) => { const all = new Set(); server.on('connection', (s) => all.add(s)); server.listen(0, '127.0.0.1', () => r(server.address().port)); ends.push(() => { server.close(); for (const s of all) s.destroy(); }); });
after(() => { for (const e of ends.reverse()) try { e(); } catch { /* gone already */ } setTimeout(() => process.exit(), 200).unref(); });
function device(port, { owner = false, kept = new Map() } = {}) {
  const it = { all: [], view: null, books: null, kept }, on = new Proxy({}, { get: (_, t) => (['ready', 'away', 'gone'].includes(t) ? undefined : t === 'sound' ? () => {} : (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; if (m.t === 'books') it.books = m.books; }) });
  it.line = new Line(on, { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, owner, patience: 2000 }); ends.push(() => it.line.close()); it.got = (t) => it.all.findLast((m) => m.t === t); it.why = () => it.all.filter((m) => m.t === 'trouble' && m.why !== 'no_key').at(-1)?.why; return it;
}
/** What a page does that is opened by a link: its key is kept in the browser. */
function scan(kept, link, place) { const old = ['localStorage', 'location', 'history'].map((n) => [n, Object.getOwnPropertyDescriptor(globalThis, n)]), put = (n, value) => Object.defineProperty(globalThis, n, { value, configurable: true, writable: true }); put('localStorage', { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }); put('location', { hash: `#${link}`, pathname: '/' }); put('history', { replaceState() {} }); try { adopt(place); } finally { for (const [n, d] of old) if (d) Object.defineProperty(globalThis, n, d); else delete globalThis[n]; } }
const code = async (box) => { box.all.length = 0; box.line.send({ t: 'door' }); const { key } = await until(() => box.got('door')); return `${box.line.shop.id}.${key ?? box.line.shop.key}`; };
async function shop() {
  const port = await start(app()), box = device(port); await until(() => box.view); const kept = new Map(); scan(kept, await code(box), 'beram-owner'); const phone = device(port, { owner: true, kept }); await until(() => phone.books); phone.line.send({ t: 'claim', name: 'Lakshmi', language: 'en', upi: 'lakshmi@okaxis', kind: 'vegetables' }); const { number } = await until(() => phone.got('shop')?.number && phone.got('shop')); await until(() => box.view.name === 'Lakshmi' && phone.books.name === 'Lakshmi');
  const here = `http://127.0.0.1:${port}`, ask = async (text) => { box.all.length = 0; box.line.send({ t: 'text', text }); await until(() => box.got('done')); await wait(120); return box.got('say')?.text ?? null; }; return { port, here, box, phone, number, ask };
}
const send = async (who, message, t) => { who.all.length = 0; who.line.send(message); return until(() => who.got(t) ?? (who.why() && { why: who.why() })); };
/** The owner shows a finger for the first time. */
async function show({ phone, here, number }, f = finger()) { const { dare, make } = await send(phone, { t: 'finger' }, 'dare'); assert.equal(make, true); assert.equal((await send(phone, { t: 'finger', made: f.make(dare, here), proof: number }, 'finger')).count > 0, true); return f; }

test('without the owner the box says nothing, with a PIN everything, and after "enough" nothing again', async () => {
  const s = await shop(), { box, phone, number, ask } = s; assert.doesNotMatch(await ask('how much did we sell today?') ?? '', /\d/);
  assert.ok((await send(phone, { t: 'boss' }, 'dare')).dare); assert.equal((await send(phone, { t: 'boss', proof: '1212' }, 'boss')).why, 'wrong_pin'); assert.doesNotMatch(await ask('how much did we sell today?') ?? '', /\d/);
  const { left, boxes } = await send(phone, { t: 'boss', proof: number }, 'boss'); assert.ok(left > 60_000 && left <= 90_000); assert.equal(boxes, 1); await until(() => /listening/.test(box.got('say')?.text));
  assert.match(await ask('how many kilos of tomatoes are left?'), /40 kilos/); assert.match(await ask('two kilos of tomatoes'), /80/); assert.match(await ask('he paid in cash, close the bill'), /Thank/i); assert.match(await ask('how much did we sell today?'), /One bill today, 80/); assert.match(await ask('who owes us money?'), /Nobody/); await ask('tomato price 45'); await until(() => phone.books.goods.find((g) => g.id === 'tomato').price === 45);
  assert.equal((await send(phone, { t: 'boss', off: true }, 'boss')).left, 0); assert.doesNotMatch(await ask('how much did we sell today?') ?? '', /\d/);
});
test('a finger is enough, once it has been shown together with the number; a stranger\'s is not', async () => {
  const s = await shop(), { phone, here, ask, box } = s, f = finger(), thief = finger();
  const { dare } = await send(phone, { t: 'finger' }, 'dare'); assert.equal((await send(phone, { t: 'finger', made: f.make(dare, here), proof: '0000' }, 'finger')).why, 'wrong_pin', 'not without the number'); await show(s, f); await until(() => phone.books.fingers === 1);
  const one = await send(phone, { t: 'boss' }, 'dare'); assert.deepEqual(one.fingers, [f.id]); const signed = f.use(one.dare, here); assert.equal((await send(phone, { t: 'boss', finger: signed }, 'boss')).left > 0, true); assert.match(await ask('how much did we sell today?'), /No bill yet/); await send(phone, { t: 'boss', off: true }, 'boss');
  assert.equal((await send(phone, { t: 'boss', finger: signed }, 'boss')).why, 'finger', 'the same signature a second time'); const two = await send(phone, { t: 'boss' }, 'dare'); assert.equal((await send(phone, { t: 'boss', finger: { ...thief.use(two.dare, here), id: f.id } }, 'boss')).why, 'finger');
  box.line.send({ t: 'boss', proof: s.number }); await wait(100); assert.equal(box.got('boss')?.left ?? 0, 0, 'the counter cannot let itself in');
  for (let i = 0; i < 3; i++) await show(s); await until(() => phone.books.fingers === 3); assert.ok(!(await send(phone, { t: 'boss' }, 'dare')).fingers.includes(f.id), 'three owners, the fourth takes the place of the first'); phone.line.send({ t: 'finger', none: true }); await until(() => phone.books.fingers === 0);
});
test('the owner scans the box of the own shop: the phone keeps its key and is asked for the finger', async () => {
  const s = await shop(), { box, phone } = s, f = await show(s), before = JSON.parse(phone.kept.get('beram-owner')).key; phone.line.close();
  scan(phone.kept, await code(box), 'beram-owner'); const kept = JSON.parse(phone.kept.get('beram-owner')); assert.equal(kept.key, before, 'it does not lock itself out'); assert.ok(kept.pass);
  const again = device(s.port, { owner: true, kept: phone.kept }); const { dare } = await until(() => again.got('dare')); assert.ok(again.books); assert.equal((await send(again, { t: 'boss', finger: f.use(dare, s.here) }, 'boss')).left > 0, true); assert.equal(JSON.parse(phone.kept.get('beram-owner')).pass, undefined, 'one scan, one time');
});
test('a phone without a key still has to knock, and the next customer ends it all', async () => {
  const s = await shop(), kept = new Map(); scan(kept, await code(s.box), 'beram-owner'); const other = device(s.port, { owner: true, kept }); await until(() => other.why() === 'ask_owner'); assert.equal(other.got('dare'), undefined);
  await send(s.phone, { t: 'boss', proof: s.number }, 'boss'); s.box.line.send({ t: 'press', facts: [{ do: 'next' }] }); await until(() => s.box.got('boss')?.left === 0); assert.doesNotMatch(await s.ask('how much did we sell today?') ?? '', /\d/);
});
test('the server falls asleep while the owner looks for the finger', async () => {
  const { house } = await import('../server/house.js'), home = house({}), here = 'https://beram.example', got = []; let state = null;
  const made = await home.rooms.create({ kind: 'vegetables', name: 'S', language: 'en', upi: '', goods: [], sample: true }), own = await home.rooms.claim(made.id, { kind: 'vegetables', name: 'S', language: 'en', upi: '', goods: [] }), f = finger();
  const line = () => ({ open: true, send: (m) => { if (typeof m === 'object' && m?.t) got.push(m); }, close() { this.open = false; } }), of = async (t) => (await until(() => got.findLast((m) => m.t === t))), first = line(); home.answer(first, { door: here, remember: (s) => { state = s; } });
  const say = (l, m) => { got.length = 0; l.onmessage(JSON.stringify(m)); }; say(first, { t: 'hi', id: made.id, key: own.owner, owner: true }); await of('books'); say(first, { t: 'finger' }); const { dare } = await of('dare'); assert.equal(state.asked.dare, dare);
  const second = line(); home.answer(second, { door: here, resume: JSON.parse(JSON.stringify(state)), remember: (s) => { state = s; } }); say(second, { t: 'finger', made: f.make(dare, here), proof: own.number }); assert.equal((await of('finger')).count, 1); assert.equal(state.asked, undefined, 'one question, one answer');
});
