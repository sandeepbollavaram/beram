// The box as a page: its screen, its signboard, its paper, and the words of the people around it.
import { amountOf, inLetters, nameOf } from '/core/say.js';
import { qr, qrPath } from '/core/qr.js';
import { adopt, Line, Voice } from './line.js';
import { Mic } from './mic.js';
import { first as firstSlip, Paper, printed } from './paper.js';
import ALL from './words/all.js';
import { guide, rule } from './guide.js';

const $ = (s) => document.querySelector(s), scene = $('.scene'), show = $('.show'), words = $('.words'), chalk = $('.chalk'), paper = new Paper($('.bill')), input = $('.type input'), phone = $('.phone');
$('.tongues').append(...Object.entries(ALL).map(([l, w]) => { const b = document.createElement('button'); b.dataset.l = b.lang = l; b.textContent = w.letter; b.title = w.name; b.setAttribute('aria-label', w.name); return b; }));
const say = (what, l = view?.language) => (ALL[l] ?? ALL.te).box[what];
const el = (tag, className, ...inside) => { const e = document.createElement(tag); if (className) e.className = className; e.append(...inside.filter((x) => x !== null && x !== undefined && x !== false)); return e; };
let full = '', deaf = false, slip = false, view = null, maybe = null, done = null, quiet = 0, saying = '', stood = ['', false], door = 0;
const code = (text, label) => { const rows = qr(text), n = rows.length, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); svg.innerHTML = `<path d="${qrPath(rows)}" fill="#0b1424" shape-rendering="crispEdges"/>`; return svg; };
const voice = new Voice(), mark = (name, on) => scene.classList.toggle(name, on);

