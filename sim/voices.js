// Lets Bulbul speak sentences of the invented people, with different voices, and keeps them in data/voices. Needs a key;
// 48 sentences cost about two rupees.   node sim/voices.js [how many]

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dice, morning } from './people.js';
import { goods } from './play.js';

const root = new URL('..', import.meta.url), folder = new URL('data/voices/', root);
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));
const PEOPLE = { te: ['kavitha_te_conversation', 'pooja_te_conversation', 'aditya_hi_conversational', 'amit_hi_conversational', 'shreya_hi_conversational'], hi: ['amit_hi_conversational', 'shreya_hi_conversational', 'rahul_hi_conversational', 'ritu_hi_conversation'] };

mkdirSync(folder, { recursive: true });
const list = [], wanted = Number(process.argv[2] ?? 48), { pick } = dice(2026);
for (let seed = 500; list.length < wanted; seed++) {
  const story = morning(seed, goods, { customers: 1 }); if (!PEOPLE[story.language]) continue;
  const steps = story.steps.filter((s) => s.said.split(' ').length > 1 && !/[\u0c00-\u0c7f]/.test(story.language === 'hi' ? s.said : '')); if (!steps.length) continue;
  const said = pick(steps).said; if (!list.some((x) => x.said === said)) list.push({ file: `${list.length + 1}.wav`, language: story.language, voice: pick(PEOPLE[story.language]), said });
}
let letters = 0;
for (const x of list) {
  const file = new URL(x.file, folder); letters += x.said.length; if (existsSync(file)) continue;
  const res = await fetch('https://api.sarvam.ai/text-to-speech', { method: 'POST', headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ text: x.said, language_code: `${x.language}-IN`, speaker: x.voice, model: 'bulbul:v4-flash', speech_sample_rate: 16000, output_audio_codec: 'wav' }) });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
  writeFileSync(file, Buffer.from((await res.json()).audios.join(''), 'base64')); await new Promise((r) => setTimeout(r, 450));
}
writeFileSync(new URL('list.json', folder), JSON.stringify(list, null, 1)); console.log(`${list.length} sentences, ${letters} letters`);
