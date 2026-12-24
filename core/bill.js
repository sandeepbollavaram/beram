// What a bill adds up to, and the code to pay it.

/** Rupees for one line. Shops round to whole rupees: 52.50 becomes 53. */
export const amount = (line) => line.worth ?? Math.round(line.qty * line.price + 1e-9);
export const sum = (bill) => bill.lines.reduce((all, line) => all + amount(line), 0);
export const total = (bill) => Math.max(0, sum(bill) - bill.off);

const UPI_ID = /^[\w.-]{2,256}@[a-z][a-z0-9]{1,63}$/i;
export const isUpiId = (id) => UPI_ID.test(id);

/** What is inside the QR code: any payment app in India opens with the sum already filled in. */
export function upi({ to, name, rupees, note }) {
  const fields = { pa: to, pn: name, am: rupees.toFixed(2), cu: 'INR', tn: note };
  return `upi://pay?${Object.entries(fields).map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%40/g, '@')}`).join('&')}`;
}
