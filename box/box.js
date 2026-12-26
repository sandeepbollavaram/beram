// The box as a page: its screen, its signboard, its paper, and the words of the people around it.
import { amountOf, nameOf } from '/core/say.js';
import { qr, qrPath } from '/core/qr.js';
import { adopt, Line, Voice } from './line.js';
import { Mic } from './mic.js';
import { first as firstSlip, Paper, printed } from './paper.js';

const $ = (s) => document.querySelector(s), scene = $('.scene'), show = $('.show'), words = $('.words'), chalk = $('.chalk'), paper = new Paper($('.bill')), input = $('.type input'), phone = $('.phone');
const HINT = { te: ['పెట్టెను తాకి, మామూలుగా మాట్లాడండి', 'లేదా ఇక్కడ రాయండి'], hi: ['डिब्बे को छुएँ और आम बात करें', 'या यहाँ लिखें'], ta: ['பெட்டியைத் தொட்டு, சாதாரணமா பேசுங்க', 'அல்லது இங்கே எழுதுங்க'], kn: ['ಪೆಟ್ಟಿಗೆ ಮುಟ್ಟಿ, ಎಂದಿನಂತೆ ಮಾತಾಡಿ', 'ಅಥವಾ ಇಲ್ಲಿ ಬರೆಯಿರಿ'], en: ['Touch the box and talk as you always do', 'or type here'] };
const ENOUGH = { te: 'ఈరోజుకి వినడం అయిపోయింది. ఇక్కడ రాయండి.', hi: 'आज का सुनना पूरा हुआ। यहाँ लिखिए।', ta: 'இன்னைக்கு கேட்டது போதும். இங்க எழுதுங்க.', kn: 'ಇವತ್ತಿಗೆ ಕೇಳಿದ್ದು ಸಾಕು. ಇಲ್ಲಿ ಬರೆಯಿರಿ.', en: 'Enough listening for today. Please type.' };
const TO = { te: 'మీ మాటలను Sarvam AI రాస్తుంది, దాచుకోవచ్చు కూడా', hi: 'आपकी बात Sarvam AI लिखता है, और रख भी सकता है', ta: 'நீங்க பேசுறதை Sarvam AI எழுதும், வச்சுக்கவும் செய்யலாம்', kn: 'ನಿಮ್ಮ ಮಾತನ್ನು Sarvam AI ಬರೆಯುತ್ತದೆ, ಇಟ್ಟುಕೊಳ್ಳಲೂಬಹುದು', en: 'Sarvam AI writes down what you say, and may keep it' };
const DEAF = { te: 'ఇక్కడ ఇంకా వినలేను. కింద రాయండి.', hi: 'यहाँ अभी सुन नहीं सकता। नीचे लिखिए।', ta: 'இங்க இன்னும் கேக்க முடியல. கீழ எழுதுங்க.', kn: 'ಇಲ್ಲಿ ಇನ್ನೂ ಕೇಳಿಸಿಕೊಳ್ಳಲು ಆಗಲ್ಲ. ಕೆಳಗೆ ಬರೆಯಿರಿ.', en: 'I cannot listen here yet. Please type below.' };
const PAY = { te: 'నమూనా చెల్లింపు', hi: 'नमूना भुगतान', ta: 'மாதிரி கட்டணம்', kn: 'ಮಾದರಿ ಪಾವತಿ', en: 'Pretend to pay' };
const AGAIN = { te: 'ఇంకోసారి చెప్పండి', hi: 'एक बार फिर बोलिए', ta: 'இன்னொரு தடவை சொல்லுங்க', kn: 'ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ', en: 'Please say that once more' };
const AWAY = { te: 'ఇంటర్నెట్ కోసం చూస్తున్నాను…', hi: 'इंटरनेट का इंतज़ार…', ta: 'இன்டர்நெட்டுக்காகக் காத்திருக்கேன்…', kn: 'ಇಂಟರ್ನೆಟ್‌ಗಾಗಿ ಕಾಯ್ತಿದ್ದೀನಿ…', en: 'Waiting for the internet…' };
const MINE = { te: 'నా షాపు', hi: 'मेरी दुकान', ta: 'என் கடை', kn: 'ನನ್ನ ಅಂಗಡಿ', en: 'My shop' }, FILM = { te: 'సినిమా', hi: 'फ़िल्म', ta: 'படம்', kn: 'ಚಿತ್ರ', en: 'The film' };
const OWNER = { te: 'యజమాని ఫోన్‌తో స్కాన్ చేయండి', hi: 'मालिक के फ़ोन से स्कैन करें', ta: 'உரிமையாளர் ஃபோனில் ஸ்கேன் செய்க', kn: 'ಮಾಲೀಕರ ಫೋನ್‌ನಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', en: 'Scan with the owner\'s phone' };
const WAIT = { te: 'ఒక్క క్షణం…', hi: 'एक पल…', ta: 'ஒரு நிமிஷம்…', kn: 'ಒಂದು ಕ್ಷಣ…', en: 'One moment…' };
const el = (tag, className, ...inside) => { const e = document.createElement(tag); if (className) e.className = className; e.append(...inside.filter((x) => x !== null && x !== undefined && x !== false)); return e; };
let deaf = false, slip = false, view = null, maybe = null, done = null, quiet = 0, saying = '', stood = ['', false], door = 0;
const code = (text, label) => { const rows = qr(text), n = rows.length, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); svg.innerHTML = `<path d="${qrPath(rows)}" fill="#0b1424" shape-rendering="crispEdges"/>`; return svg; };
const voice = new Voice(), mark = (name, on) => scene.classList.toggle(name, on);

