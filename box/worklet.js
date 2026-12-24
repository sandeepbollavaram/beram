// Hands the sound of the microphone over in pieces of 32 milliseconds.
registerProcessor('sound', class extends AudioWorkletProcessor {
  constructor() { super(); this.part = new Float32Array(512); this.at = 0; }
  process([input]) { for (const x of input[0] ?? []) { this.part[this.at++] = x; if (this.at === this.part.length) { this.port.postMessage(this.part.slice()); this.at = 0; } } return true; }
});
