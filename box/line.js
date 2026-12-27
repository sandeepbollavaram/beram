// The open line to the server, and Beram's voice coming out of it. What is said on it stands at the top of server/line.js.
//
// A line can break at any moment: the Wi-Fi goes, the server starts again, a phone changes its network without saying
// goodbye. So whatever is said, typed or pressed has a number and is kept until the server has written it down. On the next
// line it is sent again, in the old order; the server knows the numbers and counts nothing twice.

const KEEP = 600_000; // milliseconds: so long a spoken sentence waits for a line. After that nobody remembers what it was about
const SILENT = 4000, IDLE = 15_000; // nobody has answered for so long: the line is dead. So long without a word: ask

/**
 * A link like /owner#shop.key brings a device into a shop. A phone of the owner that scans its own box keeps its key: it only says that it stands in front of it. The shop that was here before is remembered. The owner's page keeps
 * its key in a place of its own: somebody may use one tablet for the counter and for the books.
 */
export function adopt(place = 'beram') {
  const [, id, key] = /^#([\w-]{8,40})\.([\w-]{10,60})$/.exec(location.hash) ?? []; if (!id) return;
  try { const old = JSON.parse(localStorage.getItem(place)); if (old?.id && old.id !== id && !old.copy) localStorage.setItem(`${place}-before`, JSON.stringify([{ id: old.id, key: old.key }, ...(JSON.parse(localStorage.getItem(`${place}-before`)) ?? [])].slice(0, 9))); if (old?.id !== id || old.key !== key) localStorage.setItem(place, JSON.stringify(place !== 'beram' && old?.id === id && !old.copy ? { id, key: old.key, pass: key } : { id, key })); } catch { /* private window */ }
  history.replaceState(null, '', location.pathname);
}
const anyName = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');

export class Line {
  /**
   * on[message.t](message) for every message; on.sound(bytes) for Beram's voice; on.ready() for every new line;
   * on.away() when there has been none for two seconds.
   */
  constructor(on, { origin = location.origin, storage = null, patience = SILENT, keep = KEEP, owner = false } = {}) {
    Object.assign(this, { on, origin, storage, patience, longest: keep, owner, socket: null, next: null, tries: 0, kept: [], speaking: null, number: 0, asked: 0, last: 0, since: Date.now(), told: false, leaving: 0, name: null });
    this.watch = setInterval(() => this.look(), 500); globalThis.addEventListener?.('online', () => this.dial()); this.dial();
  }

  /** The shop of this device: { id, key, copy: { opening, journal } }. Only sample shops have a copy. On the owner's page it is the owner's key, or as long as there is none, the sample shop of this device. */
  get shop() { try { const get = (place) => JSON.parse((this.storage ?? localStorage).getItem(place)); return (this.owner && get('beram-owner')) || get('beram') || {}; } catch { return this.memory ?? {}; } }
  set shop(shop) { this.keep(shop); }
  keep(shop, place = 'beram') { this.memory = shop; try { (this.storage ?? localStorage).setItem(place, JSON.stringify(shop)); } catch { /* private window: then the shop lasts as long as the page */ } }
  note({ t, id, key, opening, entry, owner, why }) {
    if (t === 'view' && this.owner && this.shop.pass) { const { pass, ...rest } = this.shop; this.keep(rest, 'beram-owner'); } // the box has been scanned, once is enough
    if (t === 'shop') { if (this.owner && !owner) this.keep(null, 'beram-owner'); this.keep({ id, key, ...(opening && { copy: { opening, journal: [] } }) }, owner ? 'beram-owner' : 'beram'); this.name = null; } else if (t === 'opening') this.shop = { ...this.shop, copy: { opening, journal: [] } };
    else if (t === 'entry') { const shop = this.shop; if (shop.copy) { shop.copy.journal.push(entry); this.shop = shop; } } else if (why === 'taken') { this.name = null; this.shop = {}; }
  }

