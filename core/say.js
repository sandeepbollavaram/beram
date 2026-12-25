// What Beram says. The shop decides what is said, these are only the words; so no number can be wrong.
//   {g} product  {p} price  {n} sum  {a} amount  {x} name

import { alphabet, rewrite } from './letters.js';

const WORDS = {
  te: {
    price: ['{g} కిలో {p} రూపాయలండి.', '{g} {p} రూపాయలు.', '{p} రూపాయలండి, {g}.'], priceEach: ['{g} ఒకటి {p} రూపాయలు.', '{g} {p} రూపాయలండి.'], out: ['{g} అయిపోయాయండి.', 'ఈరోజు {g} లేవండి.'],
    counter: ['సరేనండి, మీకోసం {p}.', '{p}కి ఇస్తానండి.', 'అంత తగ్గదు, {p} చేసుకోండి.'], firm: ['{p} కన్నా తగ్గదండి.', 'అంతకి రాదండి, {p} రూపాయలే.'], deal: ['సరే, {p} రూపాయలు. ఎంత కావాలి?', '{p}కి తీసుకోండి. ఎన్ని కిలోలు?'], dealt: ['సరే, {p}కే ఇచ్చాను.', 'సరేనండి, {p} రూపాయలు.'],
    much: ['ఎంత కావాలండి?', 'ఎన్ని వేయమంటారు?'], added: ['{a} {g} వేశాను, {n} రూపాయలు. ఇంకేం కావాలి?', '{g} {n} రూపాయలు. ఇంకేమైనా?', 'వేశానండి, {n} అయింది.'], sofar: ['వేశానండి, {n} అయింది. ఇంకేం కావాలి?', 'ఇప్పటికి {n} రూపాయలు. ఇంకేమైనా?'], dropped: ['సరే, {g} తీసేశాను.'], total: ['మొత్తం {n} రూపాయలండి.', '{n} రూపాయలు అయింది. కోడ్ స్కాన్ చేయండి.'],
    check: { cash: '{n} రూపాయలు, క్యాష్.', phone: '{n} రూపాయలు, ఫోన్‌లో.', book: '{n} రూపాయలు, {x} ఖాతాలో.' }, sure: 'సరేనా?', whose: ['ఎవరి పేరు మీద రాయాలి?'], thanks: ['ధన్యవాదాలండి, మళ్ళీ రండి.'], stopped: ['సరే, ఆపాను.'],
    fresh: ['{g} కొత్తగా రాసుకున్నాను, {p} రూపాయలు.'], howmuch: ['{g} ధర ఎంత?'], strange: ['{x} మా దగ్గర లేవండి.'], which: ['ఏది కావాలి: {x}?'], stock: ['{g} {a} వచ్చాయి, రాసుకున్నాను.'], tag: ['{g} ధర {p} చేశాను.'], floor: ['{g} {p} కన్నా తగ్గించను.'], gone: ['{g} అయిపోయినట్టు రాసుకున్నాను.'], undone: ['వెనక్కి తీసుకున్నాను.'], person: ['{x} పేరు ఖాతాలో రాశాను.'], back: ['{x} {p} ఇచ్చారు, ఇంకా {n} బాకీ.'], clear: ['{x} బాకీ తీరిపోయింది.'], owes: ['{x} {n} రూపాయలు ఇవ్వాలి.'], nothing: ['{x} ఏమీ బాకీ లేరు.'],
    opened: ['నమస్కారం! {x} తెరిచాం. మీరు మామూలుగా మాట్లాడండి, బిల్లు నేను రాస్తాను.'], today: ['ఈరోజు {a} బిల్లులు, {n} రూపాయలు.'], left: ['{g} ఇంకా {a} ఉన్నాయి.'], settled: ['{n} రూపాయలు వచ్చాయి. ధన్యవాదాలండి.'], waiting: ['ఒక్క క్షణం, డబ్బులు వచ్చాయో చూస్తున్నాను.'], late: ['{n} రూపాయలు ఇంకా రాలేదండి.'], other: ['{p} రూపాయలు వచ్చాయి. బిల్లు {n}.'], arrived: ['{n} రూపాయలు వచ్చాయి.'], roundOk: ['సరేనండి, {n} ఇవ్వండి.'], roundNo: ['రాదండి, {n} రూపాయలు.'], and: 'లేదా', half: { 0.25: 'పావు కిలో', 0.5: 'అర కిలో', 1: 'కిలో', 1.5: 'కిలోన్నర' }, units: { kg: 'కిలోలు', litre: 'లీటర్లు', bunch: 'కట్టలు', dozen: 'డజన్లు', piece: '', packet: 'ప్యాకెట్లు' },
  },
  hi: {
    price: ['{g} {p} रुपये किलो।', '{p} रुपये किलो है जी।'], priceEach: ['{g} {p} रुपये।'], out: ['{g} आज खत्म हो गया।'], counter: ['चलिए, आपके लिए {p}।', '{p} में दे दूँगा।', 'इतना कम नहीं, {p} दे दीजिए।'], firm: ['{p} से कम नहीं होगा जी।', 'आख़िरी दाम {p} रुपये।'], deal: ['ठीक है, {p} रुपये। कितना दूँ?', '{p} में ले लीजिए। कितने किलो?'], dealt: ['ठीक है जी, {p} रुपये।'],
    much: ['कितना चाहिए?', 'कितना तौल दूँ?'], added: ['{a} {g}, {n} रुपये। और कुछ?', '{g} {n} रुपये का हुआ। और क्या दूँ?'], sofar: ['अब तक {n} रुपये। और कुछ?'], dropped: ['ठीक है, {g} हटा दिया।'], total: ['कुल {n} रुपये हुए जी।', '{n} रुपये। कोड स्कैन कर लीजिए।'], check: { cash: '{n} रुपये, नकद।', phone: '{n} रुपये, फ़ोन से।', book: '{n} रुपये, {x} के खाते में।' }, sure: 'ठीक है?', whose: ['किसके नाम पर लिखूँ?'], thanks: ['धन्यवाद जी, फिर आइएगा।'], stopped: ['ठीक है, रुक गया।'],
    fresh: ['{g} नया लिख लिया, {p} रुपये।'], howmuch: ['{g} का दाम क्या रखूँ?'], strange: ['{x} हमारे यहाँ नहीं है।'], which: ['कौन सा: {x}?'], stock: ['{g} {a} आया, लिख लिया।'], tag: ['{g} का दाम {p} कर दिया।'], floor: ['{g} {p} से कम में नहीं दूँगा।'], gone: ['{g} खत्म, लिख लिया।'], undone: ['वापस ले लिया।'], person: ['{x} का नाम खाते में लिख दिया।'], back: ['{x} ने {p} दिए, अभी {n} बाकी।'], clear: ['{x} का हिसाब साफ़।'], owes: ['{x} को {n} रुपये देने हैं।'], nothing: ['{x} का कुछ बाकी नहीं।'],
    opened: ['नमस्ते! {x} खुल गई। आप आम बात कीजिए, बिल मैं लिखूँगा।'], today: ['आज {a} बिल, {n} रुपये।'], left: ['{g} अभी {a} है।'], settled: ['{n} रुपये आ गए। धन्यवाद जी।'], waiting: ['एक पल, देखता हूँ पैसे आए या नहीं।'], late: ['{n} रुपये अभी नहीं आए।'], other: ['{p} रुपये आए। बिल {n} का है।'], arrived: ['{n} रुपये आ गए।'], roundOk: ['ठीक है जी, {n} दे दीजिए।'], roundNo: ['नहीं जी, {n} रुपये।'], and: 'या', half: { 0.25: 'पाव किलो', 0.5: 'आधा किलो', 1: 'एक किलो', 1.5: 'डेढ़ किलो', 2.5: 'ढाई किलो' }, units: { kg: 'किलो', litre: 'लीटर', bunch: 'गड्डी', dozen: 'दर्जन', piece: '', packet: 'पैकेट' },
  },
  ta: {
    price: ['{g} கிலோ {p} ரூபாய்ங்க.', '{g} {p} ரூபாய்.'], priceEach: ['{g} {p} ரூபாய்ங்க.'], out: ['{g} இன்னைக்கு தீர்ந்துடுச்சுங்க.'], counter: ['சரி, உங்களுக்காக {p}.', '{p} ரூபாய்க்கு தரேன்.'], firm: ['{p}க்கு கீழ முடியாதுங்க.'], deal: ['சரி, {p} ரூபாய். எவ்வளவு வேணும்?'], dealt: ['சரிங்க, {p} ரூபாய்.'],
    much: ['எவ்வளவு போடட்டும்?'], added: ['{a} {g}, {n} ரூபாய். வேற என்ன வேணும்?'], sofar: ['இதுவரைக்கும் {n} ரூபாய். வேற என்ன வேணும்?'], dropped: ['சரி, {g} எடுத்துட்டேன்.'], total: ['மொத்தம் {n} ரூபாய்ங்க.'], check: { cash: '{n} ரூபாய், ரொக்கம்.', phone: '{n} ரூபாய், ஃபோன்ல.', book: '{n} ரூபாய், {x} கணக்குல.' }, sure: 'சரியா?', whose: ['யார் பேர்ல எழுதணும்?'], thanks: ['நன்றிங்க, மறுபடியும் வாங்க.'], stopped: ['சரி, நிறுத்திட்டேன்.'],
    fresh: ['{g} புதுசா எழுதிட்டேன், {p} ரூபாய்.'], howmuch: ['{g} விலை என்ன?'], strange: ['{x} நம்மகிட்ட இல்லைங்க.'], which: ['எது வேணும்: {x}?'], stock: ['{g} {a} வந்துச்சு, எழுதிட்டேன்.'], tag: ['{g} விலை {p} ஆக்கிட்டேன்.'], floor: ['{g} {p}க்கு கீழ தர மாட்டேன்.'], gone: ['{g} தீர்ந்துச்சுன்னு எழுதிட்டேன்.'], undone: ['திரும்ப எடுத்துட்டேன்.'], person: ['{x} பேரை கணக்குல எழுதிட்டேன்.'], back: ['{x} {p} குடுத்தாங்க, இன்னும் {n} பாக்கி.'], clear: ['{x} கணக்கு முடிஞ்சுது.'], owes: ['{x} {n} ரூபாய் தரணும்.'], nothing: ['{x} பாக்கி எதுவும் இல்லை.'],
    opened: ['வணக்கம்! {x} திறந்தாச்சு. நீங்க சாதாரணமா பேசுங்க, பில் நான் எழுதுறேன்.'], today: ['இன்னைக்கு {a} பில், {n} ரூபாய்.'], left: ['{g} இன்னும் {a} இருக்கு.'], settled: ['{n} ரூபாய் வந்துடுச்சு. நன்றிங்க.'], waiting: ['ஒரு நிமிஷம், பணம் வந்துச்சான்னு பாக்கறேன்.'], late: ['{n} ரூபாய் இன்னும் வரலைங்க.'], other: ['{p} ரூபாய் வந்துச்சு. பில் {n}.'], arrived: ['{n} ரூபாய் வந்துடுச்சு.'], roundOk: ['சரிங்க, {n} குடுங்க.'], roundNo: ['முடியாதுங்க, {n} ரூபாய்.'], and: 'அல்லது', half: { 0.25: 'கால் கிலோ', 0.5: 'அரை கிலோ', 1: 'ஒரு கிலோ', 1.5: 'ஒன்றரை கிலோ' }, units: { kg: 'கிலோ', litre: 'லிட்டர்', bunch: 'கட்டு', dozen: 'டஜன்', piece: '', packet: 'பாக்கெட்' },
  },
  en: {
    price: ['{g} is {p} rupees a kilo.', '{p} rupees a kilo.'], priceEach: ['{g} is {p} rupees.'], out: ['No {g} today, I am sorry.'], counter: ['All right, {p} for you.', 'I can do {p}.'], firm: ['Not below {p}, sorry.', '{p} is my last price.'], deal: ['Okay, {p} rupees. How much would you like?'], dealt: ['Okay, {p} rupees.'],
    much: ['How much would you like?'], added: ['{a} {g}, {n} rupees. Anything else?', 'That is {n} rupees. What else?'], sofar: ['{n} rupees so far. What else?'], dropped: ['Okay, no {g}.'], total: ['{n} rupees in total.', 'That makes {n} rupees. Please scan the code.'], check: { cash: '{n} rupees, cash.', phone: '{n} rupees, by phone.', book: '{n} rupees, on the account of {x}.' }, sure: 'Is that right?', whose: ['Whose name shall I write?'], thanks: ['Thank you, come again.'], stopped: ['All right, I stopped.'],
    fresh: ['{g}: new here, {p} rupees. Noted.'], howmuch: ['What does {g} cost?'], strange: ['We have no {x}, sorry.'], which: ['Which one: {x}?'], stock: ['{a} {g} came in, noted.'], tag: ['{g} is {p} from now on.'], floor: ['I will not go below {p} for {g}.'], gone: ['No more {g}, noted.'], undone: ['Taken back.'], person: ['{x} is in the account book.'], back: ['{x} paid {p}, {n} still open.'], clear: ['{x} owes nothing now.'], owes: ['{x} owes {n} rupees.'], nothing: ['{x} owes nothing.'],
    opened: ['Welcome to {x}! Talk as you always do, and I write the bill.'], today: ['{a} bills today, {n} rupees.'], left: ['{a} {g} left.'], settled: ['{n} rupees have arrived. Thank you.'], waiting: ['One moment, I am looking whether it has arrived.'], late: ['{n} rupees have not arrived yet.'], other: ['{p} rupees have arrived. The bill is {n}.'], arrived: ['{n} rupees have arrived.'], roundOk: ['Okay, make it {n}.'], roundNo: ['Sorry, it is {n} rupees.'], and: 'or', half: { 0.25: 'a quarter kilo of', 0.5: 'half a kilo of', 1: 'one kilo of', 1.5: 'one and a half kilos of' }, units: { kg: 'kilos of', litre: 'litres of', bunch: 'bunches of', dozen: 'dozen', piece: '', packet: 'packets of' },
  },
};
const own = (all, language) => all[language] ?? all.en;

