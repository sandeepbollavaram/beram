// The printed bill, 384 dots wide as on the 58 mm paper of small printers. It is drawn as a picture, because such printers
// know no Telugu. And the way of the paper: out of the slot, over the edge of the counter, down.
import { amountOf, nameOf } from '/core/say.js';

const WIDE = 384, EDGE = 14, FONT = "'Anek Latin', 'Anek Telugu', 'Anek Devanagari', 'Anek Tamil', 'Anek Kannada', sans-serif";
const WORDS = { te: ['మొత్తం', 'తగ్గింపు', 'క్యాష్', 'ఖాతా', 'ధన్యవాదాలు, మళ్ళీ రండి'], hi: ['कुल', 'छूट', 'नकद', 'खाता', 'धन्यवाद, फिर आइएगा'], ta: ['மொத்தம்', 'தள்ளுபடி', 'ரொக்கம்', 'கணக்கு', 'நன்றி, மீண்டும் வாங்க'], kn: ['ಒಟ್ಟು', 'ರಿಯಾಯಿತಿ', 'ನಗದು', 'ಖಾತೆ', 'ಧನ್ಯವಾದ, ಮತ್ತೆ ಬನ್ನಿ'], en: ['Total', 'Less', 'Cash', 'Account', 'Thank you, come again'] };

const NUMBER = { te: ['మీ షాపు నంబర్', 'ఫోన్ పోతే ఇదే తాళం.', 'దాచుకోండి.'], hi: ['आपकी दुकान का नंबर', 'फ़ोन खो जाए तो यही चाबी है।', 'सँभालकर रखिए।'], ta: ['உங்க கடை நம்பர்', 'ஃபோன் தொலைஞ்சா இதுதான் சாவி.', 'பத்திரமா வைங்க.'], kn: ['ನಿಮ್ಮ ಅಂಗಡಿ ನಂಬರ್', 'ಫೋನ್ ಕಳೆದರೆ ಇದೇ ಬೀಗದ ಕೈ.', 'ಜೋಪಾನವಾಗಿಡಿ.'], en: ['The number of your shop', 'If the phone is lost, this is the key.', 'Keep it.'] };
/** Rows of a slip: add(left, right, size, weight, more), rule(), gap(high). */
async function sheet(sample) {
  await Promise.all([500, 700, 800].map((w) => document.fonts.load(`${w} 24px ${FONT}`, sample))).catch(() => {}); const rows = [];
  return { rows, add: (left, right, size, weight = 500, more = {}) => rows.push({ left, right, font: `${weight} ${size}px ${FONT}`, high: Math.round(size * (size > 30 ? 1.8 : 1.45)), base: size > 30 ? 0.62 : 0.74, ...more }), rule: () => rows.push({ rule: true, high: 16 }), gap: (high) => rows.push({ high }) };
}
/** The first slip of a new shop. It is a key: whoever has lost the phone comes in again with it. -> canvas */
export async function first({ name, number, language }) {
  const [what, key, keep] = NUMBER[language] ?? NUMBER.en, { rows, add, rule, gap } = await sheet(what), middle = { middle: true };
  gap(52); add(name, null, 33, 800, middle); rule(); gap(10); add(what, null, 23, 700, middle); add(`${number.slice(0, 4)} ${number.slice(4)}`, null, 62, 800, middle); add(key, null, 20, 500, middle); add(keep, null, 20, 700, middle); gap(12); rule(); add('బేరం', null, 34, 800, middle); gap(8); return drawn(rows);
}
/** view: the counter with a closed bill. -> canvas */
export async function printed(view) {
  const { bill, language } = view, [total, less, cash, book, thanks] = WORDS[language] ?? WORDS.en, number = (n) => n.toLocaleString('en-IN'), { rows, add, rule } = await sheet(total);
  const when = new Date(bill.at ?? Date.now());
  rows.push({ high: 14 }); add(view.name, null, 33, 800, { middle: true }); add(when.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }), `№ ${bill.no}`, 18); rule();
  for (const l of bill.lines) { add(nameOf(l, language), number(l.amount), 25, 700); add(`${amountOf(l.qty, l.unit, language)} × ${number(l.price)}`, null, 19); rows.push({ high: 4 }); }
  rule(); if (bill.was) add(less, `−${number(bill.was - bill.total)}`, 21); add(total, `₹${number(bill.total)}`, 44, 800);
  add(bill.how === 'book' ? `${book}: ${bill.who}` : bill.how === 'cash' ? cash : 'UPI', null, 21, 700); rows.push({ high: 8 }); add(thanks, null, 20, 500, { middle: true }); rows.push({ high: 14 });
  return drawn(rows);
}
function drawn(rows) {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = rows.reduce((a, r) => a + r.high, 0);
  const pen = canvas.getContext('2d'); pen.fillStyle = '#fff'; pen.fillRect(0, 0, WIDE, canvas.height); pen.fillStyle = '#000'; let y = 0;
  for (const r of rows) {
    if (r.rule) for (let x = EDGE; x < WIDE - EDGE; x += 9) pen.fillRect(x, y + 7, 5, 2);
    if (r.left) { pen.font = r.font; pen.textAlign = r.middle ? 'center' : 'left'; pen.fillText(r.left, r.middle ? WIDE / 2 : EDGE, y + r.high * r.base, WIDE - 2 * EDGE - (r.right ? 90 : 0)); }
    if (r.right) { pen.font = r.font; pen.textAlign = 'right'; pen.fillText(r.right, WIDE - EDGE, y + r.high * r.base); }
    y += r.high;
  }
  return canvas;
}

