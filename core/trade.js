// What the owner paid, and what the shop asks for it. Any goods, not only vegetables: whoever brings twenty kilos for
// twenty-five rupees each wants to know one number, the price on the shelf.

/** Percent on top of the buying price, as long as the owner has said nothing else: fresh things spoil, dear things sell slowly on a thin margin. */
export function usual(cost, unit, kind) {
  if (kind === 'kirana' || ['packet', 'litre'].includes(unit)) return 12;
  if (['kg', 'bunch', 'dozen'].includes(unit)) return 30;
  return cost >= 5000 ? 8 : cost >= 1000 ? 15 : cost >= 100 ? 25 : 30;
}
/** A price somebody can say and pay. */
export const round = (n) => (n >= 1000 ? Math.round(n / 10) * 10 : n >= 200 ? Math.round(n / 5) * 5 : n >= 5 ? Math.round(n) : Math.round(n * 2) / 2);
/** -> { cost, margin, price, floor }. margin: the one just said, or the one the owner has shown before, or the shop's, or the usual one. The floor keeps a third of the margin, so that bargaining never ends below the cost. */
export function shelfPrice(cost, { said = null, good = {}, shop = {}, unit = good.unit ?? 'kg' }) {
  const margin = said ?? good.margin ?? shop.settings?.margin ?? usual(cost, unit, shop.kind), price = Math.max(round(cost * (1 + margin / 100)), cost); return { cost, margin, price, floor: Math.min(price, Math.ceil(cost * (1 + margin / 300))) };
}
/** The owner has put a price of their own on something with a known cost: that is the margin they want. */
export const marginOf = (price, cost) => (cost > 0 && price >= cost && price <= cost * 5 ? Math.round((price / cost - 1) * 1000) / 10 : null);
