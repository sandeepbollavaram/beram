// One counter, whoever stands at it: takes a sentence or a button, writes it into the journal, tells every device, and
// says what Beram answers. Knows nothing about microphones; see line.js.

import { answer } from '../core/answer.js';
import { figure, say } from '../core/say.js';
import { pieces, split } from '../core/hear.js';
import { apply, counter as view, due, shelfOf, strict, understand } from '../core/shop.js';
import { spoken } from '../core/tongue.js';
import { typed } from '../core/typed.js';
import { paid } from '../core/money.js';
import { ASKS, questions, SECRET } from '../core/ask.js';
import { wanted } from './agent.js';
import { names, think } from './mind.js';
import { shopCode } from './shops.js';

const MOMENT = 3000; // milliseconds to say "no" before a bill is closed
/** Is there somebody's name in what Beram says? Then the sound of it does not leave the shop. */
const named = (plan) => Boolean(plan?.name);
const LATE = 30_000; // so long Beram waits for a payment before it says that nothing has come

export function counters({ rooms, state = null }) {
  const turns = new Map(); // how often Beram has spoken in a shop: it does not always use the same words
  const tongues = new Map(); // the language of the last customer
  const watched = new Set(); // bills that are about to close
  const show = (id, shop) => { rooms.tell(id, { t: 'view', view: view(shop) }); const owners = rooms.owners(id); if (owners.size) { const all = { t: 'books', books: books(id) }; for (const send of owners) send(all); } const helpers = rooms.helpers(id); if (helpers.size) { const all = { t: 'books', books: shelf(id) }; for (const send of helpers) send(all); } };

  /** What the owner may see: the shelf, the day with the sentences behind every line, the account book, how the parts are doing. */
  function books(id) {
    const shop = rooms.look(id), said = rooms.said(id), goods = shelfOf(shop).goods, { name, language, upi, sample, settings, book, day } = shop;
    return {
      name, kind: shop.kind, language, upi, sample, settings, book, ...(!sample && { code: shopCode(id), pin: rooms.hasPin(id), was: shop.was, helpers: rooms.aides(id), fingers: rooms.fingers(id).length }), edits: rooms.edits(id).slice(-60), goods: shop.goods.map(({ id: g, unit, price, stock, floor = 0, cost, margin, names }) => ({ id: g, unit, price, stock, floor, names, ...(cost && { cost }), ...(margin !== undefined && { margin }) })),
      day: { date: day.date, bills: day.bills.map((b) => ({ no: b.no, at: b.at, total: b.total, off: b.off, how: b.how, name: b.name, ...(b.part && { part: b.part }), lines: b.lines.map((l) => ({ ...l, from: undefined, names: goods.get(l.good)?.names ?? { en: l.good }, said: l.from.map((n) => said.get(n)).filter(Boolean) })) })) },
      health: Object.fromEntries(Object.entries(state?.view.parts ?? {}).map(([part, p]) => [part, p.state])),
    };
  }

  /** What somebody who helps may see: the goods with their prices. No sales, no accounts, and not what the owner has paid. */
  function shelf(id) { const { name, kind, language, settings, goods, day } = rooms.look(id); return { helper: true, name, kind, language, code: shopCode(id), sample: false, settings: { trust: Boolean(settings.trust) }, goods: goods.map(({ id: g, unit, price, stock, names }) => ({ id: g, unit, price, stock, names })), day: { date: day.date, bills: [] }, book: {}, health: {} }; }
  const aloud = (id, shop, plan) => { const l = tongues.get(id) ?? shop.language; rooms.speak(id, say(plan, l), l, named(plan)); };
  /** After "he gave the money": if nobody objects, the bill is closed. The server watches the clock, so it also works when the page is gone. */
  function watch(id, shop) {
    const { closing } = shop, name = `${id} ${closing?.n}`; if (!closing || watched.has(name)) return;
    const later = (ms, what) => { watched.add(name); setTimeout(() => { watched.delete(name); what().catch(console.error); }, ms); }, same = (now) => now?.closing?.n === closing.n;
    if (closing.until === 'money' && (closing.part?.how ?? closing.how) !== 'phone') return; if (closing.until === 'money') later(LATE, async () => { const now = rooms.look(id); if (same(now)) aloud(id, now, { act: 'late', sum: closing.part?.rupees ?? due(now) }); });
    else if (shop.settings.check === 'moment') later(MOMENT, async () => { const { after, entry } = await rooms.write(id, (now) => (same(now) ? { by: 'beram', facts: [{ do: 'confirm' }] } : null)); if (entry) { show(id, after); aloud(id, after, { act: 'thanks' }); } });
  }
  /** Writes facts, then Beram's own answer to them. -> { after, plan } */
  async function write(id, make) {
    const { after, entry, reply, saved } = await rooms.write(id, make, answer);
    if (entry) { show(id, after); watch(id, after); }
    return { after, plan: reply?.plan ?? null, saved };
  }

  /** A new product gets its names in the other languages, while the talk goes on. If nobody can say them now, then later. */
  async function christen(id, g, service, tries = 0) {
    const [[own, said]] = Object.entries(g.names), found = await names(said, service, own).catch((e) => { if (tries < 4) setTimeout(() => christen(id, g, service, tries + 1).catch(console.error), 5000 * 6 ** tries).unref?.(); else console.error(e.message); return null; }); if (!found || !rooms.look(id)) return;
    const { names: all, also } = found;
    const { after, entry } = await rooms.write(id, (now) => { const it = now.goods.find((x) => x.id === g.id); return it && Object.keys(all).length ? { by: 'beram', facts: [{ do: 'good', value: { ...it, names: { ...all, [own]: said }, also: [...new Set([...(it.also ?? []), ...(all[own] && all[own] !== said ? [all[own]] : []), ...also])] } }] } : null; });
    if (entry) show(id, after);
  }

  return {
    view, books, shelf,
    /** A sentence. office: it was said on the owner's page, far from the customers. -> { text, language, own } to be spoken, or null. own: a name is in it */
    async sentence(id, text, { by = null, k = null, before = [], shop, service = null, office = false, hand = null }) {
      text = typed(text, shop.language); const boss = office || by === 'owner', asked = questions(text, shop), secret = !boss && shop.settings.answers === 'always' && asked.some((f) => SECRET.has(f.about)), books = boss || (shop.sample && asked.some((f) => SECRET.has(f.about) || ['low', 'cost'].includes(f.about))) ? asked : secret ? [{ do: 'private' }] : [], meant = books.length ? { facts: books, strange: [], lang: null } : await think(text, shop, { service, by, before }); if (boss && !meant.facts.length && service?.mind && ASKS.test(text)) meant.facts = await wanted(text, shop, service); if (office) meant.facts = meant.facts.filter((f) => !(f.do === 'price' && meant.facts.some((w) => ['want', 'more'].includes(w.do) && w.good === f.good))).map((f) => { // nobody buys here: "thirty kilos of potatoes, eighteen a kilo" has come, even if the noise has swallowed that word
        const paid = ['want', 'more'].includes(f.do) && meant.facts.find((p) => p.do === 'price' && p.good === f.good); return paid ? { do: 'stock', good: f.good, qty: f.qty, cost: paid.rupees } : f; }).map((f) => (f.do === 'price' ? { do: 'tag', good: f.good, rupees: f.rupees } : ['want', 'more'].includes(f.do) ? { do: 'stock', good: f.good, qty: f.qty } : f));
      const language = spoken(text, shelfOf(shop), meant.lang) ?? shop.tongue ?? shop.language;
      tongues.set(id, language);
      const { after, plan, saved } = await write(id, (now) => ({ said: text, by, ...(hand && { hand }), ...(k && { k }), facts: office ? meant.facts : strict(now, by === 'owner' && hand ? meant.facts.map((f) => (['paid', 'book', 'part'].includes(f.do) ? { ...f, sure: true } : f)) : meant.facts, by), ...(meant.strange.length && { strange: meant.strange }) }));
      if (service && after.goods.length > shop.goods.length) christen(id, after.goods.at(-1), service).catch(console.error);
      const did = meant.facts.some((f) => !f.nod);
      const adds = meant.facts.every((f) => ['want', 'more', 'worth'].includes(f.do)) ? meant.facts.length : 0, missing = after.settings.answers === 'always' ? meant.strange : [];
      if (!plan) return { text: null, language, did, saved, adds, missing };
      const turn = (turns.get(id) ?? 0) + 1; turns.set(id, turn);
      const large = !office && meant.facts.length === 1 && meant.facts[0].do === 'tell' ? figure(plan, by === 'owner' ? after.language : language) : null;
      return { text: say(plan, plan.act === 'check' || by === 'owner' ? after.language : language, turn), language, own: named(plan), did, saved, adds, missing, ...(large && { large }) };
    },
    /** A button, or the owner's page. */
    async press(id, facts, { by = null, k = null, service = null, proved = false, hand = null } = {}) {
      const had = new Set(rooms.look(id)?.goods.map((g) => g.id)), { after, plan, saved } = await write(id, () => ({ by, ...(hand && { hand }), ...(k && { k }), facts, proved }));
      if (service && facts.some((f) => f.do === 'new')) (async () => { for (const g of after.goods.filter((x) => !had.has(x.id))) await christen(id, g, service); })().catch(console.error);
      return { text: plan && say(plan, after.language), language: after.language, own: named(plan), plan, saved };
    },
    /** Said at the box, in the language of the customer who stands there. */
    aloud: (id, plan) => aloud(id, rooms.look(id), plan),
    /** The shop has just opened under its own name. */
    open: (id) => { show(id, rooms.look(id)); },
    /** The server was away: a bill that was about to close still does. */
    wake: (id) => { const shop = rooms.look(id); if (shop) watch(id, shop); },

    /** The owner's phone reports money: { rupees, ref } */
    async money(id, notice) { const { after, plan } = await write(id, () => ({ by: 'phone', facts: [{ do: 'money', rupees: notice.rupees, ...(notice.ref && { ref: notice.ref }) }] })); if (plan) aloud(id, after, plan); return after; },

    /** Is the sentence over? In most Indian languages the verb comes last; before it people think, and count up what they need. */
    pace(shop, text) {
      const list = pieces(split(text).words, shelfOf(shop).index), end = list.findLast((p) => p.k !== 'known' || p.is?.size), signs = end?.is ?? new Set(), kinds = end?.kinds ?? new Set();
      if (['want', 'give', 'ask', 'offer', 'code', 'total', 'yes', 'cannot', 'enough', 'undo', 'came', 'out', 'print'].some((s) => signs.has(s)) || ['gave', 'landed', 'sent', 'alone'].some((k) => kinds.has(k))) return 'done';
      return ['amount', 'number', 'good', 'each', 'unknown'].includes(end?.k) ? 'open' : null;
    },

    /**
     * While somebody still speaks: what the rules are already sure of. The last word may be half a word, and after a
     * number more may come ("two … hundred grams"). Nothing is written. -> { view } or null
     */
    maybe(shop, text) {
      const words = text.split(/\s+/);
      for (const part of [text, words.slice(0, -1).join(' ')]) {
        if (!part) continue;
        const list = pieces(split(part).words, shelfOf(shop).index), rules = understand(shop, part);
        if (['number', 'loose'].includes(list.at(-1)?.k) || rules.share < 1 || !rules.sure || paid(part, shop)) continue;
        const facts = rules.facts.filter((f) => ['want', 'more', 'only', 'worth', 'price', 'ask'].includes(f.do)); if (!facts.length) continue; // no payment code yet: "that's all" is also said while people only explain something
        const then = view(apply(shop, { n: shop.n + 0.5, at: 0, facts })), now = new Map(shop.bill.lines.map((l) => [l.good, l]));
        for (const l of then.bill.lines) { const old = now.get(l.good); if (!old || old.qty !== l.qty || old.price !== l.price) l.pencil = true; }
        return { view: then };
      }
      return null;
    },
  };
}
