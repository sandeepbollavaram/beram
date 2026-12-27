// Indian letters as people write them in Latin ones: చొక్కాలు is Chokkalu, रमेश is Ramesh, சட்டைகள் is Sattaigal. For the name in the
// payment code, and for a printer that has no picture of a word. Not for understanding: there letters.js makes all that sounds
// alike the same on purpose.
//
// The alphabets of India stand in Unicode in the same order, so one table is enough. What differs is what people leave out: Hindi
// and its neighbours do not say every "a" that is written, and Tamil has one letter for k and g, for t and d, for p and b.

const BLOCKS = [[0x0900, 'hi'], [0x0980, 'bn'], [0x0a00, 'pa'], [0x0a80, 'gu'], [0x0b00, 'od'], [0x0b80, 'ta'], [0x0c00, 'te'], [0x0c80, 'kn'], [0x0d00, 'ml']];
const C = { 0x15: 'k', 0x16: 'kh', 0x17: 'g', 0x18: 'gh', 0x19: 'ng', 0x1a: 'ch', 0x1b: 'chh', 0x1c: 'j', 0x1d: 'jh', 0x1e: 'ny', 0x1f: 't', 0x20: 'th', 0x21: 'd', 0x22: 'dh', 0x23: 'n', 0x24: 't', 0x25: 'th', 0x26: 'd', 0x27: 'dh', 0x28: 'n', 0x29: 'n', 0x2a: 'p', 0x2b: 'ph', 0x2c: 'b', 0x2d: 'bh', 0x2e: 'm', 0x2f: 'y', 0x30: 'r', 0x31: 'r', 0x32: 'l', 0x33: 'l', 0x34: 'zh', 0x35: 'v', 0x36: 'sh', 0x37: 'sh', 0x38: 's', 0x39: 'h', 0x58: 'k', 0x59: 'kh', 0x5a: 'g', 0x5b: 'z', 0x5c: 'r', 0x5d: 'rh', 0x5e: 'f', 0x5f: 'y' };
const V = { 0x05: 'a', 0x06: 'a', 0x07: 'i', 0x08: 'i', 0x09: 'u', 0x0a: 'u', 0x0b: 'ru', 0x0d: 'e', 0x0e: 'e', 0x0f: 'e', 0x10: 'ai', 0x11: 'o', 0x12: 'o', 0x13: 'o', 0x14: 'au' }, SIGN = { 0x3e: 'a', 0x3f: 'i', 0x40: 'i', 0x41: 'u', 0x42: 'u', 0x43: 'ru', 0x45: 'e', 0x46: 'e', 0x47: 'e', 0x48: 'ai', 0x49: 'o', 0x4a: 'o', 0x4b: 'o', 0x4c: 'au', 0x57: 'au' };
const OWN = { bn: { 0x2f: 'j' }, od: { 0x2f: 'j' }, te: { 0x2b: 'f' }, kn: { 0x2b: 'f' }, ml: { 0x2b: 'f', 0x24: 'th' } }, DOT = { j: 'z', ph: 'f', d: 'r', dh: 'rh', s: 'sh', k: 'k', kh: 'kh', g: 'g' }, CHILLU = { 0x7a: 'n', 0x7b: 'n', 0x7c: 'r', 0x7d: 'l', 0x7e: 'l', 0x7f: 'k' };
const SILENT = new Set(['hi', 'bn', 'pa', 'gu']); // they do not say every "a"

