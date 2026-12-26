// A thin box without a board: it says and understands exactly what hardware/program/beram does, over a real line.
//   node sim/box.mjs <address> [folder for pictures] [a sentence as WAV, 16 kHz]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { COLOURS, Picture } from '../server/picture.js';
import { png } from './screens.mjs';

const [address = 'http://127.0.0.1:8787', folder, wav] = process.argv.slice(2), name = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''), all = [], wait = (ms) => new Promise((r) => { setTimeout(r, ms); }); let sound = 0, k = Date.now() * 1000; if (folder) mkdirSync(folder, { recursive: true });
const s = new WebSocket(`${address.replace('http', 'ws')}/line?shop=${name}`); s.binaryType = 'arraybuffer'; s.onmessage = ({ data }) => { if (typeof data !== 'string') { sound += data.byteLength; return; } const m = JSON.parse(data); all.push(m); };
const say = (m) => s.send(JSON.stringify(m)), last = (t) => all.findLast((m) => m.t === t), until = async (what, ms = 12_000) => { const end = Date.now() + ms; for (;;) { const x = what(); if (x) return x; if (Date.now() > end) throw new Error(`waited in vain for ${what}; got ${all.map((m) => m.t).join(' ')}`); await wait(20); } };
const keep = (n) => { if (folder) writeFileSync(`${folder}/live-${n}.png`, png(Picture.read([320, 480, last('screen').data]))); console.log(n.padEnd(8), `${last('screen').data.length} letters`); }, after = async (do_) => { const before = last('screen')?.data; do_(); await until(() => last('screen')?.data !== before); };
await new Promise((r, no) => { s.onopen = r; s.onerror = () => no(new Error('no line')); }); await after(() => say({ t: 'hi', box: 1, id: name, language: 'te' })); keep('idle'); await until(() => last('away')); await until(() => last('shop')?.key);
if (wav) { const pcm = readFileSync(wav).subarray(44), t = Date.now(); await after(() => { say({ t: 'talk', k: ++k, ago: 0 }); for (let i = 0; i < pcm.length; i += 4096) s.send(pcm.subarray(i, i + 4096)); say({ t: 'over' }); }); await until(() => all.some((m) => m.t === 'done' && m.k === k)); console.log(`spoken: on the screen after ${Date.now() - t} ms`); keep('spoken'); }
await after(() => say({ t: 'text', k: ++k, text: 'టమాటా రెండు కిలోలు, ఉల్లిపాయ అర కిలో ఇవ్వండి' })); keep('open'); await after(() => say({ t: 'touch', k: ++k, x: 200, y: 440 })); keep('paying'); await after(() => say({ t: 'touch', k: ++k, x: 200, y: 440 })); keep('paid');
const slip = await until(() => last('slip')); if (folder) writeFileSync(`${folder}/live-bill.png`, png(Picture.read([384, slip.h, slip.data]), ['#ffffff', '#000000'])); await wait(1500);
console.log(`bill ${slip.h} dots long; Beram's voice: ${(sound / 44_100).toFixed(1)} seconds; messages: ${[...new Set(all.map((m) => m.t))].join(', ')}`); if (all.some((m) => 'text' in m)) throw new Error('free text came to a box that cannot read'); s.close(); process.exit(0);
