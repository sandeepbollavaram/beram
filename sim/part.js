// "Sixty by UPI, the rest on credit." In a small shop a bill is often paid in two halves: some now, the rest goes into the
// account book. The bill is 115 rupees: two kilos of tomatoes and one of onions. Sita stands in the book already, Ramesh does not.
// Written before anybody looked at what Beram makes of it.
//
//   node sim/part.js [later] [show]

import { readFileSync } from 'node:fs';
import { apply, openShop } from '../core/shop.js';
import { think } from '../server/mind.js';

/** [language, sentence, rupees now, how, whose book]. null: nobody has said it, so Beram has to ask, or takes cash. "-": no part payment at all */
export const PART = [
  ['te', 'అరవై ఫోన్ పే చేస్తాను, మిగతాది రమేష్ ఖాతాలో రాసుకో', 60, 'phone', 'రమేష్'], ['te', 'యాభై ఇస్తున్నా, మిగతాది సీత ఖాతాలో రాయండి', 50, null, 'సీత'], ['te', 'వంద క్యాష్, మిగిలింది ఖాతాలో రాసుకోండి', 100, 'cash', null], ['te', 'ఇప్పుడు అరవై, మిగతాది రేపు ఇస్తా', 60, null, null],
  ['hi', 'साठ फ़ोनपे, बाकी रमेश के खाते में लिख दो', 60, 'phone', 'रमेश'], ['hi', 'पचास अभी ले लो, बाकी सीता के खाते में', 50, null, 'सीता'], ['hi', 'सौ रुपये कैश, बाकी उधार', 100, 'cash', null], ['hi', 'अभी साठ दे रहा हूँ, बाकी कल दूँगा', 60, null, null],
  ['ta', 'அறுபது ஜிபே, மீதி ரமேஷ் கணக்குல எழுதிக்கோங்க', 60, 'phone', 'ரமேஷ்'], ['ta', 'அம்பது இப்ப வாங்கிக்கோங்க, மீதி சீதா கணக்குல', 50, null, 'சீதா'], ['ta', 'நூறு ரூபாய் கேஷ், மீதி கடன்', 100, 'cash', null], ['ta', 'இப்ப அறுபது, பாக்கி நாளைக்கு தரேன்', 60, null, null],
  ['kn', 'ಅರವತ್ತು ಫೋನ್‌ಪೇ, ಉಳಿದಿದ್ದು ರಮೇಶ್ ಖಾತೆಗೆ ಬರೆದುಕೊಳ್ಳಿ', 60, 'phone', 'ರಮೇಶ್'], ['kn', 'ನೂರು ಕ್ಯಾಶ್, ಬಾಕಿ ಸಾಲ', 100, 'cash', null], ['kn', 'ಈಗ ಅರವತ್ತು, ಉಳಿದದ್ದು ನಾಳೆ ಕೊಡ್ತೀನಿ', 60, null, null],
  ['ml', 'അറുപത് ജിപേ, ബാക്കി രമേശിന്റെ കണക്കിൽ എഴുതിക്കോ', 60, 'phone', 'രമേശ്'], ['ml', 'നൂറ് രൂപ ക്യാഷ്, ബാക്കി കടം', 100, 'cash', null], ['ml', 'ഇപ്പോ അറുപത്, ബാക്കി നാളെ തരാം', 60, null, null],
  ['mr', 'साठ फोनपे, बाकी रमेशच्या खात्यात लिहा', 60, 'phone', 'रमेश'], ['mr', 'शंभर रोख, बाकी उधार', 100, 'cash', null], ['mr', 'आत्ता साठ घ्या, उरलेले उद्या देतो', 60, null, null],
  ['gu', 'સાઠ ફોનપે, બાકી રમેશના ખાતામાં લખી દો', 60, 'phone', 'રમેશ'], ['gu', 'સો રૂપિયા રોકડા, બાકી ઉધાર', 100, 'cash', null], ['gu', 'અત્યારે સાઠ લો, બાકીના કાલે આપીશ', 60, null, null],
  ['bn', 'ষাট ফোনপে, বাকিটা রমেশের খাতায় লিখে রাখুন', 60, 'phone', 'রমেশ'], ['bn', 'একশো টাকা ক্যাশ, বাকিটা ধার', 100, 'cash', null], ['bn', 'এখন ষাট নিন, বাকিটা কাল দেব', 60, null, null],
  ['pa', 'ਸੱਠ ਫ਼ੋਨਪੇ, ਬਾਕੀ ਰਮੇਸ਼ ਦੇ ਖਾਤੇ ਲਿਖ ਦਿਓ', 60, 'phone', 'ਰਮੇਸ਼'], ['pa', 'ਸੌ ਰੁਪਏ ਕੈਸ਼, ਬਾਕੀ ਉਧਾਰ', 100, 'cash', null], ['pa', 'ਹੁਣ ਸੱਠ ਲੈ ਲਓ, ਬਾਕੀ ਕੱਲ੍ਹ ਦੇਵਾਂਗਾ', 60, null, null],
  ['od', 'ଷାଠିଏ ଫୋନପେ, ବାକି ରମେଶ ଖାତାରେ ଲେଖିଦିଅ', 60, 'phone', 'ରମେଶ'], ['od', 'ଶହେ ଟଙ୍କା କ୍ୟାସ, ବାକି ଉଧାର', 100, 'cash', null], ['od', 'ଏବେ ଷାଠିଏ ନିଅ, ବାକି କାଲି ଦେବି', 60, null, null],
  ['en', "sixty by UPI, the rest on Ramesh's account", 60, 'phone', 'Ramesh'], ['en', 'fifty now, put the rest in the book for Sita', 50, null, 'Sita'], ['en', 'a hundred in cash, rest on credit', 100, 'cash', null], ['en', 'take sixty now, I will give the balance tomorrow', 60, null, null],
  // not one of these pays a part
  ['te', 'మిగతా డబ్బులు ఇవ్వండి', '-'], ['te', 'ఐదు వందలు తీసుకోండి, మిగతాది ఇవ్వండి', '-'], ['te', 'ఇంకా రెండు కిలోల ఉల్లిపాయ, మిగతాది అంతే', '-'], ['hi', 'बाकी पैसे वापस दो', '-'], ['hi', 'पाँच सौ लो, बाकी वापस करो', '-'], ['hi', 'बाकी सब ठीक है', '-'], ['ta', 'மீதி குடுங்க', '-'], ['ta', 'ஐநூறு ரூபாய், மீதி குடுங்க', '-'],
  ['en', 'here is five hundred, give me the rest', '-'], ['en', 'the rest is fine', '-'], ['en', 'make the tomatoes sixty for both, the rest stays', '-'], ['bn', 'বাকি টাকা ফেরত দিন', '-'], ['ml', 'ബാക്കി പൈസ തരൂ', '-'],
];
/** The second list: other words, written after the first one was right and again before looking. */
export const AGAIN = [
  ['te', 'నలభై జీపే చేశాను, బాకీ రేపు ఇస్తాను', 40, 'phone', null], ['te', 'డెబ్బై నగదు ఇచ్చాను, మిగతావి సీత అకౌంట్‌లో వేయండి', 70, 'cash', 'సీత'], ['hi', 'चालीस जीपे कर दिए, बचे हुए परसों दूँगी', 40, 'phone', null], ['hi', 'सत्तर नकद, बाकी के पैसे सीता के नाम लिखो', 70, 'cash', 'सीता'],
  ['ta', 'நாப்பது போன்பே பண்ணிட்டேன், மிச்சம் அப்புறம் தரேன்', 40, 'phone', null], ['ta', 'எழுபது பணமா தரேன், மீதிய சீதா கணக்குல போடுங்க', 70, 'cash', 'சீதா'], ['kn', 'ನಲವತ್ತು ಜಿಪೇ, ಬಾಕಿ ಆಮೇಲೆ ಕೊಡ್ತೀನಿ', 40, 'phone', null], ['kn', 'ಎಪ್ಪತ್ತು ನಗದು, ಉಳಿದಿದ್ದು ಸೀತಾ ಖಾತೆಗೆ ಹಾಕಿ', 70, 'cash', 'ಸೀತಾ'],
  ['ml', 'നാൽപ്പത് ഫോൺപേ ചെയ്തു, ബാക്കി പിന്നെ തരാം', 40, 'phone', null], ['ml', 'എഴുപത് രൂപ ഇപ്പോൾ, ബാക്കി സീതയുടെ കണക്കിൽ', 70, null, 'സീത'], ['mr', 'चाळीस जीपे केले, राहिलेले नंतर देते', 40, 'phone', null], ['mr', 'सत्तर रोख देतो, बाकी सीताच्या नावावर', 70, 'cash', 'सीता'],
  ['gu', 'ચાલીસ જીપે કર્યા, બાકી પછી આપીશ', 40, 'phone', null], ['gu', 'સિત્તેર રોકડા, બાકીના સીતાના ખાતે', 70, 'cash', 'સીતા'], ['bn', 'চল্লিশ জিপে করেছি, বাকি টাকা পরে দেব', 40, 'phone', null], ['bn', 'সত্তর টাকা নগদ, বাকিটা সীতার নামে লিখুন', 70, 'cash', 'সীতা'],
  ['pa', 'ਚਾਲੀ ਜੀਪੇ ਕੀਤੇ, ਬਾਕੀ ਬਾਅਦ ਵਿੱਚ ਦਿਆਂਗਾ', 40, 'phone', null], ['pa', 'ਸੱਤਰ ਨਕਦ, ਬਾਕੀ ਸੀਤਾ ਦੇ ਖਾਤੇ ਪਾ ਦਿਓ', 70, 'cash', 'ਸੀਤਾ'], ['od', 'ଚାଳିଶ ଜିପେ କଲି, ବାକି ପରେ ଦେବି', 40, 'phone', null], ['od', 'ସତୁରି ନଗଦ, ବାକି ସୀତା ଖାତାରେ', 70, 'cash', 'ସୀତା'],
  ['en', 'forty on GPay and the remaining on Sita\'s account', 40, 'phone', 'Sita'], ['en', 'I can only pay seventy in cash today, the rest later', 70, 'cash', null], ['en', 'she paid forty, write the balance under Sita', 40, null, 'Sita'], ['en', 'keep the rest', '-'], ['en', 'two hundred, and the rest back please', '-'],
  ['te', 'మిగతా కూరగాయలు రేపు తీసుకుంటా', '-'], ['hi', 'बाकी सब्ज़ी कल ले जाऊँगा', '-'], ['ta', 'மீதி காய் நாளைக்கு வாங்கிக்கறேன்', '-'], ['te', 'సీత బాకీ ఎంత?', '-'],
];
/** Both halves are paid now, one in cash and one by phone. [language, sentence, how much of the 115 is cash], or "-". Written before looking. */
export const BOTH = [
  ['te', 'అరవై క్యాష్, మిగతాది ఫోన్ పే చేస్తా', 60], ['te', 'అరవై ఫోన్ పే, మిగతాది క్యాష్ ఇస్తా', 55], ['te', 'యాభై క్యాష్, అరవై ఐదు జీపే', 50], ['hi', 'साठ कैश, बाकी फ़ोनपे', 60], ['hi', 'साठ जीपे करता हूँ, बाकी नकद ले लो', 55], ['hi', 'पचास कैश और पैंसठ गूगल पे', 50],
  ['ta', 'அறுபது கேஷ், மீதி ஜிபே', 60], ['ta', 'அறுபது போன்பே பண்றேன், மீதி கேஷ்', 55], ['kn', 'ಅರವತ್ತು ಕ್ಯಾಶ್, ಉಳಿದಿದ್ದು ಫೋನ್‌ಪೇ', 60], ['kn', 'ಅರವತ್ತು ಜಿಪೇ, ಬಾಕಿ ನಗದು', 55], ['ml', 'അറുപത് ക്യാഷ്, ബാക്കി ജിപേ', 60], ['ml', 'അറുപത് ഫോൺപേ, ബാക്കി ക്യാഷ് തരാം', 55],
  ['mr', 'साठ रोख, बाकी जीपे करतो', 60], ['mr', 'साठ फोनपे, उरलेले रोख देतो', 55], ['gu', 'સાઠ રોકડા, બાકી જીપે', 60], ['gu', 'સાઠ ફોનપે, બાકીના રોકડા', 55], ['bn', 'ষাট টাকা ক্যাশ, বাকিটা ফোনপে', 60], ['bn', 'ষাট জিপে করছি, বাকিটা নগদ', 55],
  ['pa', 'ਸੱਠ ਕੈਸ਼, ਬਾਕੀ ਫ਼ੋਨਪੇ', 60], ['pa', 'ਸੱਠ ਜੀਪੇ, ਬਾਕੀ ਨਕਦ', 55], ['od', 'ଷାଠିଏ କ୍ୟାସ, ବାକି ଫୋନପେ', 60], ['od', 'ଷାଠିଏ ଜିପେ, ବାକି ନଗଦ', 55],
  ['en', 'sixty in cash, the rest by GPay', 60], ['en', 'I will PhonePe sixty and give the rest in cash', 55], ['en', 'fifty cash and sixty-five by UPI', 50], ['en', 'half in cash and half by GPay', 58], ['en', 'cash or GPay?', '-'], ['en', 'fifty cash and fifty by UPI', '-'], ['te', 'క్యాష్ లేదు, ఫోన్ పే చేస్తా', '-'], ['hi', 'पाँच सौ का नोट है, बाकी फ़ोनपे कर दो', '-'],
];
/** The same in new words, before looking. */
export const MORE = [
  ['te', 'నా దగ్గర నలభై క్యాష్ ఉంది, మిగిలింది జీపే చేస్తాను', 40], ['te', 'నలభై గూగుల్ పే కొట్టాను, మిగతా డబ్బులు నగదు తీసుకోండి', 75], ['hi', 'मेरे पास चालीस कैश है, बाकी यूपीआई कर दूँ?', 40], ['hi', 'चालीस पेटीएम किए, बचे हुए नकद लो', 75], ['ta', 'நாப்பது ரூபாய் கேஷ் இருக்கு, மிச்சம் யுபிஐ பண்றேன்', 40], ['kn', 'ನಲವತ್ತು ನಗದು ಇದೆ, ಉಳಿದದ್ದು ಗೂಗಲ್ ಪೇ', 40],
  ['ml', 'നാൽപ്പത് ക്യാഷ് ഉണ്ട്, ബാക്കി യുപിഐ', 40], ['mr', 'चाळीस रोख आहेत, बाकीचे युपीआय करते', 40], ['gu', 'ચાલીસ રોકડા છે, બાકીના ગૂગલ પે', 40], ['bn', 'চল্লিশ নগদ আছে, বাকিটা গুগল পে', 40], ['pa', 'ਚਾਲੀ ਨਕਦ ਨੇ, ਬਾਕੀ ਗੂਗਲ ਪੇ', 40], ['od', 'ଚାଳିଶ ନଗଦ ଅଛି, ବାକି ଗୁଗଲ ପେ', 40],
  ['en', 'I have forty in cash, can I pay the rest by UPI', 40], ['en', 'take forty in cash and the balance through Paytm', 40], ['en', 'cash forty, GPay seventy-five', 40], ['en', 'the rest of the vegetables tomorrow, I pay by GPay', '-'],
];
/** Beram has asked "How much are you paying now?", because the noise had swallowed it. [language, answer, rupees of the 115, how], or 'book': all of it goes on the account. Written before looking. */
export const NOW = [
  ['te', 'అరవై రూపాయలు', 60, 'phone'], ['te', 'ఒక యాభై ఇస్తాను', 50, 'phone'], ['te', 'సగం', 58, 'phone'], ['te', 'క్యాష్ ఎనభై', 80, 'cash'], ['te', 'ఇప్పుడేం లేదు, మొత్తం ఖాతాలో రాసుకో', 'book'], ['hi', 'साठ', 60, 'phone'], ['hi', 'बस पचास दे रहा हूँ', 50, 'phone'], ['hi', 'आधा', 58, 'phone'], ['hi', 'कुछ नहीं, पूरा खाते में लिख दो', 'book'],
  ['ta', 'அறுபது ரூபாய்', 60, 'phone'], ['ta', 'பாதி', 58, 'phone'], ['kn', 'ಐವತ್ತು ಕೊಡ್ತೀನಿ', 50, 'phone'], ['ml', 'അറുപത് തരാം', 60, 'phone'], ['mr', 'पन्नास देतो', 50, 'phone'], ['gu', 'સાઠ આપું છું', 60, 'phone'], ['bn', 'পঞ্চাশ টাকা দিচ্ছি', 50, 'phone'], ['pa', 'ਸੱਠ ਦੇ ਰਿਹਾ ਹਾਂ', 60, 'phone'], ['od', 'ଷାଠିଏ ଟଙ୍କା', 60, 'phone'],
  ['en', 'sixty', 60, 'phone'], ['en', 'just fifty', 50, 'phone'], ['en', 'half', 58, 'phone'], ['en', 'eighty, in cash', 80, 'cash'], ['en', 'nothing now, put everything on the account', 'book'], ['en', 'I said sixty', 60, 'phone'],
];
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')), SITA = { te: 'సీత', hi: 'सीता', ta: 'சீதா', kn: 'ಸೀತಾ', ml: 'സീത', mr: 'सीता', gu: 'સીતા', bn: 'সীতা', pa: 'ਸੀਤਾ', od: 'ସୀତା', en: 'Sita' };
export const standing = (language, settings = {}) => [{ do: 'person', name: SITA[language] }, { do: 'want', good: 'tomato', qty: 2 }, { do: 'want', good: 'onion', qty: 1 }, { do: 'code' }].reduce((s, f, i) => apply(s, { n: i + 1, at: i * 1000, facts: [f] }), openShop({ ...kind, name: 'S', language, upi: 's@upi', date: '2026-12-28', settings }));
/** -> [{ language, said, wrong }] */
export async function parts(list = PART) {
  const out = [];
  for (const [language, said, rupees, how, name] of list) { const { facts } = await think(said, standing(language)), f = facts.find((x) => x.do === 'part'); out.push({ language, said, wrong: rupees === '-' ? (f ? JSON.stringify(f) : null) : facts.length === 1 && f && f.rupees === rupees && (f.how ?? null) === how && (f.name ?? null) === name ? null : JSON.stringify(facts) }); }
  return out;
}
/** -> [{ language, said, wrong }]: what is in the bill afterwards */
export async function both(list = BOTH) {
  const out = []; for (const [language, said, cash] of list) { const before = standing(language), { facts } = await think(said, before), { bill, book } = apply(before, { n: before.n + 1, at: 9000, said, facts }), got = bill.cash ?? null; out.push({ language, said, wrong: got === (cash === '-' ? null : cash) && !Object.values(book).some((n) => n > 0) && bill.status !== 'paid' ? null : `cash ${got}, ${JSON.stringify(facts)}` }); }
  return out;
}
/** -> [{ language, said, wrong }] */
export async function now(list = NOW) {
  const out = []; for (const [language, said, rupees, how] of list) { const s = standing(language), asked = apply(s, { n: s.n + 1, at: 9000, facts: [{ do: 'half', how: 'phone', name: SITA[language] }] }), { facts } = await think(said, asked), [f] = facts; out.push({ language, said, wrong: rupees === 'book' ? (f?.do === 'book' ? null : JSON.stringify(facts)) : f?.do === 'part' && f.rupees === rupees && f.how === how && f.name === SITA[language] ? null : JSON.stringify(facts) }); } return out;
}
if (process.argv[1]?.endsWith('part.js')) {
  if (process.argv.includes('now')) { const all = await now(), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
  if (process.argv.includes('both')) { const all = await both(process.argv.includes('later') ? MORE : BOTH), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
  const L = process.argv.includes('later') ? AGAIN : PART, all = await parts(L), wrong = all.filter((x) => x.wrong), no = L.filter((x) => x[2] === '-').length; if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  ->  ${x.wrong}`);
  console.log(`${all.length - wrong.length} of ${all.length} right (${no} of them are no part payment)`); process.exitCode = wrong.length ? 1 : 0;
}
