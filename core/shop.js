// The shop is what its journal says.
//
// Every sentence, button and payment becomes one entry: { n, at, said, by, facts }. The state of the shop is all entries,
// one after the other. "Undo" crosses an entry out and adds up again. So nothing is ever lost, two devices never disagree,
// and every line of a bill knows the sentences it came from.

import { marginOf, shelfPrice } from './trade.js';
import { amount, isTel, isUpiId, latin, sum, total, upi } from './bill.js';
import { asks, corrected, clauses, hear } from './hear.js';
import { ledger, thoughts } from './ledger.js';
import { alphabet, loose, sound } from './letters.js';
import { apart, goodsIndex, LANGUAGES } from './lexicon.js';

const RECENT = 180_000; // milliseconds: a payment that came longer ago belongs to somebody else
const newBill = (no) => ({ no, lines: [], off: 0, ask: null, status: 'open', way: null, how: null, name: null, at: null });

export function openShop({ kind, name, language, upi: id = '', goods, date, sample = false, settings = {} }) {
  return {
    n: 0, kind, name, language, upi: id, sample, settings: { check: 'moment', print: true, answers: 'always', voice: true, phone: false, chat: true, ...settings },
    goods: structuredClone(goods), bill: newBill(1), talk: {}, topic: null, asked: null, closing: null, arrived: [], orders: [], book: {}, day: { date, bills: [] }, last: null,
  };
}

