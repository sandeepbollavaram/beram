// The only file that knows Sarvam's addresses. These are used, each while it is still being made, and each has a
// spare that steps in by itself:
//
//   ear    Saaras writes down what is said, word by word, while somebody speaks. If its live line stays silent, the
//          finished sentence is sent once more as an ordinary request
//   mind   Sarvam-105B (the one for conversations) says what an unusual sentence means. When it is busy or slow, a second
//          model of Sarvam's Token Factory answers; it has a limit of its own
//   names  Sarvam Translate checks what a new product is called in the other languages. Mayura is its spare
//   judge  Sarvam Prism decides: was that said to the shop? A yes or no with its probability, in a tenth of a second
//   paper  Document AI reads the photo of a supplier's bill
//   list   Dictate makes a clean market list of what the owner says, without the "no, no, forty"
//   agent  Cowork: an agent that thinks in several steps and looks things up, see cowork.js. It plans tomorrow's market
//   voice  Bulbul speaks, and starts before the sentence is finished. If it does not, the older Bulbul does

import LIVE from '../cowork/live.json' with { type: 'json' };
import { cowork } from './cowork.js';

const HOST = 'api.sarvam.ai';
const PIECE = 3200; // bytes, a tenth of a second. When more than half a second comes at once, the first syllable gets lost (measured on 25 December 2026)
const MINDS = ['sarvam-105b-conversations', 'gemma4'];
const EARS = ['saaras:v4', 'saaras:v3'], VOICES = [{ model: 'bulbul:v4-flash' }, { model: 'bulbul:v3', speaker: 'shubh' }];
const PATIENCE = { spare: 2500, slow: 600, mind: 2500, voice: 2500, dial: 5000, write: 4000, rest: Infinity }; // milliseconds. spare: so long after the last word the live line is given up. slow: then the second mind is asked as well. rest: after so long without a word the ear hangs up, and calls again with the next one
const STALE = 12_000; // what was said before a longer break is not a sale any more
export const PRICE = { second: 0.49 / 60, letter: 2 / 1000, asked: 10 / 1e6, told: 25 / 1e6, judged: 4 / 1e6, page: 1, dictated: 0.5 / 60, agent: { asked: 14 / 1e6, kept: 0.25 / 1e6, told: 55 / 1e6 } }; // rupees, December 2026
export const VOICE_RATE = 22_050;

