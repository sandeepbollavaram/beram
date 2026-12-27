import test from 'node:test';
import assert from 'node:assert/strict';
import { Finder, RATE } from '../box/mic.js';

/** Something like a voice: a tone with overtones that a mouth shapes, four syllables a second. */
function voice(ms, loud = 0.2) {
  const n = (ms * RATE) / 1000, out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / RATE, mouth = Math.max(0, Math.sin(2 * Math.PI * 4 * t)) ** 0.5, shift = 200 * Math.sin(2 * Math.PI * 2 * t); for (let k = 1; k <= 22; k++) { const f = 140 * k; out[i] += mouth * (Math.exp(-(((f - 600 - shift) / 250) ** 2)) + 0.6 * Math.exp(-(((f - 1500 + shift) / 300) ** 2)) + 0.3 * Math.exp(-(((f - 2600) / 400) ** 2))) * Math.sin(2 * Math.PI * f * t); } }
  const top = Math.max(...out.map(Math.abs)); return out.map((v) => (v / top) * loud);
}
let a = 1; const chance = () => { a = (a * 16807) % 2147483647; return a / 2147483647 - 0.5; };
const silence = (ms) => Float32Array.from({ length: (ms * RATE) / 1000 }, () => chance() * 0.0008), fan = (ms, loud) => Float32Array.from({ length: (ms * RATE) / 1000 }, (_, i) => chance() * loud + loud * Math.sin((2 * Math.PI * 100 * i) / RATE));
const join = (...parts) => { const out = new Float32Array(parts.reduce((s, p) => s + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }, mix = (x, y) => x.map((v, i) => v + (y[i] ?? 0));
/** -> turns with what was sent, in milliseconds */
function listen(sound, prepare = () => {}) {
  const turns = []; let now = 0; const add = (s) => { turns.at(-1).sent += (s.length / RATE) * 1000; };
  const f = new Finder({ start: (s) => { turns.push({ from: now - (s.length / RATE) * 1000, sent: 0 }); add(s); prepare(f, 'start'); }, more: add, end: () => { turns.at(-1).to = now; }, noise: () => { turns.at(-1).nothing = true; } }); prepare(f, 'begin');
  for (let i = 0; i < sound.length; i += 512) { now = (Math.min(sound.length, i + 512) / RATE) * 1000; f.push(sound.subarray(i, i + 512)); } return turns;
}

test('finds a sentence, with its beginning, and notices the end', () => {
  const [t, ...more] = listen(join(silence(3000), voice(1500), silence(1500))); assert.equal(more.length, 0);
  assert.ok(t.from < 3000 && t.from > 2300, `begins at ${t.from}`); assert.ok(t.to > 4500 && t.to < 5000, `ends at ${t.to}`); const words = 4500 - t.from; assert.ok(t.sent >= words && t.sent < words + 260, 'everything but the silence after it');
  const [pause] = listen(join(silence(3000), voice(900), silence(300), voice(900), silence(1500))); assert.ok(pause.sent >= 5100 - pause.from && pause.sent < 5360 - pause.from, 'a pause inside a sentence stays in it');
});
test('a fan is not a customer, and a customer is heard next to a fan', () => {
  assert.deepEqual(listen(join(silence(2000), fan(8000, 0.05))).filter((t) => !t.nothing), []);
  const turns = listen(mix(join(silence(4000), voice(1600), silence(1500)), fan(7100, 0.03))).filter((t) => !t.nothing); assert.equal(turns.length, 1); assert.ok(turns[0].from < 4000 && turns[0].to < 6100);
});
test('a knock is nothing', () => assert.deepEqual(listen(join(silence(2000), voice(60, 0.5), silence(2000))).filter((t) => !t.nothing), []));
test('a breath in the middle does not cut a sentence, unless it already makes sense', () => {
  const sound = join(silence(2000), voice(900), silence(300), voice(900), silence(1500)); assert.equal(listen(sound).length, 1);
  assert.equal(listen(sound, (f, when) => { if (when === 'start') f.pace('done'); }).length, 2);
});
test('a short word before a breath belongs to what follows, also when it is said into an answer of Beram', () => {
  const sound = join(silence(2500), voice(200, 0.12), silence(560), voice(1300), silence(1500));
  for (const strict of [false, true]) { const said = listen(sound, (f, when) => { if (when === 'begin') f.strict(strict); }).filter((t) => !t.nothing); assert.equal(said.length, 1); assert.ok(said[0].from <= 2500, `begins at ${said[0].from}, strict: ${strict}`); }
  const [first, second] = listen(join(silence(2500), voice(1300), silence(900), voice(1300), silence(1500))); assert.ok(second.from > first.to - 400, 'but one sentence is not the beginning of the next');
});
test('somebody who stands further away is talking to somebody else', () => {
  const sound = join(silence(2000), voice(1200, 0.2), silence(900), voice(1200, 0.05), silence(900), voice(1200, 0.16), silence(1200)); assert.equal(listen(sound).length, 3);
  const learned = listen(sound, (f, when) => { if (when === 'begin') { f.on.end = ((end) => () => { end(); f.meant(); })(f.on.end); } }); assert.equal(learned.length, 2); assert.ok(learned[1].from > 5500, 'the second voice was too soft, the third is heard again');
});
test('while Beram speaks only a loud voice counts', () => {
  const soft = join(silence(2000), voice(900, 0.008), silence(1500)); assert.equal(listen(soft).length, 1); assert.equal(listen(soft, (f, when) => { if (when === 'begin') f.strict(true); }).length, 0);
});
test('a customer who goes on while Beram speaks is not taken for the noise of the room', () => {
  const sound = join(silence(3000), voice(1500, 0.1), silence(700), mix(voice(4500, 0.05), join(silence(125), voice(4375, 0.05))), voice(1500, 0.05), silence(1500)); /* the customer, and Beram's own voice in between */ let now = 0, late = -99; const turns = [], f = new Finder({ start: () => turns.push(now), more() {}, end: () => f.meant(), noise() {} });
  for (let i = 0; i < sound.length; i += 512) { now = (i / RATE) * 1000; const firm = now > 5000 && now < 9500; f.strict(firm); f.push(sound.subarray(i, i + 512)); if (firm) late = Math.max(late, f.usual); }
  assert.ok(turns.some((x) => x > 9000), 'and hears the customer afterwards'); assert.ok(late < -45, `after four seconds the ear thinks the room is as loud as ${late.toFixed(0)}`);
});
