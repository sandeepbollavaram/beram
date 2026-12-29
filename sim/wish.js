// "I want to buy a laptop", said to a vegetable shop. The answer is "we have none, sorry", and not silence. But "I want to go
// home" is no wish for goods. The rules do not know such words, so this asks the model as well.
// Written before anybody looked at what Beram makes of it. (One was changed after the first try: ಸೋಪು, soap, sounds like
// ಸೊಪ್ಪು, greens, and in a vegetable shop the greens are meant.)
//
//   node --env-file=.env sim/wish.js [later] [show]

import { readFileSync } from 'node:fs';
import { openShop } from '../core/shop.js';
import { chat } from '../server/chat.js';
import { think } from '../server/mind.js';
import { sarvam } from '../server/sarvam.js';

export const THINGS = [
  ['te', 'ల్యాప్‌టాప్ కావాలి'], ['te', 'ఒక షర్ట్ ఇవ్వండి'], ['te', 'సబ్బు కావాలండి'], ['hi', 'मुझे लैपटॉप चाहिए'], ['hi', 'एक साबुन देना'], ['hi', 'अंडे दे दो'], ['ta', 'எனக்கு சோப்பு வேணும்'], ['ta', 'முட்டை குடுங்க'], ['kn', 'ನನಗೆ ಮೊಟ್ಟೆ ಬೇಕು'], ['kn', 'ಸಾಬೂನು ಕೊಡಿ'],
  ['ml', 'എനിക്ക് മുട്ട വേണം'], ['ml', 'ഒരു സോപ്പ് തരൂ'], ['mr', 'मला अंडी हवी आहेत'], ['mr', 'साबण द्या'], ['gu', 'મારે ઈંડા જોઈએ છે'], ['gu', 'સાબુ આપો'], ['bn', 'আমার ডিম লাগবে'], ['bn', 'একটা সাবান দিন'], ['pa', 'ਮੈਨੂੰ ਆਂਡੇ ਚਾਹੀਦੇ ਹਨ'], ['od', 'ମୋତେ ଅଣ୍ଡା ଦରକାର'],
  ['en', 'I want to buy a laptop'], ['en', 'Give me some eggs'], ['en', 'I need a bar of soap'], ['en', 'I would like a pizza please'],
];
export const NOTHING = [
  ['te', 'నాకు ఇంటికి వెళ్ళాలి'], ['te', 'కొంచెం పక్కకి జరగండి'], ['hi', 'मुझे घर जाना है'], ['hi', 'ज़रा रास्ता देना'], ['ta', 'நான் வீட்டுக்கு போகணும்'], ['kn', 'ನಾನು ಮನೆಗೆ ಹೋಗಬೇಕು'], ['ml', 'എനിക്ക് വീട്ടിൽ പോകണം'], ['mr', 'मला घरी जायचं आहे'], ['gu', 'મારે ઘરે જવું છે'], ['bn', 'আমাকে বাড়ি যেতে হবে'], ['pa', 'ਮੈਂ ਘਰ ਜਾਣਾ ਹੈ'], ['od', 'ମୁଁ ଘରକୁ ଯିବି'],
  ['en', 'I want to go home'], ['en', 'I need to call my mother'], ['en', 'I want you to come here'], ['en', 'give me your hand'],
];
/** The second lists, written after the repair and before trying them. */
export const THINGS2 = [
  ['te', 'ఒక పెన్ను ఇవ్వండి'], ['te', 'నాకు చెప్పులు కావాలి'], ['hi', 'टूथपेस्ट दे दीजिए'], ['hi', 'मुझे जूते चाहिए'], ['ta', 'ஒரு பேனா வேணும்'], ['ta', 'பிஸ்கட் குடுங்க'], ['kn', 'ಬಿಸ್ಕೆಟ್ ಕೊಡಿ'], ['ml', 'എനിക്ക് ഒരു കുട വേണം'], ['mr', 'मला चप्पल पाहिजे'], ['gu', 'બિસ્કિટ આપો'], ['bn', 'একটা কলম দিন'], ['pa', 'ਮੈਨੂੰ ਬਿਸਕੁਟ ਚਾਹੀਦੇ ਹਨ'], ['od', 'ବିସ୍କୁଟ ଦିଅନ୍ତୁ'], ['en', 'I want an iPhone'], ['en', 'can I get some ice cream'], ['en', 'Give me a toothbrush'],
];
export const NOTHING2 = [
  ['te', 'ఆ సంచి ఇటు ఇవ్వు'], ['te', 'నాకు నిద్ర కావాలి'], ['hi', 'मेरा फ़ोन देना ज़रा'], ['hi', 'मुझे बैठना है'], ['ta', 'சாவி குடு'], ['kn', 'ನನ್ನ ಮೊಬೈಲ್ ಕೊಡು'], ['ml', 'എനിക്ക് സമയം വേണം'], ['mr', 'मला मदत हवी'], ['gu', 'મારી ચાવી આપો'], ['bn', 'আমার ব্যাগটা দাও'], ['en', 'give me a minute'], ['en', 'I want to sit down'],
];
if (process.argv[1]?.endsWith('wish.js')) {
  const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), service = sarvam({ key: process.env.SARVAM_API_KEY }), later = process.argv.includes('later'), all = [...(later ? THINGS2 : THINGS).map((x) => [...x, true]), ...(later ? NOTHING2 : NOTHING).map((x) => [...x, false])]; let rupees = 0, right = 0, next = 0; const out = [];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let i = next++; i < all.length; i = next++) {
    const [language, said, thing] = all[i], shop = { ...openShop({ ...kind, name: 'Sri Lakshmi', language }), sample: true }, r = await think(said, shop, { service }); rupees += r.rupees;
    const talk = r.facts.length || r.strange.length ? null : await chat([{ who: 'counter', text: said }], shop, language, service).catch((e) => `! ${e.message}`), good = thing ? r.strange.length > 0 && !r.facts.length : !r.strange.length && !r.facts.length && !talk; if (good) right++; out[i] = `${good ? '  ' : '##'} ${language} ${said}  ->  ${JSON.stringify(r.facts)} ${JSON.stringify(r.strange)} ${talk ?? ''}`;
  } }));
  console.log(`${out.filter((x) => process.argv.includes('show') || x.startsWith('##')).join('\n')}\n${right} of ${all.length} right, ₹${rupees.toFixed(2)}`); process.exit(0);
}