  dial() {
    if (this.next) return;
    const at = this.shop.id ?? (this.name ??= anyName()), s = this.next = new WebSocket(`${this.origin.replace('http', 'ws')}/line?shop=${at}`), late = setTimeout(() => s.close(), 8000); let known; s.binaryType = 'arraybuffer';
    s.onopen = () => { const { shop } = this; known = shop.copy?.journal.length; s.send(JSON.stringify({ t: 'hi', id: at, ...shop, language: this.language, ...(this.owner && { owner: true }) })); };
    s.onmessage = ({ data }) => {
      this.last = Date.now(); if (s === this.socket) this.asked = 0;
      if (typeof data !== 'string') { this.on.sound(data); return; }
      const m = JSON.parse(data); this.note(m); if (m.t === 'shop') known = undefined; else if (m.t === 'entry' && this.next === s) known++;
      if (m.t === 'trouble' && ['ask_owner', 'shut'].includes(m.why)) { clearTimeout(late); this.told = true; } // it stays at the door
      if (m.t === 'done' || (m.t === 'trouble' && m.k)) this.kept = this.kept.filter((x) => x.k !== m.k); /* in one message: whoever is asked to say it again does not send it again */ else if (m.t === 'anew') this.leaving = Date.now();
      if (m.t === 'view' && this.next === s) { // the line is ready, the one before may go
        clearTimeout(late); if (known !== undefined && this.shop.copy.journal.length !== known) { this.next = null; s.onclose = null; s.close(); this.dial(); return; } // meanwhile the old line has written something down that the new one does not know
        const old = this.socket; Object.assign(this, { socket: s, next: null, tries: 0, asked: 0, told: false, leaving: 0 }); if (old) { old.onclose = old.onmessage = null; old.close(); }
        this.on.ready?.(); for (const x of this.kept) this.again(x, s);
      }
      this.on[m.t]?.(m);
    };
    s.onclose = ({ code }) => {
      clearTimeout(late); if (this.next === s) this.next = null; else if (this.socket === s) { this.socket = null; this.since = Date.now(); } else return;
      if (code === 4003) return; // shut out: this key is of no use any more
      if (code !== 4000 && !this.socket) setTimeout(() => { if (!this.socket) this.dial(); }, Math.min(8000, 300 * 2 ** this.tries++)); else if (code === 4000) this.told = true; // nobody was there. The next word opens a new line
    };
  }
  /** Once more, on a new line. Perhaps the server has it already and only its answer was lost: it knows the number. */
  again(x, s) {
    const ago = x.spoken && x !== this.speaking ? Date.now() - x.at : 0; if (ago > this.longest) { s.send(JSON.stringify({ t: 'late', k: x.k })); return; }
    const [first, ...more] = x.parts; s.send(x.spoken ? JSON.stringify({ ...JSON.parse(first), ago }) : first); for (const part of more) s.send(part);
  }
  /** Twice a second: is somebody still there? */
  look() {
    const now = Date.now(), { socket } = this;
    if (socket && this.asked && now - this.asked > this.patience) { socket.onclose = socket.onmessage = null; socket.close(); this.socket = null; this.asked = 0; this.since = now; this.dial(); return; }
    if (socket && !this.asked && now - this.last > IDLE) this.ask();
    if (this.leaving && (!this.kept.length || now - this.leaving > 15_000)) { this.leaving = 0; this.dial(); } // between two sentences
    if (!socket && !this.told && now - this.since > 2000) { this.told = true; this.on.away?.(); }
  }
  /** The owner's phone is lost, but here is the number of the shop. */
  prove(number) { this.next?.send(JSON.stringify({ t: 'number', number })); }
  ask() { if (this.socket?.readyState === WebSocket.OPEN) { this.asked = Date.now(); this.socket.send('{"t":"ping"}'); } }

