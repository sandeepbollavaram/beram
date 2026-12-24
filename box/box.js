// The box as a page: its screen, its signboard, its paper, and the words of the people around it.
import { amountOf, nameOf } from '/core/say.js';
import { qr, qrPath } from '/core/qr.js';
import { Line, Voice } from './line.js';
import { Mic } from './mic.js';
import { printed } from './paper.js';

const $ = (s) => document.querySelector(s), scene = $('.scene'), show = $('.show'), words = $('.words'), chalk = $('.chalk'), slot = $('.slot'), input = $('.type input');
const HINT = { te: ['పెట్టెను తాకి, మామూలుగా మాట్లాడండి', 'లేదా ఇక్కడ రాయండి'], hi: ['डिब्बे को छुएँ और आम बात करें', 'या यहाँ लिखें'], ta: ['பெட்டியைத் தொட்டு, சாதாரணமா பேசுங்க', 'அல்லது இங்கே எழுதுங்க'], en: ['Touch the box and talk as you always do', 'or type here'] };
const el = (tag, className, ...inside) => { const e = document.createElement(tag); if (className) e.className = className; e.append(...inside.filter((x) => x !== null && x !== undefined && x !== false)); return e; };
let view = null, maybe = null, bill = null, quiet = 0, saying = '';
const voice = new Voice(), mark = (name, on) => scene.classList.toggle(name, on);

// ---------- the screen of the box ----------
function draw() {
  const now = maybe ?? view; if (!now) return;
  const b = now.bill, talk = now.talk, offers = talk?.offers ?? [], rupees = (n) => el('p', 'sum', el('small', '', '₹'), n.toLocaleString('en-IN'));
  document.documentElement.lang = now.language; show.className = `show is-${b.status} ${b.open || talk?.open ? 'open' : ''}`;
  if (talk && offers.length) { show.replaceChildren(...[offers.length > 1 && el('p', 'before', ...offers.slice(0, -1).slice(-3).map((o) => el('s', '', String(o)))), rupees(offers.at(-1))].filter(Boolean)); show.style.setProperty('--long', 3); } else if (!b.lines.length) show.replaceChildren(el('p', 'name', 'బేరం'));
  else {
    const all = [rupees(b.total)]; show.style.setProperty('--long', Math.max(3, String(b.total).length));
    if (b.was && !b.upi) all.unshift(el('p', 'before', el('s', '', String(b.was))));
    if (b.upi) { const rows = qr(b.upi), n = rows.length, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `UPI ₹${b.total}`); svg.innerHTML = `<path d="${qrPath(rows)}" fill="#0b1424" shape-rendering="crispEdges"/>`; all.unshift(svg); }
    if (view.closing?.wait && !maybe) all.push(el('i', 'wait')); show.replaceChildren(...all);
  }
  chalk.replaceChildren(...b.lines.map((l) => { const old = chalk.querySelector(`[data-good="${l.good}"]`), row = el('li', l.pencil || l.open ? 'pencil' : '', el('b', '', nameOf(l, now.language)), el('span', '', `${amountOf(l.qty, l.unit, now.language)} × `, ...l.offers.slice(0, -1).slice(-2).filter((o) => o !== l.price).map((o) => el('s', '', String(o))), String(l.price)), el('b', '', l.amount.toLocaleString('en-IN'))); row.dataset.good = l.good; if (old) row.style.animation = 'none'; return row; }));
}
/** The bill comes out behind the signboard. The next customer tears it off. */
async function paper() {
  const b = view.bill, mine = `${b.no} ${b.status}`;
  if (b.status !== 'paid') { const old = slot.querySelector('.bill:not(.torn)'); if (old) { old.classList.add('torn'); setTimeout(() => old.remove(), 700); } bill = mine; return; }
  if (bill === mine) return; const first = bill === null; bill = mine; if (first) return;
  slot.replaceChildren(el('div', 'bill', await printed(view)));
}
const write = (text, mine = false) => { words.textContent = text; words.classList.toggle('mine', mine); };

// ---------- the line ----------
const silent = () => { clearTimeout(quiet); saying = ''; mark('speaks', false); mic.finder?.strict(false); };
const line = new Line({
  view: ({ view: next }) => { const first = !view || view.language !== next.language; view = next; maybe = null; if (first) { if (!mic.open) write(HINT[view.language][0], true); input.placeholder = HINT[view.language][1]; document.querySelectorAll('.tongues button').forEach((b) => b.classList.toggle('now', b.dataset.l === view.language)); } draw(); paper(); },
  words: ({ text }) => { if (saying) { voice.stop(); line.send({ t: 'quiet' }); silent(); } mark('busy', true); write(text); },
  maybe: (m) => { maybe = m.view; if (m.whole) mic.finder?.soon(); draw(); },
  heard: ({ text }) => { mark('busy', false); if (text) write(text); else if (maybe) { maybe = null; draw(); } },
  say: ({ text, rate }) => { write(text, true); if (!rate) return; saying = text; clearTimeout(quiet); mark('speaks', true); mic.finder?.strict(true); voice.begin(rate); },
  sound: (bytes) => { if (saying) voice.add(bytes); }, said: () => { clearTimeout(quiet); quiet = setTimeout(silent, voice.left + 200); },
  trouble: ({ why }) => { if (why === 'no_key') input.focus(); console.warn('Beram:', why); },
});
line.language = (navigator.language ?? 'te').slice(0, 2);
const mic = new Mic({
  start: (sound) => { line.send({ t: 'talk' }); line.sound(sound); }, more: (sound) => line.sound(sound), end: () => line.send({ t: 'over' }),
  noise: () => { line.send({ t: 'noise' }); mark('busy', false); if (maybe) { maybe = null; draw(); } }, level: (v) => scene.style.setProperty('--loud', v.toFixed(2)), gone: () => mark('on', false),
});
async function listen(on) { if (on && !mic.open) { try { await mic.start(); mark('on', true); if (words.classList.contains('mine') && !saying) write(''); } catch { mark('on', false); input.focus(); } } else if (!on && mic.open) { mic.stop(); mark('on', false); mark('busy', false); } }

// ---------- hands ----------
$('.box').addEventListener('click', (e) => { if (e.target.closest('.mute')) listen(!mic.open); else if (e.target.closest('.knob') && mic.open) line.send({ t: 'press', facts: [{ do: 'next' }] }); else listen(true); });
$('.type').addEventListener('submit', (e) => { e.preventDefault(); const text = input.value.trim(); if (text) line.send({ t: 'text', text }); input.value = ''; });
$('.tongues').addEventListener('click', (e) => { const l = e.target.dataset.l; if (l) { view = null; bill = null; line.anew(l); } });

/** Where the screen, the slot and the buttons are on the picture of the box. */
const at = await (await fetch('/pictures/box.json')).json(), place = (node, { x, y, w, h }) => { for (const [k, v] of Object.entries({ x: x / at.width, y: y / at.height, w: w / at.width, h: (h ?? 0) / at.height })) node.style.setProperty(`--${k}`, `${v * 100}%`); };
scene.style.setProperty('--shape', at.width / at.height); for (const [name, s] of Object.entries({ screen: '.screen', slot: '.slot', led: '.led', mute: '.mute', knob: '.knob' })) place($(s), at[name]);
