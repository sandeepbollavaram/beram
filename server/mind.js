// What did that mean? The rules read every sentence first, and when they know every word of it, nobody else is asked.
// People also say things like "he will pay tomorrow, put it down as Lakshmi". For those there is a language model. It may
// only choose from a list of facts, and then it is checked: a number, a name or a product that was not said is thrown away.

import { part } from '../core/part.js';
import { paid, unpaid } from '../core/money.js';
import { distance, goodAt, LANGUAGES, meanings } from '../core/lexicon.js';
import { alphabet, loose, sound } from '../core/letters.js';
import { typed } from '../core/typed.js';
import { inUnit, pieces, split } from '../core/hear.js';
import { bargaining, buying, moment, shelfOf, tidy, understand } from '../core/shop.js';

const RULES = `You are the ears of a small Indian shop. SAID was just spoken at the counter and written down by a speech recognizer: words can be misspelled, letters can belong to another language, two or three people can speak in one line. Say what it does to the shop. Answer with JSON only, on one line: {"lang":"te","do":[]}
lang: the language that was really spoken: ${Object.values(LANGUAGES).map((l) => `${l.code} (${l.english})`).join(', ')}.
do: what happens, in the order it was said, only from this list. Most talk is about something else: family, weather, bags, change, whether the goods are fresh or rotten, waiting a minute. That is []. Never add a step that was not said.
{"do":"want","good":G,"qty":N,"unit":U} the customer takes it, it goes on the bill. "more" instead of "want": so much on top of it. "only": just so much in the end
{"do":"worth","good":G,"rupees":N} goods for a sum of money
{"do":"drop","good":G} not wanted after all
{"do":"ask","good":G} what does it cost?
{"do":"price","good":G,"rupees":N,"by":"customer" or "shop"} who asks for that price, or names it
{"do":"cheaper","good":G} the CUSTOMER finds it too expensive, wants it for less
{"do":"yes"} agrees to the last price, also grumbling. {"do":"refuse"} the SHOP does not go down: it does not pay, I lose money. {"do":"no"} does not want it, goes away, or wants nothing else
{"do":"code"} that is all, how much is it, show the QR code, where is the scanner; also "I will pay by phone"
{"do":"paid","how":"cash" or "phone"} the money of this bill has been given or has arrived. A promise is not paid
{"do":"book","name":P} this bill goes on credit, into the account book. Without "name" if none was said
{"do":"person","name":P} a name for the account book, or the right name for the last entry
{"do":"back","name":P,"rupees":N} P pays old debts
{"do":"stock","good":G,"qty":N,"unit":U,"rupees":N} only when goods were delivered to the shop, never what a customer takes; the owner adds them, also a product that is not in GOODS yet. "rupees" is the new price, if said
{"do":"tag","good":G,"rupees":N} the owner sets the price for everybody, from today or from tomorrow. {"do":"floor","good":G,"rupees":N} never below that price
{"do":"out","good":G} nothing left of it
{"do":"undo"} that was wrong, take it back. {"do":"next"} a new customer. {"do":"print"} print the bill
{"do":"tell","about":"today" or "stock" or "book","good":G,"name":P} the owner asks for these figures: today's sales, what is left, how much P owes. Not for "nobody comes today"
G: a word from GOODS. If the product is not in GOODS, copy its words from SAID, letter by letter. Leave it out if none is named.
P: a person's own name without endings (రమణకి is రమణ, सुनीता को is सुनीता). Never he, she, madam, brother, customer.
N: only numbers that were said. U: kg g litre ml piece dozen bunch packet.
If the shop has just asked for a name, SAID is that name: {"do":"book","name":P}.
Examples:
talking about potato, last price 30 / నష్టం వస్తుందండీ ఆ రేటుకి -> [{"do":"refuse"}]
talking about potato, last price 30 / बाज़ार में तो पच्चीस का मिलता है -> [{"do":"price","good":"potato","rupees":25,"by":"customer"}]
on the bill: potato 1 at 30 / ఆలూ బదులు క్యాబేజీ కిలో పెట్టు -> [{"do":"drop","good":"potato"},{"do":"want","good":"cabbage","qty":1,"unit":"kg"}]
on the bill: potato 1 at 30 / ये तो गले हुए हैं, बदल दो -> []
on the bill: potato 1 at 30 / பை இருக்கா? பையன் வர அஞ்சு நிமிஷம் ஆகும் -> []
on the bill: potato 1 at 30 / ஆலூ இன்னும் அரை கிலோ சேத்துக்கோ -> [{"do":"more","good":"potato","qty":0.5,"unit":"kg"}]
talking about potato, last price 28 / அந்த விலைக்கு வராதுங்க -> [{"do":"refuse"}]
talking about potato, last price 28 / मंडी में ही इकतीस की पड़ी है -> [{"do":"refuse"}]
nobody is buying / రేపటికి క్యాబేజీ ముప్పై చేద్దాం -> [{"do":"tag","good":"cabbage","rupees":30}]
nobody is buying / ఇవాళ అమ్మకం ఎలా ఉంది, లెక్క ఎంత? -> [{"do":"tell","about":"today"}]
nobody is buying / रमा पर कितना बाकी है? -> [{"do":"tell","about":"book","name":"रमा"}]
talking about potato, last price 28 / अब क्या दुकान ही बेच दूँ? -> [{"do":"refuse"}]
nobody is buying / இன்னைக்கு எத்தனை பேர் வாங்கினாங்க? -> [{"do":"tell","about":"today"}]
the code is shown / अगले हफ़्ते दूँगा, रहीम के नाम पर -> [{"do":"book","name":"रहीम"}]`;
const BUYING = new Set(['topic', 'want', 'more', 'only', 'worth', 'drop', 'ask', 'price', 'cheaper', 'yes', 'refuse', 'no', 'code', 'round', 'which']);
const LATELY = new Set('సాయంత్రం రేపు ఎల్లుండి పొద్దున నెలాఖరు शाम सुबह रात कल परसों சாயங்காலம் நாளைக்கு காலையில evening morning tomorrow tonight'.split(' ')); // कल is tomorrow, but கலா is a name
const NOBODY = new Set('అతను ఆమె ఆయన ఆవిడ వాడు వాళ్ళు నేను నాకు మీరు మేడం సార్ అన్న అన్నా అక్క అక్కా అమ్మ అమ్మా కస్టమర్ ఓనర్ పేరు ఖాతా వो वह उसका उसके उनका मैं मेरा आप मैडम सर भाई भैया दीदी ग्राहक नाम खाता அவர் அவரு அவன் அவள் நான் சார் அண்ணா அக்கா பேரு கணக்கு he she him her they it i me my you sir madam brother sister customer owner name khata account'.split(' ').map((w) => loose(sound(w))));
const letters = (text) => split(text).words.map((w) => loose(sound(w.text)).replace(/m$/, 'n')).join(''), // సలీం is सलीम
   bones = (text) => letters(text).replace(/[aeiou]/g, ''); // English writes vowels as it likes: fruit, ఫ్రూట్

