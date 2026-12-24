// A QR code (ISO 18004) for up to 213 bytes, error correction M: a third of a dirty or scratched code may be read wrong
// and it still works. Written here so that the page needs nothing from anywhere else.

const VERSIONS = [null, // [codewords in all, for correction in each block, blocks, places of the small squares]
  [26, 10, 1, []], [44, 16, 1, [6, 18]], [70, 26, 1, [6, 22]], [100, 18, 2, [6, 26]], [134, 24, 2, [6, 30]],
  [172, 16, 4, [6, 34]], [196, 18, 4, [6, 22, 38]], [242, 22, 4, [6, 24, 42]], [292, 22, 5, [6, 26, 46]], [346, 26, 5, [6, 28, 50]]];

const exp = new Uint8Array(512), log = new Uint8Array(256); // arithmetic in a field of 256
for (let i = 0, x = 1; i < 255; i++) { exp[i] = exp[i + 255] = x; log[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
const times = (a, b) => (a && b ? exp[log[a] + log[b]] : 0);

function correction(data, size) {
  let g = [1];
  for (let i = 0; i < size; i++) { const next = new Array(g.length + 1).fill(0); g.forEach((c, k) => { next[k] ^= c; next[k + 1] ^= times(c, exp[i]); }); g = next; }
  const rest = [...data, ...new Array(size).fill(0)];
  for (let i = 0; i < data.length; i++) if (rest[i]) { const f = rest[i]; g.forEach((c, k) => { rest[i + k] ^= times(c, f); }); }
  return rest.slice(data.length);
}

/** -> rows of true (dark) and false */
export function qr(text) {
  const bytes = new TextEncoder().encode(text), room = (v) => VERSIONS[v][0] - VERSIONS[v][1] * VERSIONS[v][2];
  const version = VERSIONS.findIndex((x, v) => x && room(v) * 8 >= 4 + (v < 10 ? 8 : 16) + bytes.length * 8);
  if (version < 0) throw new Error('Too long for this code');
  const [, ecc, blocks, spots] = VERSIONS[version], size = 17 + version * 4;

  // the data: kind, length, bytes, padding
  const bits = [], put = (value, n) => { for (let i = n - 1; i >= 0; i--) bits.push((value >> i) & 1); };
  put(4, 4); put(bytes.length, version < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
  put(0, Math.min(4, room(version) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const words = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  for (let i = 0; words.length < room(version); i++) words.push(i % 2 ? 17 : 236);
  const short = Math.floor(words.length / blocks), longer = words.length % blocks, parts = [];
  for (let b = 0, at = 0; b < blocks; b++) { const n = short + (b >= blocks - longer ? 1 : 0); parts.push(words.slice(at, at + n)); at += n; }
  const checks = parts.map((p) => correction(p, ecc)), stream = [];
  for (let i = 0; i <= short; i++) for (const p of parts) if (i < p.length) stream.push(p[i]);
  for (let i = 0; i < ecc; i++) for (const c of checks) stream.push(c[i]);

  // the fixed parts
  const grid = Array.from({ length: size }, () => new Array(size).fill(null)), set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) grid[y][x] = on; };
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, r !== 4 && r !== 2); }
  for (const cy of spots) for (const cx of spots) if (grid[cy][cx] === null) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < size - 8; i++) { grid[6][i] ??= i % 2 === 0; grid[i][6] ??= i % 2 === 0; }
  const format = (mask) => { let v = mask << 10; for (let i = 4; i >= 0; i--) if (v & (1 << (i + 10))) v ^= 0x537 << i; v = ((mask << 10) | v) ^ 0x5412; return (i) => Boolean((v >> i) & 1); };
  const drawFormat = (mask) => {
    const bit = format(mask);
    for (let i = 0; i < 15; i++) { const a = i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, b = i < 8 ? size - 1 - i : i === 8 ? 7 : 14 - i; grid[a][8] = bit(i); grid[8][b] = bit(i); }
    grid[size - 8][8] = true;
  };
  drawFormat(0);
  if (version >= 7) { let v = version << 12; for (let i = 5; i >= 0; i--) if (v & (1 << (i + 12))) v ^= 0x1f25 << i; v |= version << 12; for (let i = 0; i < 18; i++) { const on = Boolean((v >> i) & 1), a = Math.floor(i / 3), b = size - 11 + (i % 3); grid[a][b] = on; grid[b][a] = on; } }

  // the data winds up and down in columns of two
  const free = []; for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) { if (right === 6) right = 5; for (let i = 0; i < size; i++) { const y = up ? size - 1 - i : i; for (const x of [right, right - 1]) if (grid[y][x] === null) free.push([x, y]); } }
  free.forEach(([x, y], i) => { grid[y][x] = Boolean((stream[i >> 3] >> (7 - (i % 8))) & 1); });

  // of eight patterns the one that a camera reads best
  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
  const flip = (m) => { for (const [x, y] of free) if (!MASKS[m](x, y)) grid[y][x] = !grid[y][x]; };
  let best = 0, least = Infinity;
  for (let m = 0; m < 8; m++) { flip(m); drawFormat(m); const p = penalty(grid); if (p < least) { least = p; best = m; } flip(m); }
  flip(best); drawFormat(best);
  return grid;
}
function penalty(grid) {
  const size = grid.length; let p = 0, dark = 0;
  for (const at of [(a, b) => grid[a][b], (a, b) => grid[b][a]]) for (let a = 0; a < size; a++) {
    let run = 0, last = null, row = '';
    for (let b = 0; b < size; b++) { const v = at(a, b); row += v ? 1 : 0; if (v === last) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { last = v; run = 1; } }
    p += 40 * ((row.match(/(?=10111010000)/g)?.length ?? 0) + (row.match(/(?=00001011101)/g)?.length ?? 0));
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { if (grid[y][x]) dark++; if (x && y && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y - 1][x - 1]) p += 3; }
  return p + 10 * Math.floor(Math.abs((dark * 20) / (size * size) - 10));
}
/** The code as one path for an SVG. */
export const qrPath = (rows) => rows.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('');