// ---------- the screen of the box ----------
/** The lines of the bill, newest last. What does not fit any more stands in the first row as one sum, so that everybody can still add it up. */
function goods(lines, room, language) {
  const cut = lines.length > room ? lines.length - room + 1 : 0, before = lines.slice(0, cut), n = (x) => x.toLocaleString('en-IN');
  return el('ol', 'goods', cut > 0 && el('li', '', el('b', '', `+${cut}`), el('span'), el('b', '', n(before.reduce((s, l) => s + l.amount, 0)))),
    ...lines.slice(cut).map((l) => el('li', l.pencil || l.open ? 'pencil' : '', el('b', '', nameOf(l, language)), el('span', '', amountOf(l.qty, l.unit, language)), el('b', '', n(l.amount)))));
}
function draw() {
  const now = maybe ?? view; if (!now || door) return;
  const b = now.bill, talk = now.talk, offers = talk?.offers ?? [], rupees = (n) => el('p', 'sum', el('small', '', '₹'), n.toLocaleString('en-IN'));
  document.documentElement.lang = now.language; show.className = `show is-${b.status} ${b.open || talk?.open ? 'open' : ''}`;
  if (talk && offers.length) { show.replaceChildren(...[offers.length > 1 && el('p', 'before', ...offers.slice(0, -1).slice(-3).map((o) => el('s', '', String(o)))), rupees(offers.at(-1))].filter(Boolean)); show.style.setProperty('--long', 3); } else if (!b.lines.length) show.replaceChildren(el('p', 'name', 'బేరం'));
  else {
    const all = [rupees(b.total)]; show.style.setProperty('--long', Math.max(3, String(b.total).length));
    if (b.was && !b.upi) all.unshift(el('p', 'before', el('s', '', String(b.was))));
    if (b.upi) all.unshift(code(b.upi, `UPI ₹${b.total}`));
    all.push(goods(b.lines, b.upi ? 3 : 6, now.language));
    if (view.closing?.wait && !maybe) all.push(el('i', 'wait')); else if (view.closing?.until) all.push(el('i', 'wait look')); show.replaceChildren(...all);
  }
  if (!phone.classList.contains('done')) { phone.classList.toggle('up', Boolean(view.sample && b.upi && b.status === 'paying')); phone.querySelector('b').textContent = `₹${b.total}`; phone.querySelector('span').textContent = PAY[now.language]; }
  chalk.replaceChildren(...b.lines.map((l) => { const old = chalk.querySelector(`[data-good="${l.good}"]`), row = el('li', l.pencil || l.open ? 'pencil' : '', el('b', '', nameOf(l, now.language)), el('span', '', `${amountOf(l.qty, l.unit, now.language)} × `, ...l.offers.slice(0, -1).slice(-2).filter((o) => o !== l.price).map((o) => el('s', '', String(o))), String(l.price)), el('b', '', l.amount.toLocaleString('en-IN'))); row.dataset.good = l.good; if (old) row.style.animation = 'none'; return row; }));
}
/** The bill comes out in front and hangs over the edge of the counter. The scene moves up to show it. The next customer tears it off. */
async function print() {
  const b = view.bill, mine = `${b.no} ${b.status}`, up = (mm) => scene.style.setProperty('--bill', mm);
  if (slip && b.status !== 'paid' && !b.lines.length) return; slip = false; // the first slip of the shop hangs there until somebody buys
  if (b.status !== 'paid') { paper.tear(); up(0); done = mine; return; }
  if (done === mine) return; const first = done === null; done = mine; if (!first) up(paper.print(await printed(view)));
}
/** Before the microphone is open: what to do, and where the voice goes. */
const greet = () => { write(deaf ? DEAF[view.language] : HINT[view.language][0], true); if (!deaf) words.append(el('small', '', TO[view.language])); };
const write = (text, mine = false, passing = false) => { words.textContent = text; words.classList.toggle('mine', mine); if (!passing) stood = [text, mine]; };

