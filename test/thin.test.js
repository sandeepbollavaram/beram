// A box that knows no letters and no rules: it gets pictures and says where a finger was.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Finder } from '../box/mic.js';
import { LANGUAGES } from '../core/lexicon.js';
import { counter, openShop } from '../core/shop.js';
import { house } from '../server/house.js';
import { COLOURS, Picture } from '../server/picture.js';
import { pressed, screen, slip, sumOf, words } from '../server/screen.js';
import { finds, translated } from '../sim/ear.mjs';
import { dice } from '../sim/people.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
async function until(what) { for (let i = 0; i < 600; i++) { const x = what(); if (x) return x; await wait(10); } throw new Error(`waited in vain for ${what}`); }
/** The box, as its program behaves: it says where it was touched and shows what it gets. */
function box(home, hi = {}) {
  const line = { open: true, all: [], send(m) { this.all.push(m); }, close() { this.open = false; } }; home.answer(line, {}); const say = (m) => line.onmessage(JSON.stringify(m)); say({ t: 'hi', box: 1, id: 'a-thin-box-1', language: 'te', ...hi });
  return { line, say, of: (t) => line.all.filter((m) => m.t === t), last: (t) => line.all.findLast((m) => m.t === t) };
}

test('a sale on a thin box: words in, pictures out, a finger on "total" and on "cash", and the bill is printed', async () => {
  const b = box(house({ service: null })); await until(() => b.last('screen')); const idle = b.last('screen').data; assert.ok(b.last('shop').key); assert.equal(b.last('shop').opening, undefined); assert.equal(b.of('view').length, 0);
  b.say({ t: 'text', k: 1, text: 'టమాటా రెండు కిలోలు ఇవ్వండి' }); await until(() => b.last('screen').data !== idle && b.of('done').some((m) => m.k === 1)); const open = b.last('screen').data;
  b.say({ t: 'touch', k: 2, x: 200, y: 440 }); await until(() => b.last('screen').data !== open); const code = b.last('screen').data, p = Picture.read([320, 480, code]); assert.equal(p.dots.length, 320 * 480); assert.equal(b.of('slip').length, 0);
  b.say({ t: 'touch', k: 3, x: 5, y: 5 }); await until(() => b.of('done').some((m) => m.k === 3)); assert.equal(b.last('screen').data, code); // nothing stands there
  b.say({ t: 'touch', k: 4, x: 200, y: 440 }); await until(() => b.last('slip')); const { data, h } = b.last('slip'), paper = Picture.read([384, h, data]); assert.ok(h > 250 && paper.dots.some((d) => d === 1) && paper.dots.every((d) => d < 2)); await wait(30); assert.equal(b.of('slip').length, 1);
});
test('Beram speaks through a thin box as well', async () => {
  const voice = Buffer.alloc(3000, 7), service = { ear: () => ({ start() {}, sound() {}, stop() {}, hint() {}, close() {} }), mind: async () => ({ text: '{}', rupees: 0 }), judge: async () => ({ odds: {}, rupees: 0 }), async *voice() { yield voice; } };
  const b = box(house({ service })); await until(() => b.last('screen')); b.say({ t: 'text', k: 1, text: 'టమాటా ఎంత?' }); await until(() => b.last('said')); const sound = b.line.all.filter((m) => !m.t); assert.ok(b.last('say').rate > 8000); assert.equal(sound.reduce((a, s) => a + s.length, 0), 3000);
});
test('every screen in every language has the right size and comes back from the line as it was', async () => {
  for (const l of Object.keys(LANGUAGES)) {
    const own = await words(l); for (const k of ['g tomato', 'g rice', 'a 0.5 kg', 'u kg', 'total', 'cash', 'thanks', 'hint', 'again']) assert.ok(own[k]?.[0] > 4, `${l} ${k}`);
    const shop = openShop({ name: 'S', language: l, upi: 'a@upi', date: '2026-12-26', kind: 'x', goods: [{ id: 'dragon', unit: 'kg', price: 90, stock: 5, names: { te: 'డ్రాగన్' } }] }), view = { ...counter(shop), bill: { no: 1, status: 'paying', total: 1234, was: 1300, upi: 'upi://pay?pa=a@upi&am=1234', lines: [{ good: 'dragon', names: { te: 'డ్రాగన్' }, unit: 'kg', qty: 7.25, price: 90, offers: [90], amount: 653 }] } };
    for (const status of ['open', 'paying', 'paid']) { const { picture } = await screen({ ...view, bill: { ...view.bill, status } }); assert.deepEqual([picture.w, picture.h], [320, 480]); assert.deepEqual(Picture.read([320, 480, picture.text()]).dots, picture.dots); assert.ok(picture.text().length < 40_000); }
    assert.equal((await slip({ ...view, bill: { ...view.bill, status: 'paid', how: 'phone' } })).w, 384);
  }
});
test('the program of the box and the server mean the same: colours, runs, messages', async () => {
  const at = (f) => readFileSync(new URL(`../hardware/program/beram/${f}`, import.meta.url), 'utf8'), own = [.../COLOURS\[16\] = \{([^}]+)\}/.exec(at('screen.h'))[1].matchAll(/0x(\w+)/g)].map((m) => `#${m[1]}`); assert.deepEqual(own, COLOURS);
  const ino = at('beram.ino'), server = readFileSync(new URL('../server/line.js', import.meta.url), 'utf8'); for (const [, t] of ino.matchAll(/t == "(\w+)"/g)) assert.ok(new RegExp(`t: '${t}'|'${t}'`).test(server), t); for (const [, t] of ino.matchAll(/\\"t\\":\\"(\w+)\\"/g)) assert.match(server, new RegExp(`case '${t}'|'${t}'`), t);
  const setup = /SETUP\[\] = \{([\d,]+)\}/.exec(at('pictures.h'))[1].split(',').map(Number); assert.equal(Picture.read([320, 480, btoa(String.fromCharCode(...setup))]).dots.length, 320 * 480);
  const b = box(house({ service: null })); await until(() => b.last('away')); assert.notEqual(b.last('away').data, b.last('screen')?.data); for (const m of b.line.all) assert.ok(!('text' in m) && !('opening' in m), JSON.stringify(m).slice(0, 80)); // no free text: the box could not read it
});
test('the ear of the box, turned into JavaScript, finds what the ear of the page finds', () => {
  const { roll } = dice(7), ear = translated(), sound = new Float32Array(16_000 * 14); let where = 0; // a shop: soft noise, and three times somebody who speaks in syllables
  for (let i = 0; i < sound.length; i++) { const t = i / 16_000, talks = (t > 3 && t < 4.6) || (t > 7 && t < 8.2) || (t > 11 && t < 11.12), beat = talks ? Math.max(0, Math.sin(t * 2 * Math.PI * 4.3)) ** 0.6 : 0; where += (roll() - 0.5 - where) * 0.4; sound[i] = where * 0.004 + beat * 0.12 * (Math.sin(t * 2 * Math.PI * 420) + Math.sin(t * 2 * Math.PI * 1150) * 0.6 + Math.sin(t * 2 * Math.PI * 2600) * 0.4) / 2; }
  const page = []; let now = 0, turn = null; const f = new Finder({ start: (s) => { turn = now - s.length / 16_000; }, more() {}, end: () => page.push([turn, now, true]), noise: () => page.push([turn, now, false]) });
  for (let i = 0; i + 320 <= sound.length; i += 320) { now = (i + 320) / 16_000; f.push(sound.subarray(i, i + 320)); }
  const box = finds(ear, sound).found.map((x) => [x.from, x.to, !x.nothing]); assert.ok(page.filter((x) => x[2]).length >= 2); assert.deepEqual(box.map((x) => x.map((v) => (v === true || v === false ? v : Math.round(v * 50)))), page.map((x) => x.map((v) => (v === true || v === false ? v : Math.round(v * 50)))));
});
test('a finger meets what stands there, with a little room around it', () => { const keys = [[12, 414, 72, 54, 'undo'], [96, 414, 212, 54, 'total']]; assert.equal(pressed(keys, 8, 410), 'undo'); assert.equal(pressed(keys, 200, 460), 'total'); assert.equal(pressed(keys, 200, 300), null); });
test('no sum is cut off, and none looks smaller than it is', () => { for (const n of [5, 999, 99999, 999999, 1000000, 9989001, 12345678, 123456789, 1234567.5]) { const p = sumOf(n); assert.ok(p.w <= 300, `${n} is ${p.w} wide`); assert.ok(p.dots.some((d) => d > 0)); } assert.ok(sumOf(99999).h > 40, 'the usual sums stay large'); assert.ok(sumOf(9989001).h > 40); });
