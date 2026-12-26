// Pictures of sixteen colours, for a screen that knows no letters. A thin box gets them ready to show: the server draws,
// the box only lights up the dots. So all eleven scripts look right there, and a better screen needs no new program in the box.
//
// Runs of one colour: a byte with the colour (upper half) and the length (lower half): 1 to 12, 13: one more byte (13 and
// more), 14: two more bytes, the low one first. The program of the box reads the same: hardware/program/beram.ino

/** What the numbers mean. Three steps of ink on paper, the same in red and green, amber, white, a pale line, and paper on green. */
export const COLOURS = ['#faf6ea', '#adafb0', '#606875', '#13213b', '#deb5a5', '#c17460', '#a5331b', '#abc2b3', '#5d8e7b', '#0f5a44', '#f0a030', '#ffffff', '#dcd6c6', '#5d8e7b', '#abc2b3', '#faf6ea'];
export const INK = 1, RED = 4, GREEN = 7, AMBER = 10, WHITE = 11, LINE = 12, ON_GREEN = 13; // where the three steps begin

export class Picture {
  constructor(w, h, dots = new Uint8Array(w * h)) { Object.assign(this, { w, h, dots }); }
  /** A box of one colour, with round corners if you like. */
  fill(x, y, w, h, c, r = 0) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      const v = j - y, off = r && (v < r || v >= h - r) ? r - Math.floor(Math.sqrt(r * r - (v < r ? r - v - 0.5 : v - h + r + 0.5) ** 2)) : 0;
      for (let i = Math.max(0, x + off); i < Math.min(this.w, x + w - off); i++) this.dots[j * this.w + i] = c;
    }
    return this;
  }
  /** Another picture on top: its steps 1 to 3 in the colour that begins at c. 0 lets the ground through. */
  put(p, x, y, c = INK) {
    for (let j = 0; j < p.h; j++) { const to = y + j; if (to < 0 || to >= this.h) continue; for (let i = 0; i < p.w; i++) { const a = p.dots[j * p.w + i], at = x + i; if (a && at >= 0 && at < this.w) this.dots[to * this.w + at] = c + a - 1; } }
    return this;
  }
  bytes() {
    const out = [], { dots } = this;
    for (let i = 0; i < dots.length;) { const c = dots[i]; let n = 1; while (i + n < dots.length && dots[i + n] === c && n < 65_535) n++; if (n < 13) out.push((c << 4) | n); else if (n < 269) out.push((c << 4) | 13, n - 13); else out.push((c << 4) | 14, n & 255, n >> 8); i += n; }
    return Uint8Array.from(out);
  }
  text() { let s = ''; const b = this.bytes(); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); }
  /** [w, h, text] -> picture */
  static read([w, h, text]) {
    const b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0)), p = new Picture(w, h); let at = 0;
    for (let i = 0; i < b.length;) { const c = b[i] >> 4; let n = b[i++] & 15; if (n === 13) n = 13 + b[i++]; else if (n === 14) { n = b[i] | (b[i + 1] << 8); i += 2; } p.dots.fill(c, at, at += n); }
    return p;
  }
}
