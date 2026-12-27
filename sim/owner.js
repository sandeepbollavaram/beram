// What an owner asks the box in the evening, or between two customers. Written down on 27 December, before the box could
// answer more than three of these. The rules alone:   node sim/owner.js
//
// right: what the answer has to be about. stock tomato: how much is left. low: what is running out. today: what was taken in.
// sold onion: how much of it went today. best: what sells best. profit. debts: who owes how much in all. book: one person.
// orders: what was ordered by phone. cost tomato: what was paid for it. price tomato. all: everything on the shelf.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { apply, openShop } from '../core/shop.js';
import { questions } from '../core/ask.js';

const read = (text) => text.trim().split('\n').map((l) => { const [language, text_, ...right] = l.split(' | '); return { language, text: text_, right }; });
export const ASKED = read(`
te | టమాటాలు ఎన్ని కిలోలు ఉన్నాయి? | stock tomato
te | ఇంకా ఉల్లిపాయలు ఎంత మిగిలింది? | stock onion
te | ఏమేమి అయిపోతున్నాయి? | low
te | ఈరోజు ఎంత అమ్మాం? | today
te | ఈరోజు ఉల్లిపాయలు ఎంత అమ్ముడుపోయాయి? | sold onion
te | ఏది ఎక్కువ అమ్ముడుపోయింది? | best
te | ఈరోజు లాభం ఎంత? | profit
te | మనకి ఎవరెవరు బాకీ ఉన్నారు? | debts
te | సీత ఎంత బాకీ? | book సీత
te | ఫోన్‌లో ఆర్డర్లు ఏమైనా వచ్చాయా? | orders
te | టమాటా ఎంతకి కొన్నాం? | cost tomato
te | షాపులో ఏమేమి ఉన్నాయి? | all
hi | टमाटर कितने किलो बचे हैं? | stock tomato
hi | क्या क्या ख़त्म हो रहा है? | low
hi | आज कितने की बिक्री हुई? | today
hi | आज प्याज़ कितना बिका? | sold onion
hi | सबसे ज़्यादा क्या बिका? | best
hi | आज कितना मुनाफ़ा हुआ? | profit
hi | किस किस का उधार बाकी है? | debts
hi | फ़ोन पर कोई ऑर्डर आया? | orders
hi | टमाटर कितने में ख़रीदा था? | cost tomato
ta | தக்காளி எத்தனை கிலோ இருக்கு? | stock tomato
ta | எதெல்லாம் தீரப் போகுது? | low
ta | இன்னைக்கு எவ்வளவு வித்தோம்? | today
ta | எது அதிகமா வித்துச்சு? | best
ta | இன்னைக்கு லாபம் எவ்வளவு? | profit
ta | யார் யார் கடன் வச்சிருக்காங்க? | debts
kn | ಟೊಮೆಟೊ ಎಷ್ಟು ಕೆಜಿ ಇದೆ? | stock tomato
kn | ಏನೇನು ಖಾಲಿ ಆಗ್ತಿದೆ? | low
kn | ಇವತ್ತು ಎಷ್ಟು ವ್ಯಾಪಾರ ಆಯ್ತು? | today
kn | ಇವತ್ತು ಲಾಭ ಎಷ್ಟು? | profit
kn | ಯಾರ್ಯಾರು ಸಾಲ ಕೊಡಬೇಕು? | debts
ml | തക്കാളി എത്ര കിലോ ഉണ്ട്? | stock tomato
ml | എന്തൊക്കെ തീരാറായി? | low
ml | ഇന്ന് എത്ര വിറ്റു? | today
ml | ഇന്ന് ലാഭം എത്ര? | profit
ml | ആരൊക്കെ കടം തരാനുണ്ട്? | debts
mr | टोमॅटो किती किलो शिल्लक आहे? | stock tomato
mr | काय काय संपत आलंय? | low
mr | आज किती विक्री झाली? | today
mr | आज नफा किती? | profit
mr | कोणाकोणाची उधारी बाकी आहे? | debts
gu | ટામેટા કેટલા કિલો બચ્યા છે? | stock tomato
gu | શું શું ખલાસ થવા આવ્યું છે? | low
gu | આજે કેટલાનું વેચાણ થયું? | today
gu | આજે નફો કેટલો? | profit
gu | કોની કોની ઉધારી બાકી છે? | debts
bn | টমেটো কত কেজি আছে? | stock tomato
bn | কী কী শেষ হয়ে আসছে? | low
bn | আজ কত টাকার বিক্রি হলো? | today
bn | আজ লাভ কত? | profit
bn | কার কার কাছে বাকি আছে? | debts
pa | ਟਮਾਟਰ ਕਿੰਨੇ ਕਿਲੋ ਬਚੇ ਹਨ? | stock tomato
pa | ਕੀ ਕੀ ਮੁੱਕ ਰਿਹਾ ਹੈ? | low
pa | ਅੱਜ ਕਿੰਨੇ ਦੀ ਵਿਕਰੀ ਹੋਈ? | today
pa | ਅੱਜ ਮੁਨਾਫ਼ਾ ਕਿੰਨਾ? | profit
pa | ਕਿਸ ਕਿਸ ਦਾ ਉਧਾਰ ਬਾਕੀ ਹੈ? | debts
od | ଟମାଟୋ କେତେ କିଲୋ ଅଛି? | stock tomato
od | କଣ କଣ ସରି ଆସୁଛି? | low
od | ଆଜି କେତେ ବିକ୍ରି ହେଲା? | today
od | ଆଜି ଲାଭ କେତେ? | profit
od | କାହା କାହାର ବାକି ଅଛି? | debts
en | how many kilos of tomatoes are left? | stock tomato
en | what is running out? | low
en | how much did we sell today? | today
en | how many onions did we sell today? | sold onion
en | what sells best? | best
en | how much profit did we make today? | profit
en | who owes us money? | debts
en | how much does Sita owe? | book Sita
en | any orders by phone? | orders
en | what did we pay for the tomatoes? | cost tomato
en | what do we have in the shop? | all
en | what is the price of okra? | price okra
`);
/** Other words for the same, written after the rules, and again before anybody looked. */
export const AGAIN = read(`
te | బంగాళాదుంపలు ఇంకా ఉన్నాయా? | stock potato
te | రేపటికి ఏం తెచ్చుకోవాలి, ఏవి తక్కువ ఉన్నాయి? | low
te | ఇవాళ వ్యాపారం ఎలా ఉంది? | today
te | క్యారెట్ ఎంత అమ్మారు ఈరోజు? | sold carrot
te | ఈరోజు ఎంత మిగిలింది లాభం, చెప్పు | profit
te | రమేష్ ఖాతాలో ఎంత ఉంది? | book Ramesh
te | బియ్యం ఎన్ని కిలోలు ఉన్నాయి? | -
te | ఉల్లిపాయ, టమాటా ఎంత మిగిలాయి? | stock onion & stock tomato
hi | प्याज़ कितना बचा है? | stock onion
hi | आज का हिसाब बताओ | today
hi | कौन सी चीज़ कम है? | low
hi | लोगों पर कितना उधार है? | debts
hi | आज कितनी कमाई हुई? | today | profit
ta | வெங்காயம் மீதி எவ்வளவு இருக்கு? | stock onion
ta | இன்னைக்கு வியாபாரம் எப்படி? | today
ta | எந்த பொருள் குறைவா இருக்கு? | low
kn | ಈರುಳ್ಳಿ ಎಷ್ಟು ಉಳಿದಿದೆ? | stock onion
kn | ಯಾವುದು ಹೆಚ್ಚು ಮಾರಾಟ ಆಯ್ತು? | best
ml | സവാള എത്ര ബാക്കിയുണ്ട്? | stock onion
ml | ഏതാണ് കൂടുതൽ വിറ്റത്? | best
mr | कांदा किती उरलाय? | stock onion
mr | कोणती वस्तू जास्त विकली गेली? | best
gu | ડુંગળી કેટલી બચી છે? | stock onion
gu | સૌથી વધારે શું વેચાયું? | best
bn | পেঁয়াজ কতটা আছে? | stock onion
bn | কোনটা বেশি বিক্রি হয়েছে? | best
pa | ਪਿਆਜ਼ ਕਿੰਨਾ ਬਚਿਆ? | stock onion
pa | ਸਭ ਤੋਂ ਵੱਧ ਕੀ ਵਿਕਿਆ? | best
od | ପିଆଜ କେତେ ବାକି ଅଛି? | stock onion
od | ସବୁଠୁ ଅଧିକ କଣ ବିକ୍ରି ହେଲା? | best
en | do we still have potatoes? | stock potato
en | tell me about today's business | today
en | what should I buy, what is low? | low
en | how much does everybody owe in total? | debts
en | twenty kilos of onions came, what do you say? | -
en | how is the weather? | -
en | did anybody call and order something? | orders
`);

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
export function evening(language) { let s = openShop({ ...kind, name: 'Test', language, upi: 'a@upi', date: '2026-12-27' }); s = { ...s, book: { [language === 'te' ? 'సీత' : 'Sita']: 60, Ramesh: 240 } }; return s; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { let good = 0; const list = process.argv[2] === 'again' ? AGAIN : ASKED; for (const { language, text, right } of list) { const s = evening(language), got = questions(text, s).map((f) => [f.about, f.good ?? f.name].filter(Boolean).join(' ')).join(' & ') || '-'; if (right.includes(got)) good++; else console.log(`${language}  ${text}\n    right: ${right.join(' | ')}   Beram: ${got}`); } console.log(`\n${good} of ${list.length} right`); }
void apply;
