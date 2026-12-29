// Beram behind the counter. It looks at what has just been said and decides what to do about it: name a price, meet the
// customer half way, ask how much, say the sum. It returns facts of its own (they go into the journal like everybody's)
// and a plan of what to say. It never goes below the lowest price the owner allows.

import { amount, sum, total } from './bill.js';
import { asks } from './hear.js';
import { amountOf, inLetters, nameOf } from './say.js';
import { buying, due, shelfOf } from './shop.js';

const NOTED = new Set(['back', 'tell', 'tag', 'stock', 'out', 'floor', 'person', 'new', 'sacks', 'private']); // what an owner says and Beram only confirms
const lowest = (g) => (g.floor > 0 ? Math.min(g.floor, g.price) : g.price);

/** before, after: the shop around the last entry. -> { facts, plan } or null, if there is nothing to say. */
export function answer(before, after, entry, { strange = [] } = {}) {
  const { bill } = after, goods = shelfOf(after).goods, facts = entry.facts.map((f) => (f.perhaps && before.goods === after.goods ? { ...f, do: 'more' } : f)), last = facts.at(-1), // "add a kilo" went on the bill
    good = (id) => goods.get(id), line = (id) => bill.lines.find((l) => l.good === id);
  const tell = (act, more = {}, own = []) => ({ facts: own, plan: { act, ...more } });
  if (!last) return strange.length && after.settings.answers === 'always' ? tell('strange', { name: strange[0] }) : null;

  if (strange.length && after.settings.answers === 'always' && facts.every((f) => ['want', 'more', 'only', 'worth'].includes(f.do))) { const rest = answer(before, after, entry); return tell('several', { plans: [{ act: 'strange', name: strange.length > 1 ? strange.slice(0, 3) : strange[0] }, ...(rest?.plan ? [rest.plan] : [])], name: true }, rest?.facts ?? []); } // "We have no beans, sorry. 85 so far."
  if (last.nod && JSON.stringify(before.talk) === JSON.stringify(after.talk)) return null;

  // two thoughts in one sentence get two answers: "Fatima has paid fifty, tomatoes are sold out"
  if (entry.said && facts.length > 1 && facts.length < 5 && !buying(after) && facts.every((f) => NOTED.has(f.do)) && facts.filter((f) => f.do === 'new').length < 2) {
    const plans = facts.map((f) => answer(before, after, { ...entry, facts: [f] })?.plan).filter((p, i, all) => p && all.findIndex((q) => JSON.stringify(q) === JSON.stringify(p)) === i); if (plans.length > 1) return tell('several', { plans, ...(plans.some((p) => p.name) && { name: true }) });
  }
  // what the shop itself was told
  if (last.do === 'money') { // the owner's phone has reported something
    if (bill.status === 'paid' && before.bill.status !== 'paid') return bill.part && bill.how === 'book' ? tell('several', { plans: [{ act: 'settled', sum: last.rupees }, { act: 'check', how: 'book', sum: total(bill) - bill.part.rupees, name: bill.name }], name: true }) : tell('settled', { sum: last.rupees });
    if (after.arrived.length === before.arrived.length || after.arrived.at(-1)?.used) return null;
    return buying(after) ? tell('other', { price: last.rupees, sum: total(bill) }) : tell('arrived', { sum: last.rupees });
  }
  if (after.closing?.until && !before.closing?.until) return tell((after.closing.part?.how ?? after.closing.how) === 'phone' ? 'waiting' : 'private', { sum: after.closing.part?.rupees ?? due(after) });
  if (last.do === 'part' && last.rest && bill.cash > 0) { const halves = [{ act: 'check', how: 'cash', sum: bill.cash }, { act: 'check', how: 'phone', sum: due(after) }]; return tell('several', { plans: last.how === 'cash' ? halves : halves.reverse() }); }
  if (after.closing?.part && !before.closing) { const { part, total: all, name } = after.closing; return tell('several', { plans: [{ act: 'check', how: part.how, sum: part.rupees }, { act: 'check', how: 'book', sum: all - part.rupees, name, ask: after.settings.check === 'ask' }], name: true }); }
  if (after.closing && !before.closing) return tell('check', { how: after.closing.how, sum: after.closing.total, name: after.closing.name, ask: after.settings.check === 'ask' });
  if (last.do === 'half' && after.asked === 'half') return tell('howhalf');
  if (after.asked === 'name' && before.asked !== 'name') return tell('whose');
  if (bill.status === 'paid' && before.bill.status !== 'paid') return tell('thanks');
  switch (last.do) {
    case 'stop': return before.closing ? tell('stopped') : null;
    case 'undo': return tell('undone');
    case 'which': return tell('which', { name: last.goods.map((id) => good(id).names[after.language] ?? good(id).names.en) });
    case 'stock': if (before.goods !== after.goods) { const g = good(last.good), priced = (last.cost || last.margin) && g.price > 0; return tell(priced ? (last.qty ? 'priced' : 'tag') : 'stock', { good: g, qty: last.qty, ...(priced && { price: g.price }) }); } break; // what was paid is never said aloud: customers have ears
    case 'sacks': return tell('sacks', { good: good(last.good) });
    case 'fetch': return buying(after) && !buying(before) ? tell('total', { sum: total(bill) }) : null;
    case 'order': return last.name ? tell('ordered', { name: last.name, sum: sum({ lines: last.lines }) }) : null;
    case 'new': { const g = after.goods.at(-1), known = before.goods.length === after.goods.length; if (known) { const old = last.cost && after.goods.find((x, i) => x !== before.goods[i]); return old ? tell('priced', { good: old, qty: last.qty, price: old.price }) : null; } if (last.cost) return tell('priced', { good: g, qty: last.qty, price: g.price }); return after.asked === 'price' ? tell('howmuch', { good: g }) : tell('fresh', { good: g, price: g.price }); }
    case 'tag': return tell('tag', { good: good(last.good), price: last.rupees });
    case 'floor': return tell('floor', { good: good(last.good), price: last.rupees });
    case 'out': return tell('gone', { good: good(last.good) });
    case 'private': return tell('private');
    case 'person': return tell('person', { name: last.name });
    case 'back': return after.book[last.name] > 0 ? tell('back', { name: last.name, price: last.rupees, sum: after.book[last.name] }) : tell('clear', { name: last.name });
    case 'tell': return report(after, last, tell);
    default: break;
  }
  if (after.settings.answers !== 'always') return last.do === 'code' && bill.status === 'paying' ? tell('total', { sum: total(bill) }) : null;

  // the customer
  const id = after.topic, g = good(id), t = after.talk[id], did = (kind) => facts.some((f) => f.do === kind);
  const wishes = [...new Set(facts.filter((f) => f.do === 'price' && f.by === 'customer' && after.talk[f.good]?.open).map((f) => f.good))]; // "tomatoes for thirty and a kilo of potatoes": every wish gets an answer, wherever it stands
  if (wishes.length && (wishes.length > 1 || wishes[0] !== id)) { const all = wishes.map((w) => bargain(w, good(w), after.talk[w], line(w), false)); return { facts: all.flatMap((a, i) => (a.facts[0].do === 'refuse' ? [{ do: 'price', good: wishes[i], rupees: a.plan.price, by: 'shop' }] : a.facts)), plan: all.at(-1).plan }; }
  if (did('cheaper') && bill.status === 'paying') return tell('roundNo', { sum: due(after) }); // a sigh about the whole bill: the owner's prices stand
  if (did('cheaper') && !g && !buying(after)) return tell('onwhat');
  if (did('code') && before.bill.status === 'paying' && total(before.bill) === total(bill) && before.bill.over && entry.said && !asks(entry.said, shelfOf(after).index)) return null; // the sum has been said and the code is there: it is not said again at every word
  if (did('code') || (last.do === 'no' && bill.status === 'paying')) return bill.lines.length ? tell('total', { sum: total(bill) }) : null;
  if (did('round') && bill.ask) {
    const least = bill.lines.reduce((all, l) => all + Math.min(amount(l), Math.round(l.qty * lowest(good(l.good)))), 0);
    return bill.ask >= least ? tell('roundOk', { sum: bill.ask }, [{ do: 'yes' }]) : tell('roundNo', { sum: sum(bill) }, [{ do: 'refuse' }]);
  }
  if (did('drop')) return tell('dropped', { good: good(facts.find((f) => f.do === 'drop').good) });
  if (!g) return null;
  if (!(g.price > 0) && !line(id)?.price && !did('drop')) return tell('howmuch', { good: g }, [{ do: 'wonder', good: id }]);
  if (did('ask')) return g.stock <= 0 ? tell('out', { good: g }) : tell('price', { good: g, price: t?.shop ?? g.price }, t?.offers.length ? [] : [{ do: 'price', good: id, rupees: g.price, by: 'shop' }]);
  const was = before.talk[id]; if (last.do === 'refuse' && facts.length === 1 && t?.open && was?.open && was.shop !== null && was.offers.length > 1 && was.offers.at(-1) === was.shop) return tell('firm', { good: g, price: t.shop }); // "no", to the price that Beram has just named: it says it once more, and goes no lower for a mere no
  if (t?.open && (did('price') || did('cheaper'))) return bargain(id, g, t, line(id), did('cheaper'));
  const open = (after.wishes ?? []).find((w) => good(w)?.stock > 0), ask = (w) => { const p = after.talk[w]?.shop ?? good(w).price; return tell('howmany', { good: good(w), price: p }, [...(after.talk[w]?.offers.length ? [] : [{ do: 'price', good: w, rupees: p, by: 'shop' }]), { do: 'topic', good: w, much: true }]); };
  const bought = facts.filter((f) => ['want', 'more', 'only', 'worth'].includes(f.do) && line(f.good));
  if (bought.length && open && good(open).price > 0) return ask(open); // two kilos of these, and some of those: how many of those?
  if (bought.length) return bought.length === 1 ? tell('added', { good: good(bought[0].good), qty: line(bought[0].good).qty, sum: amount(line(bought[0].good)) }) : tell('sofar', { sum: total(bill) });
  if (did('yes') && t && !line(id)) return tell('much');
  if (last.do === 'topic' && last.much && g.stock > 0) return ask(open ?? id); // "some tomatoes": Beram never puts an amount of its own on a bill
  if (last.do === 'topic') return g.stock <= 0 ? tell('out', { good: g }) : tell('price', { good: g, price: t?.shop ?? g.price }, t?.offers.length ? [] : [{ do: 'price', good: id, rupees: g.price, by: 'shop' }]);
  return null;

  /** The customer has named a price, or only sighed. Half way, then half of the rest, never below the owner's limit. Whoever asks for less than that gets one step, and the next one only for a better offer. For less than half of the price the shop does not move at all. */
  function bargain(product, g, t, l, sigh) {
    const all = l && facts.some((f) => f.do === 'price' && f.good === product && f.many === l.qty), both = (price) => (all ? { both: { qty: l.qty, sum: amount({ ...l, price }) } } : {}); // "two kilos for sixty" hears the price of both
    const mine = t.shop ?? g.price, low = Math.min(lowest(g), mine), theirs = sigh ? null : t.offers.at(-1), rounds = t.offers.length;
    const agree = (price) => tell(l ? 'dealt' : 'deal', { good: g, price, ...both(price) }, [{ do: 'price', good: product, rupees: price, by: 'both' }]);
    if (theirs !== null && theirs >= mine) return agree(mine);
    if (theirs !== null && theirs >= low && (rounds > 3 || mine - theirs <= 2)) return agree(theirs);
    const stubborn = theirs !== null && theirs < low && (theirs * 2 < mine || (rounds > 3 && theirs <= t.offers.at(-3))), next = Math.ceil((Math.max(theirs ?? low, low) + mine) / 2);
    if (next < mine && !stubborn) return tell('counter', { good: g, price: next, ...both(next) }, [{ do: 'price', good: product, rupees: next, by: 'shop' }]);
    return tell('firm', { good: g, price: mine, ...both(mine) }, [{ do: 'refuse' }]);
  }
}