// ---------- the screen of the box ----------
/** The lines of the bill, newest last. What does not fit any more stands in the first row as one sum, so that everybody can still add it up. */
function goods(lines, room, language) {
  const cut = lines.length > room ? lines.length - room + 1 : 0, before = lines.slice(0, cut), n = (x) => x.toLocaleString('en-IN');
  return el('ol', 'goods', cut > 0 && el('li', '', el('b', '', `+${cut}`), el('span'), el('b', '', n(before.reduce((s, l) => s + l.amount, 0)))),
    ...lines.slice(cut).map((l) => el('li', l.pencil || l.open ? 'pencil' : '', el('b', '', nameOf(l, language)), el('span', '', amountOf(l.qty, l.unit, language)), el('b', '', n(l.amount)))));
}
/** What has been ordered by phone waits on this screen: whose it is and what it comes to. A finger opens one, and brings it to the counter. */
let looks = false, picked = null, soon = 0; const look = (n = null, on = true) => { looks = on; picked = n; clearTimeout(soon); if (on) soon = setTimeout(() => look(null, false), 25_000); draw(); };
function waiting(orders, language) {
  const own = ALL[language].owner, one = orders.find((o) => o.n === picked), money = (n) => `₹${n.toLocaleString('en-IN')}`, who = (o) => (o.name ? inLetters(o.name, language) : o.tel ? `…${o.tel.slice(-4)}` : nameOf(o.lines[0], language)), hand = (kind, text) => { const b = el('button', kind, text); b.type = 'button'; return b; };
  show.className = 'show is-waiting'; if (one) { show.replaceChildren(el('h2', '', who(one)), one.tel && one.name ? el('p', 'tel', one.tel) : '', goods(one.lines, 5, language), el('p', 'all', money(one.sum)), hand('take', own.fetch), hand('leave', own.gone)); return; }
  const more = orders.length - 5; show.replaceChildren(el('h2', '', own.orders), el('ol', 'orders', ...orders.slice(0, 5).map((o) => { const b = hand('', ''); b.dataset.n = o.n; b.append(el('b', '', who(o)), el('span', '', money(o.sum))); return el('li', '', b); }), more > 0 && el('li', 'more', `+${more}`)));
}
let large = null, kept = 0; const tidyUp = () => { clearTimeout(kept); if (large) { large = null; draw(); } }; // the figure the owner has asked for: it goes with the next word, and after a while by itself
let past = null; // the paid bill that was still on the screen when the owner came: they do not want to look at it
function draw() {
  const now = maybe ?? view; if (!now || door) return;
  if (large) { const { rupees, amount, of } = large, [, many, unit] = /^([\d.,]+)\s*(.*)$/.exec(amount ?? '') ?? [], n = rupees?.toLocaleString('en-IN'); show.className = 'show is-told'; show.style.setProperty('--long', Math.max(3, (n ?? many ?? amount).length)); show.replaceChildren(...[of && el('p', 'of', of), n ? el('p', 'sum', el('small', '', '₹'), n) : el('p', 'sum', many ?? amount), !n && unit && el('p', 'of', unit)].filter(Boolean)); chalk.replaceChildren(); return; }
  const { orders = [] } = now, busy = now.bill.lines.length > 0 || Boolean(now.talk?.offers.length), rung = $('.rung'); if (!orders.length) { looks = false; picked = null; }
  rung.hidden = !orders.length || !busy || looks; rung.querySelector('b').textContent = orders.length; if (orders.length && (looks || !busy)) { waiting(orders, now.language); return; }
  const b = now.bill.status === 'paid' && now.bill.no === past ? { ...now.bill, lines: [], total: 0 } : now.bill, talk = now.talk, offers = talk?.offers ?? [], rupees = (n) => el('p', 'sum', el('small', '', '₹'), n.toLocaleString('en-IN'));
  document.documentElement.lang = now.language; show.className = `show is-${b.status} ${b.open || talk?.open ? 'open' : ''}`;
  if (talk && offers.length) { show.replaceChildren(...[offers.length > 1 && el('p', 'before', ...offers.slice(0, -1).slice(-3).map((o) => el('s', '', String(o)))), rupees(offers.at(-1))].filter(Boolean)); show.style.setProperty('--long', 3); } else if (!b.lines.length) show.replaceChildren(el('p', 'name', 'బేరం'));
  else {
    const all = [rupees(b.upi ? b.due ?? b.total : b.total)]; show.style.setProperty('--long', Math.max(3, String(b.total).length));
    if (b.was && !b.upi) all.unshift(el('p', 'before', el('s', '', String(b.was))));
    if (b.upi) all.unshift(code(b.upi, `UPI ₹${b.due || b.total}`));
    all.push(goods(b.lines, b.upi ? 3 : 6, now.language));
    if (view.closing?.wait && !maybe) all.push(el('i', 'wait')); else if (view.closing?.until) all.push(el('i', 'wait look')); show.replaceChildren(...all);
  }
  if (!phone.classList.contains('done')) { phone.classList.toggle('up', Boolean(view.sample && b.upi && b.status === 'paying')); phone.querySelector('b').textContent = `₹${b.due || b.total}`; phone.querySelector('span').textContent = say('pay', now.language); }
  chalk.replaceChildren(...b.lines.map((l) => { const old = chalk.querySelector(`[data-good="${l.good}"]`), row = el('li', l.pencil || l.open ? 'pencil' : '', el('b', '', nameOf(l, now.language)), el('span', '', `${amountOf(l.qty, l.unit, now.language)} × `, ...l.offers.slice(0, -1).slice(-2).filter((o) => o !== l.price).map((o) => el('s', '', String(o))), String(l.price)), el('b', '', l.amount.toLocaleString('en-IN'))); row.dataset.good = l.good; if (old) row.style.animation = 'none'; return row; }));
}
/** The next sentence of a purchase, for whoever is here for the first time. Being the owner is the last step; then it is quiet, until the page is opened again. */
let led = false, asked = 0; const next = $('.next'), rules = () => scene.classList.contains('boss');
function lead() {
  const l = view?.language, g = rules() ? rule(view, ALL[l]?.box.rule, asked) : led || door ? null : guide(view, ALL[l]?.box.try); next.hidden = !g; if (!g) return;
  next.dataset.step = g.step; next.querySelector('small').textContent = g.step === 'owner' ? '' : ALL[l].box.try[0]; const b = next.querySelector('b'); if (b.textContent !== g.text) { b.textContent = g.text; next.style.animation = 'none'; next.offsetWidth; next.style.animation = ''; }
}
next.addEventListener('click', () => {
  if (next.dataset.step !== 'owner') { const text = next.querySelector('b').textContent; if (next.dataset.step === 'boss') asked++; next.hidden = true; write(text); voice.wake(); line.send({ t: 'text', text }); setTimeout(lead, 4000); return; }
  led = true; lead(); inside();
});
/** The other side of the sample shop: nobody has to scan or fill in anything to try it. */
function inside() { const to = `/owner?look#${line.shop.id}.${line.shop.key}`; if (matchMedia('(max-aspect-ratio: 1/1)').matches || !open(to, '_blank')) location.assign(to); }
/** The bill comes out in front and hangs over the edge of the counter. The scene moves up to show it. The next customer tears it off. */
async function print() {
  const b = view.bill, mine = `${b.no} ${b.status}`, up = (mm) => scene.style.setProperty('--bill', mm);
  if (slip && b.status !== 'paid' && !b.lines.length) return; slip = false; // the first slip of the shop hangs there until somebody buys
  if (b.status !== 'paid') { paper.tear(); up(0); done = mine; return; }
  if (done === mine) return; const first = done === null; done = mine; if (!first) up(paper.print(await printed(view)));
}
/** Before the microphone is open: what to do, and where the voice goes. */
const greet = () => { write(deaf ? say('deaf', view.language) : say('hint', view.language)[0], true); if (!deaf) words.append(el('small', '', say('to', view.language))); };
const write = (text, mine = false, passing = false) => { words.textContent = text; words.classList.toggle('mine', mine); if (!passing) stood = [text, mine]; };

