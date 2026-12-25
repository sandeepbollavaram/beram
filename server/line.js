// One device that listens and shows: a phone, a laptop, one day the box itself. Everything goes over one open line.
//
//   device -> {t:'hi', id, key, language, copy, owner}   the shop, or without a key: open a sample shop. owner: this is
//                                            the owner's page, it gets the books as well
//             {t:'listen'}                   the microphone is on
//             {t:'talk', k} bytes … {t:'over'}  somebody speaks (16 kHz, 16 bit, mono). {t:'noise'}: it was nothing
//             {t:'quiet'}                    somebody interrupts Beram, or the device has finished speaking for itself
//             {t:'text', k, text} {t:'press', k, facts}
//             {t:'ping'}                     is anybody there? The answer is {t:'pong'}
//             {t:'pay'}                      sample shops only: somebody pretends to pay the bill
//             {t:'pair'}                     a key for the owner's phone, please
//             {t:'open', name, language, upi}   a shop of one's own
//             {t:'door'}                     under which address does another device in this shop reach the server?
//   server -> {t:'shop', id, key, opening}   the sample shop that was opened
//             {t:'entry', entry}             the journal of a sample shop: its phone keeps a copy and brings it along next time
//             {t:'view', view}               the counter as it is; every device of the shop gets it
//             {t:'words', text, pace} {t:'maybe', view}   while somebody speaks: the words, and what they will do. pace: is the
//                                            sentence 'done' or still 'open'? So long the ear waits for the next word
//             {t:'heard', text, ms}          the whole sentence
//             {t:'done', k}                  sentence or button number k is written down: the device may forget it
//             {t:'meant'}                    it was for Beram: whoever is much softer stands somewhere else
//             {t:'say', text, language, rate} bytes … {t:'said', silent}   Beram speaks. silent: there was no sound, the
//                                            device may use a voice of its own
//             {t:'trouble', why}             no_key, bad_key, busy, ear_lost, again (that sentence is gone: please say it
//                                            once more), enough (the purse is empty), broken
//             {t:'books', books}             goods, day, account book, settings: after every change
//             {t:'paired', key}              what the owner's phone has to send along with a payment message
//             {t:'door', url}
//             {t:'anew'}                     this line ends soon: please open the next one. Closed with 4000: nobody was there
//
// If a line breaks, the device sends everything again that is not done. `k` is the number of a sentence or a button, so
// that nothing gets onto the bill twice.

import { LANGUAGES } from '../core/lexicon.js';
import { loose, rewrite, sound } from '../core/letters.js';
import { isUpiId, total } from '../core/bill.js';
import { pieces, split } from '../core/hear.js';
import { bargaining, shelfOf, tidy } from '../core/shop.js';
import { tongue } from '../core/tongue.js';
import { phrases } from './phrases.js';
import { VOICE_RATE } from './sarvam.js';

const BY = new Set(['owner', 'customer']);
const STILL = 900; // others talk on in the background, but at the counter no new word has come: the sentence is over
const BREATH = 1200; // "two kilos …" "… of tomatoes"
const kept = phrases();
const PRESS = new Set(['confirm', 'stop', 'undo', 'next', 'code', 'paid', 'book', 'fix', 'settings', 'good', 'gone', 'new', 'stock', 'tag', 'floor', 'out', 'back', 'person']);

