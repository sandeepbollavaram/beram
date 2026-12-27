// Whole orders, as people say them on the phone: in one breath, with the time they come, their house number and second
// thoughts. Written down on 27 December, before anybody looked what Beram makes of them.
//
//   node sim/calls.js [again]    the rules alone, no key needed
//
// right: what has to be on the order, "₹50" is money's worth, "-" is nothing. "+ mango": what the shop does not have.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { house } from '../server/house.js';

const read = (text) => text.trim().split('\n').map((line) => { const [language, said, right] = line.split(' | '), [lines, missing = ''] = right.split(' + '); return { language, said, lines: lines === '-' ? [] : lines.split(', '), missing: missing ? missing.split(', ') : [] }; });

export const CALLS = read(`
te | రెండు కిలోల టమాటా, కిలో ఉల్లిపాయలు పక్కన పెట్టండి, ఆరు గంటలకి వచ్చి తీసుకుంటాను | tomato 2, onion 1
te | హలో అన్నా, నేను సీతని మాట్లాడుతున్నా, అర కిలో బెండకాయ, పావు కిలో పచ్చిమిర్చి కావాలి | okra 0.5, chilli 0.25
te | టమాటా రెండు కిలోలు, కాదు కాదు, మూడు కిలోలు, ఇంకా రెండు కట్టలు కొత్తిమీర | tomato 3, coriander 2
te | మా ఇల్లు పన్నెండో నంబరు, ఐదు కిలోల బంగాళాదుంప ఇంటికి పంపించండి | potato 5
te | యాభై రూపాయల పచ్చిమిర్చి, కిలో వంకాయ, అంతే | chilli ₹50, brinjal 1
te | ఉల్లిపాయ ఎంత? సరే అయితే రెండు కిలోలు పెట్టండి | onion 2
hi | भैया, दो किलो टमाटर और एक किलो प्याज़ अलग रख दीजिए, मैं शाम को सात बजे आऊँगा | tomato 2, onion 1
hi | हाँ जी, तीन किलो आलू लिख लीजिए, मकान नंबर पंद्रह, गली नंबर दो | potato 3
hi | टमाटर दो किलो नहीं, तीन किलो कर दीजिए और आधा किलो भिंडी | tomato 3, okra 0.5
hi | पाँच लोगों का खाना है, दो किलो बैंगन और एक किलो गाजर दे दो | brinjal 2, carrot 1
hi | प्याज़ का क्या भाव है आज? अच्छा, डेढ़ किलो रख दो | onion 1.5
hi | कल वाला ऑर्डर फिर से, मतलब चार किलो आलू, दो किलो प्याज़ | potato 4, onion 2
ta | ரெண்டு கிலோ தக்காளி, ஒரு கிலோ வெங்காயம் எடுத்து வைங்க, ஆறு மணிக்கு வர்றேன் | tomato 2, onion 1
ta | அண்ணா, மூணு கிலோ உருளைக்கிழங்கு, அரை கிலோ வெண்டைக்காய் வேணும், வீட்டு நம்பர் எட்டு | potato 3, okra 0.5
ta | தக்காளி ரெண்டு கிலோ, இல்ல இல்ல, மூணு கிலோ போடுங்க | tomato 3
ta | கேரட் என்ன விலை? சரி, ஒரு கிலோ எடுத்து வைங்க | carrot 1
en | hi, can you keep two kilos of tomatoes and a kilo of onions for me, I will come by at six | tomato 2, onion 1
en | three kilos of potatoes please, the house number is twelve | potato 3
en | two kilos of tomatoes, sorry, make that three, and half a kilo of okra | tomato 3, okra 0.5
en | we are ten people tonight, so five kilos of potatoes and two kilos of onions | potato 5, onion 2
en | how much are the carrots? okay then one kilo of those | carrot 1
en | do you have mangoes? if not, two kilos of bananas | banana 2 + mangoes
kn | ಎರಡು ಕೆಜಿ ಟೊಮೆಟೊ, ಒಂದು ಕೆಜಿ ಈರುಳ್ಳಿ ತೆಗೆದಿಡಿ, ಆರು ಗಂಟೆಗೆ ಬರ್ತೀನಿ | tomato 2, onion 1
kn | ಮೂರು ಕೆಜಿ ಆಲೂಗಡ್ಡೆ, ಅರ್ಧ ಕೆಜಿ ಬೆಂಡೆಕಾಯಿ ಬೇಕು, ಮನೆ ನಂಬರ್ ಎಂಟು | potato 3, okra 0.5
kn | ಟೊಮೆಟೊ ಎರಡು ಕೆಜಿ ಅಲ್ಲ, ಮೂರು ಕೆಜಿ ಮಾಡಿ | tomato 3
ml | രണ്ട് കിലോ തക്കാളി, ഒരു കിലോ സവാള എടുത്തു വെക്കൂ, ആറു മണിക്ക് വരാം | tomato 2, onion 1
ml | മൂന്ന് കിലോ ഉരുളക്കിഴങ്ങ് വേണം, വീട്ടു നമ്പർ എട്ട് | potato 3
ml | തക്കാളി രണ്ടു കിലോ അല്ല, മൂന്നു കിലോ, പിന്നെ അര കിലോ വെണ്ടയ്ക്ക | tomato 3, okra 0.5
mr | दोन किलो टोमॅटो आणि एक किलो कांदा बाजूला ठेवा, मी सहा वाजता येतो | tomato 2, onion 1
mr | तीन किलो बटाटे पाठवा, घर नंबर आठ | potato 3
mr | टोमॅटो दोन किलो नको, तीन किलो द्या, आणि अर्धा किलो भेंडी | tomato 3, okra 0.5
gu | બે કિલો ટામેટા અને એક કિલો ડુંગળી બાજુ પર રાખજો, હું છ વાગ્યે આવીશ | tomato 2, onion 1
gu | ત્રણ કિલો બટાકા મોકલી દો, ઘર નંબર આઠ | potato 3
gu | ટામેટા બે કિલો નહીં, ત્રણ કિલો કરી દો | tomato 3
bn | দু কেজি টমেটো আর এক কেজি পেঁয়াজ রেখে দিন, আমি ছটার সময় আসব | tomato 2, onion 1
bn | তিন কেজি আলু পাঠিয়ে দিন, বাড়ির নম্বর আট | potato 3
bn | টমেটো দু কেজি না, তিন কেজি দিন | tomato 3
pa | ਦੋ ਕਿਲੋ ਟਮਾਟਰ ਤੇ ਇੱਕ ਕਿਲੋ ਪਿਆਜ਼ ਰੱਖ ਦਿਓ, ਮੈਂ ਛੇ ਵਜੇ ਆਵਾਂਗਾ | tomato 2, onion 1
pa | ਤਿੰਨ ਕਿਲੋ ਆਲੂ ਭੇਜ ਦਿਓ, ਘਰ ਨੰਬਰ ਅੱਠ | potato 3
pa | ਟਮਾਟਰ ਦੋ ਕਿਲੋ ਨਹੀਂ, ਤਿੰਨ ਕਿਲੋ ਕਰ ਦਿਓ | tomato 3
od | ଦୁଇ କିଲୋ ଟମାଟୋ ଆଉ ଗୋଟେ କିଲୋ ପିଆଜ ରଖିଦିଅନ୍ତୁ, ମୁଁ ଛଅଟା ବେଳେ ଆସିବି | tomato 2, onion 1
od | ତିନି କିଲୋ ଆଳୁ ପଠାଇ ଦିଅନ୍ତୁ, ଘର ନମ୍ବର ଆଠ | potato 3
od | ଟମାଟୋ ଦୁଇ କିଲୋ ନୁହେଁ, ତିନି କିଲୋ ଦିଅନ୍ତୁ | tomato 3
`);
/** Written after the repair of the first list, and again before anybody looked: does it hold for other words as well? */
export const AGAIN = read(`
te | అర కిలో క్యారెట్, రెండు కిలోల వంకాయ పంపండి, మా ఇల్లు మూడో వీధిలో నాలుగో ఇల్లు | carrot 0.5, brinjal 2
te | కిలో దోసకాయ చాలు, నా నంబర్ రాసుకోండి 1234500001 | cucumber 1
te | ఉల్లిపాయలు ఐదు కిలోలు వద్దు, రెండు కిలోలు చాలు, సాయంత్రం ఏడింటికి వస్తాను | onion 2
hi | मेरा नंबर लिखिए 1234500001, और तीन किलो प्याज़ भेज दीजिए | onion 3
hi | दूसरी मंज़िल पर भेजना, फ्लैट नंबर चार, एक किलो भिंडी | okra 1
hi | आधा किलो गाजर, नहीं एक किलो, और दो किलो खीरा, मैं नौ बजे आऊँगी | carrot 1, cucumber 2
hi | बीस रुपये का धनिया और एक दर्जन केले, आठ बजे तक आता हूँ | coriander ₹20, banana 1
ta | மூணு கிலோ கேரட் அனுப்புங்க, மூணாவது தெரு, நம்பர் பன்னெண்டு | carrot 3
ta | ஒரு கிலோ கத்தரிக்காய் வேணாம், ரெண்டு கிலோ போடுங்க, ஏழு மணிக்கு வந்து வாங்கிக்கிறேன் | brinjal 2
ta | என் நம்பர் 1234500001, அரை கிலோ பச்சை மிளகாய் | chilli 0.5
en | street number four, please send two kilos of cucumber and one cabbage kilo | cucumber 2, cabbage 1
en | one kilo of carrots, no, two kilos, and a dozen bananas, we will be there at half past seven | carrot 2, banana 1
en | my number is 1234500001 and I need three kilos of onions | onion 3
en | put aside five lemons for me, I am coming in twenty minutes | lemon 5
kn | ನನ್ನ ನಂಬರ್ 1234500001, ಎರಡು ಕೆಜಿ ಕ್ಯಾರೆಟ್ ಕಳಿಸಿ | carrot 2
kn | ಒಂದು ಕೆಜಿ ಬದನೆಕಾಯಿ, ಅಲ್ಲ ಅಲ್ಲ, ಎರಡು ಕೆಜಿ, ಮತ್ತೆ ಅರ್ಧ ಕೆಜಿ ಹಸಿಮೆಣಸಿನಕಾಯಿ | brinjal 2, chilli 0.5
kn | ಮೂರು ಕೆಜಿ ಸೌತೆಕಾಯಿ, ಏಳು ಗಂಟೆಗೆ ಬಂದು ತಗೋತೀನಿ | cucumber 3
ml | എന്റെ നമ്പർ 1234500001, ഒരു കിലോ വെള്ളരിക്ക വേണം | cucumber 1
ml | രണ്ടു കിലോ കാരറ്റ്, അല്ല, ഒരു കിലോ മതി, എട്ടു മണിക്ക് വന്ന് എടുക്കാം | carrot 1
mr | दोन किलो वांगी, नाही, तीन किलो, आणि एक किलो गाजर | brinjal 3, carrot 1
mr | माझा नंबर 1234500001, अर्धा किलो मिरची पाठवा | chilli 0.5
mr | एक डझन केळी ठेवा, मी सात वाजता येते | banana 1
gu | મારો નંબર 1234500001, બે કિલો ગાજર જોઈએ | carrot 2
gu | એક કિલો રીંગણા, ના ના, બે કિલો, અને અડધો કિલો મરચા | brinjal 2, chilli 0.5
gu | ત્રીજી ગલી, ઘર નંબર બાર, ત્રણ કિલો કાકડી મોકલો | cucumber 3
bn | আমার নম্বর 1234500001, দু কেজি গাজর লাগবে | carrot 2
bn | এক কেজি বেগুন, না না, দু কেজি, আর আধ কেজি লঙ্কা | brinjal 2, chilli 0.5
bn | তিন কেজি শসা রাখুন, আমি সাতটায় আসছি | cucumber 3
pa | ਮੇਰਾ ਨੰਬਰ 1234500001, ਦੋ ਕਿਲੋ ਗਾਜਰ ਚਾਹੀਦੀ ਹੈ | carrot 2
pa | ਇੱਕ ਕਿਲੋ ਬੈਂਗਣ, ਨਹੀਂ ਨਹੀਂ, ਦੋ ਕਿਲੋ, ਤੇ ਅੱਧਾ ਕਿਲੋ ਮਿਰਚ | brinjal 2, chilli 0.5
od | ମୋ ନମ୍ବର 1234500001, ଦୁଇ କିଲୋ ଗାଜର ଦରକାର | carrot 2
od | ଗୋଟେ କିଲୋ ବାଇଗଣ, ନା ନା, ଦୁଇ କିଲୋ, ଆଉ ଅଧା କିଲୋ ଲଙ୍କା | brinjal 2, chilli 0.5
od | ତିନି କିଲୋ କାକୁଡ଼ି ରଖନ୍ତୁ, ମୁଁ ସାତଟାରେ ଆସୁଛି | cucumber 3
`);

