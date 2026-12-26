// Beram at Cloudflare. The pages are plain files; whoever opens the line is led to the room of the shop.
//
//   Shop    a room for each shop (a Durable Object). It keeps the shop's journal in a small database of its own. When nobody
//           speaks it falls asleep, with all lines still open, and costs nothing; the next word wakes it up
//   Purse   one for all: what the day has cost so far
//   Voice   eight for all: what Beram has said in any shop, as long as nobody's name is in it
//
// Whatever happens in a shop happens in one place, so a counter and three phones never disagree.

import { createHash } from 'node:crypto';
import { DurableObject } from 'cloudflare:workers';
import { health } from '../server/health.js';
import { house, SAFE as HEADERS } from '../server/house.js';
import { phone } from '../server/call.js';
import { boxOf } from '../server/order.js';
import { sarvam } from '../server/sarvam.js';
import { daily } from '../server/purse.js';
import { SAFE, today } from '../server/shops.js';
import { cellar, common, ledger, phrases } from './cellar.js';
import { piece } from './film.js';
import { Socket, wire } from './socket.js';

const POSTS = new Set(['/money', '/order', '/call/line']), PHONE = 'beram-on-the-phone'; // what other programs may tell a shop
const MOST = 256_000; // bytes in one message
const REST = 45_000; // milliseconds without a word: then the line to Sarvam is hung up, so that the room can sleep
const LOOK = 2 * 86_400_000; // a sample shop that nobody has looked at for two days is cleared away
const answer = (status, body = null) => new Response(body && JSON.stringify(body), { status, headers: { ...HEADERS, 'content-type': 'application/json', 'cache-control': 'no-store' } });

export class Shop extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const { sql } = ctx.storage, { SARVAM_API_KEY: key, SARVAM_HOST: host, VOICE_AGENTS_KEY: line, RUPEES_A_DAY: day = '40', RUPEES_THESE_DAYS: more = '', RUPEES_A_GUEST: guest = '5', RUPEES_A_NETWORK: network = '10' } = env, state = health(); this.lines = new Map(); this.from = null;
    this.home = house({
      phone: line ? phone({ key: line.trim() }) : null,
      state, store: cellar(sql), idle: 0, spoken: common(phrases(sql), (key) => env.VOICE.getByName(`voice ${createHash('sha1').update(key).digest()[0] % 8}`)), limits: { day: daily(day, more), guest: Number(guest), network: Number(network), ledger: ledger(sql), store: () => env.PURSE.getByName('all'), visitor: () => (this.from ? { add: (date, rupees) => env.PURSE.getByName(`from ${this.from}`).visit(date, rupees) } : null) },
      service: key ? sarvam({ key: key.trim(), Socket, report: state.report, patience: { rest: REST }, ...(host && { host, secure: false }) }) : null,
    });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}')); // "is anybody there?" wakes nobody up
    ctx.blockConcurrencyWhile(async () => { for (const ws of ctx.getWebSockets()) { const kept = ws.deserializeAttachment(); if (!kept || !await this.home.rooms.load(kept.id)) ws.close(1012); else { this.from = kept.from ?? this.from; this.take(ws, kept.id, kept.door, kept.state, kept.from); } } });
  }
  /** A device is on the line, or it has been all the time and the room has only slept. */
  take(ws, id, door, state = null, from = null) { const line = wire(ws); this.lines.set(ws, line); this.home.answer(line, { door, only: id, resume: state, remember: (now) => { if (line.open) ws.serializeAttachment({ id, door, from, state: now }); } }); }

  async fetch(request) {
    const url = new URL(request.url), id = url.searchParams.get('shop');
    if (POSTS.has(url.pathname)) { const got = await this.home[url.pathname.split('/')[1]](request.headers.get('authorization'), (await request.text()).slice(0, 8000), id ?? PHONE); return got ? answer(200, got) : answer(401); }
    const [there, here] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(here); this.from = network(request); this.take(here, id, url.origin, null, this.from); this.ctx.storage.setAlarm(Date.now() + LOOK);
    return new Response(null, { status: 101, webSocket: there });
  }
  webSocketMessage(ws, data) { if ((data.byteLength ?? data.length) > MOST) { ws.close(1009); return; } this.lines.get(ws)?.onmessage?.(typeof data === 'string' ? data : Buffer.from(data)); }
  webSocketClose(ws, code) { try { ws.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : undefined); } catch { /* closed already */ } this.lines.get(ws)?.gone(); this.lines.delete(ws); }
  webSocketError(ws) { this.lines.get(ws)?.gone(); this.lines.delete(ws); }
  /** Is this still only a sample, and nobody is here? Then nothing of it stays. */
  async alarm() { const [row] = this.ctx.storage.sql.exec('SELECT main FROM shop').toArray(); if (!row || !JSON.parse(row.main).opening.sample) return; if (this.ctx.getWebSockets().length) { this.ctx.storage.setAlarm(Date.now() + LOOK); return; } await this.ctx.storage.deleteAll(); this.ctx.abort('cleared away'); }
}

