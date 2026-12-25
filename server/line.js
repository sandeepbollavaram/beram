// One device that listens and shows: a phone, a laptop, one day the box itself. Everything goes over one open line.
//
//   device -> {t:'hi', id, key, language, copy}   the shop, or without a key: open a sample shop
//             {t:'listen'}                   the microphone is on
//             {t:'talk', k} bytes … {t:'over'}  somebody speaks (16 kHz, 16 bit, mono). {t:'noise'}: it was nothing
//             {t:'quiet'}                    somebody interrupts Beram
//             {t:'text', text} {t:'press', facts}
//             {t:'pay'}                      sample shops only: somebody pretends to pay the bill
//             {t:'pair'}                     a key for the owner's phone, please
//   server -> {t:'shop', id, key, opening}   the sample shop that was opened
//             {t:'entry', entry}             the journal of a sample shop: its phone keeps a copy and brings it along next time
//             {t:'view', view}               the counter as it is; every device of the shop gets it
//             {t:'words', text, pace} {t:'maybe', view}   while somebody speaks: the words, and what they will do. pace: is the
//                                            sentence 'done' or still 'open'? So long the ear waits for the next word
//             {t:'heard', text, ms}          the whole sentence
//             {t:'meant'}                    it was for Beram: whoever is much softer stands somewhere else
//             {t:'say', text, rate} bytes … {t:'said'}     Beram speaks
//             {t:'trouble', why}             no_key, bad_key, busy, ear_lost, enough (the purse is empty), broken
//             {t:'paired', key}              what the owner's phone has to send along with a payment message
//             {t:'anew'}                     this line ends soon: please open the next one. Closed with 4000: nobody was there
//
// If a line breaks in the middle of a sentence, the device sends the sentence again on the next one. `k` is its number, so
// that nothing gets onto the bill twice.

import { LANGUAGES } from '../core/lexicon.js';
import { loose, rewrite, sound } from '../core/letters.js';
import { total } from '../core/bill.js';
import { pieces, split } from '../core/hear.js';
import { bargaining, shelfOf, tidy } from '../core/shop.js';
import { tongue } from '../core/tongue.js';
import { VOICE_RATE } from './sarvam.js';

const STILL = 900; // others talk on in the background, but at the counter no new word has come: the sentence is over
const BREATH = 1200; // "two kilos …" "… of tomatoes"
const PRESS = new Set(['confirm', 'stop', 'undo', 'next', 'code', 'paid', 'book', 'fix', 'settings', 'good', 'gone', 'stock', 'tag', 'floor', 'back', 'person']);
const spoken = new Map(); // sentences Beram has said before: they start at once

