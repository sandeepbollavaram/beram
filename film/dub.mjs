// Lets the dubbing of Sarvam's Content Studio speak the film of a purchase in one more language, with the voices of the
// original: node --env-file=.env film/dub.mjs te kn      from film/buy-te.mp4 to film/buy-kn.mp4. Costs about ₹24, takes some minutes.
// Listen to every number afterwards! Of seven languages two came back with a wrong sum (74 and 86 instead of 76), and stayed out.
import { readFileSync, writeFileSync } from 'node:fs';

const [from = 'te', ...to] = process.argv.slice(2), here = (l) => new URL(`buy-${l}.mp4`, import.meta.url), code = (l) => `${l === 'od' ? 'or' : l}-IN`, API = 'https://api.sarvam.ai/dubbing';
const ask = async (path, how = {}) => { const res = await fetch(`${API}${path}`, { ...how, headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'content-type': 'application/json' } }); const all = await res.json(); if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(all.error ?? all)}`); return all.data ?? all; }, wait = (s) => new Promise((r) => { setTimeout(r, s * 1000); });
if (!to.length) throw new Error('Into which language? node film/dub.mjs te kn');

const { job_id: job, upload_url: place } = await ask('/jobs', { method: 'POST', body: JSON.stringify({ src_lang: code(from), target_langs: to.map(code), export_options: ['video'], voice_cloning: true, num_speakers: 2, disable_watermark: true, job_name: `Beram, a purchase, ${from} to ${to}` }) });
const put = await fetch(place, { method: 'PUT', headers: { 'content-type': 'video/mp4', 'x-ms-blob-type': 'BlockBlob' }, body: readFileSync(here(from)) }); if (!put.ok) throw new Error(`The film was not taken: ${put.status}`);
await ask(`/jobs/${job}/start`, { method: 'POST' }); console.log(`job ${job}`);

for (let left = new Set(to), step = ''; left.size;) {
  await wait(6); const now = await ask(`/jobs/${job}/live-status`); if (now.current_step_label !== step) { step = now.current_step_label; console.log(`${now.progress ?? 0} %  ${step ?? now.status}`); }
  if (['failed', 'cancelled'].includes(now.status)) throw new Error(now.error_message ?? now.error ?? now.status);
  const { exports: ready = [] } = await ask(`/jobs/${job}/export-status`).catch(() => ({}));
  for (const e of ready) { const l = e.target_language.slice(0, 2).replace('or', 'od'); if (left.has(l) && e.status === 'completed' && e.download_url) { writeFileSync(here(l), Buffer.from(await (await fetch(e.download_url)).arrayBuffer())); left.delete(l); console.log(`film/buy-${l}.mp4`); } }
}
