// A film in pieces. Safari asks for the first two bytes before it shows anything, and it gives up when it gets the whole film
// instead. Cloudflare hands out files whole, so the piece is cut here.

/** @param {Response} all the whole film @param {string | null} range what the browser asks for, "bytes=0-1" */
export async function piece(all, range) {
  const headers = new Headers(all.headers), [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? []; headers.set('accept-ranges', 'bytes');
  if (all.status !== 200 || !(from || to)) return new Response(all.body, { status: all.status, headers });
  const film = await all.arrayBuffer(), size = film.byteLength, first = from ? Number(from) : Math.max(0, size - Number(to)), last = from && to ? Math.min(Number(to), size - 1) : size - 1; // "-500" are the last 500
  if (first > last) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  headers.set('content-range', `bytes ${first}-${last}/${size}`); headers.set('content-length', String(last - first + 1));
  return new Response(film.slice(first, last + 1), { status: 206, headers });
}