/** The question for the model: the shop at this moment, in a few words. */
export function question(text, shop, { by = null, before = [] } = {}) {
  const goods = shelfOf(shop).goods, english = (id) => goods.get(id)?.names.en ?? id, { bill, topic, talk } = shop;
  const lines = bill.lines.map((l) => `${english(l.good)} ${l.qty} at ${l.price}`).join(', ');
  const now = [
    shop.asked === 'name' && 'the shop has just asked for a name', bill.status === 'paid' ? 'the last bill is closed' : lines ? `on the bill: ${lines}` : 'nobody is buying',
    bill.status === 'paying' && 'the code is shown', topic && `talking about ${english(topic)}${talk[topic]?.offers.length ? `, last price ${talk[topic].offers.at(-1)}` : ''}`, by && `the ${by} speaks`,
  ].filter(Boolean).join('; ');
  const people = Object.keys(shop.book).slice(0, 30);
  return [{ role: 'system', content: RULES }, { role: 'user', content: `GOODS: ${shop.goods.slice(0, 60).map((g) => g.names.en ?? Object.values(g.names)[0]).join(', ')}\n${people.length ? `ACCOUNT BOOK: ${people.join(', ')}\n` : ''}NOW: ${now}\n${before.length ? `BEFORE: ${before.slice(-2).join(' / ')}\n` : ''}SAID: ${text}` }];
}

