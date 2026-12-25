// A film in pieces. Safari asks for the first two bytes before it shows anything, and it gives up when it gets the whole film
// instead. Cloudflare hands out files whole, so the piece is cut here, while the film runs through and is never kept.

/** @param {Response} all the whole film @param {string | null} range what the browser asks for, "bytes=0-1" */
export async function piece(all, range) {
  const headers = new Headers(all.headers), [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? []; headers.set('accept-ranges', 'bytes');
  if (all.status !== 200 || !(from || to)) return new Response(all.body, { status: all.status, headers });
  let { body } = all, size = Number(all.headers.get('content-length')); if (!size) { const film = await all.arrayBuffer(); size = film.byteLength; body = new Response(film).body; }
  const first = from ? Number(from) : Math.max(0, size - Number(to)), last = from && to ? Math.min(Number(to), size - 1) : size - 1, long = last - first + 1; // "-500" are the last 500
  if (long < 1) { await body.cancel(); return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } }); }
  let skip = first, left = long;
  const cut = new TransformStream({ transform(part, out) { if (skip >= part.length) { skip -= part.length; return; } const it = part.subarray(skip, skip + left); skip = 0; left -= it.length; if (it.length) out.enqueue(it); if (!left) out.terminate(); } });
  headers.set('content-range', `bytes ${first}-${last}/${size}`); headers.set('content-length', String(long)); body = body.pipeThrough(cut);
  return new Response(globalThis.FixedLengthStream ? body.pipeThrough(new globalThis.FixedLengthStream(long)) : body, { status: 206, headers }); // Cloudflare tells the length only of streams that promise one
}
