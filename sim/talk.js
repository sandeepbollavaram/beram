// Sentences as people say them, not as a program would like them. Each stands in a moment of a sale and has one right
// meaning. The rules read them first, the rest goes to the language model. Answers are kept in data/minds, so only new
// questions cost something.
//
//   node sim/talk.js            with the model (needs a key; the first run costs about half a rupee)
//   node sim/talk.js rules      how far do the rules come alone?   `fresh` after it: the second list

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { apply, openShop } from '../core/shop.js';
import { sarvam } from '../server/sarvam.js';
import { think } from '../server/mind.js';

const root = new URL('..', import.meta.url), kept = new URL('data/minds/', root); mkdirSync(kept, { recursive: true });
if (existsSync(new URL('.env', root))) process.loadEnvFile(fileURLToPath(new URL('.env', root)));

/** The moments. bill: what is on it, talk: prices that were named (the shop first), then other facts. */
const MOMENT = {
  empty: [], asked: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }],
  offered: [{ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }, { do: 'price', good: 'tomato', rupees: 35, by: 'customer' }],
  buying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }], paying: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }, { do: 'code' }],
  whose: [{ do: 'want', good: 'tomato', qty: 2 }, { do: 'book' }],
};
/** [moment, sentence, what it means]. Several right answers stand side by side with |, "-" means: nothing for Beram. */
const TALK = `
asked | అంత రేటా? పక్క షాపులో ముప్పైకే ఇస్తున్నారు | price tomato 30 customer | cheaper tomato
asked | ఐదు కిలోలు తీసుకుంటే ఎంతకి ఇస్తావ్? | want tomato 5 & cheaper tomato | cheaper tomato | ask tomato
asked | బాగా పండినవి ఉన్నాయా? | -
asked | సరే కానీ మంచివి చూసి రెండు కిలోలు వెయ్ | want tomato 2
asked | ముందు కిలో వెయ్యి, తర్వాత చూద్దాం | want tomato 1
offered | అబ్బా, గిట్టుబాటు కాదమ్మా | refuse
offered | పోనీలే, నీ మాటే ఉండనీ | yes
offered | ముప్పై ఏడు చేసుకో, ఇద్దరికీ బాగుంటుంది | price tomato 37 shop | price tomato 37 customer
offered | వద్దులే, పక్క షాపుకి వెళ్తా | no | drop tomato
buying | టమాటా రెండు కాదు మూడు కిలోలు చెయ్యండి | want tomato 3 | only tomato 3
buying | ఉల్లిపాయ తీసేసి క్యారెట్ అర కిలో వెయ్యండి | drop onion & want carrot 0.5
buying | టమాటా ఇంకో కిలో పెంచండి | more tomato 1 | want tomato 3
buying | ఉల్లిపాయలు కుళ్ళిపోయాయి, మార్చండి | - | drop onion & want onion 1
buying | యాభై రూపాయల అరటిపండ్లు కూడా ఇవ్వండి | worth banana 50
buying | సంచి తెచ్చుకోలేదు, కవర్ ఉందా? | -
buying | ఇంక చాలు బాబూ, లెక్క చూడు | code
buying | మా ఆయన ఫోన్ చేస్తున్నాడు, ఒక్క నిమిషం | -
buying | బెండకాయ తాజాగా ఉంటే పావు కిలో వెయ్యి | want okra 0.25
paying | అన్నీ కలిపి వంద చేసుకోండి | round 100
paying | చిల్లర లేదు, ఫోన్‌లో పంపిస్తా | code
paying | ఇదిగో తీసుకోండి, సరిపోయిందా? | - | paid cash | code
paying | పంపించాను చూసుకోండి | paid phone
paying | రేపు ఇస్తాను, రాములమ్మ పేరు రాసుకోండి | book రాములమ్మ
paying | నెలాఖరున కలిపి ఇస్తాం, సత్యం అని రాయండి | book సత్యం
whose | వెంకటరమణ | book వెంకటరమణ
whose | మా అమ్మ పేరు, సుబ్బలక్ష్మి | book సుబ్బలక్ష్మి
empty | ఈరోజు పది కిలోల వంకాయ దిగింది, కిలో నలభై ఐదు పెట్టు | stock brinjal 10 45 | stock brinjal 10 & tag brinjal 45
empty | బెండకాయ మొత్తం అయిపోయింది రా | out okra
empty | క్యారెట్ యాభైకి తగ్గించకు | floor carrot 50
empty | రేపటి నుంచి టమాటా నలభై రెండు | tag tomato 42
empty | నిన్న ఎవరైనా వచ్చారా? | -
empty | రాములమ్మ పాత బాకీ మూడు వందలు ఇచ్చింది | back రాములమ్మ 300
empty | పొద్దున్నుంచి ఎంత వ్యాపారం అయింది? | tell today
empty | ఉల్లిపాయలు ఇంకా ఎన్ని మిగిలాయి? | tell stock onion
asked | इतना महँगा? सामने वाला तीस में दे रहा है | price tomato 30 customer | cheaper tomato
asked | दो किलो लूँगा, थोड़ा कम करो ना | want tomato 2 & cheaper tomato
offered | नहीं भाई, नुकसान हो जाएगा | refuse
offered | चल ठीक है, तू भी क्या याद रखेगा | yes
buying | प्याज रहने दो, उसकी जगह आलू एक किलो दे दो | drop onion & want potato 1
buying | एक पाव हरी मिर्च भी डाल देना | want chilli 0.25 | more chilli 0.25
buying | टमाटर आधा किलो कम कर दो | want tomato 1.5 | only tomato 1.5
buying | बस हो गया, कितने पैसे हुए? | code
paying | छुट्टे नहीं हैं, स्कैनर कहाँ है? | code
paying | सौ में निपटा दो यार | round 100
paying | मेरे खाते में चढ़ा दो, सलीम नाम है | book सलीम
empty | आज से प्याज चालीस का बेचना है | tag onion 40
empty | बीस किलो आलू उतार दिए हैं गोदाम से | stock potato 20
empty | सुबह से कितनी बिक्री हुई? | tell today
asked | ரொம்ப ஜாஸ்தியா இருக்கே, குறைச்சு சொல்லுங்க | cheaper tomato
asked | சரி, ரெண்டு கிலோ நல்லதா பாத்து போடுங்க | want tomato 2
offered | கட்டுப்படி ஆகாதுங்க | refuse
buying | வெங்காயம் வேண்டாம், பதிலா கேரட் அரை கிலோ குடுங்க | drop onion & want carrot 0.5
buying | அவ்ளோதான், எவ்ளோ ஆச்சு? | code
paying | நாளைக்கு தரேன், முருகன் பேர்ல எழுதிக்கோங்க | book முருகன்
paying | அனுப்பிட்டேன் பாருங்க | paid phone
empty | இன்னைக்கு கத்தரிக்காய் பத்து கிலோ வந்திருக்கு | stock brinjal 10
asked | That's too much, the other shop gives it for thirty | price tomato 30 customer | cheaper tomato
asked | Okay, pack two kilos, but give me the ripe ones | want tomato 2
offered | Come on, meet me at thirty seven | price tomato 37 customer | price tomato 37 shop
buying | Actually make the tomatoes three kilos | want tomato 3 | only tomato 3
buying | Forget the onions, I still have some at home | drop onion
paying | I don't have change, can I scan somewhere? | code
paying | My husband will pay tomorrow, the name is Savitri | book Savitri
empty | How much did we make since the morning? | tell today
`;
/** Written later and asked once before anything was repaired, 25 December 2026: the honest number stands in the README. */
const FRESH = `
asked | మరీ ఎక్కువ చెప్తున్నావ్ తాతా | cheaper tomato
asked | మూడు కిలోలకి వంద తీసుకో | want tomato 3 & price tomato 33.333333333333336 customer | worth tomato 100 | price tomato 33.333333333333336 customer
asked | అర కిలో చాలు మాకు ఇద్దరమే | want tomato 0.5 | only tomato 0.5
offered | లేదమ్మా, కొనుగోలే ముప్పై ఆరు పడింది | refuse
offered | సరే సరే, ఇచ్చేయ్ ఇంక | yes
offered | ముప్పై ఎనిమిది అయితే ఇస్తా, లేకపోతే లేదు | price tomato 38 shop
buying | ఉల్లిపాయ ఒకటిన్నర చెయ్యి | want onion 1.5 | only onion 1.5
buying | టమాటా తగ్గించి కిలో చెయ్యి, ఎక్కువైపోతాయి | want tomato 1 | only tomato 1
buying | కొత్తిమీర ఫ్రీగా వెయ్యవా? | -
buying | పచ్చిమిర్చి వంద గ్రాములు | want chilli 0.1
buying | అన్నా, తూకం సరిగ్గా వెయ్ | -
buying | ఇంటికి పంపిస్తారా? | -
buying | నిమ్మకాయలు డజను ఇవ్వు | want lemon 12
paying | నూట పది ఉంచుకో, ఐదు వదిలెయ్ | round 110
paying | స్కాన్ అవ్వట్లేదు, మళ్ళీ చూపించు | code
paying | బిల్లు వద్దు లే | -
paying | రెండు వందలు ఇచ్చాను, చిల్లర ఇవ్వండి | paid cash
whose | గోపాల్ రెడ్డి గారు | book గోపాల్ రెడ్డి
empty | క్యాబేజీ రేటు ముప్పై రెండు కి పెంచు | tag cabbage 32
empty | ఇరవై కట్టల కొత్తిమీర దింపాం | stock coriander 20
empty | లక్ష్మీ ఆంటీ ఎంత బాకీ? | tell book లక్ష్మీ
empty | రాత్రి కరెంట్ పోయింది కదా | -
asked | भाव तो आसमान छू रहे हैं | cheaper tomato | -
asked | ढाई किलो तौल दो | want tomato 2.5
offered | अरे इतने में तो मुझे भी नहीं पड़ता | refuse
buying | गाजर भी चाहिए थी, तीन पाव | want carrot 0.75
buying | वो प्याज वापस ले लो | drop onion
paying | नहीं आया पैसा अभी तक | - | code
paying | कैश ले लो भैया, ये रहे | paid cash
empty | टमाटर तीस से नीचे मत बेचना | floor tomato 30
empty | कल का हिसाब बाद में देखेंगे | -
asked | அரை கிலோ போதும் | want tomato 0.5 | only tomato 0.5
buying | கொத்தமல்லி ஒரு கட்டு சேர்த்து போடுங்க | want coriander 1 | more coriander 1
buying | தக்காளி வேண்டாம்னு சொன்னேனே | drop tomato
paying | கணக்குல வச்சுக்கோங்க, நான் கலா | book கலா
empty | வெங்காயம் முப்பத்தெட்டுன்னு மாத்து | tag onion 38
buying | Can you add a dozen lemons as well? | want lemon 12 | more lemon 12
buying | Take off half a kilo of tomatoes | want tomato 1.5 | only tomato 1.5
paying | I already paid you the money | paid cash | paid phone
empty | We are out of cabbage | out cabbage
`;
const sentences = (text) => text.trim().split('\n').map((l) => { const [where, text, ...right] = l.split('|').map((x) => x.trim()); return { where, text, right }; }), list = sentences(process.argv.includes('fresh') ? FRESH : TALK);