/** -> [{ …call, got, right }]: every caller rings a shop of their own language */
export async function calls(list = CALLS, service = null) {
  const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), out = [];
  for (const call of list) {
    const home = house({ service }), { id } = await home.rooms.create({ kind: 'vegetables', name: 'Test', language: call.language, upi: 'a@upi', goods: kind.goods }), key = await home.rooms.pair(id);
    const r = await home.order(`Bearer ${key}`, JSON.stringify({ said: call.said })), kept = JSON.parse(home.rooms.look(id).quotes?.at(-1)?.mark ?? '[]');
    const got = kept.map(([good, qty, price]) => { const worth = `${good} ₹${Math.round(qty * price)}`; return call.lines.includes(worth) ? worth : `${good} ${Math.round(qty * 1000) / 1000}`; });
    out.push({ ...call, got, strange: r.missing, right: [...got].sort().join() === [...call.lines].sort().join() && [...r.missing].sort().join() === [...call.missing].sort().join() });
  }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const all = await calls(process.argv[2] === 'again' ? AGAIN : CALLS), wrong = all.filter((x) => !x.right); for (const x of wrong) console.log(`${x.language}  ${x.said}\n    right: ${x.lines.join(', ') || '-'}${x.missing.length ? ` + ${x.missing}` : ''}\n    Beram: ${x.got.join(', ') || '-'}${x.strange.length ? ` + ${x.strange.join(', ')}` : ''}`); console.log(`\n${all.length - wrong.length} of ${all.length} orders right`); process.exit(0); }
