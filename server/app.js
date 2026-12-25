// The pages and the live line on one address. Started by server/main.js on a computer, by api/line.js on Vercel.
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { arrived } from '../core/notice.js';
import { counters } from './counter.js';
import { health } from './health.js';
import { session } from './line.js';
import { phrases } from './phrases.js';
import { purse } from './purse.js';
import { shops } from './shops.js';
import { upgrade } from './socket.js';

export const root = fileURLToPath(new URL('..', import.meta.url));
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const NAMES = { te: 'శ్రీ లక్ష్మి కూరగాయలు', hi: 'श्री लक्ष्मी सब्ज़ी', ta: 'ஸ்ரீ லட்சுமி காய்கறி', en: 'Sri Lakshmi Vegetables' };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const SAFE = {
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
  'permissions-policy': 'microphone=(self), camera=(self), geolocation=()', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff',
};
/** The address of this server for another device in the shop. A phone cannot call "localhost". */
function door(req) {
  const { host = 'localhost' } = req.headers, secure = req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted; if (!/^(localhost|127\.|\[::1\])/.test(host)) return `http${secure ? 's' : ''}://${host}`;
  const near = Object.values(networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)); return `http://${near && process.env.HOST === '0.0.0.0' ? near.address : 'localhost'}:${host.split(':').at(-1)}`;
}
/** Pages come from box/, what they share with the server from core/. */
function file(url, res) {
  const path = decodeURIComponent(new URL(url, 'http://beram').pathname), folder = join(root, path.startsWith('/core/') ? 'core' : 'box');
  const full = normalize(join(folder, path === '/' ? 'index.html' : path === '/owner' ? 'owner.html' : path.replace(/^\/core\//, '/'))), type = TYPES[extname(full)];
  if (!type || !full.startsWith(folder + sep) || !existsSync(full) || !statSync(full).isFile()) { res.writeHead(404, SAFE).end('Not found'); return; }
  res.writeHead(200, { ...SAFE, 'content-type': type, 'cache-control': extname(full) === '.webp' ? 'max-age=86400' : 'no-cache' }); createReadStream(full).on('error', () => res.destroy()).pipe(res);
}

/**
 * service: Sarvam, or null if there is no key. folder: where shops are kept, or null for memory only.
 * limits: { life, idle } in seconds and { day, guest } in rupees, for a server that strangers may use.
 * state: see health.js; it is what GET /health answers. -> http.Server
 */
export function app({ service = null, folder = null, limits = {}, state = health() } = {}) {
  const { report } = state, rooms = shops({ folder, report }), spoken = phrases({ folder: folder && join(folder, 'voice') }), desk = counters({ rooms, state }), bag = service && purse(service, limits);
  /** A shop for somebody who only wants to look. Its name is made up, Beram may come down a little in price, and one can pretend to pay. */
  const sample = (language) => rooms.create({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: NAMES[language], language, upi: 'sample@upi', sample: true, settings: { phone: true } });
  /** A shop of one's own: only where it is kept. */
  const create = folder ? (options) => rooms.create({ ...kind, ...options }) : null;
  /** The owner's phone passes on what the bank or the payment app says. Nothing but the sum is kept. */
  async function money(req, res) {
    const key = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '')?.[1], id = key && await rooms.byPhone(key), parts = []; let size = 0;
    if (!id) { res.writeHead(401, SAFE).end(); return; }
    for await (const part of req) { size += part.length; if (size > 8000) { res.writeHead(413, SAFE).end(); return; } parts.push(part); }
    let text = Buffer.concat(parts).toString(); try { const all = JSON.parse(text); if (all && typeof all === 'object') text = Object.values(all).filter((x) => typeof x === 'string').join(' '); } catch { /* it was plain text */ }
    const notice = arrived(text); if (notice) await desk.money(id, notice);
    res.writeHead(200, { ...SAFE, 'content-type': 'application/json' }).end(JSON.stringify({ rupees: notice?.rupees ?? null }));
  }
  const server = createServer((req, res) => {
    try {
      if (req.method === 'GET' && req.url === '/health') res.writeHead(200, { ...SAFE, 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(state.view)); else if (req.method === 'GET') file(req.url, res); else if (req.method === 'POST' && req.url === '/money') money(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); }); else res.writeHead(405).end();
    } catch { res.writeHead(400).end(); }
  });
  server.on('upgrade', (req, socket, head) => {
    if (!/^\/(api\/)?line$/.test(new URL(req.url, 'http://beram').pathname)) { socket.destroy(); return; }
    const line = upgrade(req, socket, head); if (line) session(line, { rooms, counters: desk, service: bag, sample, create, door: door(req), limits, spoken, report });
  });
  return server;
}