/** The model likes to answer in Latin letters. -> the words as they were said */
function asSaid(called, text) {
  if (alphabet(called) === alphabet(text)) return called;
  const key = letters(called), frame = bones(called), spoken = split(text).words.map((w) => w.text), close = (w) => { const l = letters(w); return l.length > 1 && (key.includes(l) || (l.startsWith(key.slice(0, 3)) && l.includes(key))); }, alike = (w) => letters(w).length > 1 && bones(w).length > 1 && frame.includes(bones(w));
  const surely = spoken.filter(close); return (surely.length && letters(surely.join('')).length >= key.length - 1 ? surely : spoken.filter((w) => close(w) || alike(w))).join(' ') || called;
}
/** A name that was really said, without pronouns. The spelling of the account book wins. */
export function person(name, text, shop) {
  const words = String(name ?? '').replace(/['’]s\b/g, '').split(/\s+/).filter((w) => w && !NOBODY.has(loose(sound(w))) && !LATELY.has(w)).slice(0, 3), called = words.join(' '), key = letters(called), all = letters(text);
  if (key.length < 2 || !(all.includes(key) || (key.length > 4 && all.includes(key.slice(0, -1))))) return null;
  const book = Object.keys(shop.book), close = book.filter((p) => Math.max(letters(p).length, key.length) > 4 && distance(letters(p), key, 1) <= 1), old = book.find((p) => letters(p) === key) ?? (close.length === 1 ? close[0] : undefined); // Irfan, heard as Iffan
  return old ?? asSaid(called, text);
}

/** The model's answer -> facts in which everything was said, or null if it is no answer. */
export function check(answer, text, shop) {
  const from = String(answer).indexOf('{'), to = String(answer).lastIndexOf('}'); let raw;
  try { raw = JSON.parse(String(answer).slice(from, to + 1)); } catch { return null; }
  if (!Array.isArray(raw?.do)) return null;
  const shelf = shelfOf(shop), list = pieces(split(text).words, shelf.index), numbers = list.flatMap((p) => [p.v, p.qty]).filter((n) => n > 0), all = letters(text);
  const said = (n) => Number(n) > 0 && numbers.some((x) => Math.abs(x - Number(n)) < 1e-6);
  const goodOf = (g) => {
    if (!g) return { good: shop.topic ?? undefined, silent: true, unnamed: true };
    const words = String(g).trim().split(/\s+/), id = shop.goods.find((x) => x.id === g)?.id ?? goodAt(words, 0, shelf.index)?.ids[0], named = list.some((p) => p.k === 'good' && p.ids.includes(id));
    if (id && (named || id === shop.topic || shop.bill.lines.some((l) => l.good === id))) return { good: id, unnamed: !named };
    return (letters(String(g)).length > 2 && all.includes(letters(String(g)))) || (bones(String(g)).length > 2 && bones(text).includes(bones(String(g)))) ? { stranger: String(g) } : { wrong: true };
  };
  const facts = [], lost = [], strange = [], is = (...signs) => list.some((p) => signs.some((s) => p.is?.has(s)));
  const beside = (n) => list.some((p, i) => p.k === 'unknown' && (numbers.length ? [list[i - 1], list[i + 1]].some((x) => (['number', 'loose'].includes(x?.k) || (x?.k === 'amount' && !x.unit)) && (x.v ?? x.qty) === n) : n === 1)); // "two agarbatti": the two belongs to a thing we do not know
  const priced = (g, n, by) => { const now = moment(shop).price(g.good), first = shelf.goods.get(g.good)?.price ?? now; return !g.unnamed || numbers.some((q) => q > 1 && q !== n && n / q <= now) || (by === 'customer' ? n <= now : n <= Math.max(first, now) || is('set', 'cost', 'day', 'cannot', 'no')); }; // nobody offers more than is asked
  for (const f of raw.do.slice(0, 10)) {
    const g = goodOf(f?.good), rupees = Number(f?.rupees), name = f?.name && person(f.name, text, shop), kind = f?.do;
    const keep = (more = {}) => facts.push({ do: kind, ...more }), miss = () => lost.push(kind);
    const amount = () => { const n = Number(f.qty), good = shelf.goods.get(g.good); if (!list.some((p) => p.k === 'good' && p.ids.includes(g.good)) && list.some((p) => p.k === 'good') && !said(n)) return null; /* another product was named */ const one = !numbers.length && (list.some((p) => p.k === 'each') || (good && !['kg', 'litre'].includes(good.unit) && !is('some'))); if (kind !== 'stock' && !said(n) && !(one && (n === 1 || f.qty === undefined))) return n > 1 ? null : 0; /* nobody has said how much: Beram asks */ if (f.qty === undefined) return 1; return n > 0 && (said(n) || (n === 1 && !numbers.length) || (n === 1 && list.some((p) => p.k === 'each'))) ? Math.round(inUnit(good, n, f.unit) * 1000) / 1000 : null; };
    if (g.stranger && ['want', 'more', 'ask', 'price', 'worth'].includes(kind)) { strange.push(g.stranger); continue; }
    if (g.stranger && ['stock', 'tag'].includes(kind)) { // the owner has something new
      const qty = kind === 'stock' && said(f.qty) ? Number(f.qty) : null, fact = tidy({ do: 'new', name: asSaid(g.stranger, text), ...(qty && { qty, unit: f.unit ?? 'kg' }), ...(said(rupees) && { rupees }) });
      if (fact && (qty || fact.rupees)) facts.push(fact); else miss(); continue;
    }
    if (kind === 'undo' && !is('undo', 'no', 'cannot', 'instead', 'only', 'stays')) continue;
    if (g.unnamed && ((kind === 'drop' && !is('no', 'less', 'enough', 'instead', 'cannot', 'undo')) || (['want', 'more', 'only'].includes(kind) && beside(Number(f.qty ?? 1))) || (kind === 'price' && (shop.bill.status === 'paying' || !priced(g, rupees, f.by))))) continue; // the bill only moves when somebody has said what for
    if (['want', 'more', 'only', 'stock'].includes(kind)) { const qty = g.good && !g.wrong && (kind !== 'stock' || !g.silent) ? amount() : null; if (qty === 0) facts.push({ do: 'topic', good: g.good, much: true }); else if (qty) keep({ good: g.good, qty, ...(kind === 'stock' && said(rupees) && { rupees }) }); else miss(); } else if (['price', 'worth', 'tag', 'floor'].includes(kind)) { if (g.good && !g.wrong && said(rupees)) keep({ good: g.good, rupees, ...(kind === 'price' && { by: f.by === 'customer' ? 'customer' : 'shop' }) }); else miss(); } else if (['drop', 'ask', 'out'].includes(kind)) { if (g.good && !g.wrong) keep({ good: g.good }); else if (kind === 'drop') facts.push({ do: 'no' }); else miss(); } else if (kind === 'cheaper') keep(g.good && !g.wrong ? { good: g.good } : {});
    else if (['yes', 'refuse', 'no', 'code', 'undo', 'next', 'print'].includes(kind)) keep();
    else if (kind === 'paid') keep({ how: f.how === 'phone' ? 'phone' : f.how === 'cash' ? 'cash' : shop.bill.way ?? 'cash' });
    else if (kind === 'book') keep(name ? { name } : {});
    else if (kind === 'person') { if (name) keep({ name }); else miss(); } else if (kind === 'back') { if (name && said(rupees)) keep({ name, rupees }); else miss(); } else if (kind === 'tell' && ['today', 'stock', 'book'].includes(f.about) && !(f.about === 'book' && f.name && !name)) keep({ about: f.about, ...(g.good && !g.silent && !g.wrong && { good: g.good }), ...(name && { name }) }); else miss();
  }
  return { lang: Object.hasOwn(LANGUAGES, raw.lang) ? raw.lang : null, facts, lost, strange, used: raw.do.flatMap((f) => [Number(f?.rupees), Number(f?.qty)]).filter((n) => n > 0) };
}
/** How many of the products and numbers that were said does this answer leave out? */
function overlooked({ facts, strange, lost, used: seen = [] }, text, shop) {
  if (facts.length === 1 && ['yes', 'no', 'code', 'paid', 'undo', 'next', 'tell'].includes(facts[0].do) && !lost.length) return 0;
  const list = pieces(split(text).words, shelfOf(shop).index), used = new Set([...seen, ...facts.flatMap((f) => [f.good, f.qty, f.rupees])]), numbers = list.map((p) => (p.k === 'amount' ? p.qty : p.k === 'number' || p.k === 'price' ? p.v : null)).filter((n) => n > 0);
  const goods = list.filter((p) => p.k === 'good' && p.id && !used.has(p.id)).length, counts = numbers.filter((n) => !used.has(n) && !facts.some((f) => f.qty && [n / 1000, n * 12, n / 12].some((x) => Math.abs(x - f.qty) < 1e-6))).length;
  return strange.length ? 0 : goods + counts + lost.length;
}
const LATER = /(స్తా|డతా|ుతా|ంటా)(ను|ం|ము|నండి|డు|రు)?(?=[\s.,!?]|$)|(ूँगा|ूंगा|ूँगी|ूंगी)|(றேன்|ரேன்)(?=[\s.,!?]|$)|\b(will|going to|let me)\b/iu; // "I will pay"

const THING = `Somebody stands in a small Indian shop and says SAID. It was written down by a speech recognizer. Do they want to BUY something, a product that some shop sells (food, soap, clothes, a phone, anything)? Answer with JSON only: {"thing":T}, T being the product, copied letter by letter from SAID, without its number.
Everything else is {"thing":null}: wanting to go, sit, talk, see somebody, be helped or be let past; asking for a bag, water, change, the bill, a hand, or something of one's own; what is said to a child, to a friend or into a phone.
నాకు ఒక గొడుగు కావాలి -> {"thing":"గొడుగు"}
थोड़ा पनीर देना -> {"thing":"पनीर"}
I want to buy a chair -> {"thing":"chair"}
அந்த பையை இங்க குடு -> {"thing":null}
मुझे स्टेशन जाना है -> {"thing":null}`;
/** "I want ...", and a word that nobody knows. */
const wishful = (rules, text, shop) => shop.settings.answers === 'always' && !shop.asked && !rules.goods.length && ['want', 'offer'].some((s) => rules.say.has(s)) && rules.share < 1 && split(text).words.length <= 9;
/** What do they want that this shop does not have? Asked by itself, and only when nobody has understood anything: the big question must not get longer for it. */
async function thing(text, service) {
  const r = await service.mind([{ role: 'system', content: THING }, { role: 'user', content: `SAID: ${text}` }], { most: 40 }).catch(() => null); if (!r) return null;
  let name = null; try { name = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1)).thing; } catch { /* no answer */ }
  return { rupees: r.rupees, name: typeof name === 'string' && letters(name).length > 1 && letters(text).includes(letters(name)) && name.length < 40 ? name.trim() : null };
}

