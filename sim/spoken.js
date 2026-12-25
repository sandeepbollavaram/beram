// Natural sentences, spoken in loud shops: what does the ear write down? In real time, through the ear of the box and
// Sarvam's live line. sim/talk.js then asks what Beram understands of it.
//
//   LIST=third node sim/voices.js third            first the voices (about ₹5)
//   VOICES=third node sim/spoken.js        every shop kind of sim/noise.js; the ear listens in the language of the sentence
//   VOICES=third node sim/spoken.js te     a Telugu shop hears Hindi, Tamil and English
//   node sim/talk.js all third third       and: node sim/talk.js all third third-te

import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Finder, RATE } from '../box/mic.js';
import { PRICE, sarvam } from '../server/sarvam.js';
import { HARD, nameOf, scene, usual, voices } from './noise.js';

const root = new URL('..', import.meta.url), wait = (ms) => new Promise((r) => { setTimeout(r, ms); }), only = process.argv[2]; if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));
const real = sarvam({ key: process.env.SARVAM_API_KEY }), NEAR = usual(), bytes = (x) => Buffer.from(Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767).buffer), heard = {}, kinds = {}, pool = []; let seconds = 0;
/** Lines are used again: Sarvam does not like many new ones in a minute. */
async function ear(language) { const old = pool.findIndex((e) => e.language === language); if (old >= 0) return pool.splice(old, 1)[0]; const e = { language, text: [] }; e.line = real.ear({ language: `${language}-IN`, on: { words() {}, sentence: (t) => { e.text.push(t); e.open--; }, lost: (why) => console.log('lost', why) } }); e.open = 0; await wait(1200); return e; }
async function hear(voice, i) {
  const kind = HARD[(i * 5 + Math.floor(i / 8)) % HARD.length], s = scene(voice, 60_000 + i, kind), e = await ear(only ?? voice.language); e.text = [];
  const put = (x) => { seconds += x.length / RATE; e.line.sound(bytes(x)); }, f = new Finder({ start: (x) => { e.open++; e.line.start(); put(x); }, more: put, end: () => e.line.stop(), noise: () => { e.line.stop(); e.nothing = true; } }); f.near = NEAR;
  const zero = performance.now() - Math.max(0, s.from - 0.8) * 1000; for (let at = 0; at < s.sound.length; at += 512) { const late = zero + ((at + 512) / RATE) * 1000 - performance.now(); if (late > 4) await wait(late); f.push(s.sound.subarray(at, at + 512)); }
  if (f.speaking) e.line.stop(); for (let t = 0; e.open > 0 && t < 80; t++) await wait(50);
  heard[voice.said] = e.text.filter(Boolean).join(' '); kinds[voice.said] = nameOf(kind); pool.push(e);
}
const todo = voices.map((v, i) => [v, i]).filter(([v]) => v.language !== only); await Promise.all(Array.from({ length: 12 }, async (_, w) => { await wait(w * 400); while (todo.length) await hear(...todo.shift()); }));
writeFileSync(new URL(`data/voices/${process.env.VOICES}/heard${only ? `-${only}` : ''}.json`, root), JSON.stringify(heard, null, 1)); for (const v of voices.filter((x) => heard[x.said] !== undefined)) console.log(`${kinds[v.said].padEnd(48)} ${v.said}  ->  ${heard[v.said] || '(nothing)'}`); console.log(`₹${(seconds * PRICE.second).toFixed(2)} for listening`); process.exit(0);