/** service: (room) => what Sarvam may do for this room, or null. spoken: see phrases.js. limits: { life, idle } in seconds, for hosts that end a line after some minutes; { breath } in milliseconds. */
export function session(line, { rooms, counters, service = null, sample, create = null, door = null, limits = {}, spoken = kept, report = () => {}, clock = Date.now }) {
  let id = null, room = null, mine = null, ear = null, office = false, used = clock(), turn = null, last = null, saying = { text: '', until: 0, stop: () => {} }, work = Promise.resolve();
  const waiting = [], said = []; // turns whose sentence has not come yet; what was said lately
  const send = (message) => line.send(message), others = (message) => rooms.tell(id, message, send);

  async function hello({ id: wanted, key, language, copy, owner = false }) {
    room = wanted ? await rooms.enter(wanted, key) ?? rooms.restore(String(wanted), key, copy) : null;
    if (room) id = wanted; else { const made = await sample(Object.hasOwn(LANGUAGES, language) ? language : 'te'); id = made.id; room = await rooms.enter(id, made.key); send({ t: 'shop', ...made }); }
    if (room.opening.sample && copy) { const n = copy.journal?.at?.(-1)?.n ?? 0; for (const entry of room.journal) if (entry.n > n) send({ t: 'entry', entry: { ...entry, crossed: undefined } }); } // what another device has done meanwhile
    room.watchers.add(send); mine = service?.(room) ?? null; send({ t: 'view', view: counters.view(room.shop) }); counters.wake(id); office = owner === true; if (office) { room.owners.add(send); send({ t: 'books', books: counters.books(id) }); }
    if (!mine) send({ t: 'trouble', why: 'no_key' });
  }
  const terms = () => Object.keys(room.shop.book).slice(-30); // the people with an account, but no products: see sarvam.js
  const listen = () => { ear ??= mine?.ear({ language: LANGUAGES[room.shop.language].speech, terms: terms(), on: { words, sentence, lost: (why) => { if (why === 'bad_key' || turn || waiting.length) send({ t: 'trouble', why }); } } }); };
  /** Hindi that the ear wrote in Telugu letters gets its own letters back. */
  const own = (text) => { const l = tongue(text, shelfOf(room.shop)); return l === 'hi' || l === 'ta' ? rewrite(text, l) : text; };
  const nod = (text) => { const list = pieces(split(text).words, shelfOf(room.shop).index); return list.length > 0 && list.every((p) => p.is?.has('nod') || p.is?.has('sigh')); }; // "aa." So the ear writes down a noise
  const echo = (text) => { // the microphone hears Beram
    if (clock() > saying.until + 500 || !saying.text) return false;
    const mine = new Set(split(saying.text).words.map((w) => loose(sound(w.text)))), theirs = split(text).words.map((w) => loose(sound(w.text)));
    return theirs.length > 0 && theirs.filter((w) => mine.has(w)).length / theirs.length > 0.6;
  };

  // ---------- while somebody speaks ----------
  function begin({ k = null, rest = false } = {}) {
    if (!mine || mine.empty()) { if (mine) send({ t: 'trouble', why: 'enough' }); send({ t: 'done', k }); return; }
    if (k && rooms.knows(id, k)) { send({ t: 'heard', text: '' }); send({ t: 'done', k }); return; } // the line broke before the device was told
    listen(); turn = { k, rest, at: clock(), text: '', timer: null }; ear.start();
  }
  function end(more = {}) { if (!turn) return; clearTimeout(turn.timer); Object.assign(turn, more, { ended: clock() }); waiting.push(turn); turn = null; ear?.stop(); }
  function words(text) {
    const t = turn ?? waiting.at(-1); if (!t || !text || text === t.text || nod(text) || echo(text)) return;
    t.text = text; const shown = own(text); send({ t: 'words', text: shown, pace: counters.pace(room.shop, text) }); others({ t: 'words', text: shown });
    clearTimeout(t.timer); t.timer = setTimeout(() => { if (t === turn) { end(); begin({ rest: true }); } }, STILL);
    const seen = counters.maybe(room.shop, text); if (seen) { send({ t: 'maybe', ...seen }); others({ t: 'maybe', view: seen.view }); }
  }
  function sentence(text) {
    const t = waiting.shift(); if (!t || t.noise) return;
    if (!text || echo(text) || (nod(text) && (t.rest || !bargaining(room.shop)))) { if (!t.rest) { send({ t: 'heard', text: '' }); others({ t: 'heard', text: '' }); if (text === null && !(t.k && rooms.knows(id, t.k))) send({ t: 'trouble', why: 'again' }); send({ t: 'done', k: t.k }); } return; }
    does(() => take(text, t), () => take(text, t, null));
  }
  /** One after the other. If something breaks, it is tried once more in the simplest way; the next sentence comes in any case. */
  function does(what, simply = what) {
    work = work.then(what).catch((e) => { console.error(e); report('counter', 'spare', e.message); return simply(); }).catch((e) => { console.error(e); report('counter', 'failed', e.message); send({ t: 'trouble', why: 'broken' }); });
  }

  // ---------- the sentence is over ----------
  async function take(text, t, helper = mine) {
    if (t.k && rooms.knows(id, t.k)) { send({ t: 'heard', text: '' }); send({ t: 'done', k: t.k }); return; } // sent twice
    const shelf = shelfOf(room.shop), list = pieces(split(text).words, shelf.index), goods = list.some((p) => p.k === 'good'), numbers = list.some((p) => ['number', 'amount', 'price', 'each'].includes(p.k));
    if (!t.typed && last && t.at - last.ended < (limits.breath ?? BREATH) && last.numbers && !last.goods && goods && !numbers) { if (last.changed) await counters.press(id, [{ do: 'undo' }]); text = `${last.text} ${text}`; } // one sentence, with a breath in between
    const n = room.shop.n, shown = own(text); send({ t: 'heard', text: shown, ms: clock() - t.ended }); others({ t: 'heard', text: shown });
    const reply = await counters.sentence(id, text, { by: t.by, k: t.k, before: said, shop: room.shop, service: helper, office });
    last = { text, ended: t.ended, goods, numbers, changed: room.shop.n > n }; said.push(text); if (said.length > 4) said.shift(); ear?.hint(terms());
    if (reply.saved && t.k) send({ t: 'done', k: t.k }); // what is not on the disk yet stays with the device as well
    if (reply.did && !t.typed) send({ t: 'meant' });
    if (reply.text) speak(reply.text, reply.language, /\s/.test(text.trim()) ? 0 : 650); // after a single word people mostly go on: "all right … two kilos"
  }
  async function speak(text, language, pause) {
    if (!room.shop.settings.voice) { send({ t: 'say', text }); return; }
    saying.stop(); let on = true; const now = saying = { text: '', until: 0, stop: () => { on = false; } };
    await new Promise((r) => { setTimeout(r, pause); }); if (!on || (pause && (turn || waiting.length))) return;
    const key = `${language} ${text}`, old = spoken.get(key), kept = []; now.text = text; now.until = clock() + 1500; send({ t: 'say', text, language: LANGUAGES[language].speech, rate: VOICE_RATE });
    let begun = 0, long = 0;
    try {
      for await (const part of old ?? (mine && !mine.empty() ? mine.voice(text, LANGUAGES[language].speech) : [])) { if (!on || !line.open) break; begun ||= clock(); long += part.length / 2 / VOICE_RATE * 1000; now.until = begun + long; send(part); kept.push(part); }
      if (on && !old) spoken.keep(key, kept);
    } catch (e) { console.error(e.message); }
    if (on && !begun) now.until = clock() + 90 * text.length; // the device speaks for itself: do not listen to it
    send({ t: 'said', ...(on && !begun && { silent: true }) });
  }

  const watch = setInterval(() => {
    if (turn || waiting.length) return;
    if (limits.idle && clock() - used > limits.idle * 1000) line.close(4000); else if (limits.life && clock() - born > limits.life * 1000) { born = Infinity; send({ t: 'anew' }); }
  }, 1000); let born = clock(); watch.unref?.();
  const mouth = (text, language) => speak(text, language, 0).catch(console.error);
  line.onclose = () => { clearInterval(watch); ear?.close(); room?.watchers.delete(send); room?.owners.delete(send); if (room?.mouth === mouth) room.mouth = null; saying.stop(); };
  line.onmessage = (data) => {
    used = clock();
    if (typeof data !== 'string') { if (turn) ear?.sound(data); return; }
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m?.t === 'ping') { send({ t: 'pong' }); return; }
    if (m.t === 'hi' && !room) { hello(m).catch((e) => { console.error(e); line.close(1011); }); return; }
    if (!room) return; if (['talk', 'listen', 'text'].includes(m.t)) room.mouth = mouth;
    const k = Number(m.k) || null, by = BY.has(m.by) ? m.by : null;
    switch (m.t) {
      case 'listen': listen(); break;
      case 'talk': begin({ k }); break;
      case 'over': end({ by }); break;
      case 'noise': end({ noise: true }); break;
      case 'quiet': saying.stop(); saying.until = 0; break;
      case 'text': if (typeof m.text === 'string') { const at = clock(), t = { k, at, ended: at, typed: true, by }, text = m.text.slice(0, 300); does(() => take(text, t), () => take(text, t, null)); } break;
      case 'press': if (Array.isArray(m.facts) && m.facts.every((f) => PRESS.has(f?.do) && tidy(f))) does(async () => { const r = await counters.press(id, m.facts.map(tidy), { by, k }); if (r.saved && k) send({ t: 'done', k }); if (r.text) speak(r.text, r.language, 0).catch(console.error); }); else if (k) send({ t: 'done', k }); break;
      case 'pay': if (room.opening.sample && room.shop.bill.lines.length && room.shop.bill.status !== 'paid') does(() => counters.money(id, { rupees: total(room.shop.bill) })); break;
      case 'pair': does(async () => { const key = await rooms.pair(id); await counters.press(id, [{ do: 'settings', value: { phone: true } }]); send({ t: 'paired', key }); }); break;
      case 'door': send({ t: 'door', url: door }); break;
      case 'open': if (create && room.opening.sample && typeof m.name === 'string' && m.name.trim() && m.name.length <= 60 && (!m.upi || isUpiId(m.upi)) && Object.hasOwn(LANGUAGES, m.language)) does(async () => { const made = await create({ name: m.name.trim(), language: m.language, upi: m.upi ?? '' }); send({ t: 'shop', ...made }); line.close(4001); }); else send({ t: 'trouble', why: 'not_here' }); break;
      default: break;
    }
  };
}