/** -> { facts, strange, by: 'rules' | 'model' | 'nobody', lang, rupees } */
export async function think(text, shop, { service = null, by = null, before = [] } = {}) {
  text = typed(text, shop.language); // "do kilo pyaz dena"
  const known = Object.keys(shop.book).find((p) => letters(p).length > 1 && letters(text).includes(letters(p)));
  const money = !known && paid(text, shop); if (money) return { facts: [money], strange: [], by: 'rules', lang: null, rupees: 0 };
  const half = shop.asked === 'name' ? null : part(text, shop); if (half) return { facts: [half], strange: [], by: 'rules', lang: null, rupees: 0 }; // "sixty by UPI, the rest on Ramesh's account"
  if (!known && unpaid(text, shop)) return { facts: shop.closing ? [{ do: 'stop' }] : [], strange: [], by: 'rules', lang: null, rupees: 0 };
  const rules = understand(shop, text), simple = rules.facts.length > 0 && rules.facts.every((f) => BUYING.has(f.do)), own = (facts) => ({ facts, strange: rules.strange, by: facts.length ? 'rules' : 'nobody', lang: null, rupees: 0 });
  if (rules.intake || rules.facts.some((f) => f.do === 'sacks') || (shop.asked === 'sacks' && rules.sure && rules.facts[0]?.do === 'stock')) return own(rules.facts); // every number has found its place: amount, cost, margin
  const onto = rules.facts.at(-1)?.do === 'book' && rules.facts.at(-1).name && rules.facts.length > 1 && rules.facts.slice(0, -1).every((f) => f.do === 'want' && f.qty > 0) && !rules.strange.length && person(rules.facts.at(-1).name, text, shop); if (onto) return own([...rules.facts.slice(0, -1), { do: 'book', name: onto }]); // "two kilos of potatoes on Sita's account": the model takes that for goods that have come
  if (rules.nothing || rules.facts[0]?.nod) return own(rules.facts); // "oh", "aa": nobody has to think about that
  if (shop.asked === 'name' && rules.sure && rules.share === 1 && rules.facts.length && rules.facts.every((f) => ['want', 'more', 'only', 'drop'].includes(f.do) && (f.qty > 0 || f.do === 'drop'))) return own(rules.facts); // "one kilo of potatoes" is nobody's name
  if (shop.asked !== 'name' && rules.sure && rules.share === 1 && (simple || (rules.facts.length > 0 && rules.facts.every((f) => ['floor', 'tag', 'out', 'stock', 'tell', 'fetch'].includes(f.do))))) return own(rules.facts); // every word is known
  if (shop.asked === 'name') { // Beram has asked for a name: what is left without "madam" and "my mother's name is"
    const { words } = split(text), left = words.filter((w) => meanings(w.text, shop.language).every((m) => m.guess) && !NOBODY.has(loose(sound(w.text)))); const name = left.length && left.length <= 3 && words.length <= 4 && left.every((w, i) => !i || !w.cut) && person(left.map((w) => w.text).join(' '), text, shop); if (name) return own([{ do: 'book', name }]);
  }
  if (shop.asked === 'price' && rules.sure && rules.facts[0]?.do === 'tag') return own(rules.facts);

  const asked = question(text, shop, { by, before }), ask = (second) => service.mind(asked, { second }).then((said) => ({ said, told: check(said.text, text, shop) }), () => ({}));
  let { said, told } = service ? await ask(false) : {};
  if (told) { // a product or an amount that nobody has used: a second opinion
    const open = overlooked(told, text, shop); if (open) { const other = await ask(true); if (other.told && overlooked(other.told, text, shop) < open) { other.said.rupees += said.rupees; ({ said, told } = other); } }
  }
  if (!told) { // the rules alone, more carefully
    if (shop.asked === 'name') { const name = person(split(text).words.filter((w) => meanings(w.text, shop.language).every((m) => m.guess)).map((w) => w.text).join(' '), text, shop); if (name) return own([{ do: 'book', name }]); }
    const book = rules.facts.find((f) => f.do === 'book'); if (book) return own([...rules.facts.filter((f) => f.do === 'want' && f.qty > 0), { do: 'book', ...(person(book.name, text, shop) && { name: person(book.name, text, shop) }) }]);
    return own((rules.sure && rules.share >= 0.6) || (rules.listed && simple) ? rules.facts : []);
  }
  if (!told.facts.length && !told.strange.length && by !== 'owner' && wishful(rules, text, shop)) { const r = await thing(text, service); if (r) { said.rupees += r.rupees; if (r.name) told.strange = [r.name]; } }
  const model = (facts) => ({ facts, strange: told.strange, by: facts.length ? 'model' : 'nobody', lang: told.lang, rupees: said.rupees });
  let facts = told.facts.map((f) => (f.do === 'paid' && LATER.test(text) ? { do: 'code' } : f.do === 'person' && shop.asked === 'name' ? { ...f, do: 'book' } : f));
  if (rules.listed && simple) { facts = facts.map((f) => { const heard = rules.facts.find((r) => r.good === f.good && r.do === f.do && r.qty > 0); return heard ? { ...f, qty: heard.qty } : f; }); if (!told.strange.length && facts.every((f) => rules.facts.some((r) => r.good === f.good))) told.strange = rules.strange; } // the amount of something that we do not have belongs to nothing else
  if (facts.some((f) => f.do === 'person')) facts = facts.filter((f) => f.do !== 'undo'); // "no, the name is Kiran"
  const who = facts.find((f) => f.do === 'person'), open = facts.findIndex((f) => f.do === 'book' && !f.name); if (who && open >= 0) facts = facts.filter((f) => f !== who).map((f) => (f.do === 'book' && !f.name ? { ...f, name: who.name } : f)); // "into the book, the name is Salim"
  if ((buying(shop) || facts.some((f) => f.do === 'book')) && by !== 'owner' && !rules.say.has('came')) facts = facts.map((f) => (f.do === 'stock' ? { do: 'want', good: f.good, qty: f.qty } : f)); // in the middle of a sale nobody delivers
  if (!shop.bill.lines.length && !shop.topic) facts = facts.map((f) => (f.do === 'stock' && f.qty === f.rupees ? { do: 'tag', good: f.good, rupees: f.rupees } : f)); // one number cannot be both
  if (!rules.say.has('set')) facts = facts.map((f) => { // the model says "rupees" for whatever was named beside a delivery: that was paid, and it may be the price of all
    if (f.do !== 'stock' || !f.rupees || !(f.qty > 0)) return f; const { rupees, ...rest } = f, now = shop.goods.find((g) => g.id === f.good)?.price, all = rupees / f.qty; return { ...rest, cost: Math.round((now > 0 && Math.abs(Math.log(all / now)) < Math.abs(Math.log(rupees / now)) ? all : rupees) * 100) / 100 };
  });
  if (rules.say.has('sack') && !rules.numbers.some((n) => n >= 5 && facts.some((f) => f.qty === n))) facts = facts.filter((f) => f.do !== 'stock'); // sacks are no kilos, whatever the model makes of them
  const sum = rules.facts.find((f) => f.do === 'round'); if (sum && (facts.some((f) => f.do === 'price' && f.rupees === sum.rupees) || (!rules.kinds.has('gave') && facts.length && facts.every((f) => ['paid', 'code', 'tell'].includes(f.do))))) facts = [sum];
  const normal = (id) => shop.goods.find((g) => g.id === id)?.price, odd = (f, qty = 1) => Math.abs(Math.log(f.rupees / qty / normal(f.good))) > 1.4, silly = (f) => f.do === 'price' && normal(f.good) > 0 && odd(f) && !facts.some((w) => w.good === f.good && w.qty > 1 && !odd(f, w.qty)); // four times the price: that was about something else
  facts = facts.filter((f) => !silly(f)).map((f) => (f.do === 'floor' && shop.talk[f.good]?.open ? { do: 'price', good: f.good, rupees: f.rupees, by: 'shop' } : f.do === 'more' && !shop.bill.lines.some((l) => l.good === f.good) ? { ...f, do: 'want' } : f));
  if (rules.facts.length === 1 && rules.facts[0].do === 'code' && rules.say.has('total') && !rules.goods.length) facts = facts.map((f) => (f.do === 'ask' ? { do: 'code' } : f)); // "and how much is it by now?"
  if (facts.some((f) => f.do === 'price')) facts = facts.filter((f) => f.do !== 'cheaper' && f.do !== 'refuse').map((f) => (f.do === 'price' && rules.say.has('cannot') ? { ...f, by: 'shop' } : f)); // "no, thirty-eight" is the shop
  if (facts.some((f) => f.do === 'book') && facts.some((f) => f.do === 'want')) facts = [...facts.filter((f) => f.do !== 'book'), ...facts.filter((f) => f.do === 'book')]; // first the goods, then whose they are
  if (facts.some((f) => f.do === 'book' && f.name)) facts = facts.filter((f) => f.do !== 'person' && !(f.do === 'book' && !f.name));
  if (rules.kinds.has('pending') || rules.say.has('cannot')) facts = facts.filter((f) => f.do !== 'paid'); // "it has not come yet"
  for (const p of facts.filter((f) => f.do === 'price' && !f.sum)) { const w = facts.find((f) => f.good === p.good && f.qty > 1), normal = shop.goods.find((g) => g.id === p.good)?.price; if (w && normal && Math.abs(Math.log(p.rupees / w.qty / normal)) + 0.12 < Math.abs(Math.log(p.rupees / normal))) p.rupees /= w.qty; } // "three kilos for a hundred"
  if (rules.facts.length === 1 && rules.facts[0].do === 'no') facts = facts.map((f) => (f.do === 'refuse' ? { do: 'no' } : f)); // వద్దు is what a customer says
  if (!shop.talk[shop.topic]?.open && !shop.bill.ask) facts = facts.map((f) => (f.do === 'refuse' ? { do: 'cheaper', ...(shop.topic && { good: shop.topic }) } : f)); // the shop cannot refuse what nobody has asked for
  if (facts.some((f) => f.do === 'floor')) facts = facts.filter((f) => f.do !== 'tag' || !facts.some((x) => x.do === 'floor' && x.good === f.good && x.rupees === f.rupees));
  if (rules.facts.length === 1 && ['tag', 'refuse'].includes(rules.facts[0].do) && ['set', 'do', 'cost'].some((s) => rules.say.has(s))) facts = rules.facts;
  for (const p of facts.filter((f) => f.do === 'price')) if (facts.some((f) => f.do === 'price' && f !== p && f.good === p.good) && p.rupees === (shop.talk[p.good]?.offers.at(-1) ?? normal(p.good))) facts = facts.filter((f) => f !== p); // "forty? Won't you give it for thirty?"
  facts = facts.filter((f) => !(f.do === 'tag' && facts.some((x) => x.do === 'price' && x.good === f.good && x.rupees === f.rupees))).map((f) => (f.do === 'price' && rules.say.has('away') ? { ...f, by: 'shop' } : f)).map((f) => (f.do === 'price' && rules.say.has('cannot') && !rules.say.has('over') && !rules.say.has('stays') && !/\?\s*$/.test(text) && f.rupees <= moment(shop).theirs(f.good) ? { do: 'refuse' } : f)); // "not for thirty-five"
  if (buying(shop) && facts.length > 1) facts = facts.filter((f) => f.do !== 'tell');
  if (shop.bill.status === 'paying' && facts.some((f) => f.do === 'paid')) facts = facts.filter((f) => f.do !== 'price'); // "here is a hundred and twenty"
  if (buying(shop)) facts = facts.map((f) => (f.do === 'tell' && f.about === 'today' ? { do: 'code' } : f)); // "enough, what does it come to?"
  if (facts.some((f) => f.qty) && !['less', 'last', 'ask', 'over', 'offer', 'if'].some((s) => rules.say.has(s))) facts = facts.filter((f) => f.do !== 'cheaper'); // "two kilos, but the ripe ones"
  if (rules.say.has('more')) facts = facts.map((f) => (f.do === 'want' && shop.bill.lines.some((l) => l.good === f.good) ? { ...f, do: 'more' } : f));
  if (facts.some((f) => ['book', 'paid', 'print'].includes(f.do))) facts = facts.filter((f) => f.do !== 'code');
  if (facts.some((f) => !BUYING.has(f.do))) { // about the shop itself. Amounts and prices of a delivery are read by the rules
    const arrived = rules.facts.filter((f) => f.do === 'stock'); const fresh = rules.sure && rules.facts.filter((f) => f.do === 'new');
    if (facts.some((f) => f.do === 'new')) return { ...model(fresh?.length ? [...facts.filter((f) => !['new', 'stock', 'tag'].includes(f.do)), ...fresh] : facts), strange: [] };
    return model(arrived.length ? [...facts.filter((f) => f.do !== 'stock'), ...arrived] : facts);
  }
  const counts = (list) => list.some((f) => f.rupees || f.qty);
  if (simple && rules.sure && (rules.share >= 0.8 || (rules.share >= 0.5 && counts(rules.facts) && !counts(facts)))) return { ...own(rules.facts), lang: told.lang, rupees: said.rupees }; // the rules know the fine points of bargaining better
  if (!facts.length && !told.strange.length && rules.facts.length === 1 && rules.facts[0].do === 'yes' && bargaining(shop)) return { ...own(rules.facts), lang: told.lang, rupees: said.rupees }; // "all right, you win"
  if (!facts.length && !told.strange.length && rules.sure && rules.complete && simple) return { ...own(rules.facts), lang: told.lang, rupees: said.rupees }; // "if it is fresh, a quarter kilo of okra"
  if (!facts.length && rules.facts[0]?.do === 'tell') return { ...own(rules.facts), lang: told.lang, rupees: said.rupees };
  if (!facts.length && known && rules.say.has('ask')) return { ...model([{ do: 'tell', about: 'book', name: known }]), strange: [] }; // "how much does Sita owe us?"
  if (facts.length || told.strange.length) return model(facts);
  return { ...own(told.lost.length && simple && rules.sure ? rules.facts : []), lang: told.lang, rupees: said.rupees };
}

