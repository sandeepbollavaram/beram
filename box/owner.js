// The owner's side of the shop: the day, the goods, the account book, and the settings on the back of the box. It hangs on
// the same line as the box, so a sale appears here while it is made. Whatever can be tapped here can also be said.
import { telOf } from '/core/bill.js';
import { amountOf, inLetters, nameOf } from '/core/say.js';
import { plainDigits } from '/core/letters.js';
import { shelfPrice } from '/core/trade.js';
import { qr, qrPath } from '/core/qr.js';
import { adopt, Line, Voice } from './line.js';
import { can, make, use } from './finger.js';
import { Mic, record } from './mic.js';
import ALL from './words/all.js';

const WORDS = Object.fromEntries(Object.entries(ALL).map(([l, w]) => [l, w.owner])), LETTERS = Object.entries(ALL).map(([l, w]) => [l, w.name, w.letter]);
const $ = (s) => document.querySelector(s), sheet = $('.sheet'), dialog = $('dialog'), words = $('.words'), input = $('footer input'), voice = new Voice(), rupees = (n) => Number(n).toLocaleString('en-IN');
const el = (tag, className = '', ...inside) => { const e = document.createElement(tag); if (className) e.className = className; e.append(...inside.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
const tap = (e, what) => { e.addEventListener('click', what); return e; }, press = (...facts) => line.send({ t: 'press', by: 'owner', facts }), small = (sum) => [el('small', '', '₹'), rupees(sum)];
const steady = (text) => { let h = 7; for (const c of text) h = (h * 31 + c.codePointAt(0)) % 997; return h / 997 - 0.5; }; // every slate hangs a little crooked, but always in the same way
let books = null, W = WORDS.te, prices = new Map(), told = null, saying = '', quiet = 0;

// ---------- the four places ----------
/** உருளைக்கிழங்கு: a long name grows smaller until it fits onto its slate. Once more when its letters have arrived. */
const narrow = () => { for (const s of $('.tags').querySelectorAll('.long')) { s.style.fontSize = ''; const r = s.clientWidth / s.scrollWidth; if (r > 0 && r < 1) s.style.fontSize = `${Math.floor(15 * r * 9.8) / 10}px`; } };
document.fonts?.addEventListener('loadingdone', narrow); addEventListener('resize', narrow);
const clockOf = (at) => new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
function draw() {
  const { day: { bills }, goods, book, language } = books, first = !prices.size; W = WORDS[language]; document.documentElement.lang = language; $('.sign h1').textContent = books.name; if (!books.sample && !shutter.classList.contains('up')) mark('closed', false); input.placeholder = books.helper ? ALL[language].box.hint[1] : W.hint;
  for (const [s, k] of [['.day', 'day'], ['.goods', 'goods'], ['.book', 'book'], ['.back', 'back']]) $(`${s} h2`).textContent = W[k];

  mark('helper', Boolean(books.helper)); $('footer .knob').dataset.say = W.tell; $('.own').hidden = !books.sample; $('.own').textContent = W.own;
  const sum = (list) => list.reduce((a, b) => a + b.total, 0), most = Math.max(100, ...bills.map((b) => b.total)), given = Math.round(bills.flatMap((b) => b.lines).reduce((a, l) => a + Math.max(0, l.first - l.price) * l.qty, 0) + bills.reduce((a, b) => a + b.off, 0));
  $('.day .sum').replaceChildren(...small(sum(bills))); $('.ways').replaceChildren(...['cash', 'phone', 'book'].map((how) => { const e = el('span', '', `${{ cash: W.cash, phone: W.phone, book: W.owed }[how]} ${rupees(bills.reduce((a, b) => a + (b.how === how ? b.total - (b.part?.rupees ?? 0) : b.part?.how === how ? b.part.rupees : 0), 0))}`); e.dataset.how = how; return e; }));
  const wire = $('.wire'), old = wire.children.length; for (const b of bills.slice(old)) { const s = tap(el('button', 'slip', rupees(b.total)), () => bill(b)); s.dataset.how = b.how; s.style.setProperty('--h', 40 + 130 * Math.sqrt(b.total / most)); s.style.setProperty('--turn', `${steady(`${b.no}${b.total}`) * 5}deg`); wire.append(s); } if (bills.length < old) wire.replaceChildren(); if (bills.length !== old) wire.scrollLeft = 1e6; wire.hidden = !bills.length;
  $('.given').hidden = !given; $('.given').replaceChildren(W.given, ' ', el('b', '', `₹${rupees(given)}`));

  $('.tags').replaceChildren(...goods.map((g) => { const few = g.unit === 'kg' ? 5 : 6, was = prices.get(g.id), now = `${g.price} ${g.stock}`; prices.set(g.id, now); const e = tap(el('button', `tag ${g.stock <= 0 ? 'out' : g.stock < few ? 'low' : ''} ${!first && was !== now ? 'fresh' : ''}`, el('span', nameOf(g, language).length > 8 ? 'long' : '', nameOf(g, language)), el('b', '', small(g.price)), el('i', '', amountOf(g.stock, g.unit, language))), () => slate(g)); e.style.setProperty('--turn', `${steady(g.id) * 3.2}deg`); return e; }), tap(el('button', 'tag new', '+'), fresh));
  narrow();
  if (first || $('.bring').lang !== language) { const file = el('input'); Object.assign(file, { type: 'file', accept: 'image/*' }); file.addEventListener('change', () => { if (file.files[0]) photo(file.files[0]); file.value = ''; }); $('.bring').lang = language; $('.bring').replaceChildren(el('label', '', W.paper, file), tap(el('button', '', W.market), market)); }
  $('.edits').hidden = !books.edits?.length; $('.edits h3').textContent = W.edits; $('.edits ol').replaceChildren(...(books.edits ?? []).toReversed().map((e) => { const from = (a, b, how) => el('b', '', a === null || a === undefined ? how(b) : `${how(a)} → ${how(b)}`); return el('li', e.hand ?? '', el('time', '', clockOf(e.at)), el('span', '', nameOf(e, language)), ...(e.gone ? [el('s', '', '✕')] : [e.price && from(...e.price, (n) => `₹${rupees(n)}`), e.stock && el('b', '', `${e.fresh ? '' : `${Math.round(e.stock[0] * 100) / 100} → `}${amountOf(e.stock[1], e.unit, language)}`)]).filter(Boolean), el('i', '', W.hands[['owner', 'helper'].indexOf(e.hand) + 1])); }));
  $('.book ol').replaceChildren(...Object.entries(book).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([name, n]) => el('li', '', tap(el('button', '', el('span', '', inLetters(name, language)), el('b', '', `₹${rupees(n)}`)), () => person(name, n)))));
  $('.near').hidden = Boolean(books.helper) || document.body.classList.contains('closed'); $('.near').textContent = W.near;
  const lead = $('.next'), done = goods.some((g) => g.cost); lead.hidden = !books.sample || done || document.body.classList.contains('closed'); lead.textContent = W.try;
  if (!document.activeElement?.matches('.plate input')) $('.plate').replaceChildren(...settings());
}

function settings() {
  const { settings: s, health } = books, field = (label, value, save) => { const i = el('input'); i.type = 'text'; i.value = value; i.addEventListener('change', () => save(i)); return el('label', '', el('span', '', label), i); };
  const set = (value) => press({ do: 'settings', value }), turn = (label, on, value) => tap(el('button', `switch ${on ? 'on' : ''}`, label, el('i')), (e) => { e.currentTarget.classList.toggle('on'); set(value); });
  if (books.helper) return [el('p', 'id', el('span', '', W.id), el('b', '', books.code)), el('p', 'was', W.helper)];
  return [
    books.code && el('p', 'id', el('span', '', W.id), el('b', '', books.code)), field(W.name, books.name, (i) => i.value.trim() && set({ name: i.value.trim() })), field('UPI', books.upi, (i) => { const upi = i.value.trim(); if (upi !== '' && !UPI.test(upi)) i.focus(); else if (books.sample) set({ upi }); else if (upi !== books.upi) { i.value = books.upi; prove(el('p', 'all', el('span', '', 'UPI'), upi || '–'), (proof) => line.send({ t: 'press', by: 'owner', facts: [{ do: 'settings', value: { upi } }], proof })); } }),
    books.was && Date.now() - books.was.at < 30 * 86_400_000 && el('p', 'was', `${W.before}: ${books.was.upi}`),
    field(W.margin, s.margin ?? '', (i) => (/^\d{0,3}$/.test(i.value.trim()) ? set({ margin: i.value.trim() ? Number(i.value) : null }) : i.focus())), turn(W.intake, s.intake ?? books.sample, { intake: !(s.intake ?? books.sample) }),
    turn(W.speaks, s.voice, { voice: !s.voice }), turn(W.bargains, s.answers === 'always', { answers: s.answers === 'always' ? 'never' : 'always' }), turn(W.chats, s.chat !== false, { chat: s.chat === false }), turn(W.touch, s.check === 'touch', { check: s.check === 'touch' ? 'moment' : 'touch' }), turn(W.waits, s.check === 'moment', { check: s.check === 'moment' ? 'none' : 'moment' }),
    el('div', 'tongues', ...LETTERS.map(([l, name]) => tap(el('button', l === books.language ? 'now' : '', name), () => set({ language: l })))),
    el('div', 'lights', ...['ear', 'mind', 'voice', 'disk'].map((p, i) => el('span', health[p] ?? 'off', el('i'), W.parts[i]))),
    books.sample ? tap(el('button', 'do', W.own), () => { close(); scrollTo({ top: 0, behavior: 'smooth' }); board.focus(); }) : tap(el('button', 'do', W.counter), () => line.send({ t: 'door' })), tap(el('button', 'do quiet', W.tie), connect), !books.sample && tap(el('button', 'do quiet', W.pin), () => choose(null)), books.fingers > 0 && tap(el('button', 'do quiet', `${W.fingers}: ${books.fingers} · ${W.gone}`), () => line.send({ t: 'finger', none: true })),
    ...(books.helpers ? [turn(W.trust, s.trust, { trust: !s.trust }), tap(el('button', 'do quiet', `${W.helpers}: ${books.helpers} · ${W.dismiss}`), () => line.send({ t: 'dismiss' }))] : []),
  ].filter(Boolean);
}

/** Whoever wants to change where the money goes has to know the PIN, or the number from the first slip. */
document.addEventListener('input', ({ target: i }) => { if ((i.inputMode === 'numeric' || i.type === 'tel') && i.value !== plainDigits(i.value)) i.value = plainDigits(i.value); }, true); // ౧౨౩౪ is a PIN as well
let proven = null; const digits = (more) => Object.assign(el('input'), { type: 'text', inputMode: 'numeric', autocomplete: 'off', ...more });
function prove(what, send) { const i = digits({ maxLength: 9 }), go = () => { if (/^\d{4}$|^\d{8}$/.test(i.value.replace(/\D/g, ''))) send(i.value.replace(/\D/g, '')); else i.focus(); }; proven = i; show(el('h3', '', W.prove), what, i, tap(el('button', 'do', W.save), go)); i.focus(); }
/** Four digits of one's own. number: known when the shop has just been opened. */
function choose(number) { const i = digits({ maxLength: 4, placeholder: '0000' }), old = number ? null : digits({ maxLength: 9 }); proven = old ?? i; show(el('h3', '', W.pin), el('p', '', W.choose), i, old && el('label', '', el('span', '', W.prove), old), tap(el('button', 'do', W.save), () => { if (/^\d{4}$/.test(i.value)) { typed = i.value; line.send({ t: 'pin', proof: number ?? old.value.replace(/\D/g, ''), pin: i.value }); } else i.focus(); })); i.focus(); }
function refused(why) { sheet.querySelector('.away')?.remove(); sheet.append(el('p', 'away', W[why === 'simple' ? 'simple' : 'wrong'])); if (why !== 'simple' && proven) { proven.value = ''; proven.focus(); } }

// ---------- the owner stands at the box ----------
/** Whoever does not read asks the box itself. The phone only says that it is the owner: with a finger, or the first time with the PIN. */
let typed = null, near = false, over = 0; const PRINT = '<path d="M12 40c-3-6-4-12-4-17C8 12 17 5 28 5s20 7 20 18c0 5 0 9-1 13M17 45c-2-6-3-13-3-20 0-8 6-14 14-14s14 6 14 14c0 8-1 14-3 20M24 50c-3-8-4-16-4-24 0-5 3-9 8-9s8 4 8 9c0 9-1 16-4 24M28 25c0 9 0 17-1 26"/>';
const talk = () => { near = true; line.send({ t: 'boss' }); }, print = (what) => { const b = el('button', 'print'); b.type = 'button'; b.setAttribute('aria-label', W.finger); b.innerHTML = `<svg viewBox="0 0 56 56" aria-hidden="true">${PRINT}</svg>`; return tap(b, what); };
const byPin = () => prove(el('p', '', W.near), (proof) => { typed = proof; near = true; line.send({ t: 'boss', proof }); });
async function dared({ dare, fingers, make: first }) {
  if (first) { try { line.send({ t: 'finger', made: await make(dare, books.name), proof: typed }); } catch { dialog.close(); } return; }
  near = true; if (!fingers.length || !await can()) { byPin(); return; }
  show(el('h3', '', W.finger), print(talk), tap(el('button', 'do quiet', W.pin), byPin)); try { line.send({ t: 'boss', finger: await use(dare, fingers) }); } catch { /* the finger did not fit, or nobody has touched it: the sheet with both ways stays */ }
}
/** The box obeys now, for so long. */
async function obeys({ left, boxes }) {
  mark('rules', left > 0); clearTimeout(over); if (left) over = setTimeout(() => obeys({ left: 0 }), left); if (!near) return; if (!left) { near = false; dialog.close(); return; }
  if (!boxes && books.sample) { near = false; location.assign('/'); return; } // whoever tries it has one phone in the hand: the box opens on it, and the server tells it who is there
  if (!boxes) { near = false; line.send({ t: 'boss', off: true }); lacks = true; line.send({ t: 'door' }); return; }
  const bar = el('i', 'left'); bar.style.animationDuration = `${left}ms`; if (sheet.querySelector('.left')) { sheet.querySelector('.left').replaceWith(bar); return; }
  const once = typed && !books.sample && await can() && tap(el('button', 'do quiet', W.once), () => line.send({ t: 'finger' })); show(el('h3', '', W.anything), bar, once, tap(el('button', 'do', W.enough), () => line.send({ t: 'boss', off: true })));
}
let lacks = false; $('.near').addEventListener('click', talk);

/** The shop on the phone. Customers go on calling the number they know, the owner's. When nobody can pick up there, the call goes on to Beram's number, where the agent of the shop answers; see phone/agent.md. */
function connect() {
  const { tel = '', line: own = '' } = books.settings, field = (label, value) => { const i = el('input'); Object.assign(i, { type: 'tel', value, autocomplete: 'off', placeholder: '98… …' }); return [el('label', '', el('span', '', label), i), i]; }, [a, mine] = field(W.tel, tel), [b, beram] = field(W.line, own);
  const save = tap(el('button', 'do', W.save), () => { const all = [mine, beram].map((i) => (i.value.trim() ? telOf(i.value) : '')), bad = all.indexOf(null); if (bad >= 0) { [mine, beram][bad].focus(); return; } done({ do: 'settings', value: { tel: all[0], line: all[1] } }); });
  show(el('h3', '', W.tie), a, b, el('p', '', W.divert), save, tap(el('button', 'do quiet', 'Sarvam Voice Agents'), () => (books.sample ? line.send({ t: 'pair' }) : prove(el('p', '', 'Sarvam Voice Agents'), (proof) => line.send({ t: 'pair', proof })))));
}

// ---------- what the owner brings ----------
let reading = 0, hoping = false; const wait = (what) => { clearTimeout(reading); show(el('h3', '', what), el('p', 'dots', el('i'), el('i'), el('i'))); reading = setTimeout(unread, 60_000); }, unread = () => { clearTimeout(reading); if (hoping) { hoping = false; market(); return; } show(el('h3', '', W.unread), tap(el('button', 'do', W.save), () => dialog.close())); };
/** The photo of a supplier's bill, small enough for a slow line. */
async function photo(file) {
  wait(W.reading); try {
    const picture = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1800 / Math.max(picture.width, picture.height)), c = el('canvas'); c.width = picture.width * k; c.height = picture.height * k; c.getContext('2d').drawImage(picture, 0, 0, c.width, c.height);
    const small = await new Promise((r) => { c.toBlob(r, 'image/jpeg', 0.82); }); if (!line.bring('paper', 'image/jpeg', await small.arrayBuffer())) unread();
  } catch { unread(); }
}
/** What was read. Nothing is in the stock before the owner says so. The price on this paper is what the owner has paid: a margin comes on top, and the price that is proposed can be changed. */
function read(lines) {
  clearTimeout(reading); if (!lines.length) { unread(); return; } const l = books.language, all = lines.map((x) => { const g = books.goods.find((y) => y.id === x.good), each = x.cost && x.qty > 0 ? Math.round((x.cost / x.qty) * 100) / 100 : 0; return { ...x, qty: x.qty ?? 0, each, price: each ? shelfPrice(each, { good: g ?? {}, unit: x.unit, shop: books }).price : g?.price ?? 0 }; });
  show(el('h3', '', W.paper), ...all.flatMap((x) => { const g = x.good && books.goods.find((y) => y.id === x.good), label = el('span', g ? '' : 'fresh', el('b', '', g ? nameOf(g, l) : x.said), el('small', '', `${amountOf(1, x.unit, l).replace(/^1 ?/, '')}${x.cost ? ` · ₹${rupees(x.cost)}` : ''}`)); return [more(label, x.qty, x.unit === 'kg' ? 1 : 6, (n) => { x.qty = n; }), (!g || x.each > 0) && more(W.price, x.price, x.price > 100 ? 5 : 1, (n) => { x.price = n; })]; }).filter(Boolean),
    tap(el('button', 'do', W.into), () => done(...all.filter((x) => x.qty > 0).map((x) => (x.good ? { do: 'stock', good: x.good, qty: x.qty, ...(x.each && { cost: x.each, ...(x.price && { rupees: x.price }) }) } : { do: 'new', name: x.said, qty: x.qty, unit: x.unit, ...(x.each && { cost: x.each }), ...(x.price && { rupees: x.price }) })))));
}
/** Tomorrow's list for the market: what is running low stands on it already, the rest is said. */
function market() {
  const l = books.language, low = () => books.goods.filter((g) => g.stock < (g.unit === 'kg' ? 5 : 6)).map((g) => nameOf(g, l)).join('\n'), text = el('textarea'); text.value = localStorage.getItem('beram-list') ?? low(); text.rows = 8; const keep = () => localStorage.setItem('beram-list', text.value); text.addEventListener('input', keep); let now = null;
  const speak = tap(el('button', 'do', W.tell), async () => { if (now) { now.stop(); return; } if (mic.wanted) { mic.stop(); mark('on', false); } try { now = await record({ level: (v) => speak.style.setProperty('--loud', v.toFixed(2)) }); } catch { text.focus(); return; } speak.classList.add('live'); const sound = await now.over; now = null; speak.classList.remove('live'); speak.classList.add('busy'); written = (lines) => { speak.classList.remove('busy'); if (lines.length) { text.value = `${text.value.trim()}\n${lines.join('\n')}`.trim(); keep(); } }; if (sound.byteLength < 10_000 || !line.bring('list', 'audio', sound)) written([]); });
  const send = tap(el('button', 'do quiet', W.share), () => { const all = `${W.market}\n${text.value}`; if (navigator.share) navigator.share({ text: all }).catch(() => {}); else open(`https://wa.me/?text=${encodeURIComponent(all)}`, '_blank', 'noreferrer'); });
  const ask = tap(el('button', 'do quiet', W.plan), () => { hoping = true; wait(W.thinking); line.send({ t: 'plan' }); });
  show(el('h3', '', W.market), text, speak, ask, send);
}
/** What an agent proposes for tomorrow, see server/plan.js. The owner changes what they like; only then it goes onto the list. */
function planned({ note, lines }) {
  clearTimeout(reading); hoping = false; const l = books.language, all = lines.flatMap((x) => { const g = books.goods.find((y) => y.id === x.good); return g ? [{ ...x, name: nameOf(g, l) }] : []; }); if (!all.length) { show(el('h3', '', W.plan), el('p', 'feast', note || W.plenty), tap(el('button', 'do', W.save), market)); return; }
  show(...[el('h3', '', W.plan), note && el('p', 'feast', note), ...all.map((x) => more(el('span', '', el('b', '', x.name), el('small', '', [amountOf(1, x.unit, l).replace(/^1 ?/, ''), x.why].filter(Boolean).join(' · '))), x.qty, x.unit === 'kg' ? 5 : x.unit === 'piece' ? 10 : 1, (n) => { x.qty = n; })),
    tap(el('button', 'do', W.onto), () => { const old = (localStorage.getItem('beram-list') ?? '').split('\n').filter((row) => row.trim() && !all.some((x) => row.startsWith(x.name))); localStorage.setItem('beram-list', [...old, ...all.filter((x) => x.qty > 0).map((x) => `${x.name} ${amountOf(x.qty, x.unit, l)}`)].join('\n')); market(); })].filter(Boolean));
}
let written = () => {};

