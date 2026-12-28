// What a thin box shows and prints: the counter as a picture of 320 x 480 dots, the bill as a strip of 384. And where a
// finger may press. The words were drawn before, see hardware/type.mjs; what nobody has drawn stands there in Latin letters.

import { roman as inLatin } from '../core/roman.js';
import { qr } from '../core/qr.js';
import { AMBER, GREEN, INK, LINE, ON_GREEN, Picture, RED, WHITE } from './picture.js';
import FIGURES from './type/latin.js';

const load = { bn: () => import('./type/bn.js'), en: () => import('./type/en.js'), gu: () => import('./type/gu.js'), hi: () => import('./type/hi.js'), kn: () => import('./type/kn.js'), ml: () => import('./type/ml.js'), mr: () => import('./type/mr.js'), od: () => import('./type/od.js'), pa: () => import('./type/pa.js'), ta: () => import('./type/ta.js'), te: () => import('./type/te.js') };
const packs = new Map(), read = new WeakMap(), picture = (p) => { if (!read.has(p)) read.set(p, Picture.read(p)); return read.get(p); };
/** The words of a language. -> { "g tomato": [w, h, runs], … } */
export const words = async (language) => { if (!packs.has(language)) packs.set(language, (await (load[language] ?? load.en)()).default); return packs.get(language); };
const rupees = (n) => `₹${(Math.round(n * 100) / 100).toLocaleString('en-IN')}`;

/** Figures and Latin letters, set one after the other. */
export function set(text, size = 'text') {
  const face = FIGURES[size], all = [...text].map((c) => face[c]).filter(Boolean), w = all.reduce((a, [, , , step]) => a + step, 0), out = new Picture(Math.max(1, w), all[0]?.[1] ?? 1); let x = 0;
  for (const g of all) { const p = picture(g); for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const a = p.dots[j * p.w + i], at = x - 1 + i; if (a && at >= 0 && at < w) out.dots[j * w + at] = Math.max(a, out.dots[j * w + at]); } x += g[3]; }
  return out;
}
/** Not wider than w: the end is cut off. */
const upTo = (p, w) => { if (p.w <= w) return p; const out = new Picture(w, p.h); for (let j = 0; j < p.h; j++) out.dots.set(p.dots.subarray(j * p.w, j * p.w + w), j * w); return out; };
const nameOf = (good, own) => (own[`g ${good.good}`] ? picture(own[`g ${good.good}`]) : set(inLatin(good.names?.en ?? Object.values(good.names ?? {})[0] ?? good.good)));
/** "half a kilo" was drawn as a whole, "seven kilos" is a figure and a word. */
function amountOf(qty, unit, own) {
  if (own[`a ${qty} ${unit}`]) return picture(own[`a ${qty} ${unit}`]); const n = set(String(qty), 'small'), u = own[`u ${unit}`] ? picture(own[`u ${unit}`]) : set(unit ?? '', 'small');
  return new Picture(n.w + 6 + u.w, Math.max(n.h, u.h)).put(n, 0, 0).put(u, n.w + 6, 0);
}
/** Every dot twice as wide and high. */
const twice = (p) => { const out = new Picture(p.w * 2, p.h * 2); for (let j = 0; j < out.h; j++) for (let i = 0; i < out.w; i++) out.dots[j * out.w + i] = p.dots[(j >> 1) * p.w + (i >> 1)]; return out; };
/** A sum as large as it fits. From ten lakh on its first figure stood outside: ₹99,89,001 was 99,89,001, and a crore would have been a few lakh. */
export const sumOf = (n) => { const big = set(rupees(n), 'big'); if (big.w <= 300) return big; const next = twice(set(rupees(n))); return next.w <= 300 ? next : set(rupees(n)); };
const right = (to, p, x, y, c) => to.put(p, x - p.w, y, c), middle = (to, p, y, c) => to.put(p, Math.round((to.w - p.w) / 2), y, c);
const crossed = (to, x, y, w, c) => to.fill(x - 2, y, w + 4, 2, c);
/** An arrow that goes back: "undo". A bill can always be put right with one finger. */
function back(to, x, y, c) { for (let i = 0; i < 12; i++) to.fill(x + i, y + 12 - i, 2, 2 * i + 1, c); to.fill(x + 12, y + 9, 16, 7, c); to.fill(x + 24, y + 12, 7, 14, c, 3); to.fill(x + 12, y + 20, 18, 6, c, 2); }