const NAMES = `A small Indian shop has a new product. Write its everyday name as people say it at a counter, in ${Object.values(LANGUAGES).map((l) => l.english).join(', ')}, each in its own letters, and the English name once more in Telugu letters, as it sounds (cucumber is క్యూకుంబర్). Answer with JSON only: {${Object.keys(LANGUAGES).map((l) => `"${l}":""`).join(',')},"sound":""}`;
/**
 * What a new product is called in the other languages. at: the language of the shop, for आंबा: Marathi writes like Hindi.
 * -> { names: { te, hi, … }, also: [] } with only those that can be trusted.
 * The language model has said spinach for cucumber, and the translation garlic for okra; but they make different mistakes.
 * So a name counts when both say it, or when it comes back as the same English word. If neither does, there is none, and
 * Beram writes the owner's own word in the letters of the other language.
 */
export async function names(said, service, at = null) {
  const { text } = await service.mind([{ role: 'system', content: NAMES }, { role: 'user', content: said }], { patience: 8000, most: 60 + 25 * Object.keys(LANGUAGES).length }); let all;
  try { all = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch { return { names: {}, also: [] }; }
  const fine = (x, l) => typeof x === 'string' && x.trim() && x.length <= 40 && !/\d/.test(x) && alphabet(x) === (LANGUAGES[l].letters ?? l), own = LANGUAGES[at]?.letters === alphabet(said) ? at : alphabet(said), english = fine(all?.en, 'en') ? all.en.trim().toLowerCase() : null;
  const alike = (a, b) => { const x = letters(a), y = letters(b); return x === y || (Math.min(x.length, y.length) > 4 && distance(x, y, 1) <= 1); }, same = (a) => english && letters(a.toLowerCase().replace(/\b(the|a|an|fresh)\b/g, '')).replace(/s$/, '') === letters(english).replace(/s$/, '');
  const turn = async (x, from, to) => (await service.translate(x, LANGUAGES[from].speech, LANGUAGES[to].speech)).text, found = {};
  if (english && own !== 'en' && service.translate) try { // everything hangs on the English word, so it has to lead back to what the owner has said: బీరకాయ is a ridge gourd, and the model has said cucumber
    if (!alike(await turn(english, 'en', own), said)) return { also: [], names: {} };
  } catch { /* nobody can translate now */ }
  if (english) found.en = english;
  await Promise.all(Object.keys(LANGUAGES).filter((l) => l !== 'en' && l !== own).map(async (l) => {
    const one = fine(all?.[l], l) ? all[l].trim() : null; if (!service.translate || !english) { if (one) found[l] = one; return; }
    try {
      const other = await turn(english, 'en', l); if (one && alike(one, other)) { found[l] = one; return; }
      for (const x of [one, fine(other, l) && other].filter(Boolean)) if (same(await turn(x, l, 'en'))) { found[l] = x; return; }
    } catch { if (one) found[l] = one; } // nobody can translate now: the model alone, as before
  }));
  return { also: fine(all?.sound, 'te') ? [all.sound.trim()] : [], names: found };
}
