// One device that listens and shows: a phone, a laptop, one day the box itself. Everything goes over one open line.
//
//   device -> {t:'hi', id, key, language, copy, owner}   the shop, or without a key: open a sample shop. owner: this is
//                                            the owner's page. With the owner's key it gets the books as well; with the
//                                            code from the screen of the box it has to wait for the owner's yes
//             {t:'listen'}                   the microphone is on
//             {t:'talk', k, ago} bytes … {t:'over'}  somebody speaks (16 kHz, 16 bit, mono). {t:'noise'}: it was nothing. ago: said
//                                            so many milliseconds ago, when there was no line
//             {t:'late', k}                  sentence k is too old to be sent. Is it written down?
//             {t:'quiet'}                    somebody interrupts Beram, or the device has finished speaking for itself
//             {t:'text', k, text} {t:'press', k, facts, proof}   proof: the PIN or the shop's number, when the UPI ID changes
//             {t:'pin', proof, pin}   four new digits
//             {t:'ping'}                     is anybody there? The answer is {t:'pong'}
//             {t:'pay'}                      sample shops only: somebody pretends to pay the bill
//             {t:'pair', proof}              a key for the owner's phone, please
//             {t:'bring', what, type} bytes … {t:'brought'}   the owner's phone brings a photo of a supplier's bill (paper)
//             or a spoken market list (list) -> {t:'paper', lines} or {t:'list', lines}, see paper.js
//             {t:'plan'} -> {t:'plan', note, lines}   what to buy tomorrow, see plan.js
//             {t:'claim', name, language, upi, kind}   this box is mine. kind: vegetables, kirana or empty
//             {t:'door'}                     what does another device need to come in?
//             {t:'allow', pass, key, as}     the owner lets a phone in that has knocked. as: 'helper' gets a key of its own that
//                                            opens no books. {t:'dismiss'}: all helpers give their keys back
//             {t:'boss', finger, proof}      the owner stands at the box, which shall obey for a moment. Without a finger or a PIN
//                                            the answer is {t:'dare'}. {t:'boss', off: true}: enough
//             {t:'finger', made, proof}      a new finger, see finger.js. Without `made` the answer is {t:'dare', make}. {t:'finger',
//                                            none: true}: forget them all
//             {t:'number', number}           the owner's phone is lost, but this is the number of the shop
//             {t:'hi', box: 1, …}            a thin box: it knows no letters and no rules. It gets pictures, and says where a
//                                            finger was: {t:'touch', k, x, y}. See screen.js and hardware/program
//   server -> {t:'shop', id, key, opening, owner, number}   the shop this device belongs to, and its key. owner: it is the
//                                            owner's key; number: said once, right after the claim
//             {t:'entry', entry}             the journal of a sample shop: its phone keeps a copy and brings it along next time
//             {t:'view', view}               the counter as it is; every device of the shop gets it
//             {t:'words', text, pace} {t:'maybe', view}   while somebody speaks: the words, and what they will do. pace: is the
//                                            sentence 'done' or still 'open'? So long the ear waits for the next word
//             {t:'figure', rupees, amount, of}  the figure an owner has asked for, to be shown large while it is said
//             {t:'heard', text, ms}          the whole sentence
//             {t:'done', k}                  sentence or button number k is written down: the device may forget it
//             {t:'meant'}                    it was for Beram: whoever is much softer stands somewhere else
//             {t:'say', text, language, rate} bytes … {t:'said', silent}   Beram speaks. silent: there was no sound, the
//                                            device may use a voice of its own
//             {t:'trouble', why}             no_key, bad_key, busy, ear_lost, again (sentence k is gone: please say it
//                                            once more), enough (the purse is empty), broken, ask_owner, wrong_number, shut
//                                            (this key opens nothing any more), taken (choose another name for the shop),
//                                            not_here (it cannot be claimed)
//             {t:'books', books}             goods, day, account book, settings: after every change. A helper gets the goods only
//             {t:'paired', key}              what the owner's phone has to send along with a payment message
//             {t:'door', url, key}           no key: the one this device has
//             {t:'knock', pass}              a phone wants to come in
//             {t:'dare', dare, fingers}      a number to be signed by one of these fingers
//             {t:'boss', left, boxes}        so many milliseconds the box obeys whoever stands there. {t:'finger', count}: it is kept
//             {t:'slip', name, number}       to be printed for the owner
//             {t:'screen', data} {t:'note', data} {t:'away', data} {t:'slip', data, h}   for a thin box: what it shows, what it
//                                            shows for a moment, what it shows when there is no line, and a bill for its printer. Runs of colour, see picture.js
//             {t:'anew'}                     this line ends soon: please open the next one. Closed with 4000: nobody was there
//
// If a line breaks, the device sends everything again that is not done. `k` is the number of a sentence or a button, so
// that nothing gets onto the bill twice.