/** view: see counter() in core/shop.js. -> { picture, keys: [[x, y, w, h, facts]] } */
export async function screen(view, { why = null } = {}) {
  const own = await words(view.language), to = new Picture(320, 480), keys = [], { bill, talk } = view, key = (x, w, facts, fill = GREEN + 2) => { to.fill(x, 414, w, 54, fill, 12); keys.push([x, 414, w, 54, facts]); };
  const undo = () => { key(12, 72, [{ do: 'undo' }], LINE); back(to, 33, 428, INK + 2); };
  if (why) { middle(to, picture(FIGURES.logo), 90, RED); middle(to, picture(own[why] ?? own.wait), 270, INK); return { picture: to, keys }; }
  if (bill.status === 'paid') { to.fill(110, 80, 100, 100, GREEN + 2, 50); for (let i = 0; i < 18; i++) to.fill(133 + i, 126 + i, 9, 9, WHITE, 2); for (let i = 0; i < 36; i++) to.fill(150 + i, 143 - i, 9, 9, WHITE, 2); middle(to, sumOf(bill.total), 200, INK); middle(to, picture(own.thanks), 330, INK); return { picture: to, keys }; }
  if (bill.status === 'paying' && bill.upi) {
    const rows = qr(bill.upi), n = rows.length, dot = Math.floor(292 / (n + 6)), wide = dot * (n + 6), x0 = Math.round((320 - wide) / 2); to.fill(x0, 12, wide, wide, WHITE, 10); rows.forEach((row, y) => row.forEach((on, x) => { if (on) to.fill(x0 + (x + 3) * dot, 12 + (y + 3) * dot, dot, dot, INK + 2); }));
    middle(to, sumOf(bill.due || bill.total), 306, INK); undo(); key(96, 212, [{ do: 'paid', how: 'cash' }]); const p = upTo(picture(own.cash), 190); to.put(p, 96 + Math.round((212 - p.w) / 2), 422, ON_GREEN); return { picture: to, keys };
  }
  if (bill.lines.length) {
    const shown = bill.lines.slice(-5); let y = 12; if (bill.lines.length > shown.length) { to.put(set(`+${bill.lines.length - shown.length}`, 'small'), 14, y, RED); y += 22; }
    for (const l of shown) { const sum = set(rupees(l.amount)); right(to, sum, 308, y, INK); to.put(upTo(nameOf(l, own), 284 - sum.w), 12, y, INK); const a = amountOf(l.qty, l.unit, own); to.put(a, 12, y + 30, INK); const p = set(`× ${l.price}`, 'small'); to.put(p, 20 + a.w, y + 30, l.open ? RED : INK); if (l.offers?.length > 1 && l.offers[0] > l.price) { const was = set(String(l.offers[0]), 'small'), x = 32 + a.w + p.w; to.put(was, x, y + 30, INK); crossed(to, x, y + 43, was.w, RED + 2); } y += 60; to.fill(12, y - 3, 296, 1, LINE); }
    if (bill.was) { const was = set(rupees(bill.was)); right(to, was, 308, 316, INK); crossed(to, 308 - was.w, 334, was.w, RED + 2); }
    right(to, sumOf(bill.total), 308, 314, INK); undo(); key(96, 212, [{ do: 'code' }]); const p = upTo(picture(own.total), 190); to.put(p, 96 + Math.round((212 - p.w) / 2), 422, ON_GREEN); return { picture: to, keys };
  }
  if (talk) { // a price is talked over
    middle(to, nameOf(talk, own), 110, INK); const now = talk.offers.at(-1); if (now !== undefined) middle(to, sumOf(now), 158, talk.open ? RED : INK);
    const before = talk.offers.slice(-4, -1).map((n) => set(String(n))); let x = Math.round((320 - before.reduce((a, p) => a + p.w + 22, -22)) / 2); for (const p of before) { to.put(p, x, 270, INK); crossed(to, x, 289, p.w, RED + 2); x += p.w + 22; } return { picture: to, keys };
  }
  if (view.orders?.length) { // whoever has called: one finger brings the order to the counter
    let y = 14; for (const o of view.orders.slice(-6)) { to.fill(10, y, 300, 66, WHITE, 12); to.fill(10, y, 8, 66, AMBER, 4); to.put(set(o.tel ? o.tel.slice(-10).replace(/(.{5})/, '$1 ') : inLatin(o.name ?? '').slice(0, 14) || `${o.lines.length} ×`), 30, y + 4, INK); to.put(set(`${o.lines.length} ×`, 'small'), 30, y + 36, INK); right(to, set(rupees(o.sum)), 298, y + 15, INK); keys.push([10, y, 300, 66, [{ do: 'fetch', n: o.n }]]); y += 76; } return { picture: to, keys };
  }
  middle(to, picture(FIGURES.logo), 120, RED); middle(to, picture(own.hint), 270, INK); return { picture: to, keys };
}