// ---------- before anybody has touched it ----------
/** The box plays a small purchase, so that nobody has to explain it (server/show.js). The first touch ends it for good. */
let hands = matchMedia('(prefers-reduced-motion: reduce)').matches, act = 0, soonest = 0;
const doze = () => { clearTimeout(soonest); if (!hands) soonest = setTimeout(() => { if (view?.sample && !view.bill.lines.length && !mic.wanted && !document.hidden && !door && full !== day()) line.send({ t: 'show' }); else doze(); }, 4000); };
async function play(steps) {
  if (hands || act || !steps.length) return; const me = act = Math.random(), pause = (ms) => new Promise((r) => { setTimeout(r, ms); }); words.setAttribute('aria-live', 'off'); mark('shows', true);
  for (let round = 0; round < 3; round++) {
    for (const { text, mine, view: then } of steps) { if (act !== me) return; maybe = then; write(text, mine, true); words.append(el('small', '', say('hint')[0])); draw(); if (then.bill.status === 'paid') { const strip = await printed(then); if (act !== me) return; scene.style.setProperty('--bill', paper.print(strip)); await pause(2600); } await pause(1000 + 45 * text.length); }
    if (act !== me) return; maybe = null; sweep(); greet(); draw(); await pause(8000); if (act === me) mark('shows', true);
  }
  if (act === me) curtain();
}
const sweep = () => { paper.tear(); scene.style.setProperty('--bill', 0); mark('shows', false); };
function curtain() { clearTimeout(soonest); if (!act) return; act = 0; maybe = null; sweep(); words.setAttribute('aria-live', 'polite'); greet(); draw(); }
for (const e of ['pointerdown', 'keydown', 'focusin']) addEventListener(e, () => { hands = true; curtain(); }, { capture: true });

