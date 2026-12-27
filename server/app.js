// The pages and the live line on one address, for a computer of one's own. Started by server/main.js.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disk } from './disk.js';
import { health } from './health.js';
import { house, SAFE } from './house.js';
import { phrases } from './phrases.js';
import { upgrade } from './socket.js';

export const root = fileURLToPath(new URL('..', import.meta.url));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.m4a': 'audio/mp4' };
/** The address of this server for another device in the shop. A phone cannot call "localhost". */
function door(req) {
  const { host = 'localhost' } = req.headers, secure = req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted; if (!/^(localhost|127\.|\[::1\])/.test(host)) return `http${secure ? 's' : ''}://${host}`;
  const near = Object.values(networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)); return `http://${near && process.env.HOST === '0.0.0.0' ? near.address : 'localhost'}:${host.split(':').at(-1)}`;
}
/** Pages come from box/, what they share with the server from core/, films from film/. `range`: a player wants only a piece. */
function file(url, res, range) {
  const path = decodeURIComponent(new URL(url, 'http://beram').pathname), [, place = 'box'] = /^\/(core|film)\//.exec(path) ?? [], folder = join(root, place);
  const full = normalize(join(folder, path === '/' ? 'index.html' : ['/owner', '/film', '/call'].includes(path) ? `${path.slice(1)}.html` : path.replace(`/${place}/`, '/'))), type = TYPES[extname(full)];
  if (!type || !full.startsWith(folder + sep) || !existsSync(full) || !statSync(full).isFile()) { res.writeHead(404, SAFE).end('Not found'); return; }
  const { size } = statSync(full), [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range ?? '') ?? [], start = Number(from ?? 0), end = Math.min(Number(to || size), size - 1), part = from && start <= end;
  res.writeHead(part ? 206 : 200, { ...SAFE, 'content-type': type, 'cache-control': extname(full) === '.webp' ? 'max-age=86400' : 'no-cache', 'accept-ranges': 'bytes', ...(part && { 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 }) }); createReadStream(full, part ? { start, end } : {}).on('error', () => res.destroy()).pipe(res);
}

/** service, state: see house.js. folder: where shops are kept, or null for memory only. -> http.Server */
export function app({ phone = null, service = null, folder = null, limits = {}, state = health() } = {}) {
  const home = house({ service, phone, state, limits, store: folder && disk(folder), spoken: phrases({ folder: folder && join(folder, 'voice') }) });
  async function post(req, res, { pathname, searchParams }) {
    const parts = []; let size = 0; for await (const part of req) { size += part.length; if (size > 8000) { res.writeHead(413, SAFE).end(); return; } parts.push(part); }
    const got = await home[pathname.split('/')[1]](req.headers.authorization, Buffer.concat(parts).toString(), pathname === '/call/line' ? 'beram-on-the-phone' : searchParams.get('shop')); if (got) res.writeHead(200, { ...SAFE, 'content-type': 'application/json' }).end(JSON.stringify(got)); else res.writeHead(401, SAFE).end();
  }
  const server = createServer((req, res) => {
    try {
      if (req.method === 'GET' && req.url === '/health') res.writeHead(200, { ...SAFE, 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(state.view)); else if (req.method === 'GET') file(req.url, res, req.headers.range); else if (req.method === 'POST' && ['/money', '/order', '/call/line'].includes(req.url.split('?')[0])) post(req, res, new URL(req.url, 'http://beram')).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); }); else res.writeHead(405).end();
    } catch { res.writeHead(400).end(); }
  });
  server.on('upgrade', (req, socket, head) => { if (new URL(req.url, 'http://beram').pathname !== '/line') { socket.destroy(); return; } const line = upgrade(req, socket, head); if (line) home.answer(line, { door: door(req), here: `http${req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted ? 's' : ''}://${req.headers.host}` }); });
  return server;
}
