// Starts Beram: the pages and the live line on one address.   npm start
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { counters } from './counter.js';
import { session } from './line.js';
import { sarvam } from './sarvam.js';
import { shops } from './shops.js';
import { upgrade } from './socket.js';

const root = fileURLToPath(new URL('..', import.meta.url));
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const { SARVAM_API_KEY: key, PORT = '4830', HOST = '127.0.0.1', DATA = join(root, 'data') } = process.env;

const kind = JSON.parse(readFileSync(join(root, 'shops/vegetables.json'), 'utf8'));
const rooms = shops({ folder: DATA === 'memory' ? null : DATA }), service = key ? sarvam({ key }) : null, desk = counters({ rooms, service });
const NAMES = { te: 'శ్రీ లక్ష్మి కూరగాయలు', hi: 'श्री लक्ष्मी सब्ज़ी', ta: 'ஸ்ரீ லட்சுமி காய்கறி', en: 'Sri Lakshmi Vegetables' };
/** A shop for somebody who only wants to look. Its name is made up, and Beram may come down a little in price. */
const sample = (language) => rooms.create({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * 0.88) })), name: NAMES[language], language, upi: 'sample@upi', sample: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const SAFE = {
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
  'permissions-policy': 'microphone=(self), camera=(self), geolocation=()', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff',
};
/** Pages come from box/, what they share with the server from core/. */
function file(url, res) {
  const path = decodeURIComponent(new URL(url, 'http://beram').pathname), folder = join(root, path.startsWith('/core/') ? 'core' : 'box');
  const full = normalize(join(folder, path === '/' ? 'index.html' : path.replace(/^\/core\//, '/'))), type = TYPES[extname(full)];
  if (!type || !full.startsWith(folder + sep) || !existsSync(full) || !statSync(full).isFile()) { res.writeHead(404, SAFE).end('Not found'); return; }
  res.writeHead(200, { ...SAFE, 'content-type': type, 'cache-control': extname(full) === '.webp' ? 'max-age=86400' : 'no-cache' }); createReadStream(full).pipe(res);
}
const server = createServer((req, res) => { try { if (req.method === 'GET') file(req.url, res); else res.writeHead(405).end(); } catch { res.writeHead(400).end(); } });
server.on('upgrade', (req, socket, head) => {
  if (new URL(req.url, 'http://beram').pathname !== '/line') { socket.destroy(); return; }
  const line = upgrade(req, socket, head); if (line) session(line, { rooms, counters: desk, service, sample });
});
server.listen(Number(PORT), HOST, () => console.log(`Beram: http://localhost:${PORT}${key ? '' : '   (no SARVAM_API_KEY yet: typing works, listening does not)'}`));