// ---------- the line ----------
adopt();
const silent = () => { clearTimeout(quiet); saying = ''; mark('speaks', false); mic.finder?.strict(false); }, tell = (what) => write(say(what), true, true);
let tongue = 'te';
/** A link may say the language: /#te. Else the first language of this browser that is not English, because in India nearly every browser speaks English and its owner something else as well. */
const wish = () => { const l = location.hash.slice(1); return l in ALL ? l : null; }, own = navigator.languages.map((x) => x.split('-')[0].replace(/^or$/, 'od')).filter((x) => x in ALL);
function speak(l) { view = null; done = null; paper.tear(); if (wish()) history.replaceState(null, '', `#${l}`); line.anew(l); }
addEventListener('hashchange', () => { const l = wish(); if (l && view?.sample && view.language !== l) speak(l); });
/** A shopkeeper in Andhra touched the box for a minute and nothing happened: the browser had closed the microphone, and nobody said so. */
let leave = null, refused = false; navigator.permissions?.query?.({ name: 'microphone' }).then((p) => { leave = p; p.onchange = () => { if (p.state === 'granted' && refused) listen(true); }; }).catch(() => {});
const ask = () => write(say('mic')[0], true); function closed(e) { refused = true; if (['NotFoundError', 'NotReadableError', 'OverconstrainedError'].includes(e?.name) || !navigator.mediaDevices) { write(say('mic')[2], true); input.focus(); } else { ask(); words.append(el('small', '', say('mic')[1])); } }
/** The money for listening is used up until midnight in India: then the box is off, whatever it was doing, and the place to type is there. */
const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
function enough() { full = day(); voice.stop(); clearTimeout(quiet); silent(); listen(false); for (const m of ['on', 'busy', 'lost']) mark(m, false); mark('full', true); write(say('enough', view.language), true); words.append(el('small', '', say('later', view.language))); input.focus(); }
const line = new Line({
  ready: () => { if (mic.open) line.send({ t: 'listen' }); if (scene.classList.contains('lost')) { mark('lost', false); write(...stood); } },
  away: () => { mark('lost', true); mark('busy', false); tell('away'); },
  shop: () => { if (door) { clearTimeout(door); door = 0; } }, // the code on the screen has done its work
  view: ({ view: next }) => { if (!view && next.sample && wish() && next.language !== wish()) { speak(wish()); return; } const first = !view || view.language !== next.language; if (first) doze(); else curtain(); if (door && view && next.bill.lines.length !== view.bill.lines.length) { clearTimeout(door); door = 0; } view = next; maybe = null; if (first) { if (!mic.open) greet(); input.placeholder = say('hint', view.language)[1]; document.querySelectorAll('.tongues button').forEach((b) => { b.classList.toggle('now', b.dataset.l === view.language); if (b.dataset.l === view.language) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2 }); }); $('.yours').textContent = say('mine', view.language); $('.movie').textContent = say('film', view.language); $('.lift').href = `/call#${view.language}`; $('.movie').href = `/film#${view.language}`; $('.lift').title = ALL[view.language].call.ring; $('.lift').setAttribute('aria-label', ALL[view.language].call.ring); $('.movie').href = `/film#${view.language}`; } $('.yours').hidden = $('.movie').hidden = $('.lift').hidden = !view.sample; draw(); lead(); print().catch(console.error); },
  words: ({ text, pace }) => { mic.finder?.pace(pace); if (saying) { voice.stop(); line.send({ t: 'quiet' }); silent(); } mark('busy', true); write(text, false, true); },
  maybe: (m) => { maybe = m.view; draw(); },
  figure: ({ rupees, amount, of }) => { large = { rupees, amount, of }; clearTimeout(kept); kept = setTimeout(tidyUp, 12_000); draw(); },
  heard: ({ text }) => { mark('busy', false); tidyUp(); if (text) write(text); else { write(...stood); if (maybe) { maybe = null; draw(); } } }, // it was only a noise
  meant: () => mic.finder?.meant(),
  say: ({ text, language, rate }) => { write(text, true); if (!rate) return; saying = text; tongue = language; clearTimeout(quiet); mark('speaks', true); mic.finder?.strict(true); voice.begin(rate); },
  sound: (bytes) => { if (saying) voice.add(bytes); }, said: ({ silent: none }) => { clearTimeout(quiet); if (none && saying) voice.own(saying, tongue, () => { line.send({ t: 'quiet' }); silent(); }); else quiet = setTimeout(silent, voice.left + 200); },
  show: ({ steps }) => play(steps),
  boss: ({ left }) => { const fresh = left > 0 && !scene.classList.contains('boss'); if (fresh) { hands = true; curtain(); if (view?.bill.status === 'paid') { past = view.bill.no; draw(); } } if (left && door) shut(); scene.style.setProperty('--left', `${left}ms`); mark('boss', false); void scene.offsetWidth; mark('boss', left > 0); lead(); clearTimeout(ruled); if (left) ruled = setTimeout(() => { mark('boss', false); lead(); tidyUp(); }, left); else tidyUp(); if (fresh && !mic.wanted && !deaf) { if (leave?.state === 'granted') listen(true); else ask(); } }, // the owner stands here: a bar shows how long
  slip: async (it) => { slip = true; scene.style.setProperty('--bill', paper.print(await firstSlip({ ...it, language: view.language }))); },
  door: ({ url, key }) => { const { shop } = line; door = setTimeout(shut, 60_000); lead(); show.className = 'show'; show.replaceChildren(code(`${url}/owner#${shop.id}.${key ?? shop.key}`, 'Owner')); tell('owner'); },
  trouble: ({ why }) => { if (why === 'no_key') { deaf = true; greet(); input.focus(); } else if (why === 'enough') enough(); else if (why === 'again') tell('again'); else if (why === 'busy' || why === 'ear_lost') tell('wait'); console.warn('Beram:', why); },
});
line.language = wish() ?? own.find((x) => x !== 'en') ?? own[0] ?? 'te';
const mic = new Mic({
  start: (sound) => { line.send({ t: 'talk' }); line.sound(sound); }, more: (sound) => line.sound(sound), end: () => line.send({ t: 'over' }),
  noise: () => { line.send({ t: 'noise' }); mark('busy', false); if (maybe) { maybe = null; draw(); } }, level: (v) => scene.style.setProperty('--loud', v.toFixed(2)), gone: () => mark('on', false),
  away: () => { mark('on', false); mark('lost', true); }, back: () => { mark('lost', false); mark('on', true); line.send({ t: 'listen' }); },
});
async function listen(on) { if (on && deaf) { greet(); input.focus(); } else if (on && full === day()) enough(); else if (on && !mic.open) { mark('full', false); if (leave?.state === 'prompt') ask(); try { await mic.start(); if (!mic.open) return; refused = false; line.send({ t: 'listen' }); mark('on', true); if (words.classList.contains('mine') && !saying) write(''); } catch (e) { mark('on', false); closed(e); } } else if (!on && mic.wanted) { mic.stop(); for (const m of ['on', 'busy', 'lost']) mark(m, false); } }

