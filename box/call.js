// Lifts the receiver: the microphone goes to the voice agent of the shop, and its voice comes back. See server/call.js.
import TALK from '/core/talk/all.js';
import { LANGUAGES } from '/core/lexicon.js';
import { Voice } from './line.js';
import { RATE } from './mic.js';
import ALL from './words/all.js';

const $ = (s) => document.querySelector(s), ring = $('.ring'), talk = $('.talk'), own = navigator.languages.map((x) => x.split('-')[0].replace('or', 'od')).find((x) => x in ALL), wish = () => { const l = location.hash.slice(1); return l in ALL ? l : null; }; let language = wish() ?? own ?? 'te', call = null; // /call#hi: the language that was spoken at the box
const label = (key) => { ring.querySelector('b').textContent = ALL[language].call[key]; }, line = (who, text) => { const li = document.createElement('li'); li.className = who; li.textContent = text; talk.append(li); while (talk.children.length > 12) talk.firstChild.remove(); li.scrollIntoView({ block: 'end' }); };
function speak(l) { language = l; document.documentElement.lang = l; $('.board').textContent = TALK[l].sample; label(call ? 'end' : 'ring'); for (const b of $('.tongues').children) { b.classList.toggle('now', b.dataset.l === l); if (b.dataset.l === l) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2; } if (!call && !talk.querySelector('.me, .shop')) { talk.replaceChildren(); line('try', ALL[l].call.say); } }
$('.tongues').append(...Object.entries(ALL).map(([l, w]) => { const b = document.createElement('button'); b.dataset.l = b.lang = l; b.textContent = w.letter; b.setAttribute('aria-label', w.name); b.onclick = () => { if (!call) speak(l); }; return b; }));
speak(language); addEventListener('hashchange', () => { if (wish() && !call) speak(wish()); });

/** The sound of the microphone, all of it: here the agent decides who is speaking. */
async function microphone(give) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), context = new AudioContext({ sampleRate: RATE });
  await context.audioWorklet.addModule('/worklet.js'); context.resume(); const node = new AudioWorkletNode(context, 'sound', { numberOfOutputs: 0 }); let kept = [], size = 0;
  node.port.onmessage = ({ data }) => { kept.push(data); size += data.length; if (size < RATE / 10) return; const all = new Int16Array(size); let at = 0; for (const p of kept) for (const x of p) all[at++] = Math.max(-1, Math.min(1, x)) * 32767; kept = []; size = 0; give(all); };
  context.createMediaStreamSource(stream).connect(node); return () => { stream.getTracks().forEach((t) => t.stop()); context.close().catch(() => {}); };
}
const pack = (samples) => { const bytes = new Uint8Array(samples.buffer); let text = ''; for (let i = 0; i < bytes.length; i += 4096) text += String.fromCharCode(...bytes.subarray(i, i + 4096)); return btoa(text); }, unpack = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer;

/** Whoever comes from a box on a counter finds the order there when the call is over. */
let box = null; try { const mine = JSON.parse(localStorage.getItem('beram')); box = mine?.id ?? null; } catch { /* private window */ }
async function lift() {
  const voice = new Voice(); voice.begin(RATE); talk.replaceChildren(); const mine = call = { over: () => {} }; ring.className = 'ring waits'; label('end'); let close = () => {}, socket = null;
  mine.over = () => { if (call !== mine) return; call = null; close(); socket?.close(); const { left } = voice; setTimeout(() => { voice.stop(); if (box && !call && talk.children.length > 3) location.assign(`/#${language}`); }, left + 900); ring.className = 'ring'; label('ring'); };
  try {
    const res = await fetch('/call/line', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ shop: box }) }); if (!res.ok) throw new Error('resting'); const { url } = await res.json(); if (call !== mine) return;
    socket = new WebSocket(url); const send = (type, more) => socket.readyState === 1 && socket.send(JSON.stringify({ type, origin: 'client', timestamp: Date.now() / 1000, ...more }));
    socket.onopen = async () => {
      send('client.action.interaction_start', { initial_language_name: LANGUAGES[language].english }); ring.className = 'ring live';
      close = await microphone((samples) => { let loud = 0; for (const x of samples) loud = Math.max(loud, Math.abs(x)); ring.style.setProperty('--loud', (loud / 32768).toFixed(2)); send('client.media.audio_chunk', { audio_base64: pack(samples), format: 'audio/wav', sample_rate: RATE }); }).catch(() => { mine.over(); return () => {}; }); if (call !== mine) close();
    };
    socket.onclose = socket.onerror = () => mine.over();
    socket.onmessage = ({ data }) => {
      const m = JSON.parse(data); if (m.type === 'server.system.ping') send('client.system.pong', { event_id: m.event_id });
      else if (m.type === 'server.media.audio_chunk' && m.audio_base64) voice.add(unpack(m.audio_base64));
      else if (m.type === 'server.event.user_interrupt') voice.stop();
      else if (m.type === 'server.event.transcription' && m.content) line(m.role === 'user' ? 'me' : 'shop', m.content);
      else if (m.type === 'server.action.interaction_end') mine.over();
    };
  } catch { mine.over(); line('shop', ALL[language].call.rest); }
}
ring.addEventListener('click', () => { if (call) call.over(); else lift(); }); ring.disabled = false; // before this line a tap would have been lost
