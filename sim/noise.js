// What a shop sounds like: a fan, a street, a mixer, a crowd, and one voice at the counter in front of it.
// The voices are made by sim/voices.js and stay in data/voices.

import { readFileSync } from 'node:fs';
import { Finder, RATE } from '../box/mic.js';
import { dice } from './people.js';

const folder = new URL('../data/voices/', import.meta.url);
function wav(file) {
  const b = readFileSync(file); let at = 12; while (b.toString('ascii', at, at + 4) !== 'data') at += 8 + b.readUInt32LE(at + 4);
  const n = Math.min(b.readUInt32LE(at + 4), b.length - at - 8) >> 1, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = b.readInt16LE(at + 8 + i * 2) / 32768;
  let from = 0, to = n; while (from < to && Math.abs(x[from]) < 0.015) from++; while (to > from && Math.abs(x[to - 1]) < 0.015) to--; return x.slice(from, to);
}
/** [{ said, language, voice, sound }] */
export const voices = JSON.parse(readFileSync(new URL('list.json', folder), 'utf8')).map((x) => ({ ...x, sound: wav(new URL(x.file, folder)) }));

const TAU = 2 * Math.PI, level = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);
function wind(n, roll, soft) { const out = new Float32Array(n); let low = 0, lower = 0; for (let i = 0; i < n; i++) { low += soft * (roll() * 2 - 1 - low); lower += 0.004 * (low - lower); out[i] = (low - lower) * 6; } return out; }
const NOISE = {
  fan(n, roll) { const f = (TAU * (92 + roll() * 30)) / RATE; return wind(n, roll, 0.12).map((v, i) => v * 0.7 + 0.45 * Math.sin(f * i) + 0.2 * Math.sin(2.02 * f * i)); },
  street(n, roll) { // the road, a car every five seconds, a horn every nine
    const out = wind(n, roll, 0.1), many = (every) => Array.from({ length: 1 + n / RATE / every }, () => roll() * n), cars = many(5).map((at) => [at, (0.8 + roll()) * RATE]);
    for (let i = 0; i < n; i++) { let k = 0.35; for (const [at, wide] of cars) k += Math.exp(-(((i - at) / wide) ** 2)); out[i] *= k; }
    for (const at of many(9)) { const f = (TAU * (380 + roll() * 200)) / RATE; for (let i = Math.floor(at); i < Math.min(n, at + (0.2 + roll() * 0.4) * RATE); i++) out[i] += 0.9 * Math.sin(f * i) + 0.5 * Math.sin(1.26 * f * i); }
    return out;
  },
  mixer(n, roll) { const f = (TAU * (175 + roll() * 80)) / RATE; return wind(n, roll, 0.2).map((v, i) => v * 0.3 + [1, 2, 3, 4, 5, 6].reduce((a, k) => a + (0.5 / k) * Math.sin(f * k * i), 0)); },
  crowd(n, roll) { // eight people, spoken backwards: voices without words
    const out = new Float32Array(n);
    for (let k = 0; k < 8; k++) for (let at = -Math.floor(roll() * RATE * 2); at < n;) { const { sound } = voices[Math.floor(roll() * voices.length)], g = 0.4 + roll() * 0.6; for (let i = Math.max(0, -at); i < sound.length && at + i < n; i++) out[at + i] += sound[sound.length - 1 - i] * g; at += sound.length + Math.floor(roll() * RATE * 0.8); }
    return out;
  },
};
/** Every kind of shop: [noise, how many decibels softer than the voice] */
export const KINDS = [['quiet', 0], ...['fan', 'street', 'mixer', 'crowd'].flatMap((n) => [[n, 15], [n, 10], [n, 6]])];
export const nameOf = ([noise, below]) => (noise === 'quiet' ? 'quiet room' : `${noise}, ${below} dB softer than the voice`);

/** One voice at the counter, with five seconds of the shop before it (the box is on all day) and two after it. Without a voice: `seconds` of the shop alone. */
export function scene(voice, seed, [noise, below], seconds = 0) {
  const { roll } = dice(seed), long = voice?.sound.length ?? 0, lead = Math.floor(RATE * (4.5 + roll())), n = voice ? lead + long + Math.floor(RATE * 2) : seconds * RATE, out = new Float32Array(n);
  if (voice) { const g = (0.03 + roll() * 0.05) / level(voice.sound); for (let i = 0; i < long; i++) out[lead + i] = voice.sound[i] * g; }
  if (noise === 'quiet') for (let i = 0; i < n; i++) out[i] += (roll() - 0.5) * 0.0008;
  else { const back = NOISE[noise](n, roll), k = (0.05 * 10 ** (-below / 20)) / level(back); for (let i = 0; i < n; i++) out[i] += back[i] * k; }
  return { sound: out, from: lead / RATE, to: (lead + long) / RATE };
}
/** What the ear of the box finds in it: [{ from, to, nothing }] in seconds */
export function find(sound, options) {
  const found = []; let now = 0, turn = null; const close = (more) => { found.push({ ...turn, to: now, ...more }); turn = null; };
  const f = new Finder({ start: (s) => { turn = { from: now - s.length / RATE }; }, more() {}, end: () => close(), noise: () => close({ nothing: true }) }, options);
  for (let i = 0; i < sound.length; i += 512) { now = Math.min(sound.length, i + 512) / RATE; f.push(sound.subarray(i, i + 512)); }
  if (turn) close({ open: true }); return found;
}