// ---------- hands ----------
/** Who holds the knob for a second gets the code for the owner's page. */
let ruled = 0, held = 0; const knob = $('.knob'), shut = () => { clearTimeout(door); door = 0; write(...stood); draw(); lead(); };
knob.addEventListener('pointerdown', () => { clearTimeout(held); held = setTimeout(() => { held = -1; line.send({ t: 'door' }); }, 1000); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) knob.addEventListener(e, () => { if (held > 0) { clearTimeout(held); held = 0; } }); knob.addEventListener('contextmenu', (e) => e.preventDefault());
/** On the orders from the phone. -> was it there? */
function finger(at) {
  const row = at.closest('[data-n]'), did = at.closest('.take') ? 'fetch' : at.closest('.leave') ? 'unorder' : null; if (at.closest('.rung')) { look(); return true; } if (row) { look(Number(row.dataset.n)); return true; }
  if (did) { line.send({ t: 'press', facts: [{ do: did, n: picked }] }); look(null, false); return true; } if (picked !== null) { look(null, looks); return true; } return false;
}
$('.box').addEventListener('click', (e) => { if (e.target.closest('.wall')) return; if (held < 0) { held = 0; return; } if (door) { shut(); return; } if (finger(e.target)) return; if (e.target.closest('.mute')) listen(!mic.wanted); else if (e.target.closest('.knob') && mic.open) { mic.finder?.anybody(); line.send({ t: 'press', facts: [{ do: 'next' }] }); } else listen(true); });
phone.addEventListener('click', () => { if (phone.classList.contains('done')) return; phone.classList.add('done'); line.send({ t: 'pay' }); setTimeout(() => { phone.classList.remove('up'); setTimeout(() => phone.classList.remove('done'), 600); }, 1500); });
$('.type').addEventListener('submit', (e) => { e.preventDefault(); const text = input.value.trim(); if (text) line.send({ t: 'text', text }); input.value = ''; });
$('.yours').addEventListener('click', (e) => { if (view?.sample) { inside(); return; } if (matchMedia('(max-aspect-ratio: 1/1)').matches) location.assign(`/owner#${line.shop.id}.${line.shop.key}`); else if (door) shut(); else line.send({ t: 'door' }); e.preventDefault(); }); // on a phone the owner is already holding it; on the counter the phone has to read the code
$('.tongues').addEventListener('click', (e) => { const l = e.target.dataset.l; if (l) speak(l); });
addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('input, button, a') && !mic.wanted) { e.preventDefault(); voice.wake?.(); listen(true); } }); // a laptop without a touch screen

/** Where things are on the picture of the box: the upper and the lower part of it, and in the lower part the buttons, the light and the slot. */
const at = await (await fetch('/pictures/box.json')).json(), all = { x: 0, y: 0, w: at.width, h: at.height };
const place = (s, { x, y, w, h }, inside = all) => { for (const [k, v] of Object.entries({ x: (x - inside.x) / inside.w, y: (y - inside.y) / inside.h, w: w / inside.w, h: h / inside.h })) $(s).style.setProperty(`--${k}`, `${v * 100}%`); };
for (const s of ['glass', 'top', 'low']) place(`.${s}`, at[s]); place('.screen', at.screen, at.glass); for (const s of ['led', 'mute', 'knob', 'slot']) place(s === 'slot' ? '.bill' : `.${s}`, at[s], at.low);
for (const s of ['top', 'low']) scene.style.setProperty(`--${s[0]}h`, at[s].h / at.mm); document.documentElement.classList.add('ready');
