// Something breaks, and Beram takes care of itself. Each part alone; all of them at once: sim/storm.js.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Line } from '../box/line.js';
import { app } from '../server/app.js';
import { guard } from '../server/guard.js';
import { health } from '../server/health.js';
import { phrases } from '../server/phrases.js';
import { sarvam } from '../server/sarvam.js';
import { disk } from '../server/disk.js';
import { shops } from '../server/shops.js';
import { upgrade } from '../server/socket.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), ends = [];
async function until(what, ms = 5000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const track = (server) => { server.sockets = new Set(); server.on('connection', (s) => { server.sockets.add(s); s.on('close', () => server.sockets.delete(s)); }); ends.push(() => stop(server)); return server; };
const start = (server, port = 0) => new Promise((r) => { server.listen(port, '127.0.0.1', () => r(server.address().port)); });
function stop(server) { server.close(); for (const s of server.sockets) s.destroy(); }
const folder = () => { const f = mkdtempSync(join(tmpdir(), 'beram-')); ends.push(() => rmSync(f, { recursive: true, force: true })); return f; };
after(() => { for (const e of ends.reverse()) try { e(); } catch { /* gone already */ } setTimeout(() => process.exit(), 200).unref(); });

/** live(line, n): what the live line does with a sentence. how: what the ordinary addresses answer, by a part of their name. */
async function cloud({ live = () => {}, refuse = false, patience = {}, ...how } = {}) {
  const it = { asked: [], lines: 0 }, state = health();
  const server = track(createServer(async (req, res) => {
    const parts = []; for await (const p of req) parts.push(p); const body = Buffer.concat(parts).toString(), what = req.url.includes('text-to-speech') ? 'voice' : req.url.includes('speech-to-text') ? 'write' : 'mind', model = /(saaras:v\d|bulbul:v\d|gemma4|sarvam-105b)/.exec(body)?.[0]; it.asked.push(`${what} ${model}`);
    const answer = how[what]?.(model); if (answer === undefined) res.writeHead(503).end(); else if (Buffer.isBuffer(answer)) res.end(answer); else res.end(JSON.stringify(what === 'write' ? { transcript: answer } : { choices: [{ message: { content: answer } }] }));
  }));
  server.on('upgrade', (req, socket, head) => { it.lines++; if (refuse) { socket.destroy(); return; } const line = upgrade(req, socket, head); let n = 0; line.send({ event: 'session.begin' }); line.onmessage = (m) => { if (typeof m === 'string' && JSON.parse(m).event === 'speech_end') live(line, ++n); }; });
  const port = await start(server); it.state = state; it.service = sarvam({ key: 'test', host: `127.0.0.1:${port}`, secure: false, report: state.report, patience: { spare: 200, slow: 100, voice: 200, ...patience } }); return it;
}
/** Asks an ear to write down so many sentences. -> what came, in the order in which it came */
async function listen({ service }, many) { const came = [], ear = service.ear({ language: 'te-IN', on: { words() {}, sentence: (t) => came.push(t), lost() {} } }); for (let i = 0; i < many; i++) { ear.start(); ear.sound(Buffer.alloc(3200)); ear.stop(); } await until(() => came.length === many); ear.close(); return came; }
function phone(port, kept = new Map()) {
  const it = { all: [], view: null, kept }; it.line = new Line(new Proxy({}, { get: (_, t) => (['ready', 'away', 'gone', 'sound'].includes(t) ? undefined ?? (t === 'sound' ? () => {} : undefined) : (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; }) }), { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, patience: 500 }); ends.push(() => it.line.close());
  it.say = (text) => it.line.send({ t: 'text', text }); it.bill = () => it.view?.bill.lines.map((l) => [l.good, l.qty]); return it;
}

test('the ear: the live line says nothing, the sentence goes the ordinary way, and the order stays', async () => {
  const c = await cloud({ live: (line, n) => { if (n !== 2) line.send({ event: 'transcript.final', utterance_idx: n - 1, text: `live ${n}` }); }, write: () => 'ordinary', patience: { spare: 900, slow: 450 } }); // a busy computer may take its time
  const came = await listen(c, 3); assert.deepEqual(came, ['live 1', 'ordinary', 'live 3']); assert.equal(c.state.view.parts.ear.spare > 0, true); assert.equal(c.state.view.state, 'shaky');
});
test('the ear: no live line at all, and the first model is down as well', async () => {
  const c = await cloud({ refuse: true, write: (m) => (m === 'saaras:v3' ? 'టమాటా కిలో' : undefined) }); assert.deepEqual(await listen(c, 1), ['టమాటా కిలో']); assert.ok(c.asked.includes('write saaras:v4'));
});
test('the ear: nobody can write it down, and says so', async () => { assert.deepEqual(await listen(await cloud({ refuse: true }), 1), [null]); });
test('the mind: a second model steps in, and after three failures it is asked first', async () => {
  const c = await cloud({ mind: (m) => (m === 'gemma4' ? '[]' : undefined) }); for (let i = 0; i < 4; i++) assert.equal((await c.service.mind([])).text, '[]');
  assert.equal(c.asked.at(-1), 'mind gemma4'); assert.equal(c.asked.length, 7); assert.equal(c.state.view.parts.mind.spare, 3);
});
test('the voice: the older one steps in; if there is none, the device speaks for itself', async () => {
  const c = await cloud({ voice: (m) => (m === 'bulbul:v3' ? Buffer.alloc(4000) : undefined) }); let bytes = 0; for await (const p of c.service.voice('సరే', 'te-IN')) bytes += p.length; assert.equal(bytes, 4000);
  const p = phone(await start(track(app({ service: (await cloud()).service })))); await until(() => p.view); p.say('టమాటా ఎంత?'); assert.equal((await until(() => p.all.find((m) => m.t === 'said'))).silent, true); assert.match(p.all.find((m) => m.t === 'say').language, /^te/);
});
test('what Beram has said once it can say without anybody\'s help, also after a new start', () => {
  const f = folder(); phrases({ folder: f }).keep('te సరే', [Buffer.alloc(9000, 1), Buffer.alloc(500, 2)]); const old = Buffer.concat(phrases({ folder: f }).get('te సరే')); assert.deepEqual([old.length, old[0], old.at(-1)], [9500, 1, 2]); assert.equal(phrases({ folder: f }).get('te లేదు'), null);
});

const open = (more = {}) => ({ ...kind, name: 'Test', language: 'te', upi: 'test@upi', ...more }), want = (qty, k) => () => ({ facts: [{ do: 'want', good: 'tomato', qty }], ...(k && { k }) });
test('the disk: a line was cut in half when the power went', async () => {
  const f = folder(), one = shops({ store: disk(f) }), { id, key } = await one.create(open()); await one.write(id, want(2)); const file = join(f, id, readdirSync(join(f, id)).find((x) => x.endsWith('.jsonl'))); appendFileSync(file, '{"n":2,"at":17');
  const two = shops({ store: disk(f) }); assert.equal((await two.enter(id, key)).shop.bill.lines[0].qty, 2); await two.write(id, want(3)); assert.equal((await shops({ store: disk(f) }).enter(id, key)).shop.bill.lines[0].qty, 3);
});
test('the disk is away for a moment: the shop goes on, and everything is written down later', async () => {
  const f = folder(), one = shops({ store: disk(f), again: 40 }), { id, key } = await one.create(open()), file = join(f, id, `${one.look(id).day.date}.jsonl`); mkdirSync(file); // nothing can be written there
  const { saved, after: now } = await one.write(id, want(2)); assert.deepEqual([saved, now.bill.lines[0].qty], [false, 2]); await one.write(id, want(5)); rmdirSync(file); await until(() => existsSync(file)); await wait(60);
  assert.equal((await shops({ store: disk(f) }).enter(id, key)).shop.bill.lines[0].qty, 5); assert.equal(readFileSync(file, 'utf8').trim().split('\n').length, 2);
});
test('a shop that cannot be read is not taken for a shop that does not exist', async () => { const f = folder(), { id, key } = await shops({ store: disk(f) }).create(open()); writeFileSync(join(f, id, 'shop.json'), '{"key":'); await assert.rejects(shops({ store: disk(f) }).enter(id, key)); assert.equal(await shops({ store: disk(f) }).enter('0123456789abcdef', key), null); });
test('ten devices come back at once: one shop. A number that comes twice counts once', async () => {
  const f = folder(), { id, key } = await shops({ store: disk(f) }).create(open()), two = shops({ store: disk(f) }), rooms = await Promise.all(Array.from({ length: 10 }, () => two.enter(id, key))); assert.equal(new Set(rooms).size, 1);
  await Promise.all([two.write(id, want(2, 77)), two.write(id, want(9, 77))]); assert.deepEqual([two.look(id).bill.lines[0].qty, rooms[0].journal.length], [2, 1]);
});
test('the server is started again in the middle of a sale: nothing is lost, nothing is counted twice, the bill still closes', async () => {
  const f = folder(), one = track(app({ folder: f })), port = await start(one), p = phone(port); await until(() => p.view); p.say('టమాటా 2 కిలోలు'); await until(() => p.bill()?.length === 1 && !p.line.kept.length);
  stop(one); await until(() => !p.line.socket); p.say('ఉల్లిపాయ కిలో'); p.say('క్యాష్ ఇచ్చారు'); const { shop } = p.line; await start(track(app({ folder: f })), port); await until(() => p.view.closing); assert.deepEqual(p.bill(), [['tomato', 2], ['onion', 1]]); assert.equal(p.line.shop.id, shop.id);
  p.line.socket.close(); await until(() => p.view.bill.status === 'paid', 6000);
});
test('a line that is dead without a word is noticed', async () => {
  const one = track(app()), port = await start(one), p = phone(port); await until(() => p.view); const old = p.line.socket; for (const s of one.sockets) { s.removeAllListeners('data'); s.on('data', () => {}); }
  p.say('టమాటా 2 కిలోలు'); await until(() => p.bill()?.length === 1); assert.notEqual(p.line.socket, old);
});
test('the program falls over, or hangs, and is started again', async () => {
  const f = folder(), file = join(f, 'work.mjs'), marks = join(f, 'marks'); writeFileSync(file, `import { appendFileSync, readFileSync } from 'node:fs'; appendFileSync(process.argv[2], 'x'); const n = readFileSync(process.argv[2], 'utf8').length; if (n === 1) process.exit(1); if (n === 2) for (;;); process.on('message', () => process.send('here'));`);
  const told = [], it = guard(file, [marks], { beat: 100, missed: 8, first: 10, tell: (t) => told.push(t) }); await until(() => told.length === 3 && readFileSync(marks, 'utf8').length === 3, 15_000); await wait(1200); assert.deepEqual(told, ['Beram has stopped (1) and starts again', 'Beram gives no sign of life', 'Beram has stopped (null) and starts again']); it.stop();
});