const MANY = 8; // so many products the box counts up before it says how many more there are
/** What the owner has asked for, out of the books. */
function report(shop, { about, good: id, name }, tell) {
  if (about === 'today') return tell('today', { qty: String(shop.day.bills.length), sum: shop.day.bills.reduce((all, b) => all + b.total, 0) });
  if (about === 'stock' && id) { const g = shelfOf(shop).goods.get(id); return tell('left', { good: g, qty: g.stock }); }
  if (about === 'book' && name) return shop.book[name] > 0 ? tell('owes', { name, sum: shop.book[name] }) : tell('nothing', { name });
  if (about === 'none') return tell('strange', { name });
  const { goods } = shelfOf(shop), l = shop.language, called = (x) => `${nameOf(x, l)} ${amountOf(x.stock, x.unit, l)}`, g = goods.get(id), whole = Math.round, sales = new Map(); // what went over the counter today, product by product
  for (const b of shop.day.bills) for (const x of b.lines) { const s = sales.get(x.good) ?? { qty: 0, sum: 0 }; s.qty += x.qty; s.sum += amount(x); sales.set(x.good, s); }
  if (about === 'price' && g) return tell('price', { good: g, price: g.price });
  if (about === 'cost' && g) return g.cost > 0 ? tell('cost', { good: g, price: g.cost }) : tell('nocost');
  if (about === 'sold' && g) { const s = sales.get(id); return s ? tell('sold', { good: g, qty: s.qty, sum: whole(s.sum) }) : tell('unsold', { good: g }); }
  if (about === 'best') { const [top] = [...sales].sort((a, b) => b[1].sum - a[1].sum); return top && goods.has(top[0]) ? tell('best', { good: goods.get(top[0]), qty: top[1].qty, sum: whole(top[1].sum) }) : tell('today', { qty: '0', sum: 0 }); }
  if (about === 'profit') { const known = [...sales].filter(([x]) => goods.get(x)?.cost > 0); return known.length ? tell('profit', { sum: whole(known.reduce((a, [x, s]) => a + s.sum - s.qty * goods.get(x).cost, 0)) }) : sales.size ? tell('nocost') : tell('today', { qty: '0', sum: 0 }); }
  if (about === 'low') { const few = shop.goods.filter((x) => x.stock < (x.unit === 'kg' ? 5 : 6)); const rest = few.filter((x) => x.stock > 0), none = few.filter((x) => !(x.stock > 0)).map((x) => ({ act: 'out', good: x })), plans = [...(rest.length ? [{ act: 'low', name: rest.map(called).join(', ') }] : []), ...none]; return !plans.length ? tell('plenty') : plans.length === 1 ? { facts: [], plan: plans[0] } : tell('several', { plans }); }
  if (about === 'debts') { const all = Object.entries(shop.book).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]); return all.length ? tell('debts', { sum: all.reduce((a, [, n]) => a + n, 0), qty: String(all.length), name: inLetters(all[0][0], l), price: all[0][1] }) : tell('nodebts'); }
  if (about === 'orders') return shop.orders.length ? tell('orders', { qty: String(shop.orders.length) }) : tell('noorders');
  if (about === 'all') { const there = shop.goods.filter((x) => x.stock > 0), first = there.slice(0, MANY); return tell('several', { plans: [{ act: 'list', name: first.map(called).join(', ') }, ...(there.length > MANY ? [{ act: 'rest', qty: String(there.length - MANY) }] : [])] }); }
  return null;
}