/** 16 kHz, 16 bit, mono, as a file. */
function wav(sound) {
  const head = Buffer.alloc(44); head.write('RIFF'); head.writeUInt32LE(36 + sound.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(16_000, 24); head.writeUInt32LE(32_000, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(sound.length, 40); return Buffer.concat([head, sound]);
}

/** Who is asked first. After three failures in a row it is the spare, for a minute. */
function pair(list) { let bad = 0, until = 0; return { get now() { return Date.now() < until ? list.toReversed() : list; }, good() { bad = 0; }, failed() { if (++bad >= 3) { bad = 0; until = Date.now() + 60_000; } } }; }

/** report(part, 'worked' | 'failed' | 'spare', why): see health.js. patience: see PATIENCE */
export function sarvam({ key, host = HOST, secure = true, Socket = globalThis.WebSocket, request = fetch, report = () => {}, patience: own = {} }) {
  const wait = { ...PATIENCE, ...own }, ears = pair(EARS), minds = pair(MINDS), voices = pair(VOICES);
  const http = `http${secure ? 's' : ''}://${host}`, office = cowork({ key, request, ...(host !== HOST && { host: `http${secure ? 's' : ''}://${host}` }) }), headers = { 'api-subscription-key': key, 'content-type': 'application/json' };

  /** A whole sentence at once. */
  async function write(sound, language) {
    let last;
    for (const model of ears.now) {
      const form = new FormData(); form.append('file', new Blob([wav(sound)], { type: 'audio/wav' }), 'sentence.wav'); form.append('model', model); form.append('mode', 'transcribe'); form.append('language_code', language);
      try { const res = await request(`${http}/speech-to-text`, { method: 'POST', headers: { 'api-subscription-key': key }, signal: AbortSignal.timeout(wait.write), body: form }); if (!res.ok) throw new Error(`${model} answered ${res.status}`); const { transcript } = await res.json(); if (typeof transcript !== 'string') throw new Error(`${model} said nothing`); ears.good(); return transcript.trim(); } catch (e) { ears.failed(); last = e; }
    }
    throw last;
  }

  return {
    write,
    /**
     * A line that stays open all day: silence costs nothing. Sound is 16 kHz, 16 bit, mono.
     * on.words(text) again and again while somebody speaks, on.sentence(text) once for every stop() and in their order,
     * null if nobody could write it down; on.lost(why). If the line breaks in the middle of a sentence, the sentence is
     * sent again on the next one, or, if that takes too long, as an ordinary request.
     * `terms`: words to listen for. Never products: when only noise came, Saaras answered with one of them (measured on
     * 25 December 2026: 9 of 95 sentences in loud shops got a product nobody had said, without the list 0 of 54).
     */
    ear({ language, terms = [], on }) {
      let line = null, ready = false, over = false, beat, nap, tries = 0, why = 'ear_lost', talk = null, hints = terms.slice(0, 50), sent = [], silent = 0; // sent: the sentences on this line, in the order of their `utterance_idx`. silent: so often in a row nothing has come back
      const open = []; // sentences without an answer, the oldest first: { at, parts, text }; `at` is when the last word was said
      const named = (m) => sent[m.utterance_idx] ?? sent.find((o) => o.text === undefined);
      const answer = (one, text) => { if (one.text !== undefined) return; one.text = text; one.parts = []; clearTimeout(one.timer); while (open[0]?.text !== undefined) on.sentence(open.shift().text); rest(); };
      /** Nobody has said anything for a while: hang up. What comes next is kept until the new line stands, so nothing is lost. */
      const rest = () => { clearTimeout(nap); if (wait.rest < Infinity) nap = setTimeout(() => { if (talk || open.length || !line) return; const s = line; clearInterval(beat); line = null; ready = false; sent = []; try { s.send('{"event":"end"}'); } catch { /* it was not open yet */ } s.close(); }, wait.rest); };
      const dial = () => {
        const ask = new URLSearchParams({ model: EARS[0], stream_type: 'fast', endpointing: 'manual', sample_rate: '16000', encoding: 'linear16', language_code: language === 'od-IN' ? 'or-IN' : language }); // the live ear knows Odia by another name
        if (hints.length) ask.set('keyterms', JSON.stringify(hints));
        const s = line = new Socket(`ws${secure ? 's' : ''}://${host}/speech-to-text-realtime/ws?${ask}`, { headers: { 'api-subscription-key': key } }), late = setTimeout(() => { if (!ready) s.close(); }, wait.dial);
        s.onmessage = ({ data }) => {
          let m; try { m = JSON.parse(typeof data === 'string' ? data : Buffer.from(data).toString()); } catch { return; }
          if (m.event === 'session.begin') {
            clearTimeout(late); ready = true; tries = 0; why = 'ear_lost'; sent = []; beat = setInterval(() => s.send('{"event":"ping"}'), 25_000); report('ear', 'worked');
            for (const one of open.filter((o) => o.text === undefined)) { if (one !== talk && Date.now() - one.at > STALE) { answer(one, null); continue; } sent.push(one); for (const p of one.parts) s.send(p); }
          }
          if (m.event === 'transcript.partial' && named(m) === open.at(-1)) on.words(m.text ?? ''); // two people talk at the same time: the words of both come mixed
          if (m.event === 'transcript.final') { const one = named(m); if (one) { silent = 0; report('ear', 'worked'); answer(one, String(m.text ?? '').trim()); } }
          if (m.event === 'error' && m.is_fatal) why = { invalid_subscription_key: 'bad_key', rate_limit_exceeded: 'busy' }[m.code] ?? 'ear_lost';
        };
        s.onerror = () => {};
        s.onclose = () => { clearTimeout(late); if (line !== s) return; clearInterval(beat); ready = false; line = null; sent = []; if (over) return; report('ear', 'failed', why); on.lost(why); setTimeout(() => { if (!over && !line && (wait.rest === Infinity || talk || open.length)) dial(); }, why === 'bad_key' ? 60_000 : Math.min(8000, (why === 'busy' ? 1000 : 200) * 2 ** tries++)); };
      };
      /** The live line has not answered: the sentence goes the ordinary way. */
      async function help(one) {
        if (over || one.text !== undefined) return;
        const dead = sent.includes(one) && Date.now() - one.at >= wait.spare && line; if (dead) { silent++; dead.close(); }
        try { const text = await write(Buffer.concat(one.parts.filter(Buffer.isBuffer)), language); if (one.text === undefined) report('ear', 'spare', why); answer(one, text); } catch (e) { report('ear', 'failed', e.message); if (Date.now() - one.at > Math.min(STALE, wait.spare * 5)) answer(one, null); else one.timer = setTimeout(() => help(one), wait.spare / 2); }
      }
      const put = (x) => { talk?.parts.push(x); if (talk && ready) line.send(x); };
      dial(); rest();
      return {
        start() { clearTimeout(nap); if (!line && !over) dial(); talk = { at: Date.now(), parts: [] }; open.push(talk); if (ready) sent.push(talk); put('{"event":"speech_start"}'); },
        sound(bytes) { for (let i = 0; i < bytes.length; i += PIECE) put(bytes.subarray(i, i + PIECE)); },
        stop() { if (!talk) return; put('{"event":"speech_end"}'); const one = talk; talk = null; one.at = Date.now(); one.timer = setTimeout(() => help(one), (ready ? silent > 1 : tries > 1) ? 0 : wait.spare); },
        hint(more) { const next = more.slice(0, 50); if (next.join() === hints.join()) return; hints = next; if (ready) line.send(JSON.stringify({ event: 'config.update', keyterms: hints })); },
        close() { over = true; clearInterval(beat); clearTimeout(nap); for (const o of open) clearTimeout(o.timer); try { if (ready) line.send('{"event":"end"}'); } catch { /* closed already */ } setTimeout(() => line?.close(), 200); },
      };
    },

    /** -> { text, rupees }. `second`: ask the other model, for a second opinion */
    async mind(messages, { most = 220, patience = wait.mind, second = false } = {}) {
      const ask = async (model) => {
        const res = await request(`${http}/v2/chat/completions`, { method: 'POST', headers, signal: AbortSignal.timeout(patience), body: JSON.stringify({ model, messages, max_tokens: most, temperature: 0.1 }) });
        if (!res.ok) throw new Error(`${model} answered ${res.status}`);
        const { choices, usage } = await res.json(), text = choices?.[0]?.message?.content; if (!text) throw new Error(`${model} said nothing`);
        return { text, rupees: (usage?.prompt_tokens ?? 0) * PRICE.asked + (usage?.completion_tokens ?? 0) * PRICE.told };
      };
      const [a, b] = second ? minds.now.toReversed() : minds.now; let trouble = 'slow';
      const first = ask(a), late = new Promise((r) => { setTimeout(r, wait.slow); }), quick = await Promise.race([first.catch((e) => { trouble = e.message; return null; }), late]); if (quick) { if (!second) minds.good(); report('mind', 'worked'); return quick; }
      if (!second) minds.failed();
      try { const any = await Promise.any([first, ask(b)]); report('mind', 'spare', trouble); return any; } catch (e) { report('mind', 'failed', trouble); throw new Error(trouble, { cause: e }); }
    },

    /** A few words in another language. from, to: 'en-IN' … -> { text, rupees } */
    async translate(text, from, to) {
      let last;
      for (const how of [{ model: 'sarvam-translate:v1' }, { model: 'mayura:v1', mode: 'modern-colloquial' }]) try {
        const res = await request(`${http}/translate`, { method: 'POST', headers, signal: AbortSignal.timeout(wait.write), body: JSON.stringify({ input: text, source_language_code: from, target_language_code: to, ...how }) });
        if (!res.ok) throw new Error(`${how.model} answered ${res.status}`); const { translated_text: found } = await res.json(); if (!found) throw new Error(`${how.model} said nothing`);
        return { text: found.trim().replace(/[.।]+$/, ''), rupees: text.length * PRICE.letter };
      } catch (e) { last = e; }
      throw last;
    },

    /** Which of these is it? options: { name: what it means } -> { odds: { name: 0 … 1 }, rupees } */
    async judge(state, instructions, options) {
      const res = await request(`${http}/v2/systemone`, { method: 'POST', headers, signal: AbortSignal.timeout(wait.mind), body: JSON.stringify({ model: 'sarvam-prism', state, questions: { it: { type: 'choice', instructions, criteria: options } } }) });
      if (!res.ok) throw new Error(`sarvam-prism answered ${res.status}`); const { answers, usage } = await res.json();
      return { odds: answers.it.probabilities, rupees: (usage?.input_tokens ?? 0) * PRICE.judged };
    },

    /** A photo of a paper -> { found, rupees }, in the shape of the schema. It takes some seconds. */
    async paper(photo, type, schema, language, { pause = 1200, most = 45_000 } = {}) {
      const form = new FormData(), ask = async (path, how = {}) => { const res = await request(`${http}/doc-ai/v1/job/${path}`, { headers: { 'api-subscription-key': key }, signal: AbortSignal.timeout(20_000), ...how }); if (!res.ok) throw new Error(`Document AI answered ${res.status}`); return res.json(); };
      form.append('file', new Blob([photo], { type }), `paper.${type.split('/')[1]}`); form.append('schema', JSON.stringify(schema)); form.append('auto_orient', 'true'); form.append('language', language);
      const { job_id: job } = await ask('extract', { method: 'POST', body: form }), until = Date.now() + most; let state;
      do { await new Promise((r) => { setTimeout(r, pause); }); ({ status: state } = await ask(`${job}/status`)); } while (!['completed', 'partially_completed', 'failed', 'rejected'].includes(state) && Date.now() < until);
      if (!state.endsWith('completed')) throw new Error(`Document AI: ${state}`);
      return { found: (await ask(`${job}/results`)).result, rupees: PRICE.page };
    },

    /** What somebody has said into their phone, as they would have written it. sound: 16 kHz, 16 bit, at most 30 seconds -> { text, rupees } */
    async dictate(sound, language, rules, terms = []) {
      const form = new FormData(); form.append('file', new Blob([wav(sound)], { type: 'audio/wav' }), 'list.wav'); form.append('language_code', language); form.append('style', JSON.stringify({ preset: 'clean', rules })); if (terms.length) form.append('vocabulary', JSON.stringify(terms.slice(0, 100).map((word) => ({ word }))));
      const res = await request(`${http}/v2/dictate`, { method: 'POST', headers: { 'api-subscription-key': key }, signal: AbortSignal.timeout(20_000), body: form }); if (!res.ok) throw new Error(`Dictate answered ${res.status}`);
      return { text: (await res.json()).text, rupees: (sound.length / 32_000) * PRICE.dictated };
    },

    /** One question to an agent in Cowork ('market') -> { found, rupees }. It takes ten to forty seconds. */
    async agent(which, message, how) {
      const { structuredOutput: found, usage: u } = await office.ask(LIVE[which], message, how); if (!found) throw new Error(`Cowork: no answer from ${which}`);
      return { found, rupees: ((u?.inputTokens ?? 0) - (u?.cachedInputTokens ?? 0)) * PRICE.agent.asked + (u?.cachedInputTokens ?? 0) * PRICE.agent.kept + (u?.outputTokens ?? 0) * PRICE.agent.told };
    },

    /** The sound of a sentence, piece by piece: 16 bit, mono, VOICE_RATE. */
    async* voice(text, language) {
      let trouble = null;
      for (const how of voices.now) {
        const stop = new AbortController(), late = setTimeout(() => stop.abort(new Error('no sound')), wait.voice); let some = false;
        try {
          const res = await request(`${http}/text-to-speech/stream`, { method: 'POST', headers, signal: stop.signal, body: JSON.stringify({ text, language_code: language, ...how, output_audio_codec: 'linear16', speech_sample_rate: VOICE_RATE }) });
          if (!res.ok) throw new Error(`${how.model} answered ${res.status}`);
          for await (const part of res.body) { clearTimeout(late); some = true; yield Buffer.from(part); }
          if (!some) throw new Error('no sound'); if (!trouble) voices.good(); report('voice', trouble ? 'spare' : 'worked', trouble); return;
        } catch (e) { voices.failed(); trouble = e.message; if (some) { report('voice', 'failed', trouble); return; } } finally { clearTimeout(late); } // half a sentence is better than the same one twice
      }
      report('voice', 'failed', trouble); throw new Error(trouble);
    },
  };
}
