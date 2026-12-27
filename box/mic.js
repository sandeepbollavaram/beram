// The ear of a device. Finds speech in the sound of the room, so that silence, a fan or a mixer never leave the shop.

export const RATE = 16_000;
const FRAME = 320, MS = 20; // samples and milliseconds of one step

/** A band-pass of second order, or without `to` a high-pass. */
function filter(from, to) {
  const f = to ? Math.sqrt(from * to) : from, q = to ? f / (to - from) : Math.SQRT1_2, w = (2 * Math.PI * f) / RATE, cos = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 + a;
  const [b0, b1, b2] = to ? [a / n, 0, -a / n] : [(1 + cos) / 2 / n, -(1 + cos) / n, (1 + cos) / 2 / n], a1 = (-2 * cos) / n, a2 = (1 - a) / n; let s1 = 0, s2 = 0;
  return (x) => { const y = b0 * x + s1; s1 = b1 * x - a1 * y + s2; s2 = b2 * x - a2 * y; return y; };
}
const loudness = (energy) => 10 * Math.log10(energy / FRAME + 1e-10);

/**
 * on.start(samples), on.more(samples), on.end(), on.noise(), on.level(0…1).
 * A machine is loud in one part of the sound, a voice in at least two of three. A voice begins with a jump, a passing car
 * does not. The person at the counter is louder than the people behind: what is much softer than this sentence, or no
 * louder than the room usually is, is a pause in it. And the ear learns how loud people are at this counter: whoever is
 * much softer stands further away and talks to somebody else. A voice is noticed by its loudest syllables; then the ear looks
 * back to where it began ("all right, …" is often soft, with a breath after it). All limits are decibels and milliseconds;
 * they were chosen by listening to thousands of sentences in loud shops (sim/loud.js).
 */
export class Finder {
  constructor(on, { rise = 6, jump = 8, stay = 3.5, above = 1, depth = 16, far = 7, hold = 9, pause = 400, lead = 240, tail = 160, least = 220, back = 2000, breath = 800, softer = 12 } = {}) {
    Object.assign(this, { on, rise, jump, stay, above, depth, far, hold, near: null, top: null, pause: pause / MS, lead: lead / MS, tail: tail / MS, least: least / MS, back: back / MS, breath: breath / MS, softer, firm: 0, usual: -60 });
    this.clean = filter(180); this.bands = [[250, 700], [700, 1700], [1700, 3600]].map(([a, b]) => ({ pass: filter(a, b), room: null }));
    this.rest = new Float32Array(0); this.quiet();
  }
  /** Nobody speaks. After a piece that was too short to be a sentence (`short`) its sound is kept: if somebody goes on, it was the beginning. */
  quiet(short = false) { this.speaking = false; if (!short) { this.kept = []; this.louds = []; } this.held = []; this.hits = []; this.still = 0; this.voiced = 0; this.peak = -100; this.louder = []; this.lately = []; this.patience = this.pause; }
  /** What was said so far is `done` ("… give me"): a short silence is enough. Or it is `open` ("three kilos …"): people think while they count up. */
  pace(how) { this.patience = { done: 260, open: 640 }[how] / MS || this.pause; }
  /** The last sentence was meant for Beram: so loud are the people at this counter. */
  meant() { if (this.top !== null) this.near = this.near === null ? this.top : this.near + (this.top - this.near) * (this.top > this.near ? 0.5 : 0.15); }
  /** Somebody has touched the box: whoever speaks now is the right one, however softly. */
  anybody() { this.near = null; }
  /** While Beram speaks only a clearly louder voice counts, and the ear learns nothing about the room: in a real shop it had taken a customer who went on with her list for the noise of the street, and was deaf for her afterwards. */
  strict(on) { this.firm = on ? 7 : 0; }

  /** Where did this voice begin? Back over softer syllables and a short breath, as long as somebody speaks about as loud. */
  first() {
    const n = this.louds.length, least = Math.max(...this.louds.slice(-8)) - this.softer; let at = n - 8, still = 0;
    for (let i = n - 9; i >= 0 && still < this.breath; i--) if (this.louds[i] > Math.max(least, this.usual + 6)) { at = i; still = 0; } else still++;
    return Math.max(0, at - this.lead);
  }