export class Purse extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.book = ledger(ctx.storage.sql); }
  /** One server has spent so much more. -> what all have spent on this day */
  add(day, rupees) { return rupees > 0 ? this.book.add(day, rupees) : this.book.get(day); }
  /** The same for one connection to the internet, or for its calls. Nothing of it stays longer than two days. */
  async visit(day, much) { if (await this.ctx.storage.getAlarm() === null) this.ctx.storage.setAlarm(Date.now() + LOOK); return this.add(day, much); }
  async alarm() { await this.ctx.storage.deleteAll(); this.ctx.abort('cleared away'); }
}

export class Voice extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.kept = phrases(ctx.storage.sql, { most: 4000 }); }
  whole(key) { const all = this.kept.whole(key); return all && new Uint8Array(all); }
  keep(key, sound) { this.kept.keep(key, [Buffer.from(sound)]); }
}

/** Everybody behind one connection to the internet, as a number that is another one tomorrow. The address itself is kept nowhere. */
function network(request) { const ip = request.headers.get('cf-connecting-ip') ?? 'somebody', place = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; return createHash('sha256').update(`${today()} ${place}`).digest('hex').slice(0, 24); }

/** An order from the page /call goes to the box of that visitor. Nobody but a sample shop takes one without a key. */
async function rung(request) { if (Number(request.headers.get('content-length') ?? 0) > 8000) return null; try { return boxOf(JSON.parse(await request.clone().text()).caller); } catch { return null; } }

export default {
  async fetch(request, env) {
    const url = new URL(request.url), { pathname } = url, from = request.headers.get('origin');
    if (pathname === '/line') {
      const id = url.searchParams.get('shop') ?? ''; if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket' || !SAFE.test(id)) return answer(426);
      if (from && URL.parse(from)?.host !== url.host) return answer(403); // other people's pages do not talk here
      if (env.CALM && !(await env.CALM.limit({ key: request.headers.get('cf-connecting-ip') ?? 'somebody' })).success) return answer(429);
      return env.SHOP.getByName(id, { locationHint: 'apac' }).fetch(request);
    }
    if (POSTS.has(pathname) && request.method === 'POST') {
      if (env.CALM && !(await env.CALM.limit({ key: `${request.headers.get('cf-connecting-ip') ?? 'somebody'} ${pathname}` })).success) return answer(429);
      if (pathname === '/call/line' && await env.PURSE.getByName(`calls ${network(request)}`).visit(today(), 1) > Number(env.CALLS_A_NETWORK ?? 3)) return answer(429);
      const [, named] = /^Bearer ([\w-]{8,40})\./i.exec(request.headers.get('authorization') ?? '') ?? [], open = url.searchParams.get('shop') ?? '', id = pathname === '/call/line' ? (URL.parse(request.headers.get('origin') ?? '')?.host === url.host ? PHONE : null) : named ?? (pathname === '/order' && SAFE.test(open) ? await rung(request) ?? open : null); return id ? env.SHOP.getByName(id).fetch(request) : answer(401);
    }
    if (/\.(mp4|m4a)$/.test(pathname)) return piece(await env.ASSETS.fetch(new Request(request.url, { method: request.method })), request.headers.get('range'));
    return env.ASSETS.fetch(request);
  },
};