// ---------- the line ----------
adopt();
const silent = () => { clearTimeout(quiet); saying = ''; mark('speaks', false); mic.finder?.strict(false); }, tell = (what) => write(what[view?.language ?? 'te'], true, true);
let tongue = 'te';
const line = new Line({
  ready: () => { if (mic.open) line.send({ t: 'listen' }); if (scene.classList.contains('lost')) { mark('lost', false); write(...stood); } },
  away: () => { mark('lost', true); mark('busy', false); tell(AWAY); },
  shop: () => { if (door) { clearTimeout(door); door = 0; } }, // the code on the screen has done its work
  view: ({ view: next }) => { const first = !view || view.language !== next.language; if (door && view && next.bill.lines.length !== view.bill.lines.length) { clearTimeout(door); door = 0; } view = next; maybe = null; if (first) { if (!mic.open) greet(); input.placeholder = HINT[view.language][1]; document.querySelectorAll('.tongues button').forEach((b) => b.classList.toggle('now', b.dataset.l === view.language)); $('.yours').textContent = MINE[view.language]; $('.movie').textContent = FILM[view.language]; $('.movie').href = `/film#${view.language}`; } $('.yours').hidden = $('.movie').hidden = !view.sample; draw(); print().catch(console.error); },
  words: ({ text, pace }) => { mic.finder?.pace(pace); if (saying) { voice.stop(); line.send({ t: 'quiet' }); silent(); } mark('busy', true); write(text, false, true); },
  maybe: (m) => { maybe = m.view; draw(); },
  heard: ({ text }) => { mark('busy', false); if (text) write(text); else { write(...stood); if (maybe) { maybe = null; draw(); } } }, // it was only a noise
  meant: () => mic.finder?.meant(),
  say: ({ text, language, rate }) => { write(text, true); if (!rate) return; saying = text; tongue = language; clearTimeout(quiet); mark('speaks', true); mic.finder?.strict(true); voice.begin(rate); },
  sound: (bytes) => { if (saying) voice.add(bytes); }, said: ({ silent: none }) => { clearTimeout(quiet); if (none && saying) voice.own(saying, tongue, () => { line.send({ t: 'quiet' }); silent(); }); else quiet = setTimeout(silent, voice.left + 200); },
  slip: async (it) => { slip = true; scene.style.setProperty('--bill', paper.print(await firstSlip({ ...it, language: view.language }))); },
  door: ({ url, key }) => { const { shop } = line; door = setTimeout(shut, 60_000); show.className = 'show'; show.replaceChildren(code(`${url}/owner#${shop.id}.${key ?? shop.key}`, 'Owner')); tell(OWNER); },
  trouble: ({ why }) => { if (why === 'no_key') { deaf = true; greet(); input.focus(); } else if (why === 'enough') { write(ENOUGH[view.language], true); listen(false); input.focus(); } else if (why === 'again') tell(AGAIN); else if (why === 'busy' || why === 'ear_lost') tell(WAIT); console.warn('Beram:', why); },
});
line.language = (navigator.language ?? 'te').slice(0, 2);
const mic = new Mic({
  start: (sound) => { line.send({ t: 'talk' }); line.sound(sound); }, more: (sound) => line.sound(sound), end: () => line.send({ t: 'over' }),
  noise: () => { line.send({ t: 'noise' }); mark('busy', false); if (maybe) { maybe = null; draw(); } }, level: (v) => scene.style.setProperty('--loud', v.toFixed(2)), gone: () => mark('on', false),
  away: () => { mark('on', false); mark('lost', true); }, back: () => { mark('lost', false); mark('on', true); line.send({ t: 'listen' }); },
});
async function listen(on) { if (on && deaf) { greet(); input.focus(); } else if (on && !mic.open) { try { await mic.start(); line.send({ t: 'listen' }); mark('on', true); if (words.classList.contains('mine') && !saying) write(''); } catch { mark('on', false); input.focus(); } } else if (!on && mic.wanted) { mic.stop(); for (const m of ['on', 'busy', 'lost']) mark(m, false); } }