const shelves = new WeakMap(); // the index of the goods is built once for each version of the shelf
export function shelfOf(shop) {
  if (shelves.get(shop.goods)?.index.at !== shop.language) shelves.set(shop.goods, { goods: new Map(shop.goods.map((g) => [g.id, g])), index: goodsIndex(shop.goods, shop.language) });
  return shelves.get(shop.goods);
}
/** What the reader of sentences has to know about this moment. */
export function moment(shop) {
  const { bill, talk } = shop, live = bill.status !== 'paid', line = (id) => bill.lines.find((l) => l.good === id), good = (id) => shelfOf(shop).goods.get(id);
  return {
    topic: shop.topic, closed: !live, filled: live && bill.lines.length > 0, empty: !live || (!bill.lines.length && !Object.values(talk).some((t) => t.asked || t.offers.length)),
    price: (id) => (live && (talk[id]?.shop ?? line(id)?.price)) || good(id)?.price,
    last: (id) => (live ? talk[id]?.offers.at(-1) : undefined), theirs: (id) => (live && talk[id]?.open && talk[id].offers.at(-1) !== talk[id].shop ? talk[id].offers.at(-1) : undefined),
    turn: (id) => (live ? talk[id]?.turn : undefined), // whose word comes next: who was named a price answers
    qty: (id) => (live && line(id)?.qty) || 0,
    bargained: (id) => live && Boolean(talk[id]?.asked || talk[id]?.offers.length),
    total: bill.status === 'paying' ? total(bill) : 0, asked: shop.asked, sacks: shop.asked === 'sacks' ? shop.sacks : null,
  };
}
export function understand(shop, said) {
  const it = read(shop, said), at = it.facts.findIndex((f, i) => f.do === 'ask' && it.facts.slice(0, i).some((x) => ['want', 'more'].includes(x.do) && x.good === f.good)); // "two kilos of tomatoes, how much is that?": the sum
  if (at < 0 && it.say?.has('owed') && it.facts.length && it.facts.every((f) => ['want', 'more'].includes(f.do))) return { ...it, facts: [...it.facts, { do: 'code' }] }; // "three kilos of onions, what does that come to?"
  return at < 0 || it.facts.length !== at + 1 ? it : { ...it, facts: [...it.facts.slice(0, at), { do: 'code' }] };
}
function read(shop, said) {
  const text = corrected(said, shelfOf(shop).index);
  const paid = shop.came && !shop.asked && !buying(shop) && afterwards(shop, text); if (paid) return paid;
  const waits = called(shop, text); if (waits) return { ...hear('', moment(shop), shelfOf(shop)), facts: [{ do: 'fetch', n: waits.n }], sure: true, share: 1, complete: true, nothing: false };
  const kept = shop.asked ? null : ledger(text, { people: Object.keys(shop.book), buying: buying(shop), index: shelfOf(shop).index }); if (kept) return { ...hear('', moment(shop), shelfOf(shop)), facts: [kept], intake: true, sure: true, share: 1, complete: true, nothing: false };
  const several = !shop.asked && Object.keys(shop.book).length > 0 && thoughts(text); if (several) { // the account book and something else in one breath
    let then = shop; const all = several.map((part) => { const fact = ledger(part, { people: Object.keys(then.book), buying: buying(then), index: shelfOf(then).index }), r = fact ? { facts: [fact], book: true, sure: true, share: 1 } : hear(part, moment(then), shelfOf(then)); if (r.facts.length) then = apply(then, { n: then.n + 1, at: 0, facts: r.facts }); return r; });
    if (all.some((r) => r.book)) { const clear = all.every((r) => r.book || r.nothing || (r.sure && r.share === 1 && r.facts.length)), facts = all.filter((r) => r.book || (r.sure && r.share === 1)).flatMap((r) => r.facts).filter((f) => f.do !== 'topic'); return { ...hear('', moment(shop), shelfOf(shop)), facts, ...(clear && { intake: true }), sure: true, share: clear ? 1 : 0.7, complete: clear, nothing: false }; }
  }
  const shelf = shelfOf(shop), whole = hear(text, moment(shop), shelf), parts = whole.intake ? null : clauses(text, shelf.index); if (!parts) return whole;
  let now = shop; const all = []; // each part finds the shop as the part before has left it
  for (const [i, part] of parts.entries()) { const r = hear(part, moment(now), shelf, i > 0); if (!r.sure && !r.nothing) return whole; all.push({ ...r, facts: r.facts.map((f) => (f.do === 'cheaper' && !f.good && now.topic ? { ...f, good: now.topic } : f)) }); if (r.facts.length) now = apply(now, { n: now.n + 1, at: 0, facts: r.facts }); }
  let facts = all.flatMap((r) => r.facts); facts = facts.filter((f, i) => !facts.slice(i + 1).some((g) => JSON.stringify(f) === JSON.stringify(g) || (g.good === f.good && ['want', 'only'].includes(f.do) && ['want', 'only'].includes(g.do)))); // what is said last counts
  const no = facts.findIndex((f) => f.do === 'refuse'); if (no >= 0) facts = facts.map((f, i) => (i > no && f.do === 'price' && f.by === 'customer' && f.rupees > moment(shop).theirs(f.good) ? { ...f, by: 'shop' } : f)); // "that does not pay, give me 120", after the customer has offered 115: so speaks the shop
  const did = (kind) => facts.some((f) => f.do === kind), named = facts.filter((f) => f.do === 'price'), counts = facts.some((f) => !['topic', 'yes', 'no', 'refuse', 'cheaper'].includes(f.do));
  if (facts.length > 1) facts = facts.filter((f) => ({ topic: Boolean(f.much), no: !counts, refuse: !counts || (bargaining(shop) && !named.some((p) => p.by === 'shop')), cheaper: !named.length && !did('only') && !facts.some((x) => x.do === 'want' && x.qty < moment(shop).qty(x.good)), yes: !named.length && bargaining(shop) })[f.do] ?? true); // "I have no change, where can I scan?"
  const join = (key) => all.flatMap((r) => [...r[key]]), words = parts.map((p) => p.split(/\s+/).length), sum = words.reduce((a, b) => a + b, 0);
  return { ...whole, facts, sure: true, share: all.reduce((a, r, i) => a + r.share * words[i], 0) / sum, numbers: join('numbers'), goods: join('goods'), strange: join('strange'), listed: all.some((r) => r.listed) && all.every((r) => r.listed || !r.strange.length), kinds: new Set(join('kinds')), say: new Set(join('say')), complete: whole.complete && did('want'), nothing: all.every((r) => r.nothing), parts: parts.length };
}
/** "Ten kilos of onions came." "Thirty a kilo." Two breaths, one delivery: both together are read as if they had been one sentence. */
function afterwards(shop, text) {
  const shelf = shelfOf(shop), { said, good, qty } = shop.came, alone = hear(text, moment(shop), shelf);
  if (alone.goods.length || alone.strange.length || /[?？]/.test(text) || ['give', 'less', 'cannot', 'offer', 'no', 'undo', 'do', 'enough', 'only', 'yes', 'set'].some((s) => alone.say.has(s))) return null; // whoever names a product or bargains begins anew: "will you give it for thirty?" is a customer
  const both = hear(`${said.replace(/[\s.,!?।॥]+$/u, '')}, ${text}`, moment({ ...shop, topic: null }), shelf), [fact, ...more] = both.facts;
  return both.intake && !more.length && fact.do === 'stock' && fact.good === good && fact.qty === qty && fact.cost ? { ...both, facts: [{ ...fact, qty: 0 }] } : null;
}
/**
 * Whoever stands at the counter may say any price, but only the owner and Beram name one for the shop. Where Beram sells by
 * itself, every other price is a customer's wish and gets an answer; "okay" agrees to the shop's last word, never to one's
 * own; and nobody makes the goods on the shelf cheaper by saying so. -> the facts as they go into the journal
 */