// ---------- a sheet of paper for one thing ----------
const show = (...all) => { sheet.replaceChildren(...all.filter(Boolean)); if (!dialog.open) dialog.showModal(); }, done = (...facts) => { if (facts.length) press(...facts); dialog.close(); };
const more = (label, value, by, save) => { const i = el('input'); i.type = 'number'; i.inputMode = 'decimal'; i.min = 0; i.value = value; const step = (d) => { i.value = Math.max(0, Math.round((Number(i.value) + d) * 100) / 100); save(Number(i.value)); }; i.addEventListener('input', () => save(Number(i.value) || 0)); return el('div', 'more', label, tap(el('button', '', '−'), () => step(-by)), i, tap(el('button', '', '+'), () => step(by))); };
function slate(g) {
  if (books.helper) { const now = { ...g }, own = [...(books.settings.trust ? [more(W.price, g.price, 1, (n) => { now.price = n; }), more(W.stock, g.stock, g.unit === 'kg' ? 1 : 6, (n) => { now.stock = n; })] : [el('p', 'all', el('span', '', W.price), `₹${rupees(g.price)}`)])]; show(el('h3', '', nameOf(g, books.language)), ...own, tap(el('button', 'do', W.save), () => done(...(now.price !== g.price ? [{ do: 'tag', good: g.id, rupees: now.price }] : []), ...(now.stock !== g.stock ? [{ do: 'out', good: g.id }, { do: 'stock', good: g.id, qty: now.stock }] : [])))); return; }
  const now = { ...g }, facts = () => [...(now.cost > 0 && now.cost !== g.cost ? [{ do: 'stock', good: g.id, qty: 0, cost: now.cost }] : []), ...(now.price !== g.price || now.cost !== g.cost ? [{ do: 'tag', good: g.id, rupees: now.price }] : []), ...(now.floor !== g.floor || now.cost !== g.cost ? [{ do: 'floor', good: g.id, rupees: now.floor }] : []), ...(now.stock !== g.stock ? [{ do: 'out', good: g.id }, { do: 'stock', good: g.id, qty: now.stock }] : [])];
  const price = more(W.price, g.price, 1, (n) => { now.price = n; }), cost = more(W.cost, g.cost ?? 0, 1, (n) => { now.cost = n; if (n > 0) { const p = shelfPrice(n, { good: g, shop: books }); now.price = p.price; now.floor = p.floor; price.querySelector('input').value = p.price; floor.querySelector('input').value = p.floor; } }), floor = more(W.floor, g.floor, 1, (n) => { now.floor = n; }); // what was paid makes the price, and the owner may still change it
  show(el('h3', '', nameOf(g, books.language)), cost, price, more(W.stock, g.stock, g.unit === 'kg' ? 1 : 6, (n) => { now.stock = n; }), floor, tap(el('button', 'do', W.save), () => done(...facts())), tap(el('button', 'away', W.gone), () => done({ do: 'gone', id: g.id })));
}
function fresh() { const name = el('input'); name.type = 'text'; let price = 0, qty = 0, cost = 0; const tagged = more(W.price, 0, 5, (n) => { price = n; }); show(el('h3', '', W.fresh), name, more(W.cost, 0, 5, (n) => { cost = n; price = n > 0 ? shelfPrice(n, { unit: 'kg', shop: books }).price : 0; tagged.querySelector('input').value = price; }), tagged, more(W.stock, 0, 5, (n) => { qty = n; }), tap(el('button', 'do', W.save), () => (name.value.trim() ? done({ do: 'new', name: name.value.trim(), qty, unit: 'kg', ...(price && { rupees: price }), ...(cost && { cost }) }) : name.focus()))); name.focus(); }
function person(name, owes) {
  const called = inLetters(name, books.language); let back = owes; const letter = `https://wa.me/?text=${encodeURIComponent(W.letter(called, books.name, rupees(owes)) + (books.upi ? ` UPI: ${books.upi}` : ''))}`, a = el('a', 'do quiet', W.remind); Object.assign(a, { href: letter, target: '_blank', rel: 'noreferrer' }); a.style.background = '#13213b12'; // opens WhatsApp with the words; the owner chooses who gets them, and sends them
  show(el('h3', '', called), el('p', 'all', el('span', '', ''), `₹${rupees(owes)}`), more(W.paid, owes, 10, (n) => { back = n; }), tap(el('button', 'do', W.save), () => (back > 0 ? done({ do: 'back', name, rupees: Math.min(back, owes) }) : done())), a);
}
function bill(b) {
  const l = books.language; show(el('h3', '', new Date(b.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })), ...b.lines.map((x, i) => el('div', 'line', el('b', '', nameOf(x, l)), el('b', '', `₹${rupees(x.amount)}`), el('em', '', `${amountOf(x.qty, x.unit, l)} × `, x.first !== x.price && el('s', '', String(x.first)), String(x.price)), el('span'), ...x.said.filter((t) => !b.lines[i + 1]?.said.includes(t)).map((t) => el('q', '', t)))), // one sentence, three things: it stands under the last of them
    ...(b.part ? [el('p', 'line', el('b', '', W[b.part.how]), el('b', '', `₹${rupees(b.part.rupees)}`)), el('p', 'line', el('b', '', b.how === 'book' ? inLetters(b.name, l) : W[b.how]), el('b', '', `₹${rupees(b.total - b.part.rupees)}`))] : []),
    el('p', 'all', el('span', '', b.part ? '' : b.how === 'book' ? inLetters(b.name, l) : { cash: W.cash, phone: W.phone }[b.how]), `₹${rupees(b.total)}`));
}
/**
 * A box finds its owner. The shop is still closed: one paints its name on the board, says what is sold here and where the
 * money goes, and then the shutter goes up.
 */
