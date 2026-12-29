// Lets Bulbul speak sentences of the invented people, each with another voice, speed and pitch, and keeps them in
// data/voices/<set>. A new set for every new question: what was used for repairing says nothing any more about new talk.
//
//   node sim/voices.js <set> [how many, 120] [seed]      about four paise a sentence
//   LIST=third node sim/voices.js third                  the natural sentences of sim/sentences.js instead

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dice, morning } from './people.js';
import { goods } from './play.js';
import { alphabet } from '../core/letters.js';
import { LESS2, OVER2 } from './judge.js';
import { BOTH, PART } from './part.js';
import { LISTS as WRITTEN } from './sentences.js';

const LISTS = { ...WRITTEN, parts: [...BOTH, ...PART].filter((x) => x[2] !== '-').map(([l, text]) => ({ where: `${l} paying`, text })), judge: [...OVER2, ...LESS2].map(([l, text]) => ({ where: `${l} first`, text })) }; // parts: one bill in two halves. judge: the first visit
const root = new URL('..', import.meta.url), [set = 'new', many = '120', seed = '9000'] = process.argv.slice(2), folder = new URL(`data/voices/${set}/`, root);
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));
const people = (language, text) => text.split(' ').map((x) => (x.includes('_') ? x : `${x}_${language}`));
const PEOPLE = {
  te: people('te', 'kavitha_te_conversation kavitha_te_narration pooja_te_conversation tarun_te_narration sravani_te_companion lavanya_te_narration harika_te_stories_dramatic bindu_te_customer mounika_te_narration charan_te_companion chiranjeevi_te_stories raviteja_te_narration venkat_te_narration srinath_te_customer'),
  hi: people('hi', 'aayan_hi_conversational amit_hi_conversational ashutosh_hi_conversational kabir_hi_conversational kavya_hi_conversational manan_hi_conversational rahul_hi_conversational sumit_hi_conversational mohit_hi_conversational ritu_hi_customer aparna_hi_customer'),
  ta: people('ta', 'gokul_ta_narration vijay_ta_narration meenakshi_ta_narration nila_ta_customer thenmozhi_ta_customer senthil_ta_documentary arun_ta_customer ilango_ta_customer'),
  kn: people('kn', 'chaitra_kn_conversation chetan_kn_conversation sahana_kn_customer spoorthi_kn_customer darshan_kn_customer'),
  ml: people('ml', 'anagha_ml_companion nimisha_ml_companion midhun_ml_companion sreejith_ml_customer'),
  mr: people('mr', 'ishita_mr_conversational nilesh_mr_conversation neha_mr_narration soham_mr_narration ritu_mr_narration'),
  gu: people('gu', 'bhavik_gu_conversation pooja_gu_conversational pooja_gu_customer'),
  bn: people('bn', 'arnab_bn_conversation roopa_bn_conversational'),
  pa: people('pa', 'anand_pa_conversation anand_pa_customer harpreet_pa_narration jaspal_pa_banking'),
  od: people('or', 'subhashree_or_customer manas_or_customer snigdha_or_customer ipsita_or_customer ashis_or_customer'),
  en: people('en', 'dev_en_conversational deven_en_conversation roopa_en_conversational simran_en_conversation ishita_en_customer neha_en_customer shalini_en_customer'),
};

mkdirSync(folder, { recursive: true });
const list = [], { pick, roll } = dice(Number(seed)), turn = {};
const add = (language, said) => { const k = turn[language] = (turn[language] ?? -1) + 1; list.push({ file: `${list.length + 1}.wav`, language, voice: PEOPLE[language][k % PEOPLE[language].length], pace: pick([0.95, 1.05, 1.15, 1.3, 1.45]), pitch: Math.round((roll() - 0.5) * 50) / 100, said }); };
if (process.env.LIST) for (const { where, text } of LISTS[process.env.LIST]) add(Object.hasOwn(PEOPLE, where.split(' ')[0]) ? where.split(' ')[0] : alphabet(text) ?? 'en', text);
else for (let s = Number(seed); list.length < Number(many); s++) {
  const story = morning(s, goods, { customers: 1 }), steps = story.steps.filter((x) => x.said.split(' ').length > 1 && !(story.language === 'hi' && /[\u0c00-\u0c7f]/.test(x.said))); if (!steps.length) continue;
  const said = pick(steps).said; if (list.some((x) => x.said === said)) continue;
  add(story.language, said);
}
let letters = 0; const todo = list.filter((x) => !existsSync(new URL(x.file, folder)));
await Promise.all([0, 1, 2].map(async (_, w) => {
  await new Promise((r) => { setTimeout(r, w * 350); });
  for (let x = todo.shift(); x; x = todo.shift()) {
    const began = Date.now(), res = await fetch('https://api.sarvam.ai/text-to-speech', { method: 'POST', headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ text: x.said, language_code: `${x.language}-IN`, speaker: x.voice, pace: x.pace, pitch: x.pitch, model: 'bulbul:v4-flash', speech_sample_rate: 16000, output_audio_codec: 'wav' }) });
    if (res.status === 429) { todo.unshift(x); await new Promise((r) => { setTimeout(r, 6000); }); continue; }
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
    writeFileSync(new URL(x.file, folder), Buffer.from((await res.json()).audios.join(''), 'base64')); letters += x.said.length; await new Promise((r) => { setTimeout(r, Math.max(0, 1100 - (Date.now() - began))); });
  }
}));
writeFileSync(new URL('list.json', folder), JSON.stringify(list, null, 1)); console.log(`${set}: ${list.length} sentences, ${letters} new letters, ₹${(letters * 0.002).toFixed(2)}`);