  send(message) {
    const bytes = message instanceof ArrayBuffer, { t } = message;
    if (['talk', 'text', 'press'].includes(t)) { // these must arrive
      const k = message.k ?? (this.number = Math.max(this.number + 1, Date.now() * 1000 + Math.floor(Math.random() * 1000))), one = { k, at: Date.now(), spoken: t === 'talk', parts: [] };
      message = { ...message, k }; this.kept.push(one); if (one.spoken) this.speaking = one; else one.parts.push(JSON.stringify(message));
    }
    const data = bytes ? message : JSON.stringify(message), part = bytes || ['talk', 'over', 'noise'].includes(t);
    if (part) { this.speaking?.parts.push(data); if (t === 'noise') this.kept = this.kept.filter((x) => x !== this.speaking); if (t === 'over' || t === 'noise') { if (this.speaking) this.speaking.at = Date.now(); this.speaking = null; } }
    if (this.socket?.readyState === WebSocket.OPEN) { this.socket.send(data); if (['over', 'text', 'press'].includes(t) && !this.asked) this.ask(); } else this.dial();
  }
  /** Samples from -1 to 1, sent as 16 bit. */
  sound(samples) { const out = new Int16Array(samples.length); for (let i = 0; i < samples.length; i++) out[i] = Math.max(-1, Math.min(1, samples[i])) * 32767; this.send(out.buffer); }
  /** A photo or a recording, in pieces. -> false if nobody is on the line now */
  bring(what, type, bytes) { const s = this.socket; if (!s) return false; s.send(JSON.stringify({ t: 'bring', what, type })); for (let i = 0; i < bytes.byteLength; i += 100_000) s.send(bytes.slice(i, i + 100_000)); s.send(JSON.stringify({ t: 'brought' })); return true; }
  /** Another language: a new sample shop. */
  anew(language) { this.language = language; this.shop = {}; this.name = null; this.kept = []; this.speaking = null; const old = [this.socket, this.next]; this.socket = this.next = null; for (const s of old) s?.close(); this.dial(); }
  close() { clearInterval(this.watch); for (const s of [this.socket, this.next]) if (s) { s.onclose = null; s.close(); } this.socket = this.next = null; }
}

/** Plays a voice while it is still being made. */
export class Voice {
  constructor() { this.nodes = new Set(); this.end = 0; this.odd = null; }
  /** A finger has touched the page: from now on the browser lets it make a sound. */
  wake() { this.context ??= new AudioContext(); this.context.resume(); }
  begin(rate) { this.wake(); this.rate = rate; this.end = 0; this.odd = null; }
  add(data) {
    let bytes = new Uint8Array(data); if (this.odd !== null) { const all = new Uint8Array(bytes.length + 1); all[0] = this.odd; all.set(bytes, 1); bytes = all; }
    this.odd = bytes.length % 2 ? bytes.at(-1) : null; const samples = new Int16Array(bytes.slice(0, bytes.length - (bytes.length % 2)).buffer); if (!samples.length || !this.context) return;
    const buffer = this.context.createBuffer(1, samples.length, this.rate), out = buffer.getChannelData(0); for (let i = 0; i < samples.length; i++) out[i] = samples[i] / 32768;
    const node = this.context.createBufferSource(); node.buffer = buffer; node.connect(this.context.destination);
    this.end = Math.max(this.end, this.context.currentTime + (this.end ? 0 : 0.04)); node.start(this.end); this.end += buffer.duration; this.nodes.add(node); node.onended = () => this.nodes.delete(node);
  }
  /** No sound has come: perhaps the device itself can speak this language. Otherwise the words on the screen are enough. */
  own(text, language, over) {
    const voice = globalThis.speechSynthesis?.getVoices().find((v) => v.lang.replace('_', '-').startsWith(language.slice(0, 2))); if (!voice) { over(); return; }
    const said = new SpeechSynthesisUtterance(text); Object.assign(said, { voice, lang: voice.lang, onend: over, onerror: over }); speechSynthesis.cancel(); speechSynthesis.speak(said);
  }
  /** Milliseconds it still speaks. */
  get left() { return this.context ? Math.max(0, (this.end - this.context.currentTime) * 1000) : 0; }
  stop() { for (const n of this.nodes) n.stop(); this.nodes.clear(); this.end = 0; globalThis.speechSynthesis?.cancel(); }
}
