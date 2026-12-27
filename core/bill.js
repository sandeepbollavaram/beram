// What a bill adds up to, and the code to pay it.
import { roman } from './roman.js';
import { sound } from './letters.js';

/** Rupees for one line. Shops round to whole rupees: 52.50 becomes 53. */
export const amount = (line) => line.worth ?? Math.round(line.qty * line.price + 1e-9);
export const sum = (bill) => bill.lines.reduce((all, line) => all + amount(line), 0);
export const total = (bill) => Math.max(0, sum(bill) - bill.off);

const UPI_ID = /^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i;
export const isUpiId = (id) => UPI_ID.test(id);

/** One key for a new product, in Latin letters. For people there is roman.js. */
export const latin = (name) => name.split(/\s+/).map((w) => sound(w).toLowerCase().replace(/([a-z])\1+/g, '$1').replace(/^./, (c) => c.toUpperCase())).join(' ').replace(/[^\w .&-]/g, '').slice(0, 30).trim() || 'Shop';

/** What is inside the QR code: any payment app in India opens with the sum already filled in. */
export function upi({ to, name, rupees, note }) {
  const fields = { pa: to, pn: roman(name) || 'Shop', am: rupees.toFixed(2), cu: 'INR', tn: note };
  return `upi://pay?${Object.entries(fields).map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%40/g, '@')}`).join('&')}`;
}
export const isTel = (x) => typeof x === 'string' && /^\+\d{10,14}$/.test(x);
/** 98765 43210, 080 4567 8901, +91… -> +91…, or null: that is no phone number */
export function telOf(x) { const n = String(x ?? '').replace(/[\s().-]/g, ''), all = n.startsWith('+') ? n : `+91${n.replace(/^(0|91(?=\d{10}$))/, '')}`; return isTel(all) ? all : null; }
