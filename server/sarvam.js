// The only file that knows Sarvam's addresses. Three things are used, each while it is still being made:
//
//   ear    Saaras writes down what is said, word by word, while somebody speaks
//   mind   Sarvam-105B (the one for conversations) says what an unusual sentence means. When it is busy or slow, a second
//          model of Sarvam's Token Factory answers; it has a limit of its own
//   voice  Bulbul speaks, and starts before the sentence is finished

const HOST = 'api.sarvam.ai';
const PIECE = 3200; // bytes, a tenth of a second. When more than half a second comes at once, the first syllable gets lost (measured on 25 December 2026)
const MINDS = ['sarvam-105b-conversations', 'gemma4'], SLOW = 600; // milliseconds: then the second one is asked as well
const STALE = 12_000; // milliseconds: what was said before a longer break is not a sale any more
export const PRICE = { second: 0.49 / 60, letter: 2 / 1000, asked: 10 / 1e6, told: 25 / 1e6 }; // rupees, December 2026
export const VOICE_RATE = 22_050;

export function sarvam({ key, host = HOST, secure = true, Socket = globalThis.WebSocket, request = fetch }) {
  const http = `http${secure ? 's' : ''}://${host}`, headers = { 'api-subscription-key': key, 'content-type': 'application/json' };

  return {
    /**
     * A line that stays open all day: silence costs nothing. Sound is 16 kHz, 16 bit, mono.
     * on.words(text) again and again while somebody speaks, on.sentence(text) once for every stop(), on.lost(why), on.back().
     * If the line breaks in the middle of a sentence, the sentence is sent again on the next one.
     * `terms`: words to listen for. Never products: when only noise came, Saaras answered with one of them (measured on
     * 25 December 2026: 9 of 95 sentences in loud shops got a product nobody had said, without the list 0 of 54).
     */
    ear({ language, terms = [], on }) {
      let line = null, ready = false, over = false, beat, tries = 0, why = 'ear_lost', talk = null, hints = terms.slice(0, 50);
      const open = []; // sentences without an answer: { at, parts }; `at` is when the last word was said
      const dial = () => {
        const ask = new URLSearchParams({ model: 'saaras:v4', stream_type: 'fast', endpointing: 'manual', sample_rate: '16000', encoding: 'linear16', language_code: language });
        if (hints.length) ask.set('keyterms', JSON.stringify(hints));
        const s = line = new Socket(`ws${secure ? 's' : ''}://${host}/speech-to-text-realtime/ws?${ask}`, { headers: { 'api-subscription-key': key } });
        s.onmessage = ({ data }) => {
          const m = JSON.parse(typeof data === 'string' ? data : Buffer.from(data).toString());
          if (m.event === 'session.begin') {
            ready = true; if (tries) on.back?.(); tries = 0; why = 'ear_lost'; beat = setInterval(() => s.send('{"event":"ping"}'), 25_000);
            while (open[0] && open[0] !== talk && Date.now() - open[0].at > STALE) { open.shift(); on.sentence(''); } // too late to be of use
            for (const { parts } of open) for (const p of parts) s.send(p);
          }
          if (m.event === 'transcript.partial') on.words(m.text ?? '');
          if (m.event === 'transcript.final') { open.shift(); on.sentence((m.text ?? '').trim()); }
          if (m.event === 'error' && m.is_fatal) why = { invalid_subscription_key: 'bad_key', rate_limit_exceeded: 'busy' }[m.code] ?? 'ear_lost';
        };
        s.onerror = () => {};
        s.onclose = () => { clearInterval(beat); ready = false; line = null; if (over) return; on.lost(why); setTimeout(() => { if (!over) dial(); }, why === 'bad_key' ? 60_000 : Math.min(8000, (why === 'busy' ? 1000 : 200) * 2 ** tries++)); };
      };
      const put = (x) => { talk?.parts.push(x); if (talk && ready) line.send(x); };
      dial();
      return {
        start() { talk = { at: Date.now(), parts: [] }; open.push(talk); put('{"event":"speech_start"}'); },
        sound(bytes) { for (let i = 0; i < bytes.length; i += PIECE) put(bytes.subarray(i, i + PIECE)); },
        stop() { put('{"event":"speech_end"}'); const mine = talk; talk = null; if (mine) { mine.at = Date.now(); setTimeout(() => { if (!over && open.includes(mine)) line?.close(); }, 6000).unref?.(); } }, // no answer for six seconds: a new line
        hint(more) { const next = more.slice(0, 50); if (next.join() === hints.join()) return; hints = next; if (ready) line.send(JSON.stringify({ event: 'config.update', keyterms: hints })); },
        close() { over = true; clearInterval(beat); try { if (ready) line.send('{"event":"end"}'); } catch { /* closed already */ } setTimeout(() => line?.close(), 200); },
      };
    },

    /** -> { text, rupees }. `second`: ask the other model, for a second opinion */
    async mind(messages, { most = 220, patience = 2500, second = false } = {}) {
      const ask = async (model) => {
        const res = await request(`${http}/v2/chat/completions`, { method: 'POST', headers, signal: AbortSignal.timeout(patience), body: JSON.stringify({ model, messages, max_tokens: most, temperature: 0.1 }) });
        if (!res.ok) throw new Error(`${model} answered ${res.status}`);
        const { choices, usage } = await res.json(), text = choices?.[0]?.message?.content; if (!text) throw new Error(`${model} said nothing`);
        return { text, rupees: (usage?.prompt_tokens ?? 0) * PRICE.asked + (usage?.completion_tokens ?? 0) * PRICE.told };
      };
      const [a, b] = second ? MINDS.toReversed() : MINDS, first = ask(a), late = new Promise((r) => { setTimeout(r, SLOW).unref?.(); });
      const quick = await Promise.race([first.catch(() => null), late]); if (quick) return quick;
      return Promise.any([first, ask(b)]);
    },

    /** The sound of a sentence, piece by piece: 16 bit, mono, VOICE_RATE. */
    async* voice(text, language) {
      const res = await request(`${http}/text-to-speech/stream`, { method: 'POST', headers, signal: AbortSignal.timeout(15_000), body: JSON.stringify({ text, language_code: language, model: 'bulbul:v4-flash', output_audio_codec: 'linear16', speech_sample_rate: VOICE_RATE }) });
      if (!res.ok) throw new Error(`The voice answered ${res.status}`);
      for await (const part of res.body) yield Buffer.from(part);
    },
  };
}
