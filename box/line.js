// The open line to the server, and Beram's voice coming out of it. What is said on it stands at the top of server/line.js.

export class Line {
  /** on[message.t](message) for every message; on.sound(bytes) for Beram's voice. */
  constructor(on) { this.on = on; this.tries = 0; this.dial(); }
  get ready() { return this.socket?.readyState === WebSocket.OPEN && this.known; }
  dial() {
    const s = this.socket = new WebSocket(`${location.origin.replace('http', 'ws')}/line`); s.binaryType = 'arraybuffer'; this.known = false;
    s.onopen = () => { this.tries = 0; s.send(JSON.stringify({ t: 'hi', ...JSON.parse(localStorage.getItem('beram') ?? '{}'), language: this.language })); };
    s.onmessage = ({ data }) => { if (typeof data !== 'string') { this.on.sound(data); return; } const m = JSON.parse(data); if (m.t === 'shop') localStorage.setItem('beram', JSON.stringify({ id: m.id, key: m.key })); if (m.t === 'view') this.known = true; this.on[m.t]?.(m); };
    s.onclose = () => { if (this.socket === s) setTimeout(() => this.dial(), Math.min(8000, 300 * 2 ** this.tries++)); };
  }
  send(message) { if (this.ready) this.socket.send(message instanceof ArrayBuffer ? message : JSON.stringify(message)); }
  /** Samples from -1 to 1, sent as 16 bit. */
  sound(samples) { const out = new Int16Array(samples.length); for (let i = 0; i < samples.length; i++) out[i] = Math.max(-1, Math.min(1, samples[i])) * 32767; this.send(out.buffer); }
  /** Another language: a new sample shop. */
  anew(language) { this.language = language; localStorage.removeItem('beram'); const s = this.socket; this.socket = null; s.close(); this.dial(); }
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