/** service: (room) => what Sarvam may do for this room, or null. limits: { life, idle } in seconds, for hosts that end a line after some minutes. */
export function session(line, { rooms, counters, service = null, sample, limits = {}, clock = Date.now }) {
  let id = null, room = null, mine = null, ear = null, used = clock(), turn = null, last = null, saying = { text: '', until: 0, stop: () => {} }, work = Promise.resolve();
  const waiting = [], said = []; // turns whose sentence has not come yet; what was said lately
  const send = (message) => line.send(message), others = (message) => rooms.tell(id, message, send);

  async function hello({ id: wanted, key, language, copy }) {
    room = wanted ? await rooms.enter(wanted, key) ?? rooms.restore(String(wanted), key, copy) : null;
    if (room) id = wanted; else { const made = await sample(Object.hasOwn(LANGUAGES, language) ? language : 'te'); id = made.id; room = await rooms.enter(id, made.key); send({ t: 'shop', ...made }); }
    room.watchers.add(send); mine = service?.(room) ?? null; send({ t: 'view', view: counters.view(room.shop) });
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
    if (!mine || mine.empty()) { if (mine) send({ t: 'trouble', why: 'enough' }); return; }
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
    if (!text || echo(text) || (nod(text) && (t.rest || !bargaining(room.shop)))) { if (!t.rest) { send({ t: 'heard', text: '' }); others({ t: 'heard', text: '' }); } return; }
    work = work.then(() => take(text, t)).catch((e) => { console.error(e); send({ t: 'trouble', why: 'broken' }); });
  }

  // ---------- the sentence is over ----------
  async function take(text, t) {
    if (t.k && room.journal.some((e) => e.k === t.k)) { send({ t: 'heard', text: '' }); return; } // sent twice
    const shelf = shelfOf(room.shop), list = pieces(split(text).words, shelf.index), goods = list.some((p) => p.k === 'good'), numbers = list.some((p) => ['number', 'amount', 'price', 'each'].includes(p.k));
    if (!t.typed && last && t.at - last.ended < BREATH && last.numbers && !last.goods && goods && !numbers) { if (last.changed) await counters.press(id, [{ do: 'undo' }]); text = `${last.text} ${text}`; } // one sentence, with a breath in between
    const n = room.shop.n, shown = own(text); send({ t: 'heard', text: shown, ms: clock() - t.ended }); others({ t: 'heard', text: shown });
    const reply = await counters.sentence(id, text, { by: t.by, k: t.k, before: said, shop: room.shop, service: mine });
    last = { text, ended: t.ended, goods, numbers, changed: room.shop.n > n }; said.push(text); if (said.length > 4) said.shift(); ear?.hint(terms());
    if (reply.did && !t.typed) send({ t: 'meant' });
    if (reply.text) speak(reply.text, reply.language, /\s/.test(text.trim()) ? 0 : 650); // after a single word people mostly go on: "all right … two kilos"
  }
  async function speak(text, language, pause) {
    if (!room.shop.settings.voice || !mine || mine.empty()) { send({ t: 'say', text }); return; }
    saying.stop(); let on = true; const now = saying = { text: '', until: 0, stop: () => { on = false; } };
    await new Promise((r) => { setTimeout(r, pause); }); if (!on || (pause && (turn || waiting.length))) return;
    const key = `${language} ${text}`, kept = []; now.text = text; now.until = clock() + 1500; send({ t: 'say', text, rate: VOICE_RATE });
    try {
      let begun = 0, long = 0;
      for await (const part of spoken.get(key) ?? mine.voice(text, LANGUAGES[language].speech)) { if (!on || !line.open) break; begun ||= clock(); long += part.length / 2 / VOICE_RATE * 1000; now.until = begun + long; send(part); kept.push(part); }
      if (on && !spoken.has(key)) { spoken.set(key, kept); if (spoken.size > 120) spoken.delete(spoken.keys().next().value); }
    } catch (e) { console.error(e.message); }
    send({ t: 'said' });
  }

  const watch = setInterval(() => {
    if (turn || waiting.length) return;
    if (limits.idle && clock() - used > limits.idle * 1000) line.close(4000); else if (limits.life && clock() - born > limits.life * 1000) { born = Infinity; send({ t: 'anew' }); }
  }, 1000); let born = clock(); watch.unref?.();
  const mouth = (text, language) => speak(text, language, 0).catch(console.error);
  line.onclose = () => { clearInterval(watch); ear?.close(); room?.watchers.delete(send); if (room?.mouth === mouth) room.mouth = null; saying.stop(); };
  line.onmessage = (data) => {
    used = clock();
    if (typeof data !== 'string') { if (turn) ear?.sound(data); return; }
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m.t === 'hi' && !room) { hello(m).catch((e) => { console.error(e); line.close(1011); }); return; }
    if (!room) return; if (['talk', 'listen', 'text'].includes(m.t)) room.mouth = mouth;
    if (m.t === 'talk') begin({ k: Number(m.k) || null }); else if (m.t === 'listen') listen(); else if (m.t === 'pay' && room.opening.sample && room.shop.bill.lines.length && room.shop.bill.status !== 'paid') counters.money(id, { rupees: total(room.shop.bill) }).catch(console.error); else if (m.t === 'pair') rooms.pair(id).then(async (key) => { await counters.press(id, [{ do: 'settings', value: { phone: true } }]); send({ t: 'paired', key }); }).catch(console.error); else if (m.t === 'over') end({ by: m.by ?? null }); else if (m.t === 'noise') end({ noise: true }); else if (m.t === 'quiet') { saying.stop(); saying.until = 0; } else if (m.t === 'text' && typeof m.text === 'string') { const at = clock(); work = work.then(() => take(m.text.slice(0, 300), { at, ended: at, typed: true, by: m.by ?? null })).catch(console.error); } else if (m.t === 'press' && Array.isArray(m.facts) && m.facts.every((f) => PRESS.has(f?.do) && tidy(f))) counters.press(id, m.facts.map(tidy), m.by ?? null).then((r) => r.text && speak(r.text, r.language, 0)).catch(console.error);
  };
}