const shutter = $('.shutter'), board = $('.sign input'); let kind = 'vegetables';
function close(on = true) {
  mark('closed', on); shutter.classList.remove('up'); if (!on) return;
  const upi = el('input'), go = tap(el('button', 'do', W.open), () => { if (!board.value.trim()) { board.focus(); return; } line.send({ t: 'claim', name: board.value.trim(), upi: UPI.test(upi.value.trim()) ? upi.value.trim() : '', language: document.documentElement.lang, kind }); });
  Object.assign(upi, { type: 'text', placeholder: 'UPI: name@bank', autocapitalize: 'off', spellcheck: false }); board.placeholder = W.paint; board.value = '';
  const kinds = el('div', 'kinds', ...['vegetables', 'kirana', 'empty'].map((k, i) => tap(el('button', k === kind ? 'now' : '', W.kinds[i]), (e) => { kind = k; for (const b of kinds.children) b.classList.toggle('now', b === e.currentTarget); })));
  const tongues = el('div', 'tongues', ...LETTERS.map(([l, , letter]) => tap(el('button', l === document.documentElement.lang ? 'now' : '', letter), () => { const { value } = board; W = WORDS[l]; document.documentElement.lang = l; close(); board.value = value; })));
  shutter.replaceChildren(tongues, kinds, el('div', 'pay', upi, 'BarcodeDetector' in globalThis && tap(el('button', 'eye', W.scan), () => look(upi))), go, el('p', 'trial', W.trial), tap(el('button', 'later', W.look), () => close(false)));
}
const UPI = /^[\w.-]{2,}@[a-z][\w.-]+$/i;
/** The code that stands on the counter already, from any payment app: whoever has it does not need to know the address by heart. */
async function look(into) {
  const film = el('video'); let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { into.focus(); return; }
  Object.assign(film, { srcObject: stream, muted: true, playsInline: true }); show(film); film.play(); const eye = new BarcodeDetector({ formats: ['qr_code'] });
  while (dialog.open && film.isConnected) { for (const { rawValue } of await eye.detect(film).catch(() => [])) { const pay = URL.parse(rawValue), id = pay?.protocol === 'upi:' && pay.searchParams.get('pa'); if (id && UPI.test(id)) { into.value = id; if (!board.value.trim()) board.value = pay.searchParams.get('pn') ?? ''; dialog.close(); } } await new Promise((r) => { setTimeout(r, 150); }); }
  for (const track of stream.getTracks()) track.stop();
}
/** The shop is open under its own name. */
function opened(number) { mark('opening', true); shutter.classList.add('up'); setTimeout(() => { mark('opening', false); close(false); show(el('h3', '', W.keep), el('p', 'number', `${number.slice(0, 4)} ${number.slice(4)}`), el('p', '', W.lost), tap(el('button', 'do', W.save), () => choose(number))); }, 1500); }
function knocked(pass) { const allow = (as) => () => { line.send({ t: 'allow', pass, key: line.shop.key, as }); dialog.close(); }; show(el('h3', '', W.knock), el('p', '', W.helps), tap(el('button', 'do', W.helper), allow('helper')), tap(el('button', 'do quiet', W.boss), allow('owner')), tap(el('button', 'away', W.no), () => dialog.close())); }
/** This phone stands in front of the door. */
function outside(why) {
  mark('outside', true); if (why === 'shut') { show(el('h3', '', W.shut)); return; } const number = el('input'); Object.assign(number, { type: 'text', inputMode: 'numeric', maxLength: 9, placeholder: '0000 0000' });
  number.addEventListener('input', () => { const n = number.value.replace(/\D/g, ''); if (n.length === 8) line.prove(n); }); if (why === 'wrong_number' && dialog.open) { $('.sheet .away')?.remove(); sheet.append(el('p', 'away', W.wrong)); $('.sheet input').value = ''; return; }
  show(el('h3', '', W.ask), el('label', '', el('span', '', W.phone_lost), number));
}
const code = (text) => { const rows = qr(text), n = rows.length, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`); svg.innerHTML = `<path d="${qrPath(rows)}" fill="#0b1424" shape-rendering="crispEdges"/>`; return svg; };
$('.close').addEventListener('click', () => dialog.close()); dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

// ---------- the line, and the owner's voice ----------
/** The code stands on the box and somebody is paying: whoever has seen the money says so with one touch. It counts at once, a customer's "I have sent it" does not. */
function came({ sample, bill, closing }) {
  const box = $('.come'), due = !sample && bill.status === 'paying' && bill.total > 0; box.hidden = !due; if (!due) return;
  if (bill.part && closing?.name) { box.replaceChildren(Object.assign(tap(el('button', 'owes', `₹${rupees(bill.part.rupees)} ${W[bill.part.how]} + ₹${rupees(bill.total - bill.part.rupees)} ${closing.name} ✓`), () => { box.hidden = true; press({ do: 'confirm' }); }), { type: 'button' })); return; } // paid in two halves
  box.replaceChildren(...['phone', 'cash'].map((how) => { const b = tap(el('button', how, `₹${rupees(how === 'phone' ? bill.due || bill.total : bill.total)} ${W[how]} ✓`), () => { box.hidden = true; press({ do: 'paid', how, sure: true }); }); b.type = 'button'; return b; }), ...(closing?.how === 'book' && closing.name ? [Object.assign(tap(el('button', 'owes', `₹${rupees(bill.total)} ${closing.name} ✓`), () => { box.hidden = true; press({ do: 'book', name: closing.name, sure: true }); }), { type: 'button' })] : []));
}
const mark = (name, on) => document.body.classList.toggle(name, on), write = (text, mine = false) => { words.textContent = text; words.classList.toggle('mine', mine); }, silent = () => { clearTimeout(quiet); saying = ''; mic.finder?.strict(false); };
const scanned = location.hash.length > 1 && location.search !== '?look'; adopt('beram-owner'); // somebody who only looks around does not stand in front of a closed shop
const line = new Line({
  books: (m) => { const first = !books; books = m.books; mark('outside', false); draw(); if (first && books.sample && scanned) close(); },
  shop: ({ number }) => { if (dialog.open && document.body.classList.contains('outside')) dialog.close(); if (number) opened(number); }, knock: ({ pass }) => knocked(pass), ready: () => { mark('lost', false); if (mic.open) line.send({ t: 'listen' }); }, away: () => mark('lost', true),
  words: ({ text, pace }) => { mic.finder?.pace(pace); if (saying) { voice.stop(); line.send({ t: 'quiet' }); silent(); } write(text); }, heard: ({ text }) => { if (text) write(text); }, meant: () => mic.finder?.meant(),
  say: ({ text, rate }) => { write(text, true); clearTimeout(told); told = setTimeout(() => { if (!mic.open) write(''); }, 6000); if (!rate) return; saying = text; mic.finder?.strict(true); voice.begin(rate); },
  sound: (bytes) => { if (saying) voice.add(bytes); }, said: () => { clearTimeout(quiet); quiet = setTimeout(silent, voice.left + 200); },
  dare: dared, boss: obeys, finger: () => { typed = null; const b = [...sheet.querySelectorAll('.quiet')].find((x) => x.textContent === W.once); if (b) b.remove(); else dialog.close(); },
  door: ({ url, key }) => { const { shop } = line, link = `${url}/#${shop.id}.${key ?? shop.key}`; show(el('h3', '', lacks ? W.away : W.counter), code(link), el('code', '', link)); lacks = false; },
  view: ({ view }) => came(view), pin: async () => { if (typed && !books.fingers && await can()) show(el('h3', '', W.finger), print(() => line.send({ t: 'finger' })), el('p', '', W.once)); else dialog.close(); }, changed: ({ upi, before }) => show(el('h3', '', W.changed), el('p', 'all', el('span', '', 'UPI'), upi || '–'), before && el('p', '', `${W.before}: ${before}`), tap(el('button', 'do', W.save), () => dialog.close())),
  paper: ({ lines }) => read(lines), list: ({ lines }) => written(lines), plan: planned,
  paired: ({ key }) => show(el('h3', '', W.tie), el('code', '', 'POST /money   POST /order'), el('code', '', `Authorization: Bearer ${key}`)),
  trouble: ({ why }) => { if (['ask_owner', 'wrong_number', 'shut'].includes(why)) outside(why); else if (why === 'not_here') show(el('h3', '', W.own), el('code', '', 'npm start')); else if (why === 'no_key') mark('mute', true); else if (['wrong_pin', 'simple'].includes(why)) refused(why); else if (why === 'finger') byPin(); else if (why === 'unread' || why === 'enough') { written([]); if (sheet.querySelector('.dots')) unread(); } console.warn('Beram:', why); },
}, { owner: true });
line.language = (navigator.language ?? 'te').slice(0, 2); if (!books && WORDS[line.language]) { W = WORDS[line.language]; document.documentElement.lang = line.language; }
const mic = new Mic({ start: (sound) => { line.send({ t: 'talk' }); line.sound(sound); }, more: (sound) => line.sound(sound), end: () => line.send({ t: 'over', by: 'owner' }), noise: () => line.send({ t: 'noise' }), gone: () => mark('on', false), away: () => mark('on', false), back: () => { mark('on', true); line.send({ t: 'listen' }); } });
$('.knob').addEventListener('click', async () => { if (mic.wanted) { mic.stop(); mark('on', false); write(''); return; } try { await mic.start(); line.send({ t: 'listen' }); mark('on', true); write(W.hint, true); } catch (e) { mark('on', false); refusedMic = true; clearTimeout(told); write(ALL[books?.language ?? line.language]?.box.mic[e?.name === 'NotFoundError' ? 2 : 0] ?? '', true); } });
/** The browser has kept the microphone shut, and now it is open: go on. */
let refusedMic = false; navigator.permissions?.query?.({ name: 'microphone' }).then((p) => { p.onchange = () => { if (p.state === 'granted' && refusedMic && !mic.wanted) { refusedMic = false; $('.knob').click(); } }; }).catch(() => {});
$('.own').addEventListener('click', () => { close(); scrollTo({ top: 0, behavior: 'smooth' }); board.focus(); });
$('.next').addEventListener('click', (e) => { e.currentTarget.hidden = true; voice.wake(); write(W.try); line.send({ t: 'text', by: 'owner', text: W.try }); });
$('footer form').addEventListener('submit', (e) => { e.preventDefault(); const text = input.value.trim(); if (text) line.send({ t: 'text', by: 'owner', text }); input.value = ''; });
