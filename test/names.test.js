// Names are the hardest words at a counter: no list has them all, and many sound like something else. రాధ is not "no".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loose, sound } from '../core/letters.js';
import { apply, openShop, understand } from '../core/shop.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
const shop = apply(openShop({ ...kind, name: 'Test', language: 'te', upi: 'test@upi', date: '2026-12-26' }), { n: 1, at: 0, facts: [{ do: 'want', good: 'onion', qty: 1 }] });
const same = (a, b) => loose(sound(a.replace(/\s/g, ''))) === loose(sound((b ?? '').replace(/\s/g, '')));

const PEOPLE = { te: 'హేమ సీత రాము లక్ష్మి రాధ సరిత సరోజ లత కవిత పద్మ గీత సునీత అనిత వనిత మంజుల శాంతి జ్యోతి భారతి పార్వతి సరస్వతి అంజలి దేవి రోజా వాణి ఉమ రమ రేఖ నీలిమ శైలజ స్వాతి దివ్య కావ్య రమ్య సౌమ్య శ్రావణి కళ్యాణి నాగమణి వెంకటలక్ష్మి సత్యవతి కృష్ణవేణి రాజు రవి కిరణ్ కుమార్ సురేష్ రమేష్ మహేష్ నరేష్ గణేష్ వెంకటేష్ శ్రీను శ్రీనివాస్ వెంకట్ వెంకన్న కొండయ్య మల్లయ్య రామయ్య సోమయ్య నాగయ్య గోపాల్ గోవింద్ కృష్ణ హరి శివ మోహన్ మురళి ప్రసాద్ ప్రకాష్ సతీష్ హరీష్ రాజేష్ దినేష్ విజయ్ అజయ్ సంజయ్ అఖిల్ నిఖిల్ సాయి చరణ్ వరుణ్ తరుణ్ అరుణ్ బాలు చంటి చిన్నా బుజ్జి నాని సల్మా ఫాతిమా ఇర్ఫాన్ అహ్మద్ రహీమ్ కరీమ్ జోసెఫ్ మేరీ డేవిడ్ తేజ రోహిత్ అనిల్ సునీల్ వినోద్ ప్రమోద్', hi: 'सीता गीता राधा सुनीता अनीता कविता सरिता ममता पूजा आरती नेहा प्रिया रेखा शांति कमला विमला रमेश सुरेश महेश दिनेश राजेश हरीश राजू रवि संजय विजय अजय मोहन सोहन राम श्याम कृष्ण गोपाल अमित सुमित रोहित मोहित अनिल सुनील विनोद दीपक सलमा फ़ातिमा इरफ़ान अहमद', ta: 'குமார் முருகன் செல்வி லட்சுமி மீனா கமலா ராணி ரவி சரவணன் கார்த்திக் செந்தில் பாலாஜி சுந்தர் கண்ணன் வள்ளி தேவி சரோஜா அப்துல்' };
const BOOK = { te: (n) => `${n} ఖాతాలో రాయండి`, hi: (n) => `${n} के खाते में लिख दो`, ta: (n) => `${n} கணக்குல எழுதுங்க` };
test('every name gets into the account book', () => {
  for (const [l, all] of Object.entries(PEOPLE)) for (const name of all.split(' ')) { const [f] = understand(shop, BOOK[l](name)).facts; assert.ok(f?.do === 'book' && same(name, f.name), `${name}: ${JSON.stringify(f)}`); }
});

const GOODS = { te: 'కాశ్మీరీ యాపిల్|యాపిల్|ద్రాక్ష|బొప్పాయి|దానిమ్మ|జామకాయ|సపోటా|మామిడిపండు|పుచ్చకాయ|అనాస|బత్తాయి|కమలాపండు|నారింజ|సీతాఫలం|కొబ్బరికాయ|బియ్యం|కందిపప్పు|మినపప్పు|పెసరపప్పు|శనగపప్పు|పంచదార|బెల్లం|ఉప్పు|కారం|పసుపు|గోధుమపిండి|మైదా|రవ్వ|సేమియా|నూనె|నెయ్యి|పాలు|పెరుగు|పన్నీర్|వెన్న|గుడ్లు|చికెన్|మటన్|చేపలు|రొయ్యలు|బీట్‌రూట్|ముల్లంగి|కాలీఫ్లవర్|బీన్స్|చిక్కుడుకాయ|కాకరకాయ|బీరకాయ|సొరకాయ|పొట్లకాయ|ఆనపకాయ|గుమ్మడికాయ|మునక్కాయ|చింతపండు|అల్లం|వెల్లుల్లి|పుదీనా|కరివేపాకు|పాలకూర|తోటకూర|గోంగూర|మెంతికూర|మొక్కజొన్న|పుట్టగొడుగులు|క్యాప్సికమ్|చామదుంప|చిలగడదుంప|సబ్బులు|షాంపూ|బిస్కెట్లు|టీ పొడి|కాఫీ పొడి|చాక్లెట్|బ్రెడ్|నూడుల్స్|జీడిపప్పు|బాదం|కిస్మిస్|ఖర్జూరం|యాలకులు|లవంగాలు|మిరియాలు|జీలకర్ర|ఆవాలు|నువ్వులు|వేరుశనగ|మామిడికాయ|బంగినపల్లి మామిడి', hi: 'सेब|कश्मीरी सेब|अंगूर|पपीता|अनार|अमरूद|आम|तरबूज|संतरा|नारियल|चावल|दाल|अरहर दाल|चीनी|गुड़|नमक|हल्दी|आटा|मैदा|सूजी|तेल|घी|दूध|दही|पनीर|मक्खन|अंडे|मूली|चुकंदर|फूलगोभी|करेला|लौकी|कद्दू|इमली|अदरक|लहसुन|पुदीना|पालक|मेथी|मटर|भुट्टा|साबुन|बिस्कुट|चाय|कॉफ़ी|काजू|बादाम|किशमिश|इलायची|जीरा', ta: 'ஆப்பிள்|திராட்சை|பப்பாளி|மாதுளை|கொய்யா|மாம்பழம்|தர்பூசணி|ஆரஞ்சு|தேங்காய்|அரிசி|பருப்பு|சர்க்கரை|வெல்லம்|உப்பு|மஞ்சள்|எண்ணெய்|நெய்|பால்|தயிர்|முட்டை|இஞ்சி|பூண்டு|புதினா|கீரை', en: 'apple|kashmiri apple|grapes|papaya|pomegranate|guava|mango|watermelon|orange|coconut|rice|sugar|salt|oil|ghee|milk|curd|paneer|butter|eggs|beetroot|radish|cauliflower|beans|ginger|garlic|mint|spinach|soap|biscuits|tea powder|cashews|almonds|raisins' };
const CAME = { te: (n) => `${n} 10 కిలోలు వచ్చాయి, కిలో 80`, hi: (n) => `${n} 10 किलो आए, 80 रुपये किलो`, ta: (n) => `${n} 10 கிலோ வந்துச்சு, கிலோ 80`, en: (n) => `10 kilos of ${n} came, 80 a kilo` };
test('the owner can bring anything', () => {
  const few = { ...shop, goods: shop.goods.slice(0, 12) }; // some of these stand on the shelf since the shop test: here they do not
  for (const [l, all] of Object.entries(GOODS)) for (const name of all.split('|')) { const { facts } = understand(few, CAME[l](name)), [f] = facts; assert.ok(facts.length === 1 && f.do === 'new' && same(name, f.name) && f.qty === 10 && f.rupees === 80, `${name}: ${JSON.stringify(facts)}`); }
});