  /** The louder moments of the sentence that is just over. */
  measure() { const l = this.louder.sort((a, b) => a - b); this.top = l.length ? l[Math.floor(l.length * 0.85)] : null; }

  push(samples) {
    const all = new Float32Array(this.rest.length + samples.length); all.set(this.rest); all.set(samples, this.rest.length);
    let at = 0; for (; at + FRAME <= all.length; at += FRAME) this.step(all.slice(at, at + FRAME));
    this.rest = all.slice(at);
  }
  step(frame) {
    let whole = 0; const parts = [0, 0, 0];
    for (const x of frame) { const y = this.clean(x); whole += y * y; this.bands.forEach((b, i) => { parts[i] += b.pass(y) ** 2; }); }
    const loud = loudness(whole), now = parts.map(loudness);
    const over = this.bands.map((b, i) => { b.room ??= Math.min(now[i], -44); b.room += (now[i] - b.room) * (now[i] < b.room ? 0.12 : this.speaking || this.firm ? 0.0002 : 0.012); return now[i] - Math.max(b.room, -68); }).sort((a, b) => b - a);
    this.peak = Math.max(this.peak - 0.05, loud);
    const least = Math.max(-58 + this.firm, this.usual + this.above + (this.speaking ? 0 : 2) + this.firm, this.near === null ? -99 : this.near - (this.speaking ? this.hold : this.far) + this.firm / 2);
    const voice = loud > least && (over[0] + over[1]) / 2 > (this.speaking ? this.stay : this.rise) + this.firm && !(this.speaking && loud < this.peak - this.depth);
    this.on.level?.(Math.max(0, Math.min(1, (over[0] + over[1]) / 60)));

    this.kept.push(frame); this.louds.push(loud); if (this.kept.length > this.back + 8) { this.kept.shift(); this.louds.shift(); }
    if (!this.speaking) {
      if (this.louds.length > this.lead + 8 && !this.firm) this.usual += this.louds.at(-this.lead - 9) > this.usual ? 0.2 : -0.05; // four of five moments of the room are softer than this
      this.hits.push(voice); if (this.hits.length > 8) this.hits.shift();
      const before = this.louds.slice(-24, -8);
      if (this.hits.filter(Boolean).length >= 5 && Math.max(...this.louds.slice(-8)) - Math.min(...before) >= this.jump) { const from = this.first(); this.speaking = true; this.voiced = 5; this.on.start(join(this.kept.slice(from))); }
      return;
    }
    if (this.near !== null) this.near -= 0.0004; // after a quiet minute the ear opens a little
    if (voice) { this.voiced++; this.louder.push(loud); this.still = Math.max(0, this.still - 3); } else this.still++;
    this.held.push(frame); if (voice || this.still <= this.tail) { this.on.more(this.held.length > 1 ? join(this.held) : frame); this.held = []; } // silence waits here: it is only sent, and paid for, when somebody goes on speaking
    this.lately.push([loud, ...now]); if (this.lately.length > 125) this.lately.shift();
    for (const [long, even] of [[75, 1.6], [125, 2.5]]) { // equally loud all the time: a machine was switched on, or many people talk at once
      const last = this.lately.slice(-long); if (last.length < long || spread(last.map(([l]) => l)) >= even) continue;
      this.bands.forEach((b, i) => { b.room = mean(last.map((l) => l[i + 1])); }); this.usual = Math.max(this.usual, mean(last.map(([l]) => l)) + 3);
      const said = this.voiced > long + 12; this.measure(); this.quiet(); if (said) this.on.end(); else this.on.noise(); return;
    }
    if (this.still >= this.patience || this.voiced > 1250) { const enough = this.voiced >= this.least; this.measure(); this.quiet(!enough); if (enough) this.on.end(); else this.on.noise(); }
  }
}
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length, spread = (list) => { const m = mean(list); return Math.sqrt(mean(list.map((x) => (x - m) ** 2))); };
function join(frames) { const all = new Float32Array(frames.length * FRAME); frames.forEach((f, i) => all.set(f, i * FRAME)); return all; }