const kind = JSON.parse(readFileSync(new URL('shops/vegetables.json', root), 'utf8')), key = process.env.SARVAM_API_KEY, real = key && process.argv[2] !== 'rules' ? sarvam({ key }) : null; let asked = 0, rupees = 0, turn = Promise.resolve();
const service = real && { async mind(messages, o = {}) {
  const file = new URL(`${createHash('sha1').update(JSON.stringify([messages, o.second ?? false])).digest('hex').slice(0, 20)}.json`, kept); if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const mine = turn.then(() => new Promise((r) => { setTimeout(r, 1050); })); turn = mine; await mine; const a = await real.mind(messages, { ...o, patience: 9000 }); asked++; rupees += a.rupees; writeFileSync(file, JSON.stringify(a)); return a;
} };
const FIELDS = ['about', 'good', 'name', 'qty', 'rupees', 'how', 'by'], short = (f) => [f.do, ...FIELDS.filter((k) => f[k] !== undefined && !(k === 'by' && f.do !== 'price')).map((k) => f[k])].join(' ');
const same = (facts, right) => { const got = facts.filter((f) => !f.nod && f.do !== 'topic').map(short).sort().join(' & ') || '-'; const extra = (s) => s.split(' & ').map((x) => x.trim()).sort().join(' & '); return right.some((r) => extra(r) === got || extra(`${r} & yes`) === got || extra(`${r} & code`) === got); };
let good = 0; const wrong = [];
await Promise.all(list.map(async ({ where, text, right }) => {
  let shop = openShop({ ...kind, name: 'S', language: 'te', upi: 's@upi', date: '2026-12-25' }); shop.book = { 'రాములమ్మ': 300, 'సీత': 60 }; const quiet = where === 'empty'; MOMENT[where].forEach((f, i) => { shop = apply(shop, { n: i + 1, at: i, facts: [f] }); });
  const r = await think(text, shop, { service }); const facts = quiet ? r.facts.map((f) => (f.do === 'price' && f.by === 'shop' ? { do: 'tag', good: f.good, rupees: f.rupees } : f)) : r.facts; // when nobody buys, a price is the price for everybody
  if (same(facts, right)) good++; else wrong.push(`${where.padEnd(8)} ${text}\n         right: ${right.join(' | ')}\n         Beram: ${r.facts.map(short).join(' & ') || '-'}   (${r.by})`);
}));
console.log(`${wrong.join('\n')}\n\n${good} of ${list.length} right; ${asked} asked, ₹${rupees.toFixed(2)}`); process.exit(0);