const PAPER = 57.4, FINE = 8, FAST = 55, BEND = 42; // millimetres; dots for each on the screen; millimetres a second; so far from the slot the paper hangs straight down
const step = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** How far down a point of the paper is, seen from the front, when it is s millimetres out: at first it lies almost flat. */
const down = (s) => { const t = Math.min(1, s / BEND); return 0.42 * Math.min(s, BEND) + 0.53 * BEND * (t ** 3 - t ** 4 / 2) + 0.95 * Math.max(0, s - BEND); };

export class Paper {
  constructor(canvas) { this.canvas = canvas; this.run = 0; }
  get out() { return this.canvas.classList.contains('out'); }
  /** Prints a picture of a bill. It comes out foot first, so that it can be read while it hangs. -> how far down it will reach, in millimetres */
  print(picture) {
    const { canvas } = this, run = ++this.run, dot = PAPER / picture.width, long = picture.height * dot, deep = down(long), rows = []; canvas.width = PAPER * FINE; canvas.height = Math.ceil(deep * FINE);
    for (let y = 0, s = 0; y < canvas.height; y++) { while (down(s) < y / FINE) s += 0.05; rows.push(s); }
    const pen = canvas.getContext('2d'), shade = pen.createLinearGradient(0, 0, 0, canvas.height); for (const [s, dark] of [[0, 0.5], [2.5, 0.06], [16, 0], [30, 0.05], [48, 0.17], [long + 1, 0.1]]) if (s <= long + 1) shade.addColorStop(Math.min(1, down(s) / deep), `rgba(20, 14, 4, ${dark})`);
    canvas.classList.remove('torn'); canvas.classList.add('out'); const start = performance.now();
    const draw = (now) => {
      if (run !== this.run) return; const far = Math.min(long, Math.max(0, now - start) / 1000 * FAST);
      pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, canvas.width, canvas.height); pen.imageSmoothingQuality = 'high';
      for (const [y, s] of rows.entries()) { if (s > far) break; pen.drawImage(picture, 0, Math.min(picture.height - 1.5, (s + long - far) / dot), picture.width, 1.5, 0, y, canvas.width, 1.2); }
      const end = down(far) * FINE; pen.globalCompositeOperation = 'destination-out'; pen.beginPath(); for (let x = 0; x <= canvas.width; x += 10) { pen.moveTo(x, end - 5); pen.lineTo(x + 5, end + 2); pen.lineTo(x - 5, end + 2); } pen.fill(); // the teeth of the tear edge
      pen.globalCompositeOperation = 'source-atop'; pen.fillStyle = shade; pen.fillRect(0, 0, canvas.width, canvas.height); if (far < long) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw); return deep;
  }
  tear() { if (!this.out) return; this.run++; this.canvas.classList.add('torn'); this.canvas.classList.remove('out'); }
}