const HAND = { piece: 24, dozen: 5, bunch: 10 }; // so much somebody carries home
export function strict(shop, facts, by = null) {
  if (by === 'owner') return facts;
  const now = moment(shop), alone = shop.settings.answers === 'always', good = (id) => shelfOf(shop).goods.get(id), least = (g) => (g.floor > 0 ? Math.min(g.floor, g.price) : g.price), live = shop.bill.status !== 'paid', out = [];
  const waits = live ? Object.keys(shop.talk).filter((id) => shop.talk[id].open && shop.talk[id].shop !== null && shop.talk[id].offers.at(-1) < shop.talk[id].shop) : []; // a wish that nobody has answered
  const wish = facts.some((f) => alone && f.do === 'price' && good(f.good) && f.rupees !== now.price(f.good)), stands = () => { for (const id of waits.splice(0)) out.push({ do: 'price', good: id, rupees: shop.talk[id].shop, by: 'both' }); };
  const trusted = shop.settings.intake ?? shop.sample; // may the box itself take what was paid, and make a price of it? The owner allows it
  for (const f of facts) {
    const g = good(f.good);
    if (alone && !shop.sample && (f.do === 'back' || f.do === 'person' || (f.do === 'tell' && f.about !== 'stock'))) { out.push({ do: 'private' }); continue; } // whoever stands at the counter wipes out no debt, and hears neither the debts of others nor what the shop has earned
    if (alone && !shop.sample && !trusted && (['new', 'sacks', 'out'].includes(f.do) || (f.do === 'stock' && !(f.perhaps && g && !buying(shop) && f.qty <= (HAND[g.unit] ?? 5))))) { out.push({ do: 'private' }); continue; } // "fifty soaps came at two rupees", and then one soap please
    if (['code', 'paid', 'book', 'part', 'half'].includes(f.do) || (alone && ['yes', 'worth'].includes(f.do) && !f.nod)) { if (wish && !['worth', 'paid'].includes(f.do)) continue; stands(); } // "fifteen, that is all": first the price, then the bill
    if (!alone) out.push(f);
    else if (f.do === 'price' && g) out.push(f.rupees === now.price(f.good) ? f : now.empty && f.by === 'shop' && f.rupees > g.price ? f : { ...f, by: 'customer' });
    else if (f.do === 'round') out.push({ ...f, by: 'customer' });
    else if (f.do === 'stock' && f.perhaps && g && !buying(shop) && f.qty <= (HAND[g.unit] ?? 5)) out.push({ do: 'want', good: f.good, qty: f.qty }); // "add me a kilo of tomatoes" is an order, "add fifty kilos" a delivery
    else if (f.do === 'tag' && g && g.price > 0 && f.rupees < g.price) out.push({ do: 'price', good: f.good, rupees: f.rupees, by: 'customer' });
    else if (f.do === 'floor' && g && f.rupees < least(g)) continue;
    else if (['stock', 'sacks'].includes(f.do) && (f.cost || f.margin)) { const { cost, margin, rupees, ...rest } = f; out.push(trusted ? f : rest); }
    else if (f.do === 'stock' && f.rupees < g?.price) { const { rupees, ...rest } = f; out.push(rest); }
    else out.push(f);
  }
  return out;
}
/** "I am Ramesh, I ordered by phone", "Ramesh's order, please": whose order is meant? Both have to be said, the name and the order. */
export function called(shop, text) {
  if (!shop.orders?.some((o) => o.name) || buying(shop)) return null; const said = text.split(/[^\p{L}\p{M}]+/u).filter(Boolean).map((w) => loose(sound(w))); if (!said.some((w) => /^[ao]ra?[dt][ae]r/.test(w))) return null;
  const fits = shop.orders.filter((o) => { const [first] = (o.name ?? '').split(/\s+/).map((w) => loose(sound(w))); return first?.length > 2 && said.some((w) => w.startsWith(first)); }); return fits.length === 1 ? fits[0] : null; // two of the same name: a finger has to say which
}
/** An order and its prices in one word: is it still what the caller has heard? */
export const markOf = (lines) => JSON.stringify(lines.map((l) => [l.good, l.qty, l.price]).sort());
/** The same shop as somebody finds it who has just come in, or calls. */
export const quiet = (shop) => ({ ...shop, bill: newBill(shop.bill.no + 1), talk: {}, topic: null, asked: null, closing: null, wishes: [] });
export const buying = (shop) => shop.bill.lines.length > 0 && shop.bill.status !== 'paid';
/** Is a price being talked over that nobody has agreed to yet? */
export const bargaining = (shop) => Object.values(shop.talk).some((t) => t.open) || Boolean(shop.bill.ask);

