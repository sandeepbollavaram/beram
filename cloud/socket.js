// Lines at Cloudflare, dressed so that the rest of Beram sees no difference.

/** A line to somebody else, with headers of its own: what sarvam.js knows from Node as new WebSocket(address, { headers }). */
export class Socket {
  constructor(address, { headers = {} } = {}) {
    this.ws = null; this.over = false;
    fetch(address.replace(/^ws/, 'http'), { headers: { ...headers, Upgrade: 'websocket' } }).then((res) => {
      const ws = res.webSocket; if (!ws) throw new Error(`no line: ${res.status}`); ws.binaryType = 'arraybuffer'; ws.accept(); if (this.over) { ws.close(); return; }
      this.ws = ws; ws.addEventListener('message', (e) => this.onmessage?.(e)); for (const end of ['close', 'error']) ws.addEventListener(end, () => this.end());
    }).catch((e) => { this.onerror?.(e); this.end(); });
  }
  send(data) { this.ws?.send(data); }
  close() { try { this.ws?.close(); } catch { /* closed already */ } this.end(); }
  end() { if (this.over) return; this.over = true; this.ws = null; queueMicrotask(() => this.onclose?.({})); }
}

/** A device's line, as line.js wants it: { open, send, close, onmessage, onclose } */
export function wire(ws) {
  const line = {
    open: true, onmessage: null, onclose: null,
    send(data) { if (line.open) try { ws.send(typeof data === 'string' || ArrayBuffer.isView(data) ? data : JSON.stringify(data)); } catch { line.gone(); } },
    close(code = 1000) { if (!line.open) return; try { ws.close(code); } catch { /* closed already */ } line.gone(); },
    gone() { if (!line.open) return; line.open = false; line.onclose?.(); },
  };
  return line;
}
