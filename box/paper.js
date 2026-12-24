// The printed bill, 384 dots wide as on the 58 mm paper of small printers. It is drawn as a picture, because such printers know no Telugu.
import { amountOf, nameOf } from '/core/say.js';

const WIDE = 384, EDGE = 14, FONT = "'Anek Latin', 'Anek Telugu', 'Anek Devanagari', 'Anek Tamil', sans-serif";
const WORDS = { te: ['మొత్తం', 'తగ్గింపు', 'క్యాష్', 'ఖాతా', 'ధన్యవాదాలు, మళ్ళీ రండి'], hi: ['कुल', 'छूट', 'नकद', 'खाता', 'धन्यवाद, फिर आइएगा'], ta: ['மொத்தம்', 'தள்ளுபடி', 'ரொக்கம்', 'கணக்கு', 'நன்றி, மீண்டும் வாங்க'], en: ['Total', 'Less', 'Cash', 'Account', 'Thank you, come again'] };

/** view: the counter with a closed bill. -> canvas */
export async function printed(view) {
  const { bill, language } = view, [total, less, cash, book, thanks] = WORDS[language] ?? WORDS.en, rows = [], number = (n) => n.toLocaleString('en-IN');
  await Promise.all([500, 700, 800].map((w) => document.fonts.load(`${w} 24px ${FONT}`, total))).catch(() => {});
  const add = (left, right, size, weight = 500, more = {}) => rows.push({ left, right, font: `${weight} ${size}px ${FONT}`, high: Math.round(size * (size > 30 ? 1.8 : 1.45)), base: size > 30 ? 0.62 : 0.74, ...more }), rule = () => rows.push({ rule: true, high: 16 });
  const when = new Date(bill.at ?? Date.now());
  rows.push({ high: 14 }); add(view.name, null, 33, 800, { middle: true }); add(when.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }), `№ ${bill.no}`, 18); rule();
  for (const l of bill.lines) { add(nameOf(l, language), number(l.amount), 25, 700); add(`${amountOf(l.qty, l.unit, language)} × ${number(l.price)}`, null, 19); rows.push({ high: 4 }); }
  rule(); if (bill.was) add(less, `−${number(bill.was - bill.total)}`, 21); add(total, `₹${number(bill.total)}`, 44, 800);
  add(bill.how === 'book' ? `${book}: ${bill.who}` : bill.how === 'cash' ? cash : 'UPI', null, 21, 700); rows.push({ high: 8 }); add(thanks, null, 20, 500, { middle: true }); rows.push({ high: 14 });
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
