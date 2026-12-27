// The whole way over real connections: a device (the page's own box/line.js), Beram's server, and a pretend Sarvam that
// writes down what the test wants, hangs up in the middle of a sentence, or refuses.
import { readFileSync } from 'node:fs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { app } from '../server/app.js';
import { purse } from '../server/purse.js';
import { sarvam } from '../server/sarvam.js';
import { upgrade } from '../server/socket.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), open = [];
async function until(what, ms = 5000) { const end = Date.now() + ms; while (Date.now() < end) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
const start = (server, port = 0) => new Promise((r) => { server.listen(port, '127.0.0.1', () => { open.push(server); r(server.address().port); }); });
function stop(server) { server.closeAllConnections(); server.close(); for (const s of server.sockets ?? []) s.destroy(); }
const track = (server) => { server.sockets = new Set(); server.on('connection', (s) => { server.sockets.add(s); s.on('close', () => server.sockets.delete(s)); }); return server; };
after(() => { for (const s of open) stop(s); setTimeout(() => process.exit(), 200).unref(); });

/** says: what it writes down, one after the other. refuse: how many lines it turns away. hangUp: it hangs up after so many bytes, once. */
async function pretend({ says = [], refuse = 0, hangUp = Infinity } = {}) {
  const it = { lines: 0, heard: [], live: { words: null } }; // live.words: what the ear writes while somebody still speaks
  const server = track(createServer((req, res) => { if (req.url.includes('speech')) res.end(Buffer.alloc(4000)); else res.writeHead(500).end(); }));
  server.on('upgrade', (req, socket, head) => {
    it.lines++; const line = upgrade(req, socket, head); let bytes = 0, gone = false;
    if (refuse-- > 0) { line.send({ event: 'error', code: 'rate_limit_exceeded', is_fatal: true }); line.close(1003); return; }
    line.send({ event: 'session.begin' });
    line.onmessage = (m) => {
      if (gone) return;
      if (typeof m !== 'string') { bytes += m.length; if (bytes > hangUp) { hangUp = Infinity; gone = true; socket.destroy(); } else if (it.live.words) line.send({ event: 'transcript.partial', text: it.live.words }); return; }
      const { event } = JSON.parse(m); if (event === 'speech_start') bytes = 0; if (event !== 'speech_end') return;
      const text = says.shift() ?? ''; it.heard.push(bytes); if (text) line.send({ event: 'transcript.partial', text: text.split(' ')[0] }); line.send({ event: 'transcript.final', text });
    };
  });
  it.port = await start(server); it.service = sarvam({ key: 'test', host: `127.0.0.1:${it.port}`, secure: false }); return it;
}
/** A phone at the counter: the page's own line, without the page. */
async function phone(port) {
  const kept = new Map(); globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }; globalThis.location = { origin: `http://127.0.0.1:${port}` };
  const { Line } = await import('../box/line.js'), it = { all: [], view: null, sound: 0 };
  const note = (m) => { it.all.push(m); if (m.t === 'view') it.view = m.view; };
  it.line = new Line(new Proxy({}, { get: (_, t) => (t === 'sound' ? (b) => { it.sound += b.byteLength; } : t === 'ready' ? undefined : note) })); it.line.language = 'te';
  let k = 1; it.talk = (ms = 600) => { it.line.send({ t: 'talk', k: k++ }); for (let i = 0; i < ms; i += 100) it.line.sound(new Float32Array(1600)); it.line.send({ t: 'over' }); };
  it.heard = () => it.all.filter((m) => m.t === 'heard' && m.text).map((m) => m.text); it.why = () => it.all.filter((m) => m.t === 'trouble').map((m) => m.why); it.bill = () => it.view?.bill.lines.map((l) => [l.good, l.qty, l.price]);
  await until(() => it.view); return it;
}