/** -> [{ c: consonant, v: vowel after it or '', own: true if nobody wrote that vowel }], for a word in one script */
function sounds(word, block, l) {
  const out = []; let twice = false;
  for (const ch of word) {
    const at = ch.codePointAt(0) - block; if (at < 0 || at > 0x7f) { if (/[\w&.-]/.test(ch)) out.push({ c: ch, v: '' }); continue; } const last = out.at(-1);
    if (l === 'ml' && CHILLU[at]) out.push({ c: CHILLU[at], v: '' }); else if (l === 'bn' && at === 0x4e) out.push({ c: 't', v: '' });
    else if (l === 'pa' && at === 0x71) twice = true; else if (at === 0x3c) { if (last) last.c = l === 'bn' && last.c === 'j' ? 'y' : DOT[last.c] ?? last.c; }
    else if (C[at]) { const joined = last && last.v === '' && last.own === false, c = at === 0x2f && joined ? 'y' : OWN[l]?.[at] ?? C[at]; if (at === 0x31 && joined && last.at === 0x31) { last.c = 't'; out.push({ c: l === 'ta' ? 'r' : 't', v: 'a', own: true, at }); continue; } if (twice) out.push({ c: c[0], v: '' }); twice = false; out.push({ c, v: 'a', own: true, at }); } // കാരറ്റ്, காற்று
    else if (V[at]) out.push({ c: '', v: V[at] }); else if (SIGN[at] !== undefined) { if (last) Object.assign(last, { v: SIGN[at], own: false }); } else if (at === 0x4d) { if (last) Object.assign(last, { v: '', own: false }); }
    else if (at === 0x01 || at === 0x02 || (l === 'pa' && at === 0x70)) out.push({ c: 'N', v: '' }); else if (at === 0x03) out.push({ c: 'h', v: '' });
  }
  return out;
}
/** Tamil writes one letter and says two: k at the beginning and doubled, g after a vowel or a nasal. Malayalam does so with ട. */
function voiced(list, l) {
  for (const [i, s] of list.entries()) { const before = list[i - 1], alone = before && (before.v !== '' || ['n', 'm', 'ng', 'ny'].includes(before.c)); if (l === 'ml') { if (s.at === 0x1f && before?.v) s.c = s.v ? 'd' : s.c; continue; }
    if (s.at === 0x15) s.c = alone && s.v ? 'g' : 'k'; else if (s.at === 0x1f) s.c = alone && s.v ? 'd' : 't'; else if (s.at === 0x2a) s.c = alone && s.v ? 'b' : 'p'; else if (s.at === 0x24) s.c = alone && s.v ? 'dh' : 'th'; else if (s.at === 0x1a) s.c = before?.at === 0x1a ? 'ch' : before?.c === 'ny' ? 'j' : list[i + 1]?.at === 0x1a && !s.v ? 'c' : 's'; }
}
function word(text) {
  const at = [...text].map((ch) => BLOCKS.find(([b]) => ch.codePointAt(0) >= b && ch.codePointAt(0) < b + 0x80)).find(Boolean); if (!at) return text.replace(/[^\w.&-]/g, '');
  const [block, l] = at, list = sounds(text.normalize('NFC'), block, l), heavy = (i) => list[i - 1]?.v === '' && /^[rlmnyv]$/.test(list[i].c), end = list.length - 1; if (l === 'ta' || l === 'ml') voiced(list, l); // मित्र keeps its last a, शर्ट does not
  if (SILENT.has(l) && list.filter((s) => s.v).length > 1) { if (list[end].own && !heavy(end)) list[end].v = ''; for (let i = end - 1; i > 0; i--) if (list[i].own && list[i - 1].v && (list[i + 1]?.v || list[i + 2]?.c === 'r') && !['N', 'h'].includes(list[i + 1].c)) list[i].v = ''; } // अगरबत्ती: agarbatti
  else if (l === 'od' && list[end].own && list[end - 1]?.v === '' && !heavy(end)) list[end].v = '';
  for (let i = end; i > 1; i--) if (list[i - 1].v === '' && list[i - 2].v === '' && list[i - 1].c === list[i].c) list.splice(i - 1, 1); // തോർത്ത്
  let out = ''; for (const [i, s] of list.entries()) { const next = list[i + 1]; if (s.c === 'N') out += next ? (/^[pbm]/.test(next.c) ? 'm' : 'n') : SILENT.has(l) ? 'n' : 'm'; else out += (s.v === '' && next && /^(?:ch|sh|th)/.test(s.c) && next.c === s.c ? s.c[0] : s.c === 'ny' && !s.v ? 'n' : s.c) + s.v; }
  if (l === 'ml' && /[aeiou](pp|kk|cch)$/.test(out)) out += 'u'; // പരിപ്പ്: parippu
  return out.replace(/ngng/g, 'ng').replace(/([a-z])\1$/, (m, c) => (/[aeiou]/.test(c) ? m : c)).replace(/ngg/g, 'ng').replace(/^shri$/, 'sri');
}
/** శ్రీ లక్ష్మి -> Sri Lakshmi */
export const roman = (name, most = 30) => String(name ?? '').split(/\s+/).map(word).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ').slice(0, most).trim();