/** In the letters of the language, even if nobody has said yet what it is called in it. */
export const nameOf = (good, language) => good.names[language] ?? good.names.en ?? inLetters(Object.values(good.names)[0], language);
export const inLetters = (name, language) => (language === 'en' || ['en', language].includes(alphabet(name) ?? 'en') ? name : rewrite(name, language));
/** "2 kilos" on a screen. */
export const amountOf = (qty, unit, language) => spoken(qty, unit, language).replace(/ of$/, '');
/** "2 kilos of", in a sentence. */
function spoken(qty, unit, language) {
  const w = own(WORDS, language);
  return (unit === 'kg' && w.half[qty]) || `${Math.round(qty * 100) / 100} ${w.units[unit] ?? ''}`.trim();
}
/** plan: { act, good, unit, price, sum, qty, name, how }. `turn` chooses among the ways to say it. */
export function say(plan, language, turn = 0) {
  const w = own(WORDS, language), { act, good } = plan;
  const list = act === 'check' ? [`${w.check[plan.how]}${plan.ask ? ` ${w.sure}` : ''}`] : act === 'price' && !['kg', 'litre'].includes(good?.unit) ? w.priceEach : w[act];
  const fill = { g: good && nameOf(good, language), p: plan.price, n: plan.sum, a: typeof plan.qty === 'number' && good ? spoken(plan.qty, good.unit, language) : plan.qty, x: Array.isArray(plan.name) ? plan.name.join(` ${w.and} `) : plan.name };
  return list[turn % list.length].replace(/\{(\w)\}/g, (_, k) => fill[k] ?? '').replace(/\s+([.,?।])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}