test('a sale, from the first question to the printed bill', async () => {
  const s = await pretend({ says: ['టమాటా ఎంత?', '35కి ఇస్తారా?', 'సరే, 2 కిలోలు ఇవ్వండి.', 'డబ్బులు ఇచ్చేశారు.'] }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); assert.match((await until(() => p.all.findLast((m) => m.t === 'say'))).text, /40/); assert.deepEqual(p.heard(), ['టమాటా ఎంత?']); await until(() => p.sound > 0);
  p.talk(); await until(() => p.view.talk?.offers.length === 3); const mine = p.view.talk.offers.at(-1); assert.ok(mine > 35 && mine < 40, 'it meets the customer half way');
  p.talk(); await until(() => p.bill()?.length); assert.deepEqual(p.bill(), [['tomato', 2, mine]]); assert.match(p.view.bill.upi, /^upi:/);
  p.talk(); await until(() => p.view.closing); await until(() => p.view.bill.status === 'paid'); assert.equal(p.view.bill.how, 'cash');
});
test('"fifteen rupees, final": the box does not sell for that', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.', 'పదిహేను రూపాయలు ఫైనల్.', 'సరే, పదిహేను రూపాయలు.', 'అంతే.'] }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); await until(() => p.bill()?.length); p.talk(); await until(() => p.heard().length === 2); p.talk(); await until(() => p.heard().length === 3); p.talk(); await until(() => p.view.bill.status === 'paying'); assert.deepEqual(p.bill(), [['tomato', 1, 40]]);
});
test('Sarvam hangs up in the middle of a sentence: it is asked again', async () => {
  const s = await pretend({ says: ['ఉల్లిపాయ 3 కిలోలు ఇవ్వండి.'], hangUp: 9000 }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); await until(() => p.bill()?.length); assert.deepEqual([p.bill()[0].slice(0, 2), s.lines, s.heard], [['onion', 3], 2, [600 * 32]]);
});
test('Sarvam is busy: the sentence waits, and the customer is told', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.'], refuse: 1 }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); await until(() => p.bill()?.length); assert.ok(p.why().includes('busy')); assert.equal(s.lines, 2);
});
test('a noise is not a yes', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.', 'ఆ.', '30కి ఇస్తారా?', 'ఆ.'] }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); await until(() => p.bill()?.length); const n = p.view.n; p.talk(); await wait(150); assert.equal(p.view.n, n, 'nothing was written down');
  p.talk(); await until(() => p.view.bill.lines[0].offers.length >= 3); const price = p.view.bill.lines[0].price; assert.ok(price > 30); p.talk(); await wait(150); assert.equal(p.view.bill.lines[0].price, price, 'it agreed to what the shop had said');
});
test('a short sentence that sounds like a noise counts when its words were understood', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.', 'ఆ.'] }), p = await phone(await start(track(app({ service: s.service })))), short = async () => { p.line.send({ t: 'talk' }); p.line.sound(new Float32Array(1600)); await wait(30); p.line.send({ t: 'noise' }); };
  await until(() => p.view); const live = s.live; live.words = 'టమాటా'; await short(); await until(() => p.bill()?.length === 1); live.words = null; const { n } = p.view; await short(); await wait(200); assert.equal(p.view.n, n, 'a cough is still nothing');
});
test('somebody coughs into the answer: Beram says it once more, but only once', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.', 'ఆ.', 'ఆ.', 'ఉల్లిపాయ కిలో ఇవ్వండి.'] }), p = await phone(await start(track(app({ service: s.service })))), spoken = () => p.all.filter((m) => m.t === 'say').map((m) => m.text), cough = () => { p.line.send({ t: 'quiet' }); p.talk(100); };
  p.talk(); await until(() => spoken().length === 1); cough(); await until(() => spoken().length === 2); assert.equal(spoken()[1], spoken()[0]); cough(); await wait(250); assert.equal(spoken().length, 2);
  p.talk(); await until(() => spoken().length === 3); assert.match(spoken()[2], /35/, 'then the talk goes on');
});
test('English at the counter: who names the price, and "add a kilo" is for the customer', async () => {
  const p = await phone(await start(track(app()))), say = (text) => p.line.send({ t: 'text', text }), spoken = () => p.all.filter((m) => m.t === 'say').length;
  say('How much are the tomatoes?'); await until(() => spoken() === 1); say('Could I have them for 30?'); await until(() => spoken() === 2); say('Might I get them for 34?'); await until(() => spoken() === 3);
  assert.equal(p.view.bill.lines.length, 0); say('Okay, give me two kilos'); await until(() => p.bill()?.length === 1); const n = spoken(); say('Add one and a half kilos of onions too'); await until(() => p.bill().length === 2); await until(() => spoken() > n); assert.deepEqual(p.bill()[1].slice(0, 2), ['onion', 1.5]);
});
test('the phone calls again and finds another server: shop and bill came along', async () => {
  const s = await pretend({ says: ['టమాటా 2 కిలోలు ఇవ్వండి.', 'ఉల్లిపాయ కిలో ఇవ్వండి.'] }), first = track(app({ service: s.service })), port = await start(first), p = await phone(port);
  p.talk(); await until(() => p.bill()?.length === 1); const { id } = p.line.shop; stop(first); await until(() => !p.line.socket);
  p.talk(); await start(track(app({ service: s.service })), port); await until(() => p.bill()?.length === 2);
  assert.deepEqual(p.bill().map(([g, q]) => [g, q]), [['tomato', 2], ['onion', 1]]); assert.equal(p.line.shop.id, id); assert.equal(p.line.shop.copy.journal.filter((e) => e.k).length, 2);
});
test('the owner brings something new, and Beram asks what it costs', async () => {
  const p = await phone(await start(track(app()))), say = (text) => p.line.send({ t: 'text', text }), answer = (n) => until(() => p.all.filter((m) => m.t === 'say')[n]?.text);
  say('కాశ్మీరీ యాపిల్ పది కిలోలు వచ్చాయి'); assert.match(await answer(0), /కాశ్మీరీ యాపిల్ ధర ఎంత/); say('కిలో నూట ఎనభై'); assert.match(await answer(1), /180/);
  say('యాపిల్ రెండు కిలోలు'); await until(() => p.bill()?.length); assert.deepEqual(p.bill(), [['kasmiri-yapil', 2, 180]]);
});
test('a sentence that arrives twice is counted once', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.', 'టమాటా కిలో ఇవ్వండి.'] }), p = await phone(await start(track(app({ service: s.service }))));
  p.talk(); await until(() => p.bill()?.length); const { n } = p.view; p.line.send({ t: 'talk', k: 1 }); p.line.sound(new Float32Array(1600)); p.line.send({ t: 'over' }); await wait(200); assert.equal(p.view.n, n);
});
test('a sentence that is too old to be sent again is only asked for: is it written down?', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.'] }), p = await phone(await start(track(app({ service: s.service })))), done = (k) => p.all.some((m) => m.t === 'done' && m.k === k), again = () => p.why().filter((w) => w === 'again').length;
  p.talk(); await until(() => p.bill()?.length); const { k } = p.line.shop.copy.journal.find((e) => e.k); p.line.send({ t: 'late', k }); await until(() => done(k)); assert.equal(again(), 0, 'nobody has to say it twice');
  p.line.send({ t: 'late', k: 77 }); await until(() => done(77)); assert.equal(again(), 1); assert.equal(p.bill().length, 1);
});
test('whoever has been asked to say it again is counted once, also when the first time arrives after all', async () => {
  const { shops } = await import('../server/shops.js'), kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), rooms = shops({ store: null }), { id } = await rooms.create({ ...kind, name: 'Twice', language: 'te' }), said = (k) => rooms.write(id, () => ({ k, said: 'టమాటా కిలో', by: null, facts: [{ do: 'want', good: 'tomato', qty: 1 }] }));
  rooms.begin(id, 5, 'line one'); assert.equal(rooms.forget(id, 5, 'line one'), true); const [late, again] = [await said(5), await said(6)]; assert.equal(late.entry, null); assert.ok(again.entry); assert.equal(again.after.bill.lines[0].qty, 1); assert.equal(rooms.knows(id, 5), false);
  rooms.begin(id, 5, 'line two'); assert.equal(rooms.forget(id, 5, 'line one'), false, 'the old line has nothing to say about it any more'); assert.ok((await said(5)).entry, 'the device has sent it again, so it has not heard our question');
});
test('what a stranger sends is looked at first', async () => {
  const p = await phone(await start(track(app())));
  assert.deepEqual(p.why(), ['no_key']); for (const facts of [[{ do: 'good', value: { id: '__proto__', unit: 'kg', price: 1, names: { en: 'x' } } }], [{ do: 'fix', good: 'tomato', qty: 'many' }], [{ do: 'paid', how: 'magic' }], [{ do: 'nonsense' }]]) p.line.send({ t: 'press', facts });
  p.line.send({ t: 'text', text: 'టమాటా కిలో' }); await until(() => p.bill()?.length); assert.equal(p.line.shop.copy.journal.filter((e) => e.by !== 'beram').length, 1); assert.equal({}.asked, undefined);
});
test('when the purse is empty Beram goes on in writing', async () => {
  const s = await pretend({ says: ['టమాటా కిలో ఇవ్వండి.'] }), p = await phone(await start(track(app({ service: s.service, limits: { guest: 0.001 } }))));
  p.talk(); await until(() => p.bill()?.length); p.talk(); await until(() => p.why().includes('enough')); const before = p.sound; p.line.send({ t: 'text', text: 'ఉల్లిపాయ కిలో' }); await until(() => p.bill().length === 2); await wait(100); assert.equal(p.sound, before, 'it stays silent');
  const told = p.why().length; p.line.send({ t: 'listen' }); await until(() => p.why().length > told); assert.equal(p.why().at(-1), 'enough', 'whoever touches the box is told before the first word');
  const one = purse({ mind: async () => ({ text: '', rupees: 3 }) }, { day: 5 }), a = one({}), b = one({}); await a.mind(); assert.equal(b.empty(), false); await b.mind(); assert.equal(a.empty(), true); await assert.rejects(() => a.mind());
});
test('"I have paid" waits until the money has arrived, and the bill closes by itself', async () => {
  const p = await phone(await start(track(app()))), say = (text) => p.line.send({ t: 'text', text }), spoken = () => p.all.filter((m) => m.t === 'say').map((m) => m.text);
  say('టమాటా 2 కిలోలు'); await until(() => p.bill()?.length); say('ఫోన్‌పే చేశాను'); await until(() => p.view.closing); assert.deepEqual([p.view.closing.until, p.view.bill.status], ['money', 'paying']); await until(() => spoken().some((t) => /చూస్తున్నాను/.test(t)));
  p.line.send({ t: 'pay' }); await until(() => p.view.bill.status === 'paid'); assert.equal(p.view.bill.how, 'phone'); await until(() => spoken().some((t) => /^80 రూపాయలు వచ్చాయి/.test(t)));
});
test('the owner\'s phone reports a payment', async () => {
  const port = await start(track(app())), p = await phone(port), say = (text) => p.line.send({ t: 'text', text });
  p.line.send({ t: 'pair' }); const { key } = await until(() => p.all.find((m) => m.t === 'paired')); say('టమాటా 2 కిలోలు'); await until(() => p.bill()?.length);
  const report = (body, k = key) => fetch(`http://127.0.0.1:${port}/money`, { method: 'POST', headers: { authorization: `Bearer ${k}` }, body }).then(async (r) => [r.status, r.ok ? await r.json() : null]);
  assert.deepEqual(await report('₹80 received', 'wrong.key'), [401, null]); assert.deepEqual(await report('You paid ₹80 to Ramesh'), [200, { rupees: null }]);
  assert.deepEqual(await report('Rs.50.00 credited to A/c XX1234 from ramesh@ybl (UPI 612345678900)'), [200, { rupees: 50 }]); await wait(50); assert.equal(p.view.bill.status, 'open', 'another sum closes nothing');
  assert.deepEqual(await report(JSON.stringify({ title: 'Money received', text: 'Ramesh has sent ₹80 to your bank account', ref: '612345678901' })), [200, { rupees: 80 }]); await until(() => p.view.bill.status === 'paid');
  say('ఉల్లిపాయ కిలో, టమాటా కిలో, నిమ్మకాయ ఒకటి'); await until(() => p.view.bill.total === 80); await report('Rs.80 credited to A/c XX1234 (UPI 612345678901)'); await wait(80); assert.equal(p.view.bill.status, 'open', 'the bank reports the same payment again');
});
test('the owner sees the books, and what is said there is for the shop, not for the customer', async () => {
  const port = await start(track(app())), p = await phone(port), say = (text) => p.line.send({ t: 'text', text }), all = []; say('టమాటా ఎంత?'); await until(() => p.view.talk); say('30కి ఇస్తారా?'); await until(() => p.view.talk?.offers.length === 3); const { offers } = p.view.talk;
  const { Line } = await import('../box/line.js'), kept = new Map([['beram', JSON.stringify(p.line.shop)]]), owner = new Line({ sound() {}, books: (m) => all.push(m.books) }, { origin: `http://127.0.0.1:${port}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, owner: true }), price = () => all.at(-1)?.goods.find((g) => g.id === 'tomato');
  await until(price); owner.send({ t: 'text', by: 'owner', text: 'టమాటా 52' }); await until(() => price().price === 52); assert.deepEqual(p.view.talk.offers, offers, 'the bargaining goes on as it was'); const { stock } = price(); owner.send({ t: 'text', by: 'owner', text: 'టమాటా 10 కిలోలు' }); await until(() => price().stock === stock + 10);
  say('సరే 2 కిలోలు'); await until(() => p.bill()?.length); say('క్యాష్ ఇచ్చాడు'); const { bills } = (await until(() => all.at(-1).day.bills.length && all.at(-1))).day; assert.equal(bills[0].lines[0].first, 40); assert.ok(bills[0].lines[0].said.includes('30కి ఇస్తారా?')); owner.send({ t: 'open', name: 'Mine', language: 'te' }); await wait(100); assert.equal(owner.shop.id, p.line.shop.id, 'without a disk there is no shop of one\'s own'); owner.close();
});
test('while somebody counts up what they need, the bill grows and Beram waits; what it does not have is told at the end', async () => {
  const s = await pretend({ says: ['టమాటా కేజీ, పుట్టగొడుగులు కేజీ, బంగాళాదుంప కేజీ.', 'ఉల్లిపాయ కేజీ, క్యారెట్ కేజీ.'] }), p = await phone(await start(track(app({ service: s.service })))), told = () => p.all.filter((m) => m.t === 'say').map((m) => m.text);
  p.talk(); await until(() => p.bill()?.length === 2); assert.deepEqual(told(), []); await wait(300); p.talk(); await until(() => p.bill()?.length === 4); await until(() => told().length); await wait(200);
  assert.equal(told().length, 1); assert.match(told()[0], /పుట్టగొడుగులు.*160/); // 40 + 30 + 35 + 55, said once
});
test('a single thing is answered at once', async () => {
  const s = await pretend({ says: ['టమాటా కేజీ ఇవ్వండి.'] }), p = await phone(await start(track(app({ service: s.service })))); p.talk(); await until(() => p.bill()?.length === 1); const at = Date.now(); await until(() => p.all.some((m) => m.t === 'say')); assert.ok(Date.now() - at < 700);
});
