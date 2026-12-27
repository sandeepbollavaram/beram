// The owner asks something in words that the rules of core/ask.js do not know: "is it worth going to the market tomorrow?",
// "what is the matter with the okra?". A language model says which facts of the shop would answer that. It never sees a
// figure and never says one: what it chooses is looked up in the books afterwards, by core/answer.js.

import { nameOf } from '../core/say.js';

const ABOUT = { stock: 'how much of a product is left', price: 'what a product costs', cost: 'what the owner paid for a product', sold: 'how much of a product was sold today', best: 'which product sells best', today: 'bills and takings of today', profit: 'what was earned today', low: 'which products are running out', debts: 'who owes money, all together', book: 'what one person owes', orders: 'orders by phone', all: 'everything on the shelf' };
const NEEDS = { stock: 'good', price: 'good', cost: 'good', sold: 'good', book: 'name' };
const TASK = `The owner of a small Indian shop asks the shop's box a question, in any Indian language. Choose which facts of the shop answer it, the most important first, at most three.
Facts: ${Object.entries(ABOUT).map(([k, v]) => `"${k}" (${v})`).join(', ')}.
For stock, price, cost and sold give "good": the id of the product. For book give "name": the person exactly as in PEOPLE.
If the question has nothing to do with the shop, or nothing of this answers it, choose nothing.
Answer with JSON only: {"look":[{"about":"stock","good":"tomato"}]}`;

/** -> [{ do: 'tell', about, good, name }], or [] */
export async function wanted(text, shop, service) {
  const goods = shop.goods.map((g) => `${g.id}=${nameOf(g, shop.language)}`).join(', '), people = Object.keys(shop.book).slice(-60);
  try {
    const { text: said } = await service.mind([{ role: 'system', content: TASK }, { role: 'user', content: `PRODUCTS: ${goods}\nPEOPLE: ${people.join(', ')}\nQUESTION: ${text}` }], { most: 160, patience: 5000 });
    return checked(JSON.parse(said.slice(said.indexOf('{'), said.lastIndexOf('}') + 1)).look, shop);
  } catch { return []; }
}
/** Only what exists: no product and no person that a model has made up. */
export function checked(look, shop) {
  if (!Array.isArray(look)) return []; const out = [];
  for (const { about, good, name } of look.filter((x) => x && typeof x === 'object')) {
    if (!Object.hasOwn(ABOUT, about)) continue; const need = NEEDS[about]; if (need === 'good' && !shop.goods.some((g) => g.id === good)) continue; if (need === 'name' && !Object.hasOwn(shop.book, name ?? '')) continue;
    const fact = { do: 'tell', about, ...(need === 'good' && { good }), ...(need === 'name' && { name }) }; if (!out.some((x) => JSON.stringify(x) === JSON.stringify(fact))) out.push(fact);
  }
  return out.slice(0, 3);
}