import { LANGUAGES } from '../core/lexicon.js';
import { loose, rewrite, sound } from '../core/letters.js';
import { isUpiId, total } from '../core/bill.js';
import { pieces, split } from '../core/hear.js';
import { say } from '../core/say.js';
import { bargaining, due, shelfOf, tidy } from '../core/shop.js';
import { tongue } from '../core/tongue.js';
import { chat } from './chat.js';
import { show } from './show.js';
import { list, paper } from './paper.js';
import { numberSlip, pressed, screen, slip } from './screen.js';
import { plan } from './plan.js';
import { shopCode } from './shops.js';
import { VOICE_RATE } from './sarvam.js';
import { dare, fits, shown } from './finger.js';

const BY = new Set(['owner', 'customer']);
const STILL = 900; // others talk on in the background, but at the counter no new word has come: the sentence is over
const LISTING = 1100; // whoever is counting up what they need goes on after a breath. The bill grows at once, only Beram's voice waits
const BREATH = 1200; // "two kilos …" "… of tomatoes"
const LATELY = 60_000; // what was said longer ago has nothing to do with this sentence
const TALK = 300_000; // so long a talk is remembered
const CUT = 5000; // so long after it was interrupted an answer may be said again
const THIN = new Set(['shop', 'say', 'said', 'done', 'trouble', 'meant', 'pong', 'anew', 'heard', 'words']); // what a thin box understands
const STALE = 8000; // who asked something so long ago does not wait for the answer any more
const BOSS = 90_000, MORE = 60_000, ANSWER = 180_000; // milliseconds the box obeys its owner, and after every sentence so many more; so long a question to the finger waits
const BRING = { paper: 3_000_000, list: 1_000_000 }; // bytes: a photo, or 30 seconds of speech
const PRESS = new Set(['confirm', 'stop', 'undo', 'next', 'code', 'paid', 'book', 'fix', 'settings', 'good', 'gone', 'new', 'stock', 'tag', 'floor', 'out', 'back', 'person', 'fetch', 'unorder']), OWNER = new Set(['settings', 'good', 'gone', 'new', 'stock', 'tag', 'floor', 'back', 'person']), HELP = new Set(['tag', 'stock', 'out']); // the second: not for the counter of a shop that has an owner; the third: a helper may, if the owner trusts them

/**
 * service: (room) => what Sarvam may do for this room, or null; service.meet(): see purse.js. spoken: see phrases.js.
 * limits: { life, idle } in seconds, for hosts that end a line after some minutes; { breath } in milliseconds.
 * here: the address of the page, a finger signs it too. only: this server keeps one shop, and this is its name. remember(state), resume: a server that falls asleep between two
 * sentences writes down who was on the line, and goes on with it when it wakes up; the device does not notice.
 */
