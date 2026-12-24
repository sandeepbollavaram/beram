// A WebSocket, as much of it as Beram needs (RFC 6455): whole messages, text or bytes, and nothing to install.
import { createHash } from 'node:crypto';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', TEXT = 1, BYTES = 2, CLOSE = 8, PING = 9, PONG = 10;

/** Answers the browser's wish for a line. -> { send, close, onmessage, onclose, open } or null, if it was none. */
export function upgrade(request, socket, head, { most = 256_000 } = {}) {
  const key = request.headers['sec-websocket-key'];
  if (request.headers.upgrade?.toLowerCase() !== 'websocket' || !key) { socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'); return null; }
  const accept = createHash('sha1').update(key + GUID).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  socket.setNoDelay(true); socket.setTimeout(0);

  let rest = head ?? Buffer.alloc(0), parts = [], type = 0, heard = true;
  const write = (kind, data) => {
    const size = data.length, top = Buffer.alloc(size < 126 ? 2 : size < 65536 ? 4 : 10); top[0] = 128 | kind;
    if (size < 126) top[1] = size; else if (size < 65536) { top[1] = 126; top.writeUInt16BE(size, 2); } else { top[1] = 127; top.writeBigUInt64BE(BigInt(size), 2); }
    socket.write(Buffer.concat([top, data]));
  };
  const line = {
    open: true, onmessage: null, onclose: null,
    send: (data) => { if (line.open) { if (Buffer.isBuffer(data)) write(BYTES, data); else write(TEXT, Buffer.from(typeof data === 'string' ? data : JSON.stringify(data))); } },
    close: (code = 1000) => { if (!line.open) return; const why = Buffer.alloc(2); why.writeUInt16BE(code); write(CLOSE, why); setTimeout(gone, 150); },
  };
  const gone = () => { if (!line.open) return; line.open = false; clearInterval(beat); socket.destroy(); line.onclose?.(); };
  const beat = setInterval(() => { if (!heard) { gone(); return; } heard = false; write(PING, Buffer.alloc(0)); }, 20_000); // a phone that leaves the Wi-Fi says no goodbye
  beat.unref();

  const read = () => {
    while (line.open && rest.length >= 2) {
      let size = rest[1] & 127, at = 2; const last = rest[0] & 128, kind = rest[0] & 15;
      if (size === 126) { if (rest.length < 4) return; size = rest.readUInt16BE(2); at = 4; } else if (size === 127) { if (rest.length < 10) return; size = Number(rest.readBigUInt64BE(2)); at = 10; }
      if (!(rest[1] & 128) || size > most) { line.close(1009); return; }
      if (rest.length < at + 4 + size) return;
      const mask = rest.subarray(at, at + 4), data = Buffer.from(rest.subarray(at + 4, at + 4 + size)); for (let i = 0; i < size; i++) data[i] ^= mask[i % 4];
      rest = rest.subarray(at + 4 + size); heard = true;
      if (kind === PING) write(PONG, data); else if (kind === CLOSE) { write(CLOSE, data.subarray(0, 2)); gone(); } else if (kind <= BYTES) {
        if (kind) { type = kind; parts = []; }
        parts.push(data); if (!last) continue;
        const whole = Buffer.concat(parts); parts = []; line.onmessage?.(type === TEXT ? whole.toString() : whole);
      }
    }
  };
  socket.on('data', (data) => { rest = Buffer.concat([rest, data]); try { read(); } catch (e) { console.error(e); line.close(1011); } });
  for (const end of ['close', 'end', 'error']) socket.on(end, gone);
  if (rest.length) setImmediate(read);
  return line;
}
