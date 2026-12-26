// What does the thin box show? Writes pictures of its screen and of its bill, to look at them.
//   node sim/screens.mjs <folder> [language]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { apply, counter, openShop } from '../core/shop.js';
import { COLOURS } from '../server/picture.js';
import { screen, slip } from '../server/screen.js';

const crcs = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const x of b) c = crcs[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), out = Buffer.alloc(d.length + 12); out.writeUInt32BE(d.length); b.copy(out, 4); out.writeUInt32BE(crc(b), d.length + 8); return out; };
/** A picture of sixteen colours as a PNG file. */
export function png(p, colours = COLOURS) { const head = Buffer.alloc(13); head.writeUInt32BE(p.w); head.writeUInt32BE(p.h, 4); head[8] = 8; head[9] = 3; const rows = Buffer.alloc((p.w + 1) * p.h); for (let y = 0; y < p.h; y++) Buffer.from(p.dots.subarray(y * p.w, (y + 1) * p.w)).copy(rows, y * (p.w + 1) + 1); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(colours.join('').replaceAll('#', ''), 'hex')), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]); }

if (process.argv[1]?.endsWith('screens.mjs')) {
const [folder, l = 'te'] = process.argv.slice(2), kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')); mkdirSync(folder, { recursive: true });
const after = (...facts) => counter(facts.reduce((s, f, i) => apply(s, { n: i + 1, at: i, facts: [f] }), openShop({ ...kind, name: 'Sri Lakshmi', language: l, upi: 'beram@sample', date: '2026-12-26' })));
const WANT = [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }, { do: 'price', good: 'tomato', rupees: 30, by: 'customer' }, { do: 'price', good: 'tomato', rupees: 38, by: 'shop' }], BUY = [...WANT, { do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 0.5 }, { do: 'want', good: 'coriander', qty: 3 }];
const ORDER = { do: 'order', name: 'Ramesh', tel: '+915550123456', lines: [{ good: 'tomato', qty: 2, price: 40 }, { good: 'okra', qty: 1, price: 50 }] };
const all = { idle: [], talk: WANT, open: BUY, paying: [...BUY, { do: 'code' }], paid: [...BUY, { do: 'code' }, { do: 'paid', how: 'cash', sure: true }], orders: [{ do: 'quote', lines: ORDER.lines }, ORDER] };
for (const [name, facts] of Object.entries(all)) { const t = performance.now(), { picture, keys } = await screen(after(...facts)), ms = performance.now() - t; writeFileSync(`${folder}/${l}-${name}.png`, png(picture)); console.log(name.padEnd(8), `${ms.toFixed(1)} ms, ${picture.text().length} letters on the line, ${keys.length} keys`); }
const bill = await slip(after(...all.paid), { at: Date.UTC(2026, 11, 26, 9, 5) }); writeFileSync(`${folder}/${l}-bill.png`, png(bill, ['#ffffff', '#000000'])); console.log('bill', bill.h, 'dots long,', bill.text().length, 'letters');
}