/**
 * The microphone of a browser. It comes back by itself: when a call has taken it, when somebody has pulled the plug for a
 * moment, when the phone was asleep. on.away() and on.back() tell of it, on.gone() that it may not be used any more.
 */
export class Mic {
  constructor(on) {
    this.on = on; this.wanted = false; this.near = null;
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.open) this.stay(); });
  }
  get open() { return Boolean(this.stream); }
  /** A soft microphone is turned up, equally for the whole sentence. */
  louder(samples) { return this.gain > 1 ? samples.map((x) => Math.max(-1, Math.min(1, x * this.gain))) : samples; }
  /** Whoever touches the box twice while the browser still asks for the microphone gets one ear, not two. */
  start() { this.wanted = true; return (this.starting ??= this.begin().then(() => { if (!this.wanted) this.end(); }, (e) => { this.wanted = false; throw e; }).finally(() => { this.starting = null; })); }
  stop() { this.wanted = false; this.end(); }

  async begin() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: false } }); // the browser would make far people as loud as near ones
    try {
      this.context = new AudioContext({ sampleRate: RATE }); await this.context.audioWorklet.addModule('/worklet.js'); this.context.resume();
      this.finder = new Finder({ ...this.on, start: (s) => { this.gain = this.finder.near === null ? 1 : Math.max(1, Math.min(8, 10 ** ((-20 - this.finder.near) / 20))); this.on.start(this.louder(s)); }, more: (s) => this.on.more(this.louder(s)) }); this.finder.near = this.near;
      const node = new AudioWorkletNode(this.context, 'sound', { numberOfOutputs: 0 }); let last = Date.now();
      node.port.onmessage = ({ data }) => { last = Date.now(); this.finder?.push(data); }; this.context.createMediaStreamSource(this.stream).connect(node);
      this.stream.getTracks()[0].onended = () => this.revive();
      this.watch = setInterval(() => { if (this.context.state !== 'running') this.context.resume(); if (document.hidden) last = Date.now(); else if (Date.now() - last > 3000) this.revive(); }, 1000); // no sound at all, not even silence
      await this.stay();
    } catch (e) { this.end(); throw e; }
  }
  /** The counter's screen stays on. */
  async stay() { this.awake = await navigator.wakeLock?.request('screen').catch(() => null); }
  end() {
    if (this.finder?.speaking) this.on.end(); this.near = this.finder?.near ?? this.near; clearInterval(this.watch);
    this.stream?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); this.context?.close().catch(() => {}); this.awake?.release().catch(() => {}); this.stream = this.context = this.finder = this.awake = null; this.on.level?.(0);
  }
  async revive() {
    if (this.reviving) return; this.reviving = true; this.end(); this.on.away?.();
    for (let wait = 200; this.wanted && !this.stream; wait = Math.min(5000, wait * 2)) {
      await new Promise((r) => { setTimeout(r, wait); }); if (!this.wanted) break;
      try { await this.begin(); if (!this.wanted) { this.end(); break; } this.on.back?.(); } catch (e) { if (e.name === 'NotAllowedError') { this.wanted = false; this.on.gone?.(); } }
    }
    this.reviving = false;
  }
}
/** Everything that is said until stop(), and no longer than `most` seconds: a spoken list. -> { stop(): the sound, 16 bit; over: a promise } */
export async function record({ most = 28, level = () => {} } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), context = new AudioContext({ sampleRate: RATE }), parts = []; let size = 0, end;
  const over = new Promise((r) => { end = r; }), stop = () => { stream.getTracks().forEach((t) => t.stop()); context.close().catch(() => {}); const all = new Int16Array(size); let at = 0; for (const p of parts.splice(0)) for (const x of p) all[at++] = Math.max(-1, Math.min(1, x)) * 32767; end(all.buffer); };
  await context.audioWorklet.addModule('/worklet.js'); context.resume(); const node = new AudioWorkletNode(context, 'sound', { numberOfOutputs: 0 });
  node.port.onmessage = ({ data }) => { parts.push(data); size += data.length; level(Math.min(1, Math.max(0, (loudness(data.slice(0, FRAME).reduce((a, x) => a + x * x, 0)) + 55) / 40))); if (size > most * RATE) stop(); }; context.createMediaStreamSource(stream).connect(node);
  return { stop, over };
}