// ---------- hands ----------
/** Who holds the knob for a second gets the code for the owner's page. */
let held = 0; const knob = $('.knob'), shut = () => { clearTimeout(door); door = 0; write(...stood); draw(); };
knob.addEventListener('pointerdown', () => { clearTimeout(held); held = setTimeout(() => { held = -1; line.send({ t: 'door' }); }, 1000); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) knob.addEventListener(e, () => { if (held > 0) { clearTimeout(held); held = 0; } }); knob.addEventListener('contextmenu', (e) => e.preventDefault());
$('.box').addEventListener('click', (e) => { if (e.target.closest('.wall')) return; if (held < 0) { held = 0; return; } if (door) { shut(); return; } if (e.target.closest('.mute')) listen(!mic.wanted); else if (e.target.closest('.knob') && mic.open) { mic.finder?.anybody(); line.send({ t: 'press', facts: [{ do: 'next' }] }); } else listen(true); });
phone.addEventListener('click', () => { if (phone.classList.contains('done')) return; phone.classList.add('done'); line.send({ t: 'pay' }); setTimeout(() => { phone.classList.remove('up'); setTimeout(() => phone.classList.remove('done'), 600); }, 1500); });
$('.type').addEventListener('submit', (e) => { e.preventDefault(); const text = input.value.trim(); if (text) line.send({ t: 'text', text }); input.value = ''; });
$('.yours').addEventListener('click', (e) => { if (matchMedia('(max-aspect-ratio: 1/1)').matches) location.assign(`/owner#${line.shop.id}.${line.shop.key}`); else if (door) shut(); else line.send({ t: 'door' }); e.preventDefault(); }); // on a phone the owner is already holding it; on the counter the phone has to read the code
$('.tongues').addEventListener('click', (e) => { const l = e.target.dataset.l; if (l) { view = null; done = null; paper.tear(); line.anew(l); } });

/** Where things are on the picture of the box: the upper and the lower part of it, and in the lower part the buttons, the light and the slot. */
const at = await (await fetch('/pictures/box.json')).json(), all = { x: 0, y: 0, w: at.width, h: at.height };
const place = (s, { x, y, w, h }, inside = all) => { for (const [k, v] of Object.entries({ x: (x - inside.x) / inside.w, y: (y - inside.y) / inside.h, w: w / inside.w, h: h / inside.h })) $(s).style.setProperty(`--${k}`, `${v * 100}%`); };
for (const s of ['glass', 'top', 'low']) place(`.${s}`, at[s]); place('.screen', at.screen, at.glass); for (const s of ['led', 'mute', 'knob', 'slot']) place(s === 'slot' ? '.bill' : `.${s}`, at[s], at.low);
for (const s of ['top', 'low']) scene.style.setProperty(`--${s[0]}h`, at[s].h / at.mm); document.documentElement.classList.add('ready');
