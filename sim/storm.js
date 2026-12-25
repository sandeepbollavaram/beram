// Everything breaks, all the time, and the bills must still be right. Invented mornings (sim/people.js) go the whole way:
// the device's own line, a bad Wi-Fi, Beram's server with its journals on the disk, and a pretend Sarvam. Meanwhile
//
//   the Wi-Fi     cuts lines, and freezes them without a word
//   the server    is killed every few seconds, and sometimes the power goes while a line is being written
//   Sarvam        turns lines away, hangs up in the middle of a sentence, does not answer, answers nonsense, is gone for seconds
//
// At the end the journals are read from the disk. Every sentence must be there once, in its order, and every bill, price,
// stock and account must be what the people have agreed.
//   node sim/storm.js [shops, 120] [how bad, 1; 0: everything works] [number of the first morning]

import { fork } from 'node:child_process';
import { appendFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer as http } from 'node:http';
import { connect, createServer as tcp } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { upgrade } from '../server/socket.js';
import { disk } from '../server/disk.js';
import { shops } from '../server/shops.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const port = (server, at = 0) => new Promise((r) => { server.listen(at, '127.0.0.1', () => r(server.address().port)); });

if (process.argv[2] === 'server') { // Beram itself, in a process of its own, so that it can be killed
  const [, , , at, ears, folder] = process.argv, { app } = await import('../server/app.js'), { sarvam } = await import('../server/sarvam.js'), { health } = await import('../server/health.js'), state = health();
  console.error = () => {}; const server = app({ folder, state, limits: { breath: 0 }, service: sarvam({ key: 'none', host: `127.0.0.1:${ears}`, secure: false, report: state.report, patience: { spare: 300, slow: 80, mind: 400, voice: 300, dial: 500, write: 400 } }) });
  server.listen(Number(at), '127.0.0.1', () => process.send('up')); process.on('message', () => process.send(state.view));
} else {
  const [many = '120', bad = '1', first = '1'] = process.argv.slice(2), worse = Number(bad), chance = (p) => Math.random() < p * worse;
  const { Line } = await import('../box/line.js'), { morning } = await import('./people.js'), { state } = await import('./play.js');
  const texts = [], count = { cuts: 0, frozen: 0, killed: 0, torn: 0, refused: 0, dropped: 0, mute: 0, late: 0, errors: 0, nonsense: 0, again: 0, asked: 0, dark: 0 }, folder = mkdtempSync(join(tmpdir(), 'beram-storm-'));

  // ---------- a pretend Sarvam. The "sound" of sentence number 7 is the sample value 7 ----------
  let dark = false; const ends = new Set();
  const cloud = http(async (req, res) => {
    const parts = []; try { for await (const p of req) parts.push(p); } catch { return; } const body = Buffer.concat(parts), json = (x) => res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(x));
    if (dark || chance(0.12)) { count.errors++; res.writeHead([429, 500, 503][Math.floor(Math.random() * 3)]).end('no'); return; }
    if (chance(0.06)) { count.mute++; return; } // no answer at all
    if (chance(0.1)) { count.late++; await wait(Math.random() * 300); }
    if (req.url === '/speech-to-text') { json({ transcript: texts[body.readInt16LE(body.indexOf('data') + 8)] }); return; }
    if (req.url.includes('speech')) { res.writeHead(200); res.write(Buffer.alloc(3000)); if (chance(0.1)) res.destroy(); else res.end(Buffer.alloc(3000)); return; }
    count.nonsense++; json({ choices: [{ message: { content: ['[{"do":"want","good":"diamond","qty":99}]', '[{"do":"price","good":"tomato","rupees":1}]', 'I cannot help with that.', '[{"do":"paid","how":"cash"}]', '[{"do":', '[]', '{"facts":null}', '[{"do":"undo"},{"do":"next"}]'][Math.floor(Math.random() * 8)] } }], usage: {} });
  });
  cloud.on('upgrade', (req, socket, head) => {
    ends.add(socket); socket.on('close', () => ends.delete(socket)); if (dark || chance(0.06)) { count.dropped++; socket.destroy(); return; }
    const line = upgrade(req, socket, head); let number = null, n = -1; if (chance(0.06)) { count.refused++; line.send({ event: 'error', code: 'rate_limit_exceeded', is_fatal: true }); line.close(1003); return; }
    if (chance(0.04)) { count.mute++; return; } line.send({ event: 'session.begin' }); if (chance(0.1)) line.send('{"event":');
    line.onmessage = async (m) => {
      if (typeof m !== 'string') { number = m.readInt16LE(0); if (chance(0.02)) { count.dropped++; socket.destroy(); } else line.send({ event: 'transcript.partial', utterance_idx: n, text: texts[number].split(' ')[0] }); return; }
      const { event } = JSON.parse(m); if (event === 'speech_start') { number = null; n++; } if (event !== 'speech_end') return; const text = number === null ? '' : texts[number], utterance_idx = n; if (chance(0.02)) { count.mute++; return; } // this one is forgotten
      if (chance(0.04)) { count.mute++; line.onmessage = null; return; } if (chance(0.1)) { count.late++; await wait(Math.random() * 400); } line.send({ event: 'transcript.final', utterance_idx, text });
    };
  });
  const ears = await port(cloud);

  // ---------- Beram, killed again and again ----------
  let child = null, at = 0, over = false; const mornings = [], keys = [];
  const begin = () => new Promise((r) => { child = fork(fileURLToPath(import.meta.url), ['server', at, ears, folder]); child.once('message', r); child.on('exit', () => { if (!over) { if (chance(0.5)) tear(); begin(); } }); });
  function tear() { const it = keys[Math.floor(Math.random() * keys.length)], file = readdirSync(join(folder, it.id)).find((f) => f.endsWith('.jsonl')); if (file) { appendFileSync(join(folder, it.id, file), '{"n":9,"at":17664'); count.torn++; } } // the power went

  // ---------- a bad Wi-Fi ----------
  const pairs = new Set(), wifi = tcp((a) => {
    const b = connect(at, '127.0.0.1'), one = { a, b, frozen: false }; pairs.add(one); const end = () => { a.destroy(); b.destroy(); pairs.delete(one); };
    for (const s of [a, b]) { s.on('error', end); s.on('close', end); } a.on('data', (d) => { if (!one.frozen) b.write(d); }); b.on('data', (d) => { if (!one.frozen) a.write(d); });
  });
  const door = await port(wifi), free = tcp(); at = await port(free); await new Promise((r) => { free.close(r); });

  // ---------- the people ----------
  const rooms = shops({ store: disk(folder) });
  for (let i = 0; i < Number(many); i++) { const story = morning(Number(first) + i, kind.goods); mornings.push(story); keys.push(await rooms.create({ ...kind, name: 'Storm', language: story.language, upi: 'storm@upi', settings: { check: 'none', answers: 'never' } })); for (const s of story.steps) { s.number = texts.push(s.said) - 1; } }
  await begin(); const start = Date.now(); let told = 0, longest = 0;
  const bad1 = setInterval(() => { for (const p of pairs) if (chance(0.012)) { count.cuts++; p.a.destroy(); } else if (chance(0.008)) { count.frozen++; p.frozen = true; } }, 200);
  const bad2 = setInterval(() => { if (chance(0.25)) { count.killed++; child.kill('SIGKILL'); } }, 1000);
  const bad3 = setInterval(async () => { if (dark || !chance(0.12)) return; count.dark++; dark = true; for (const s of ends) s.destroy(); await wait(1500); dark = false; }, 1000);
  await Promise.all(mornings.map(async (story, i) => {
    const kept = new Map([['beram', JSON.stringify(keys[i])]]); let again = false;
    const line = new Line({ sound() {}, trouble: ({ why }) => { if (why === 'again') again = true; }, ready: () => line.send({ t: 'listen' }) }, { origin: `http://127.0.0.1:${door}`, storage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }, patience: 700, keep: i % 2 ? 1500 : 600_000 }); // every second device is impatient: what is older than 1.5 seconds is not sent again, it only asks
    const old = line.again.bind(line); line.again = (x, s) => { if (x.spoken && Date.now() - x.at > line.longest) count.asked++; old(x, s); };
    for (const step of story.steps) {
      const from = Date.now(), sound = new Float32Array(1600).fill((step.number + 0.5) / 32767);
      do { again = false; line.send({ t: 'quiet' }); line.send({ t: 'talk' }); line.sound(sound); line.sound(sound); line.send({ t: 'over', by: step.by }); while (line.kept.length) await wait(5); if (again) count.again++; } while (again); // "please say that once more"
      told++; longest = Math.max(longest, Date.now() - from);
    }
    line.close();
  }));
  for (const t of [bad1, bad2, bad3]) clearInterval(t); const seconds = (Date.now() - start) / 1000;
  const view = await new Promise((r) => { child.removeAllListeners('message'); child.once('message', r); child.send('how are you?'); setTimeout(r, 1000); }); over = true; child.kill('SIGKILL'); await wait(300);

  // ---------- what the disk says ----------
  let right = 0; const wrong = [];
  for (const [i, story] of mornings.entries()) {
    const it = await shops({ store: disk(folder) }).enter(keys[i].id, keys[i].key), said = it.journal.filter((e) => e.said).map((e) => e.said), now = state(it.shop), truth = story.steps.findLast((s) => s.truth).truth;
    const broken = !isDeepStrictEqual(said, story.steps.map((s) => s.said)) ? `sentences: ${said.length} of ${story.steps.length}` : Object.keys(truth).find((k) => !isDeepStrictEqual(now[k], truth[k])); if (broken) wrong.push([story.seed, broken, keys[i].id]); else right++;
  }
  console.log(Object.entries(count).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ') || 'nothing broke'); console.log(`${told} sentences in ${seconds.toFixed(0)} s, the longest took ${(longest / 1000).toFixed(1)} s`);
  for (const [seed, what, id] of wrong.slice(0, 8)) console.log(`wrong: morning ${seed}, ${what}   ${join(folder, id)}`); console.log(`${right} of ${mornings.length} mornings right`); if (view?.parts) console.log(JSON.stringify(view.parts));
  if (!wrong.length) rmSync(folder, { recursive: true }); process.exit(wrong.length ? 1 : 0); // otherwise the journals stay, to be looked at
}