const word = (x) => typeof x === 'string' && x.trim() !== '' && x.length <= 60 && !(x in {}), number = (x) => Number.isFinite(x) && x >= 0 && x < 1e7; // not "__proto__"
const one = (...list) => (x) => list.includes(x), yesNo = one(true, false), UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'dozen', 'bunch', 'packet'];
/** కాశ్మీరీ యాపిల్ -> kasmiri-yapil */
export const idOf = (name) => latin(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new';
/** A product with nothing in it but what a product has, or null. */
export function product(g) {
  const { id, unit, price, stock = 0, floor = 0, cost = 0, margin, names, also = [] } = g ?? {}, own = Object.fromEntries(Object.keys(LANGUAGES).filter((l) => word(names?.[l])).map((l) => [l, names[l].trim()]));
  if (!word(id) || !UNITS.includes(unit) || !number(price) || !number(stock) || !number(floor) || !number(cost) || (margin !== undefined && !number(margin)) || !Object.keys(own).length || !Array.isArray(also)) return null;
  return { id, unit, price, stock, ...(floor > 0 && { floor }), ...(cost > 0 && { cost }), ...(margin !== undefined && { margin }), names: own, also: also.filter(word).slice(0, 20) };
}
/** tel: the owner's phone. line: the number at which Beram picks up when the owner cannot */
const tel = (x) => x === '' || isTel(x), SETTINGS = { tel, line: tel, name: word, language: (x) => Object.hasOwn(LANGUAGES, x), upi: (x) => x === '' || isUpiId(x), check: one('moment', 'ask', 'none', 'touch'), print: yesNo, answers: one('always', 'alone', 'never'), voice: yesNo, phone: yesNo, chat: yesNo, intake: yesNo, trust: yesNo, margin: (x) => x === null || (number(x) && x <= 400) };
const FIELDS = { do: word, tel, good: word, id: word, name: word, unit: one(...UNITS), qty: number, rupees: number, how: one('cash', 'phone', 'book'), way: one('cash', 'phone'), rest: one('cash', 'phone'), by: one('shop', 'customer', 'both'), about: one('today', 'stock', 'book'), sure: yesNo, landed: yesNo, ref: (x) => typeof x === 'string' && /^\d{4,22}$/.test(x), nod: yesNo, perhaps: yesNo, much: yesNo, cost: number, margin: number, goods: (x) => Array.isArray(x) && x.length < 9 && x.every(word), n: number, lines: (x) => Array.isArray(x) && x.length < 61 && x.every((l) => word(l?.good) && number(l.qty) && number(l.price)) };
/** A fact from outside (a button, the journal a phone has kept): every field is known and of its own kind. -> fact or null */
export function tidy(fact) {
  const { value, ...rest } = fact ?? {}; if (!word(rest.do) || !Object.entries(rest).every(([k, v]) => Object.hasOwn(FIELDS, k) && FIELDS[k](v))) return null;
  if (rest.do === 'good') { const g = product(value); return g && { do: 'good', value: g }; }
  if (rest.do === 'settings') return value && Object.entries(value).every(([k, v]) => Object.hasOwn(SETTINGS, k) && SETTINGS[k](v)) ? { do: 'settings', value: { ...value } } : null;
  return rest;
}

/** Old shop and one entry in, new shop out. */
export function apply(before, entry) {
  const shop = { ...structuredClone({ ...before, goods: null }), goods: before.goods, n: entry.n };
  for (const fact of entry.facts) step(shop, fact, entry);
  const [first, second] = entry.facts; if (first) shop.came = first.do === 'stock' && !second && first.qty > 0 && !first.cost && !first.rupees && entry.said && !buying(shop) ? { said: entry.said, good: first.good, qty: first.qty, at: entry.at } : null; // what was paid for it may follow in the next breath
  const open = (id) => shop.talk[id]?.open ?? false;
  for (const l of shop.bill.lines) l.open = shop.bill.status === 'open' && open(l.good);
  if (shop.closing && shop.closing.total !== total(shop.bill)) shop.closing = null; // "he gave the money" was said about another sum
  return shop;
}
/** What somebody has changed on the shelf: a price, a new product, goods that came in or were counted. What leaves with a bill is no such change. */
const COUNTED = new Set(['stock', 'sacks', 'out', 'new', 'good']);
export function edits(before, after, { n, at, hand = null, facts }) {
  if (before.goods === after.goods) return [];
  const old = new Map(before.goods.map((g) => [g.id, g])), now = new Set(after.goods.map((g) => g.id)), counted = facts.some((f) => COUNTED.has(f.do)), who = { n, at, hand };
  return [...after.goods.flatMap((g) => {
    const was = old.get(g.id), price = was?.price !== g.price, stock = (was?.stock ?? 0) !== (g.stock ?? 0) && (counted || (g.stock ?? 0) > (was?.stock ?? 0));
    return !was || price || stock ? [{ ...who, good: g.id, names: g.names, unit: g.unit, ...(!was && { fresh: true }), ...((!was || price) && { price: [was?.price ?? null, g.price] }), ...(stock && { stock: [was?.stock ?? 0, g.stock ?? 0] }) }] : [];
  }), ...before.goods.filter((g) => !now.has(g.id)).map((g) => ({ ...who, good: g.id, names: g.names, unit: g.unit, gone: true }))];
}

export const replay = (opening, journal) => journal.filter((e) => !e.off).reduce(apply, opening);

function step(shop, f, entry) {
  const good = (id) => shop.goods.find((g) => g.id === id), line = (id) => shop.bill.lines.find((l) => l.good === id);
  const talkOf = (id) => (shop.talk[id] ??= { offers: [], shop: null, open: false, asked: false, from: [] });
  const change = (id, more) => { shop.goods = shop.goods.map((g) => (g.id === id ? { ...g, ...more } : g)); };
  const fresh = () => { if (shop.bill.status === 'paid') next(); else if (shop.bill.status === 'paying') Object.assign(shop.bill, { status: 'open', off: 0, ask: null }); };
  const next = () => { shop.bill = newBill(shop.bill.no + 1); shop.talk = {}; shop.topic = null; shop.asked = null; shop.closing = null; shop.wishes = []; };
  const priceNow = (id) => shop.talk[id]?.offers.at(-1) ?? line(id)?.price ?? good(id).price;
  const write = (id, more) => {
    let l = line(id);
    const price = more?.price ?? priceNow(id);
    if (!l) { if (!more?.qty) return; l = { good: id, qty: 0, price: 0, offers: [], open: false, from: [] }; shop.bill.lines.push(l); }
    const offers = shop.talk[id]?.offers ?? [];
    Object.assign(l, { worth: undefined, ...more, price, offers: offers.length ? [...offers] : [good(id).price] });
    l.from = [...new Set([...(shop.talk[id]?.from ?? []), ...l.from, entry.n])].sort((a, b) => a - b); // the bargaining belongs to it
  };
  const agree = (id) => { const t = shop.talk[id]; if (!t) return; t.open = false; t.shop = t.offers.at(-1) ?? t.shop; if (line(id)) write(id); };
  // the phone rings beside the counter: what is ordered there changes nothing in the talk at the counter
  if (f.do === 'quote') { const mark = markOf(f.lines); shop.quotes = [...(shop.quotes ?? []).filter((q) => q.mark !== mark), { mark, at: entry.at }].slice(-20); return; }
  if (f.do === 'order') { const mark = markOf(f.lines); shop.quotes = (shop.quotes ?? []).filter((q) => q.mark !== mark); shop.orders = [...(shop.orders ?? []), { n: entry.n, at: entry.at, name: f.name ?? null, ...(f.tel && { tel: f.tel }), lines: f.lines.filter((l) => good(l.good)) }].slice(-40); return; }
  if (f.good && !good(f.good)) return;
  if (['ask', 'price', 'want', 'more', 'only', 'worth'].includes(f.do)) fresh();
  if (f.good && !['stock', 'sacks', 'tag', 'floor', 'out'].includes(f.do)) shop.topic = f.good;
  if (!['book', 'person', 'yes', 'good'].includes(f.do)) { shop.asked = null; shop.part = null; }
  if (['ask', 'price', 'cheaper', 'yes', 'refuse'].includes(f.do) && !f.nod) { const t = f.do === 'ask' || f.do === 'price' ? (buying(shop) || shop.talk[f.good] || f.do === 'ask' || f.by === 'customer') && talkOf(f.good) : shop.talk[f.good ?? shop.topic]; if (t && t.from.at(-1) !== entry.n) t.from.push(entry.n); }

  if (shop.wishes?.length) { if (['want', 'more', 'only', 'worth', 'drop'].includes(f.do)) shop.wishes = shop.wishes.filter((id) => id !== f.good); else if (['code', 'paid', 'book', 'no', 'next'].includes(f.do)) shop.wishes = []; }
  switch (f.do) {
    // ---------- buying and bargaining ----------
    case 'ask': talkOf(f.good).asked = true; break;
    case 'price': {
      const t = talkOf(f.good), first = !t.offers.length;
      if (first && f.by === 'shop' && !t.asked && !line(f.good) && !buying(shop)) { change(f.good, { price: f.rupees }); break; } // nobody buys: the owner says what it costs
      if (first && f.by === 'customer') { t.offers.push(line(f.good)?.price ?? good(f.good).price); [t.shop] = t.offers; }
      if (t.offers.at(-1) !== f.rupees) t.offers.push(f.rupees);
      if (f.by !== 'customer') t.shop = f.rupees;
      t.open = f.by === 'customer' || (f.by === 'shop' && t.offers.length > 1); t.turn = f.by === 'shop' ? 'customer' : 'shop';
      if (f.by === 'both') agree(f.good); else write(f.good);
      break;
    }
    case 'want': case 'only': { const t = shop.talk[f.good]; if (t && t.offers.at(-1) === t.shop) t.open = false; write(f.good, { qty: f.qty }); break; }
    case 'more': write(f.good, { qty: Math.round(((line(f.good)?.qty ?? 0) + f.qty) * 1000) / 1000 }); break;
    case 'worth': write(f.good, { qty: Math.round((f.rupees / priceNow(f.good)) * 1000) / 1000, worth: f.rupees }); break;
    case 'cheaper': { const id = f.good ?? shop.topic; if (!id || shop.bill.status === 'paying') break; const t = talkOf(id); if (!t.offers.length) { t.offers.push(priceNow(id)); [t.shop] = t.offers; } t.open = true; t.turn = 'shop'; write(id); break; }
    case 'yes': // a mere "aa" may be the fan (that is how the ear writes down a noise): it only agrees to what the shop itself has said
      if (f.nod && (shop.bill.ask || !shop.talk[shop.topic]?.open || shop.talk[shop.topic].offers.at(-1) !== shop.talk[shop.topic].shop)) break;
      if (shop.bill.ask) { shop.bill.off = sum(shop.bill) - shop.bill.ask; shop.bill.ask = null; break; }
      for (const id of shop.talk[shop.topic]?.open ? [shop.topic] : Object.keys(shop.talk).filter((k) => shop.talk[k].open)) agree(id);
      break;
    case 'refuse': { // the customer's price does not stand, the shop's last one does
      if (shop.bill.ask) { shop.bill.ask = null; break; }
      const t = shop.talk[shop.topic]; if (t) t.turn = 'shop'; if (t?.open && t.shop !== null && t.offers.at(-1) !== t.shop) { t.offers.push(t.shop); write(shop.topic); }
      break;
    }
    case 'no': { // while a price is talked over it means this product, otherwise "nothing else"
      const id = shop.topic, t = shop.talk[id];
      if (t && (t.open || !line(id))) { shop.bill.lines = shop.bill.lines.filter((l) => l.good !== id); delete shop.talk[id]; shop.topic = null; } else if (buying(shop)) shop.bill.status = 'paying';
      break;
    }
    case 'drop': shop.bill.lines = shop.bill.lines.filter((l) => l.good !== f.good); delete shop.talk[f.good]; shop.topic = shop.bill.lines.at(-1)?.good ?? null; if (shop.bill.status === 'paying') shop.bill.status = 'open'; break;
    case 'round':
      if (!buying(shop) || !(f.rupees < sum(shop.bill))) break;
      if (f.by === 'both') { shop.bill.off = sum(shop.bill) - f.rupees; shop.bill.ask = null; } else shop.bill.ask = f.rupees;
      shop.bill.status = 'paying'; break;
    case 'code': if (buying(shop)) { if (shop.bill.status !== 'paying') delete shop.bill.over; if (entry.said && !asks(entry.said, shelfOf(shop).index)) shop.bill.over = true; /* "that is all", and no question */ shop.bill.status = 'paying'; if (f.way) shop.bill.way = f.way; for (const t of Object.values(shop.talk)) t.open = false; } break;
    case 'fix': if (line(f.good)) { if (f.qty === 0) step(shop, { do: 'drop', good: f.good }, entry); else write(f.good, { qty: f.qty ?? line(f.good).qty, ...(f.rupees && { price: f.rupees }) }); if (f.rupees) { const t = talkOf(f.good); t.offers.push(f.rupees); t.shop = f.rupees; t.open = false; } } break; // by hand
    case 'next': next(); break;

    // ---------- the money ----------
    case 'paid':
      if (!buying(shop)) break;
      shop.bill.status = 'paying'; for (const t of Object.values(shop.talk)) t.open = false;
      if (shop.settings.check === 'touch' ? !f.sure && !entry.hand && entry.by !== 'owner' : (f.how === 'phone' || f.part?.how === 'phone') && !f.landed && !f.sure && (shop.settings.phone || (shop.settings.answers === 'always' && shop.settings.check !== 'none'))) { shop.closing = { how: f.how, name: f.name ?? null, total: total(shop.bill), n: entry.n, ...(f.part && { part: f.part }), until: 'money' }; settle(shop, entry); break; } // the customer says so. The owner's phone will tell, or somebody from the shop: nobody pays with words. 'touch': and only a phone of the shop closes a bill, whatever is said at the counter
      if (['none', 'touch'].includes(shop.settings.check) || f.sure) close(shop, f, entry); else shop.closing = { how: f.how, name: f.name ?? null, total: total(shop.bill), n: entry.n, ...(f.part && { part: f.part }) };
      break;
    case 'confirm': if (shop.closing && (shop.sample || !shop.closing.until || entry.hand || entry.by === 'owner')) close(shop, shop.closing, entry); break;
    case 'stop': shop.closing = null; break;
    case 'book':
      if (!buying(shop)) { if (f.name) step(shop, { do: 'person', name: f.name }, entry); break; }
      if (f.name) { const { part } = shop; shop.part = null; step(shop, { do: 'paid', how: 'book', name: f.name, ...(part && part.rupees < total(shop.bill) && { part }), ...(f.sure && { sure: true }) }, entry); } else { shop.bill.status = 'paying'; shop.asked = 'name'; }
      break;
    case 'half': if (buying(shop)) { shop.bill.status = 'paying'; shop.asked = 'half'; shop.half = { ...(f.how && { how: f.how }), ...(f.name && { name: f.name }), ...(f.rest && { rest: f.rest }) }; } break; // some of it now, and nobody has heard how much
    case 'part': // some of it now, the rest into the account book
      if (!buying(shop) || !(f.rupees < total(shop.bill))) break;
      if (f.rest) { shop.bill.cash = Math.round((f.how === 'cash' ? f.rupees : total(shop.bill) - f.rupees) * 100) / 100; shop.bill.status = 'paying'; shop.bill.way = 'phone'; for (const t of Object.values(shop.talk)) t.open = false; break; } // the notes lie on the counter, the code asks for the other half
      shop.part = { rupees: f.rupees, how: f.how ?? shop.bill.way ?? 'cash' };
      if (f.name) step(shop, { do: 'book', name: f.name, ...(f.sure && { sure: true }) }, entry); else { shop.bill.status = 'paying'; shop.asked = 'name'; }
      break;
    case 'money': { // the owner's phone reports it
      if (f.ref && shop.arrived.some((a) => a.ref === f.ref)) break; // the same message twice
      shop.arrived = [...shop.arrived.filter((a) => entry.at - a.at < RECENT * 20), { rupees: f.rupees, ref: f.ref ?? null, at: entry.at, used: false }]; settle(shop, entry);
      break;
    }
    case 'person': { // the right name, a moment after a wrong one, or a new one
      const last = shop.day.bills.at(-1);
      if (last?.how === 'book' && shop.bill.status === 'paid' && last.no === shop.bill.no && last.name !== f.name) {
        const owed = last.total - (last.part?.rupees ?? 0); shop.book[last.name] -= owed; if (!(shop.book[last.name] > 0)) delete shop.book[last.name];
        shop.book[f.name] = (shop.book[f.name] ?? 0) + owed; last.name = f.name; shop.bill.name = f.name;
      } else shop.book[f.name] ??= 0;
      break;
    }
    case 'back': if (shop.book[f.name] > 0) shop.book[f.name] = Math.max(0, shop.book[f.name] - f.rupees); break;

    // ---------- the shelf ----------
    case 'stock': {
      if (f.qty === 0 && f.cost && shop.came?.good === f.good && entry.at - shop.came.at > RECENT) break; // too long ago: that was somebody else
      if (f.perhaps && buying(shop) && entry.by !== 'owner') { step(shop, { do: 'more', good: f.good, qty: f.qty }, entry); break; } // "add a kilo": for the customer
      const g = good(f.good), paid = f.cost ?? (f.margin && g.cost); change(f.good, { stock: Math.round(((g.stock ?? 0) + f.qty) * 1000) / 1000, ...(paid && { ...shelfPrice(paid, { said: f.margin ?? null, good: g, shop }) }), ...(f.rupees && { price: f.rupees, ...(paid && { floor: Math.min(f.rupees, shelfPrice(paid, { good: g, shop }).floor) }), ...(paid && marginOf(f.rupees, paid) !== null && { margin: marginOf(f.rupees, paid) }) }) }); break;
    }
    case 'sacks': shop.sacks = { good: f.good, qty: f.qty, ...(f.cost && { cost: f.cost }) }; shop.asked = 'sacks'; break; // so many have come, and nobody knows yet how much is in them
    case 'new': { // the owner has brought something that this shop did not have
      const key = (n) => loose(sound(n.replace(/\s+/g, ''))), old = shop.goods.find((g) => [...Object.values(g.names), ...(g.also ?? [])].some((n) => key(n) === key(f.name) && apart(n) === apart(f.name))); // খেলনা is a toy, however much કેળાં (bananas) sounds like it
      const small = { g: 'kg', ml: 'litre' }[f.unit], unit = small ?? f.unit ?? 'kg', qty = small ? f.qty / 1000 : f.qty ?? 0;
      if (old) { if (qty) step(shop, { do: 'stock', good: old.id, qty, ...(f.rupees && { rupees: f.rupees }), ...(f.cost && { cost: f.cost }), ...(f.margin && { margin: f.margin }) }, entry); else if (f.rupees) step(shop, { do: 'tag', good: old.id, rupees: f.rupees }, entry); break; }
      let id = idOf(f.name); while (good(id) || id in {}) id += '-2';
      const paid = f.cost && shelfPrice(f.cost, { said: f.margin ?? null, unit, shop });
      shop.goods = [...shop.goods, { id, unit, price: f.rupees ?? paid?.price ?? 0, stock: qty, ...(paid && { ...paid, price: f.rupees ?? paid.price, floor: Math.min(paid.floor, f.rupees ?? paid.floor) }), names: { [LANGUAGES[shop.language].letters === alphabet(f.name) ? shop.language : alphabet(f.name) ?? shop.language]: f.name }, also: [] }]; shop.topic = id; if (!f.rupees && !f.cost) shop.asked = 'price';
      break;
    }
    // ---------- somebody has ordered by phone, see server/order.js ----------
    case 'fetch': { const o = shop.orders?.find((x) => x.n === f.n); if (!o || buying(shop)) break; next(); for (const l of o.lines) if (good(l.good)) write(l.good, { qty: l.qty, price: l.price }); shop.orders = shop.orders.filter((x) => x !== o); break; } // whoever has ordered stands at the counter
    case 'unorder': shop.orders = shop.orders?.filter((x) => x.n !== f.n); break;
    case 'topic': if (f.much) { shop.asked = 'amount'; shop.wishes = [...(shop.wishes ?? []).filter((id) => id !== f.good), f.good]; } break; // wanted, and nobody has said how much
    case 'wonder': shop.asked = 'price'; break; // nobody has said yet what it costs
    case 'tag': if (line(f.good)?.price === 0) write(f.good, { price: f.rupees }); change(f.good, { price: f.rupees, ...(good(f.good).floor > f.rupees && { floor: f.rupees }), ...(marginOf(f.rupees, good(f.good).cost) !== null && { margin: marginOf(f.rupees, good(f.good).cost) }) }); break; // the owner's own price shows the margin they want, also next time
    case 'floor': change(f.good, { floor: f.rupees }); break;
    case 'out': change(f.good, { stock: 0 }); break;
    case 'good': shop.goods = shop.goods.some((g) => g.id === f.value.id) ? shop.goods.map((g) => (g.id === f.value.id ? { ...g, ...f.value } : g)) : [...shop.goods, f.value]; break;
    case 'gone': shop.goods = shop.goods.filter((g) => g.id !== f.id); shop.bill.lines = shop.bill.lines.filter((l) => l.good !== f.id); break;
    case 'settings': { const { name, language, upi: id, ...rest } = f.value; Object.assign(shop, name && { name }, language && { language }, (id === '' || (id && isUpiId(id))) && { upi: id, ...(shop.upi && shop.upi !== id && { was: { upi: shop.upi, at: entry.at } }) }); Object.assign(shop.settings, rest); break; }
    default: break;
  }
}

/** Money that has arrived finds its bill: the open one, or one that was closed on somebody's word a moment ago. */
function settle(shop, entry) {
  const fits = (sum) => shop.arrived.find((a) => !a.used && entry.at - a.at < RECENT && Math.abs(a.rupees - sum) < 0.005);
  if (shop.closing?.part && buying(shop)) { const a = fits(shop.closing.part.rupees); if (a) { a.used = true; close(shop, { ...shop.closing, seen: true }, entry); } return; }
  if (buying(shop) && !bargaining(shop)) { const a = fits(due(shop)) ?? fits(total(shop.bill)); if (a) { a.used = true; close(shop, { how: 'phone', seen: true, whole: Math.abs(a.rupees - due(shop)) > 0.005 }, entry); } return; }
  const last = shop.day.bills.at(-1), a = last?.how === 'phone' && !last.seen && entry.at - last.at < RECENT && fits(last.total - (last.part?.rupees ?? 0)); if (a) { a.used = true; last.seen = true; }
}
function close(shop, { how, name = null, seen = false, part = null, whole = false }, entry) {
  if (how === 'phone' && !part && !whole && shop.bill.cash > 0 && shop.bill.cash < total(shop.bill)) part = { rupees: shop.bill.cash, how: 'cash' };
  const { bill } = shop, all = total(bill);
  Object.assign(bill, { status: 'paid', how, name, ...(part && { part }), ask: null, at: entry.at });
  shop.day.bills.push({ no: bill.no, at: entry.at, lines: bill.lines.map((l) => ({ good: l.good, qty: l.qty, unit: shop.goods.find((g) => g.id === l.good).unit, price: l.price, amount: amount(l), first: l.offers[0], from: l.from })), off: bill.off, total: all, how, name, ...(part && { part }), ...(seen && { seen }) });
  if (how === 'book') shop.book[name] = (shop.book[name] ?? 0) + all - (part?.rupees ?? 0);
  shop.goods = shop.goods.map((g) => { const l = bill.lines.find((x) => x.good === g.id); return l ? { ...g, stock: Math.max(0, Math.round(((g.stock ?? 0) - l.qty) * 1000) / 1000) } : g; });
  shop.closing = null; shop.part = null; shop.asked = null; shop.talk = {}; shop.topic = null;
}

/** So much has to come by phone: the bill, or what is left of it when the rest is paid in notes or goes into the book. */
export function due(shop) {
  const { bill } = shop, all = total(bill), part = bill.part ?? shop.closing?.part ?? shop.part; if (part) return part.how === 'phone' ? part.rupees : bill.how === 'phone' ? all - part.rupees : 0;
  return bill.cash > 0 && bill.cash < all ? Math.round((all - bill.cash) * 100) / 100 : all;
}
/** What a device has to know to show the counter. Prices that are still talked over get no code. */
export function counter(shop) {
  const { bill } = shop, shelf = shelfOf(shop).goods, all = total(bill), named = (id) => ({ names: shelf.get(id)?.names, unit: shelf.get(id)?.unit });
  const open = bill.lines.some((l) => l.open) || Boolean(bill.ask), topic = shop.topic, t = topic && shop.talk[topic], part = bill.part ?? shop.closing?.part ?? shop.part ?? (bill.cash > 0 && bill.cash < all ? { rupees: bill.cash, how: 'cash' } : null), now = due(shop);
  return {
    n: shop.n, name: shop.name, language: shop.language, sample: shop.sample, ...(shop.settings.tel && { tel: shop.settings.tel }),
    orders: (shop.orders ?? []).map((o) => { const lines = o.lines.filter((l) => shelf.has(l.good)).map((l) => ({ good: l.good, ...named(l.good), qty: l.qty, price: l.price, amount: amount(l) })); return { n: o.n, name: o.name, tel: o.tel, lines, sum: sum({ lines }) }; }),
    bill: {
      no: bill.no, status: bill.status, how: bill.how, who: bill.name, total: bill.ask ?? all, was: bill.ask ? all : bill.off ? sum(bill) : null, open, ...(part && { part, due: now }),
      lines: bill.lines.map((l) => ({ good: l.good, ...named(l.good), qty: l.qty, price: l.price, offers: l.offers, amount: amount(l), open: l.open, from: l.from })),
      upi: shop.upi && now > 0 && bill.status !== 'paid' && !open ? upi({ to: shop.upi, name: shop.name, rupees: now, note: `${shop.day.date}-${bill.no}` }) : null,
    },
    talk: t && bill.status === 'open' && !bill.lines.some((l) => l.good === topic) ? { good: topic, ...named(topic), offers: t.offers, open: t.open } : null,
    closing: shop.closing && { how: shop.closing.how, name: shop.closing.name, until: shop.closing.until ?? null, wait: shop.settings.check === 'moment' && !shop.closing.until ? 3000 : null }, asked: shop.asked,
  };
}