export function session(line, { rooms, counters, service = null, sample, claim = null, door = null, here = door, limits = {}, only = null, spoken = { get: () => null, keep() {} }, report = () => {}, clock = Date.now, remember = () => {}, resume = null }) {
  let bring = null, planning = false, id = null, room = null, mine = null, ear = null, office = false, helping = false, knocking = null, asked = null, used = clock(), turn = null, last = null, saying = { text: '', until: 0, stop: () => {} }, cut = null, work = Promise.resolve();
  const unsaid = [], waiting = [], said = [], talk = []; // turns whose sentence has not come yet; what was said lately; and the same with Beram's own answers, see chat.js
  let thin = false, was = null, drawing = Promise.resolve(), shows = '';
  /** A thin box: every view becomes a picture, and a bill that has just been closed becomes a strip of paper. One after the other. */
  const draws = (message) => { drawing = drawing.then(async () => {
    if (message.t === 'slip') { const p = await numberSlip(message); line.send({ t: 'slip', data: p.text(), h: p.h }); return; }
    const { view, why } = message, next = why ? (await screen(room ? counters.view(room.shop) : { language: 'te', bill: { lines: [] } }, { why })).picture.text() : (await screen(view)).picture.text(); if (why) { line.send({ t: message.t, data: next }); return; }
    if (next !== shows) { shows = next; line.send({ t: 'screen', data: next }); }
    const closed = view.bill.status === 'paid' && was && was.no === view.bill.no && was.status !== 'paid'; was = view.bill; if (closed && room?.shop.settings.print) { const p = await slip(view, { at: clock() }); line.send({ t: 'slip', data: p.text(), h: p.h }); }
  }).catch((e) => console.error(e.message)); };
  const send = (message) => { if (!thin || !message.t) { line.send(message); return; } /* sound goes to everybody as it is */ if (['view', 'slip'].includes(message.t)) draws(message); else if (THIN.has(message.t)) { const { opening, entry, text, ...rest } = message; line.send(rest); if (message.t === 'trouble' && message.why === 'again') draws({ t: 'note', why: 'again' }); } }, others = (message) => rooms.tell(id, message, send);

  async function hello({ id: wanted, key, pass = null, language, copy, owner = false, box = false }) {
    // whoever has a key already and has scanned the screen of the box stands in front of it; a key that opens nothing any more knocks with what was scanned
    const near = Boolean(owner && pass && wanted && await rooms.passes(wanted, pass));
    thin = Boolean(box) && !owner;
    await service?.meet?.(); room = wanted && key ? await rooms.enter(wanted, key) ?? rooms.restore(String(wanted), key, copy) : null; if (!line.open) return;
    if (room) { id = wanted; office = owner === true && rooms.owns(id, key); helping = owner === true && !office && rooms.helps(id, key); if (near && !office) { helping = false; room = null; knock(pass); return; } } else if (near || (owner && wanted && await rooms.passes(wanted, key))) { id = wanted; knock(near ? pass : key); return; } else if (owner && wanted && key && await rooms.load(wanted)) { send({ t: 'trouble', why: 'shut' }); return; } else {
      const made = await sample(Object.hasOwn(LANGUAGES, language) ? language : 'te', only ?? undefined); if (!made) { send({ t: 'trouble', why: 'taken' }); line.close(4002); return; }
      id = made.id; room = rooms.at(id); office = owner === true; send({ t: 'shop', ...made });
    }
    if (room.opening.sample && copy) { const n = copy.journal?.at?.(-1)?.n ?? 0; for (const entry of room.journal) if (entry.n > n) send({ t: 'entry', entry: { ...entry, crossed: undefined } }); } // what another device has done meanwhile
    settle(); if (near) challenge();
  }
  const mouth = (text, language, own) => speak(text, language, 0, own).catch(console.error), hand = () => (office ? 'owner' : helping ? 'helper' : null); // whose device this is, says the key and not the device
  const state = () => ({ id, office, ...(helping && { helping }), ...(thin && { thin }), ...(asked && { asked }) });
  /** The finger has to sign a number that nobody can know before. While the owner looks for their glasses this server may fall asleep, so the number is written down. */
  const challenge = (make = false) => { asked = { dare: dare(), at: clock() }; remember(state()); send({ t: 'dare', dare: asked.dare, fingers: rooms.fingers(id).map((f) => f.id), ...(make && { make }) }); }, answered = () => { const it = asked; asked = null; remember(state()); return it && clock() - it.at < ANSWER ? it.dare : null; };
  const boxes = () => [...room.watchers].filter((w) => !room.owners.has(w) && !room.helpers.has(w)), bossy = () => !hand() && rooms.boss(id) > 0;
  /** From now on the box obeys whoever stands there, or no longer. Every device shows it. */
  async function lift(ms, hello = false) { const left = await rooms.lift(id, ms), all = { t: 'boss', left, boxes: boxes().length }; for (const w of [...room.watchers]) w(all); if (hello && left && all.boxes) room.mouth?.(say({ act: 'boss' }, room.shop.language), room.shop.language); }
  async function boss({ finger, proof }) {
    if (room.owner && finger) { if (!await fits(rooms.fingers(id), finger, answered(), here)) { send({ t: 'trouble', why: 'finger' }); return; } } else if (room.owner && !proof) { challenge(); return; } else if (room.owner && !await rooms.proves(id, proof)) { send({ t: 'trouble', why: 'wrong_pin' }); return; }
    await lift(BOSS, true);
  }
  /** A finger is shown for the first time: only together with the PIN or the number of the shop. */
  async function finger({ made, proof, none }) {
    if (none) { await rooms.finger(id, null); counters.open(id); return; } if (!made) { challenge(true); return; } const dared = answered();
    if (!proof || !await rooms.proves(id, proof)) { send({ t: 'trouble', why: 'wrong_pin' }); return; } const one = await shown(made, dared, here); if (!one) { send({ t: 'trouble', why: 'finger' }); return; }
    await rooms.finger(id, one); send({ t: 'finger', count: rooms.fingers(id).length }); counters.open(id);
  }
  /** From now on this device belongs to the shop. `slept`: it has all the time, only the server was asleep. */
  function settle(slept = false) {
    room.watchers.add(send); mine = service?.(room) ?? null; remember(state()); was = counters.view(room.shop).bill; for (const e of room.journal.slice(-8)) if (e.said && clock() - e.at < LATELY) said.push(e.said); said.splice(0, said.length - 4);
    if (office) room.owners.add(send); if (helping) room.helpers.add(send); if (!hand()) room.mouth ??= mouth; if (slept) return; if (thin) draws({ t: 'away', why: 'away' });
    send({ t: 'view', view: counters.view(room.shop) }); counters.wake(id); if (office) { send({ t: 'books', books: counters.books(id) }); for (const pass of room.knocks.keys()) send({ t: 'knock', pass }); } if (helping) send({ t: 'books', books: counters.shelf(id) });
    if (!mine) send({ t: 'trouble', why: 'no_key' }); if (bossy()) send({ t: 'boss', left: rooms.boss(id), boxes: boxes().length });
  }
  /** A phone that has only read the code on the screen waits until the owner says yes, or until it knows the number of the shop. */
  function knock(pass, slept = false) {
    const here = rooms.at(id); knocking = pass; remember({ id, pass }); here.knocks.set(pass, (key, helps = false) => { here.knocks.delete(pass); knocking = null; room = here; office = !helps; helping = helps; send({ t: 'shop', id, key, owner: true }); settle(); });
    if (!slept) { for (const tell of here.owners) tell({ t: 'knock', pass }); send({ t: 'trouble', why: 'ask_owner' }); }
  }
  send.shut = () => { room.watchers.delete(send); room.owners.delete(send); room.helpers.delete(send); room = null; send({ t: 'trouble', why: 'shut' }); line.close(4003); };
  const terms = () => Object.keys(room.shop.book).slice(-30); // the people with an account, but no products: see sarvam.js
  const listen = () => { ear ??= mine?.ear({ language: LANGUAGES[room.shop.language].speech, terms: terms(), on: { words, sentence, lost: (why) => { if (why === 'bad_key' || turn || waiting.length) send({ t: 'trouble', why }); } } }); };
  /** Hindi that the ear wrote in Telugu letters gets its own letters back. */
  const own = (text) => { const l = tongue(text, shelfOf(room.shop)); return ['hi', 'ta', 'kn'].includes(l) ? rewrite(text, l) : text; };
  /** Please say that again! Unless it is written down already: the line broke before the device was told. */
  const again = (k) => { if (k && (rooms.knows(id, k) || !rooms.forget(id, k, send))) return; send({ t: 'trouble', why: 'again', ...(k && { k }) }); };
  /** Beram remembers a talk for some minutes. */
  const remembered = (who, text, chat = false) => { const now = clock(); talk.push({ who, text, at: now, ...(chat && { chat }) }); while (talk.length > 10 || now - talk[0].at > TALK) talk.shift(); };
  const nod = (text) => { const list = pieces(split(text).words, shelfOf(room.shop).index); return list.length > 0 && list.every((p) => p.is?.has('nod') || p.is?.has('sigh')); }; // "aa." So the ear writes down a noise
  const echo = (text) => { // the microphone hears Beram
    if (clock() > saying.until + 500 || !saying.text) return false;
    const mine = new Set(split(saying.text).words.map((w) => loose(sound(w.text)))), theirs = split(text).words.map((w) => loose(sound(w.text)));
    return theirs.length > 0 && theirs.filter((w) => mine.has(w)).length / theirs.length > 0.6;
  };

  // ---------- while somebody speaks ----------
  function begin({ k = null, rest = false, ago = 0 } = {}) {
    if (!mine || mine.empty()) { if (mine) send({ t: 'trouble', why: 'enough' }); send({ t: 'done', k }); return; }
    if (k && rooms.knows(id, k)) { send({ t: 'heard', text: '' }); send({ t: 'done', k }); return; } // the line broke before the device was told
    rooms.begin(id, k, send); listen(); turn = { k, rest, ago, at: clock(), text: '', timer: null }; ear.start();
  }
  function end(more = {}) { if (!turn) return; clearTimeout(turn.timer); Object.assign(turn, more, { ended: clock() }); waiting.push(turn); turn = null; ear?.stop(); }
  function words(text) {
    const t = turn ?? waiting.at(-1); if (!t || !text || text === t.text || nod(text) || echo(text)) return;
    t.text = text; const shown = own(text); send({ t: 'words', text: shown, pace: counters.pace(room.shop, text) }); others({ t: 'words', text: shown });
    clearTimeout(t.timer); t.timer = setTimeout(() => { if (t === turn) { end(); begin({ rest: true }); } }, STILL);
    const seen = counters.maybe(room.shop, text); if (seen) { send({ t: 'maybe', ...seen }); others({ t: 'maybe', view: seen.view }); }
  }
  /** Somebody has cut Beram off, with a cough or a word that means nothing: it says its answer once more. */
  function repeat() { const it = cut; cut = null; if (it && clock() - it.at < CUT && !turn && !waiting.length) speak(it.text, it.language, 0, it.own, true); }
  function sentence(text) {
    const t = waiting.shift(); if (!t || (t.noise && !(text && t.text))) { if (t) repeat(); return; } // the ear of the device called it a noise, because it was short. But whoever has said real words has said something
    if (!text || echo(text) || (nod(text) && (t.rest || t.noise || !bargaining(room.shop)))) { if (!t.rest) { send({ t: 'heard', text: '' }); others({ t: 'heard', text: '' }); if (text === null) again(t.k); if (rooms.knows(id, t.k) || !rooms.elsewhere(id, t.k, send)) send({ t: 'done', k: t.k }); } repeat(); return; } // "done" is said by whoever holds the sentence, or when it is written down
    does(() => take(text, t), () => take(text, t, null));
  }
  /** The owner has brought a photo or a spoken list. Reading it takes some seconds; the shop goes on meanwhile. */
  async function brought({ what, type, parts }) {
    try {
      if (!mine || mine.empty()) { send({ t: 'trouble', why: mine ? 'enough' : 'no_key' }); return; }
      const all = Buffer.concat(parts); if (what === 'paper') send({ t: 'paper', lines: await paper(all, type, room.shop, mine) }); else send({ t: 'list', lines: await list(all, room.shop, mine) });
    } catch (e) { console.error(e.message); send({ t: 'trouble', why: 'unread' }); }
  }
  /** What to buy tomorrow. One question at a time: an agent looks at the day and into the calendar, see plan.js. */
  async function planned() {
    if (planning) return; if (!mine?.agent || mine.empty()) { send({ t: 'trouble', why: mine ? 'enough' : 'no_key' }); return; }
    planning = true; try { send({ t: 'plan', ...await plan(room.shop, mine) }); } finally { planning = false; }
  }
  /** One after the other. If something breaks, it is tried once more in the simplest way; the next sentence comes in any case. */
  function does(what, simply = what) {
    work = work.then(what).catch((e) => { console.error(e); report('counter', 'spare', e.message); return simply(); }).catch((e) => { console.error(e); report('counter', 'failed', e.message); send({ t: 'trouble', why: 'broken' }); });
  }

  // ---------- the sentence is over ----------
  async function take(text, t, helper = mine) {
    if (t.k && rooms.knows(id, t.k)) { send({ t: 'heard', text: '' }); send({ t: 'done', k: t.k }); return; } // sent twice
    const shelf = shelfOf(room.shop), list = pieces(split(text).words, shelf.index), goods = list.some((p) => p.k === 'good'), numbers = list.some((p) => ['number', 'amount', 'price', 'each'].includes(p.k));
    if (!t.typed && last && t.at - last.ended < (limits.breath ?? BREATH) && last.numbers && !last.goods && goods && !numbers) { if (last.changed) await counters.press(id, [{ do: 'undo' }], { hand: hand() }); text = `${last.text} ${text}`; } // one sentence, with a breath in between
    const n = room.shop.n, shown = own(text); send({ t: 'heard', text: shown, ms: clock() - t.ended }); others({ t: 'heard', text: shown });
    const obeys = bossy(), reply = await counters.sentence(id, text, { by: obeys ? 'owner' : t.by, k: t.k, before: said, shop: room.shop, service: helper, office, hand: obeys ? 'owner' : hand() }); if (obeys && reply.did) await lift(MORE);
    const listing = reply.adds && !t.typed && (reply.adds > 1 || (last?.adds && t.at - last.ended < 5000)); last = { text, ended: t.ended, goods, numbers, changed: room.shop.n > n, adds: reply.adds }; said.push(text); if (said.length > 4) said.shift(); ear?.hint(terms()); remembered('counter', shown);
    if (reply.saved && t.k) send({ t: 'done', k: t.k }); // what is not on the disk yet stays with the device as well
    if (reply.did && !t.typed) send({ t: 'meant' });
    if (reply.large && !(t.ago > STALE)) send({ t: 'figure', ...reply.large });
    if (reply.text && !(t.ago > STALE)) { // what the shop does not have is told in any case, if not now, then with the next answer
      const names = unsaid.filter((x) => !reply.missing.includes(x)), all = [...names, ...reply.missing], whole = names.length ? `${say({ act: 'strange', name: names }, reply.language)} ${reply.text}` : reply.text;
      unsaid.push(...reply.missing.filter((x) => !unsaid.includes(x))); speak(whole, reply.language, listing ? limits.listing ?? LISTING : /\s/.test(text.trim()) ? 0 : 650, reply.own || names.length > 0).then((told) => { if (told !== false) for (const x of all) if (unsaid.includes(x)) unsaid.splice(unsaid.indexOf(x), 1); }).catch((e) => console.error(e.message));
    } else if (!reply.did && cut) repeat(); else if (!reply.did && t.by !== 'owner' && !obeys) gossip(reply.language, t).catch((e) => console.error(e.message)); if (reply.text || reply.did) cut = null; // after a single word people mostly go on: "all right … two kilos"
  }
  /** It was not about the bill. Perhaps somebody has greeted the shop, or asked something that a shopkeeper would answer. */
  async function gossip(language, t) {
    const { chat: may, answers } = room.shop.settings; if (!mine || mine.empty() || !may || answers !== 'always' || office || t.ago > STALE) return;
    const n = talk.length, text = await chat(talk, room.shop, language, mine); if (text && room && talk.length === n && !turn && !waiting.length) await speak(text, language, 0, true, false, true); // somebody has gone on speaking: then it is too late
  }
  /** own: somebody's name is in it, so nobody else may have the sound of it. */
  async function speak(text, language, pause, own = false, repeated = false, passing = false) {
    if (!room.shop.settings.voice) { send({ t: 'say', text }); return true; }
    saying.stop(); let on = true; const now = saying = { text: '', until: 0, stop: () => { on = false; }, again: repeated ? null : { text, language, own } }, key = `${language} ${text}`, known = Promise.resolve(spoken.get(key, own)).catch(() => null), kept = [];
    await new Promise((r) => { setTimeout(r, pause); }); const old = await known; if (!on || (pause && (turn || waiting.length))) return false;
    remembered('Beram', text, passing); now.text = text; now.until = clock() + 1500; send({ t: 'say', text, language: LANGUAGES[language].speech, rate: VOICE_RATE });
    let begun = 0, long = 0;
    try {
      for await (const part of old ?? (mine && !mine.empty() ? mine.voice(text, LANGUAGES[language].speech) : [])) { if (!on || !line.open) break; begun ||= clock(); long += part.length / 2 / VOICE_RATE * 1000; now.until = begun + long; send(part); kept.push(part); }
      if (on && !old) spoken.keep(key, kept, own);
    } catch (e) { console.error(e.message); }
    if (on && !begun) now.until = clock() + 90 * text.length; // the device speaks for itself: do not listen to it
    send({ t: 'said', ...(on && !begun && { silent: true }) }); return true;
  }

  /** The box has found its owner: every device gets its new key, the box says hello and prints the number of the shop. */
  async function claimed({ name, language, upi = '', kind }) {
    const got = await claim(id, { name: name.trim(), language, upi, kind }); if (!got) { send({ t: 'trouble', why: 'not_here' }); return; }
    const text = say({ act: 'opened', name: name.trim() }, language), boxes = [...room.watchers].filter((w) => !room.owners.has(w));
    for (const w of room.owners) w({ t: 'shop', id, key: got.owner, owner: true, ...(w === send && { number: got.number }) }); for (const w of boxes) w({ t: 'shop', id, key: got.key });
    counters.open(id); if (room.mouth) room.mouth(text, language, true); else for (const w of boxes) w({ t: 'say', text }); for (const w of boxes) w({ t: 'slip', name: name.trim(), number: got.number, code: shopCode(id) });
  }

  const watch = (limits.idle || limits.life) && setInterval(() => {
    if (turn || waiting.length) return;
    if (limits.idle && clock() - used > limits.idle * 1000) line.close(4000); else if (limits.life && clock() - born > limits.life * 1000) { born = Infinity; send({ t: 'anew' }); }
  }, 1000); let born = clock(); watch?.unref?.();
  line.onclose = () => { clearInterval(watch); ear?.close(); service?.meet?.(); room?.watchers.delete(send); room?.owners.delete(send); room?.helpers.delete(send); if (knocking) rooms.at(id)?.knocks.delete(knocking); if (room?.mouth === mouth) room.mouth = null; if (room?.pocket === mouth) room.pocket = null; saying.stop(); };
  line.onmessage = (data) => {
    used = clock();
    if (typeof data !== 'string') { if (bring) { bring.size += data.length; if (bring.size > BRING[bring.what]) bring = null; else bring.parts.push(Buffer.from(data)); } else if (turn) ear?.sound(data); return; }
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m?.t === 'ping') { send({ t: 'pong' }); return; }
    if (m.t === 'hi' && !room) { hello(m).catch((e) => { console.error(e); line.close(1011); }); return; }
    if (knocking && m.t === 'number') { const pass = knocking; does(async () => { const here = rooms.at(id), key = await rooms.recover(id, m.number); if (!key) { send({ t: 'trouble', why: 'wrong_number' }); return; } for (const tell of [...here.owners, ...here.helpers]) tell.shut(); here.knocks.get(pass)?.(key); }); return; }
    if (!room) return; if (['talk', 'listen', 'text'].includes(m.t)) { if (hand()) room.pocket = mouth; else room.mouth = mouth; }
    const k = Number(m.k) || null, may = office || !room.owner, by = BY.has(m.by) && (m.by !== 'owner' || may) ? m.by : null, free = (f) => may || (!OWNER.has(f.do) && !(f.do === 'fix' && f.rupees !== undefined) && !(f.do === 'out' && !helping)) || (helping && room.shop.settings.trust && HELP.has(f.do) && f.cost === undefined); // may: everything that only the owner may do, and to say that it is the owner who speaks
    switch (m.t) {
      case 'listen': if (mine?.empty()) send({ t: 'trouble', why: 'enough' }); else listen(); break; // told at once, not after the first sentence
      case 'talk': begin({ k, ago: Number(m.ago) || 0 }); break;
      case 'late': if (k) { rooms.begin(id, k, send); again(k); send({ t: 'done', k }); } break;
      case 'over': end({ by }); break;
      case 'noise': end({ noise: true }); break;
      case 'quiet': cut = saying.again && clock() < saying.until ? { ...saying.again, at: clock() } : null; saying.stop(); saying.until = 0; break;
      case 'text': if (typeof m.text === 'string') { const at = clock(), t = { k, at, ended: at, typed: true, by }, text = m.text.slice(0, 300); does(() => take(text, t), () => take(text, t, null)); } break;
      case 'press': if (Array.isArray(m.facts) && m.facts.every((f) => PRESS.has(f?.do) && free(f) && tidy(f))) does(async () => {
        // where the money goes needs a proof, and every phone of the owner hears of it
        const { upi: old, sample } = room.shop, money = m.facts.find((f) => f.do === 'settings' && f.value.upi !== undefined && f.value.upi !== old)?.value.upi, proved = money !== undefined && !sample && Boolean(m.proof) && await rooms.proves(id, m.proof);
        if (money !== undefined && !sample && !proved) { send({ t: 'trouble', why: m.proof ? 'wrong_pin' : 'pin', ...(k && { k }) }); return; }
        if (bossy() && m.facts.some((f) => f.do === 'next')) await lift(0); // the owner goes, the next customer comes
        const r = await counters.press(id, m.facts.map(tidy).map((f) => { if (f.do !== 'paid' || !f.sure || hand() || room.shop.sample) return f; const { sure, ...rest } = f; return rest; }), { by, k, service: mine, proved, hand: hand() }); if (proved) for (const w of room.owners) w({ t: 'changed', upi: money, before: old }); if (r.saved && k) send({ t: 'done', k }); if (r.text && hand() && m.facts.some((f) => ['paid', 'book'].includes(f.do))) { counters.aloud(id, r.plan); send({ t: 'say', text: r.text }); } else if (r.text) speak(r.text, r.language, 0, r.own).catch(console.error); }); else if (k) send({ t: 'done', k }); break;
      case 'boss': if (office) does(() => (m.off ? lift(0) : boss(m))); else if (m.off && bossy()) does(() => lift(0)); break;
      case 'finger': if (office && room.owner) does(() => finger(m)); break;
      case 'pin': if (office) does(async () => { const why = await rooms.pin(id, m.proof, String(m.pin ?? '')); if (why === 'done') { send({ t: 'pin' }); counters.open(id); } else send({ t: 'trouble', why }); }); break;
      case 'touch': if (thin && Number.isFinite(m.x) && Number.isFinite(m.y)) does(async () => { const facts = pressed((await screen(counters.view(room.shop))).keys, m.x, m.y); if (facts) { const r = await counters.press(id, facts, { k, service: mine }); if (r.text) speak(r.text, r.language, 0, r.own).catch(console.error); } if (k) send({ t: 'done', k }); }); break;
      case 'pay': if (room.opening.sample && room.shop.bill.lines.length && room.shop.bill.status !== 'paid') does(() => counters.money(id, { rupees: due(room.shop) || total(room.shop.bill) })); break;
      case 'show': if (room.opening.sample && !thin && !room.shop.bill.lines.length) send({ t: 'show', steps: show(room.shop) }); break;
      case 'plan': if (office) planned().catch((e) => { console.error(e.message); send({ t: 'trouble', why: 'unread' }); }); break;
      case 'bring': bring = office && Object.hasOwn(BRING, m.what) && (m.what === 'list' || ['image/jpeg', 'image/png', 'image/webp'].includes(m.type)) ? { what: m.what, type: m.type, parts: [], size: 0 } : null; break;
      case 'brought': { const it = bring; bring = null; if (it?.size) brought(it); else send({ t: 'trouble', why: 'unread' }); break; }
      case 'pair': if (may) does(async () => { if (room.owner && !(m.proof && await rooms.proves(id, m.proof))) { send({ t: 'trouble', why: m.proof ? 'wrong_pin' : 'pin' }); return; } const key = await rooms.pair(id); // whoever has it can say that money has come
        await counters.press(id, [{ do: 'settings', value: { phone: true } }]); send({ t: 'paired', key }); }); break;
      case 'door': does(async () => send({ t: 'door', url: door, ...(room.owner && { key: office ? room.counter : await rooms.pass(id) }) })); break;
      case 'allow': if (office && rooms.owns(id, m.key)) { if (m.as !== 'helper') room.knocks.get(m.pass)?.(m.key); else does(async () => { const key = room.knocks.has(m.pass) && await rooms.help(id); if (key) { room.knocks.get(m.pass)?.(key, true); counters.open(id); } }); } break;
      case 'dismiss': if (office && room.owner) does(async () => { await rooms.dismiss(id); for (const tell of [...room.helpers]) tell.shut(); counters.open(id); }); break;
      case 'claim': if (claim && office && typeof m.name === 'string' && m.name.trim() && m.name.length <= 60 && (!m.upi || isUpiId(m.upi)) && Object.hasOwn(LANGUAGES, m.language)) does(() => claimed(m), () => send({ t: 'trouble', why: 'broken' })); else send({ t: 'trouble', why: 'not_here' }); break;
      default: break;
    }
  };
  if (resume) { id = resume.id; thin = Boolean(resume.thin); if (resume.pass) knock(resume.pass, true); else { office = Boolean(resume.office); helping = Boolean(resume.helping); asked = resume.asked ?? null; room = rooms.at(id); if (room) settle(true); else line.close(1012); } }
}
