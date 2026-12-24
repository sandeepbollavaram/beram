// The open line to the server, and Beram's voice coming out of it. What is said on it stands at the top of server/line.js.

const KEEP = 10_000; // milliseconds: a sentence that is older is not sent again

export class Line {
  /** on[message.t](message) for every message; on.sound(bytes) for Beram's voice; on.ready() for every new line. */
  constructor(on) { this.on = on; this.tries = 0; this.socket = this.next = null; this.talk = []; this.later = []; this.since = 0; this.dial(); }

  /** The shop of this device: { id, key, copy: { opening, journal } }. Only sample shops have a copy. */
  get shop() { try { return JSON.parse(localStorage.getItem('beram')) ?? {}; } catch { return {}; } }
  set shop(shop) { try { localStorage.setItem('beram', JSON.stringify(shop)); } catch { /* private window: then the shop lasts as long as the line */ } }
  note({ t, id, key, opening, entry }) {
    if (t === 'shop') this.shop = { id, key, ...(opening && { copy: { opening, journal: [] } }) }; else if (t === 'opening') this.shop = { ...this.shop, copy: { opening, journal: [] } };
    else if (t === 'entry') { const shop = this.shop; if (shop.copy) { shop.copy.journal.push(entry); this.shop = shop; } }
  }

  dial() {
    if (this.next) return;
    const s = this.next = new WebSocket(`${location.origin.replace('http', 'ws')}/line`); s.binaryType = 'arraybuffer';
    s.onopen = () => s.send(JSON.stringify({ t: 'hi', ...this.shop, language: this.language }));
    s.onmessage = ({ data }) => {
      if (typeof data !== 'string') { this.on.sound(data); return; }
      const m = JSON.parse(data); this.note(m);
      if (m.t === 'anew') this.dial(); else if (m.t === 'heard') this.talk = [];
      if (m.t === 'view' && this.next === s) { // the line is ready, the one before may go
        const old = this.socket; this.socket = s; this.next = null; this.tries = 0; old?.close(); this.on.ready?.();
        for (const x of [...this.later.splice(0), ...(Date.now() - this.since < KEEP ? this.talk : [])]) s.send(x);
      }
      this.on[m.t]?.(m);
    };
    s.onclose = ({ code }) => {
      if (this.next === s) this.next = null; else if (this.socket === s) this.socket = null; else return;
      if (code !== 4000 && !this.socket) setTimeout(() => { if (!this.socket) this.dial(); }, Math.min(8000, 300 * 2 ** this.tries++)); // 4000: nobody was there. The next word opens a new line
    };
  }
  send(message) {
    const bytes = message instanceof ArrayBuffer, data = bytes ? message : JSON.stringify(message), kind = message.t;
    if (kind === 'talk') { this.talk = [data]; this.since = Date.now(); this.speaking = true; } else if (this.speaking) this.talk.push(data);
    if (kind === 'over') this.speaking = false; if (kind === 'noise') { this.speaking = false; this.talk = []; }
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(data); else { if (['text', 'press'].includes(kind)) this.later.push(data); this.dial(); }
  }
  /** Samples from -1 to 1, sent as 16 bit. */
  sound(samples) { const out = new Int16Array(samples.length); for (let i = 0; i < samples.length; i++) out[i] = Math.max(-1, Math.min(1, samples[i])) * 32767; this.send(out.buffer); }
  /** Another language: a new sample shop. */
  anew(language) { this.language = language; this.shop = {}; const old = [this.socket, this.next]; this.socket = this.next = null; for (const s of old) s?.close(); this.dial(); }
}

/** Plays a voice while it is still being made. */
export class Voice {
  constructor() { this.nodes = new Set(); this.end = 0; this.odd = null; }
  begin(rate) { this.context ??= new AudioContext(); this.context.resume(); this.rate = rate; this.end = 0; this.odd = null; }
  add(data) {
    let bytes = new Uint8Array(data); if (this.odd !== null) { const all = new Uint8Array(bytes.length + 1); all[0] = this.odd; all.set(bytes, 1); bytes = all; }
    this.odd = bytes.length % 2 ? bytes.at(-1) : null; const samples = new Int16Array(bytes.slice(0, bytes.length - (bytes.length % 2)).buffer); if (!samples.length || !this.context) return;
    const buffer = this.context.createBuffer(1, samples.length, this.rate), out = buffer.getChannelData(0); for (let i = 0; i < samples.length; i++) out[i] = samples[i] / 32768;
    const node = this.context.createBufferSource(); node.buffer = buffer; node.connect(this.context.destination);
    this.end = Math.max(this.end, this.context.currentTime + (this.end ? 0 : 0.04)); node.start(this.end); this.end += buffer.duration; this.nodes.add(node); node.onended = () => this.nodes.delete(node);
  }
  /** Milliseconds it still speaks. */
  get left() { return this.context ? Math.max(0, (this.end - this.context.currentTime) * 1000) : 0; }
  stop() { for (const n of this.nodes) n.stop(); this.nodes.clear(); this.end = 0; }
}