/** What stands under this finger? -> facts or null */
export const pressed = (keys, x, y) => keys.find(([a, b, w, h]) => x >= a - 6 && x < a + w + 6 && y >= b - 6 && y < b + h + 6)?.[4] ?? null;

/** The first slip of a new shop: whoever has lost the owner's phone comes in again with this number. */
export async function numberSlip({ name, number, code }) { const to = new Picture(384, 300), logo = picture(FIGURES.logo); middle(to, logo, 4, INK); middle(to, set(inLatin(name ?? '').slice(0, 24)), 142, INK); middle(to, set(String(number).replace(/(\d{4})(?=\d)/g, '$1 '), 'big'), 180, INK); if (code) middle(to, set(code, 'small'), 262, INK); for (let i = 0; i < to.dots.length; i++) to.dots[i] = to.dots[i] > 1 ? 1 : 0; return to; }

/** The bill for a printer with 384 dots. at: milliseconds. Only paper and ink. */
export async function slip(view, { at = Date.now() } = {}) {
  const own = await words(view.language), { bill } = view, long = 260 + bill.lines.length * 66 + (bill.was ? 34 : 0) + (bill.part ? 42 : 0), to = new Picture(384, long); let y = 10; const rule = () => { for (let x = 12; x < 372; x += 9) to.fill(x, y + 6, 5, 2, INK + 2); y += 16; };
  const shop = set(inLatin(view.name ?? '').slice(0, 24)); middle(to, shop, y, INK); y += 40; if (view.tel) { middle(to, set(view.tel.replace(/^\+91(\d{5})(\d{5})$/, '$1 $2'), 'small'), y, INK); y += 28; }
  const d = new Date(at + 5.5 * 3_600_000).toISOString(); to.put(set(`${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}  ${d.slice(11, 16)}`, 'small'), 12, y, INK); right(to, set(`№ ${bill.no}`, 'small'), 372, y, INK); y += 28; rule();
  for (const l of bill.lines) { const sum = set(String(l.amount)); right(to, sum, 372, y, INK); to.put(upTo(nameOf(l, own), 348 - sum.w), 12, y, INK); const a = amountOf(l.qty, l.unit, own); to.put(a, 12, y + 33, INK).put(set(`× ${l.price}`, 'small'), 20 + a.w, y + 33, INK); y += 64; }
  rule(); if (bill.was) { to.put(picture(own.less), 12, y, INK); right(to, set(`−${bill.was - bill.total}`), 372, y, INK); y += 36; }
  to.put(picture(own.total), 12, y + 2, INK); right(to, set(rupees(bill.total)), 372, y + 2, INK); y += 42; if (bill.part) { to.put(bill.part.how === 'cash' ? picture(own.cash) : set('UPI'), 12, y, INK); right(to, set(rupees(bill.part.rupees)), 372, y, INK); y += 42; to.put(bill.how === 'book' ? picture(own.book) : set('UPI'), 12, y, INK); right(to, set(rupees(bill.total - bill.part.rupees)), 372, y, INK); } else if (bill.how === 'cash' || bill.how === 'book') to.put(picture(own[bill.how]), 12, y, INK); else to.put(set('UPI'), 12, y, INK); y += 42; middle(to, picture(own.thanks), y, INK); y += own.thanks[1] + 6;
  const out = new Picture(384, Math.min(long, y)); for (let i = 0; i < out.dots.length; i++) out.dots[i] = to.dots[i] > 1 ? 1 : 0; return out;
}
