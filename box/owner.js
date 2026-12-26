// The owner's side of the shop: the day, the goods, the account book, and the settings on the back of the box. It hangs on
// the same line as the box, so a sale appears here while it is made. Whatever can be tapped here can also be said.
import { amountOf, inLetters, nameOf } from '/core/say.js';
import { qr, qrPath } from '/core/qr.js';
import { adopt, Line, Voice } from './line.js';
import { Mic } from './mic.js';

const WORDS = {
  te: { trial: 'ఇది ఇంకా ప్రయోగం. మీ లెక్కలు వేరేగా కూడా రాసుకోండి.', paint: 'మీ షాపు పేరు', kinds: ['కూరగాయలు', 'కిరాణా', 'ఇంకేదైనా'], scan: 'మీ QR స్కాన్ చేయండి', keep: 'మీ షాపు నంబర్', lost: 'ఫోన్ పోతే ఇదే తాళం. పెట్టె దీన్ని కాగితం మీద కూడా ఇచ్చింది.', knock: 'ఇంకో ఫోన్ లోపలికి రావాలంటోంది', let: 'రానివ్వండి', no: 'వద్దు', ask: 'యజమాని ఫోన్‌లో సరే అనాలి', phone_lost: 'ఆ ఫోన్ పోయిందా? షాపు నంబర్ రాయండి', wrong: 'ఈ నంబర్ కాదు', shut: 'ఈ ఫోన్ దగ్గర తాళం లేదు. పెట్టె పిడిని ఒక సెకను నొక్కి పట్టుకుని, కోడ్ స్కాన్ చేయండి.', look: 'నమూనా షాపు చూడండి', day: 'ఈ రోజు', goods: 'సరుకులు', book: 'ఖాతా పుస్తకం', back: 'పెట్టె వెనుక', cash: 'క్యాష్', phone: 'ఫోన్', owed: 'ఖాతా', given: 'బేరంలో తగ్గించింది', price: 'ధర', stock: 'నిల్వ', floor: 'ఇంతకంటే తగ్గొద్దు', paid: 'తిరిగి ఇచ్చారు', remind: 'గుర్తు చేయండి', gone: 'తీసేయండి', fresh: 'కొత్త సరుకు', name: 'షాపు పేరు', speaks: 'మాట్లాడుతుంది', bargains: 'తనే బేరమాడుతుంది', chats: 'కబుర్లు చెబుతుంది', waits: 'బిల్లుకి ముందు 3 సెకన్లు ఆగుతుంది', tie: 'ఫోన్ కలపండి', counter: 'కౌంటర్ మీద పెట్టండి', own: 'మీ సొంత షాపు తెరవండి', open: 'తెరవండి', save: 'సరే', hint: '"టమాటా 45" అని చెప్పండి', parts: ['చెవి', 'బుద్ధి', 'గొంతు', 'జ్ఞాపకం'], letter: (n, shop, sum) => `${n} గారు, ${shop}లో మీ ఖాతా ₹${sum}. వీలైనప్పుడు ఇవ్వండి. ధన్యవాదాలు.` },
  hi: { trial: 'यह अभी परीक्षण है। अपना हिसाब अलग से भी रखिए।', paint: 'आपकी दुकान का नाम', kinds: ['सब्ज़ी', 'किराना', 'कुछ और'], scan: 'अपना QR स्कैन करें', keep: 'आपकी दुकान का नंबर', lost: 'फ़ोन खो जाए तो यही चाबी है। डिब्बे ने इसे काग़ज़ पर भी दिया है।', knock: 'एक और फ़ोन अंदर आना चाहता है', let: 'आने दें', no: 'नहीं', ask: 'मालिक के फ़ोन पर हाँ कहिए', phone_lost: 'वह फ़ोन खो गया? दुकान का नंबर लिखिए', wrong: 'यह नंबर नहीं है', shut: 'इस फ़ोन के पास चाबी नहीं है। डिब्बे का घुंडी एक सेकंड दबाए रखें और कोड स्कैन करें।', look: 'नमूना दुकान देखें', day: 'आज', goods: 'सामान', book: 'खाता बही', back: 'डिब्बे के पीछे', cash: 'नकद', phone: 'फ़ोन', owed: 'खाता', given: 'मोलभाव में छोड़ा', price: 'दाम', stock: 'बचा हुआ', floor: 'इससे कम नहीं', paid: 'वापस दिए', remind: 'याद दिलाएँ', gone: 'हटाएँ', fresh: 'नया सामान', name: 'दुकान का नाम', speaks: 'बोलता है', bargains: 'ख़ुद मोलभाव करता है', chats: 'गपशप करता है', waits: 'बिल से पहले 3 सेकंड रुकता है', tie: 'फ़ोन जोड़ें', counter: 'काउंटर पर रखें', own: 'अपनी दुकान खोलें', open: 'खोलें', save: 'ठीक है', hint: '"टमाटर 45" बोलिए', parts: ['कान', 'समझ', 'आवाज़', 'याद'], letter: (n, shop, sum) => `${n} जी, ${shop} में आपका खाता ₹${sum} है। जब हो सके दे दीजिए। धन्यवाद।` },
  ta: { trial: 'இது இன்னும் சோதனை. உங்க கணக்கை தனியாவும் எழுதி வைங்க.', paint: 'உங்கள் கடை பெயர்', kinds: ['காய்கறி', 'மளிகை', 'வேறு ஏதாவது'], scan: 'உங்க QR-ஐ ஸ்கேன் செய்க', keep: 'உங்க கடை நம்பர்', lost: 'ஃபோன் தொலைஞ்சா இதுதான் சாவி. பெட்டி இதைக் காகிதத்திலும் குடுத்திருக்கு.', knock: 'இன்னொரு ஃபோன் உள்ளே வர கேக்குது', let: 'வரட்டும்', no: 'வேண்டாம்', ask: 'உரிமையாளர் ஃபோனில் சரி சொல்லணும்', phone_lost: 'அந்த ஃபோன் தொலைஞ்சுதா? கடை நம்பர் எழுதுங்க', wrong: 'இந்த நம்பர் இல்ல', shut: 'இந்த ஃபோனில் சாவி இல்ல. பெட்டியின் குமிழை ஒரு நொடி அழுத்திப் பிடிச்சு, கோடை ஸ்கேன் செய்க.', look: 'மாதிரிக் கடை பார்க்க', day: 'இன்று', goods: 'சரக்கு', book: 'கணக்குப் புத்தகம்', back: 'பெட்டியின் பின்பக்கம்', cash: 'ரொக்கம்', phone: 'ஃபோன்', owed: 'கணக்கு', given: 'பேரத்தில் குறைத்தது', price: 'விலை', stock: 'இருப்பு', floor: 'இதுக்குக் கீழே வேண்டாம்', paid: 'திருப்பித் தந்தது', remind: 'நினைவூட்டு', gone: 'எடுத்துவிடு', fresh: 'புதுச் சரக்கு', name: 'கடையின் பெயர்', speaks: 'பேசும்', bargains: 'தானே பேரம் பேசும்', chats: 'பேச்சு கொடுக்கும்', waits: 'பில்லுக்கு முன் 3 நொடி நிற்கும்', tie: 'ஃபோனை இணைக்க', counter: 'கவுண்டரில் வைக்க', own: 'உங்கள் சொந்தக் கடை', open: 'திறக்க', save: 'சரி', hint: '"தக்காளி 45" என்று சொல்லுங்க', parts: ['காது', 'புத்தி', 'குரல்', 'நினைவு'], letter: (n, shop, sum) => `${n}, ${shop} கடையில் உங்கள் கணக்கு ₹${sum}. முடியும்போது கொடுங்க. நன்றி.` },
  kn: { trial: 'ಇದು ಇನ್ನೂ ಪ್ರಯೋಗ. ನಿಮ್ಮ ಲೆಕ್ಕವನ್ನು ಬೇರೆಯಾಗಿಯೂ ಬರೆದಿಡಿ.', paint: 'ನಿಮ್ಮ ಅಂಗಡಿ ಹೆಸರು', kinds: ['ತರಕಾರಿ', 'ಕಿರಾಣಿ', 'ಬೇರೆ ಏನಾದರೂ'], scan: 'ನಿಮ್ಮ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', keep: 'ನಿಮ್ಮ ಅಂಗಡಿ ನಂಬರ್', lost: 'ಫೋನ್ ಕಳೆದರೆ ಇದೇ ಬೀಗದ ಕೈ. ಪೆಟ್ಟಿಗೆ ಇದನ್ನು ಕಾಗದದ ಮೇಲೂ ಕೊಟ್ಟಿದೆ.', knock: 'ಇನ್ನೊಂದು ಫೋನ್ ಒಳಗೆ ಬರಬೇಕಂತೆ', let: 'ಬರಲಿ', no: 'ಬೇಡ', ask: 'ಮಾಲೀಕರ ಫೋನ್‌ನಲ್ಲಿ ಸರಿ ಅನ್ನಬೇಕು', phone_lost: 'ಆ ಫೋನ್ ಕಳೆದಿದೆಯಾ? ಅಂಗಡಿ ನಂಬರ್ ಬರೆಯಿರಿ', wrong: 'ಈ ನಂಬರ್ ಅಲ್ಲ', shut: 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಬೀಗದ ಕೈ ಇಲ್ಲ. ಪೆಟ್ಟಿಗೆಯ ಗುಂಡಿಯನ್ನು ಒಂದು ಸೆಕೆಂಡ್ ಒತ್ತಿ ಹಿಡಿದು, ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.', look: 'ಮಾದರಿ ಅಂಗಡಿ ನೋಡಿ', day: 'ಇವತ್ತು', goods: 'ಸಾಮಾನು', book: 'ಖಾತೆ ಪುಸ್ತಕ', back: 'ಪೆಟ್ಟಿಗೆ ಹಿಂದೆ', cash: 'ನಗದು', phone: 'ಫೋನ್', owed: 'ಖಾತೆ', given: 'ಚೌಕಾಸಿಯಲ್ಲಿ ಕಡಿಮೆ ಮಾಡಿದ್ದು', price: 'ಬೆಲೆ', stock: 'ದಾಸ್ತಾನು', floor: 'ಇದಕ್ಕಿಂತ ಕಡಿಮೆ ಬೇಡ', paid: 'ವಾಪಸ್ ಕೊಟ್ಟರು', remind: 'ನೆನಪಿಸಿ', gone: 'ತೆಗೆಯಿರಿ', fresh: 'ಹೊಸ ಸಾಮಾನು', name: 'ಅಂಗಡಿ ಹೆಸರು', speaks: 'ಮಾತಾಡುತ್ತದೆ', bargains: 'ತಾನೇ ಚೌಕಾಸಿ ಮಾಡುತ್ತದೆ', chats: 'ಹರಟೆ ಹೊಡೆಯುತ್ತದೆ', waits: 'ಬಿಲ್‌ಗೆ ಮೊದಲು 3 ಸೆಕೆಂಡ್ ಕಾಯುತ್ತದೆ', tie: 'ಫೋನ್ ಜೋಡಿಸಿ', counter: 'ಕೌಂಟರ್ ಮೇಲೆ ಇಡಿ', own: 'ನಿಮ್ಮ ಸ್ವಂತ ಅಂಗಡಿ ತೆರೆಯಿರಿ', open: 'ತೆರೆಯಿರಿ', save: 'ಸರಿ', hint: '"ಟೊಮೆಟೊ 45" ಅಂತ ಹೇಳಿ', parts: ['ಕಿವಿ', 'ಬುದ್ಧಿ', 'ಧ್ವನಿ', 'ನೆನಪು'], letter: (n, shop, sum) => `${n} ಅವರೇ, ${shop}ನಲ್ಲಿ ನಿಮ್ಮ ಖಾತೆ ₹${sum}. ಆದಾಗ ಕೊಡಿ. ಧನ್ಯವಾದ.` },
  en: { trial: 'This is still a trial. Please keep your own accounts as well.', paint: 'Name of your shop', kinds: ['Vegetables', 'Kirana', 'Something else'], scan: 'Scan your QR code', keep: 'The number of your shop', lost: 'If the phone is lost, this is the key. The box has printed it for you as well.', knock: 'Another phone wants to come in', let: 'Let it in', no: 'No', ask: 'Please say yes on the owner\'s phone', phone_lost: 'Is that phone lost? Type the number of the shop', wrong: 'Not this number', shut: 'This phone has no key. Hold the knob of the box for a second and scan the code.', look: 'Look at a sample shop', day: 'Today', goods: 'Goods', book: 'Account book', back: 'Back of the box', cash: 'cash', phone: 'phone', owed: 'account', given: 'Given away in bargaining', price: 'Price', stock: 'Stock', floor: 'Never below', paid: 'Paid back', remind: 'Remind', gone: 'Take away', fresh: 'Something new', name: 'Name of the shop', speaks: 'Speaks', bargains: 'Bargains by itself', chats: 'Chats with customers', waits: 'Waits 3 seconds before a bill', tie: 'Connect the phone', counter: 'Put it on the counter', own: 'Open your own shop', open: 'Open', save: 'Done', hint: 'Say "tomato 45"', parts: ['Ear', 'Mind', 'Voice', 'Memory'], letter: (n, shop, sum) => `Dear ${n}, your account at ${shop} stands at ₹${sum}. Please pay when you can. Thank you.` },
};
const LETTERS = [['te', 'తెలుగు', 'తె'], ['hi', 'हिंदी', 'हि'], ['ta', 'தமிழ்', 'த'], ['kn', 'ಕನ್ನಡ', 'ಕ'], ['en', 'English', 'En']];
const $ = (s) => document.querySelector(s), sheet = $('.sheet'), dialog = $('dialog'), words = $('.words'), input = $('footer input'), voice = new Voice(), rupees = (n) => Number(n).toLocaleString('en-IN');
const el = (tag, className = '', ...inside) => { const e = document.createElement(tag); if (className) e.className = className; e.append(...inside.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
const tap = (e, what) => { e.addEventListener('click', what); return e; }, press = (...facts) => line.send({ t: 'press', by: 'owner', facts }), small = (sum) => [el('small', '', '₹'), rupees(sum)];
const steady = (text) => { let h = 7; for (const c of text) h = (h * 31 + c.codePointAt(0)) % 997; return h / 997 - 0.5; }; // every slate hangs a little crooked, but always in the same way
let books = null, W = WORDS.te, prices = new Map(), told = null, saying = '', quiet = 0;

// ---------- the four places ----------
function draw() {
  const { day: { bills }, goods, book, language } = books, first = !prices.size; W = WORDS[language]; document.documentElement.lang = language; $('.sign h1').textContent = books.name; if (!books.sample && !shutter.classList.contains('up')) mark('closed', false); input.placeholder = W.hint;
  for (const [s, k] of [['.day', 'day'], ['.goods', 'goods'], ['.book', 'book'], ['.back', 'back']]) $(`${s} h2`).textContent = W[k];

  const sum = (list) => list.reduce((a, b) => a + b.total, 0), most = Math.max(100, ...bills.map((b) => b.total)), given = Math.round(bills.flatMap((b) => b.lines).reduce((a, l) => a + Math.max(0, l.first - l.price) * l.qty, 0) + bills.reduce((a, b) => a + b.off, 0));
  $('.day .sum').replaceChildren(...small(sum(bills))); $('.ways').replaceChildren(...['cash', 'phone', 'book'].map((how) => { const e = el('span', '', `${{ cash: W.cash, phone: W.phone, book: W.owed }[how]} ${rupees(sum(bills.filter((b) => b.how === how)))}`); e.dataset.how = how; return e; }));
  const wire = $('.wire'), old = wire.children.length; for (const b of bills.slice(old)) { const s = tap(el('button', 'slip', rupees(b.total)), () => bill(b)); s.dataset.how = b.how; s.style.setProperty('--h', 40 + 130 * Math.sqrt(b.total / most)); s.style.setProperty('--turn', `${steady(`${b.no}${b.total}`) * 5}deg`); wire.append(s); } if (bills.length < old) wire.replaceChildren(); if (bills.length !== old) wire.scrollLeft = 1e6; wire.hidden = !bills.length;
  $('.given').hidden = !given; $('.given').replaceChildren(W.given, ' ', el('b', '', `₹${rupees(given)}`));

  $('.tags').replaceChildren(...goods.map((g) => { const few = g.unit === 'kg' ? 5 : 6, was = prices.get(g.id), now = `${g.price} ${g.stock}`; prices.set(g.id, now); const e = tap(el('button', `tag ${g.stock <= 0 ? 'out' : g.stock < few ? 'low' : ''} ${!first && was !== now ? 'fresh' : ''}`, el('span', nameOf(g, language).length > 8 ? 'long' : '', nameOf(g, language)), el('b', '', small(g.price)), el('i', '', amountOf(g.stock, g.unit, language))), () => slate(g)); e.style.setProperty('--turn', `${steady(g.id) * 3.2}deg`); return e; }), tap(el('button', 'tag new', '+'), fresh));
  $('.book ol').replaceChildren(...Object.entries(book).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([name, n]) => el('li', '', tap(el('button', '', el('span', '', inLetters(name, language)), el('b', '', `₹${rupees(n)}`)), () => person(name, n)))));
  if (!document.activeElement?.matches('.plate input')) $('.plate').replaceChildren(...settings());
}

function settings() {
  const { settings: s, health } = books, field = (label, value, save) => { const i = el('input'); i.type = 'text'; i.value = value; i.addEventListener('change', () => save(i)); return el('label', '', el('span', '', label), i); };
  const set = (value) => press({ do: 'settings', value }), turn = (label, on, value) => tap(el('button', `switch ${on ? 'on' : ''}`, label, el('i')), (e) => { e.currentTarget.classList.toggle('on'); set(value); });
  return [
    field(W.name, books.name, (i) => i.value.trim() && set({ name: i.value.trim() })), field('UPI', books.upi, (i) => (/^$|^[\w.-]{2,}@[a-z][\w.-]+$/i.test(i.value.trim()) ? set({ upi: i.value.trim() }) : i.focus())),
    turn(W.speaks, s.voice, { voice: !s.voice }), turn(W.bargains, s.answers === 'always', { answers: s.answers === 'always' ? 'never' : 'always' }), turn(W.chats, s.chat !== false, { chat: s.chat === false }), turn(W.waits, s.check === 'moment', { check: s.check === 'moment' ? 'none' : 'moment' }),
    el('div', 'tongues', ...LETTERS.map(([l, name]) => tap(el('button', l === books.language ? 'now' : '', name), () => set({ language: l })))),
    el('div', 'lights', ...['ear', 'mind', 'voice', 'disk'].map((p, i) => el('span', health[p] ?? 'off', el('i'), W.parts[i]))),
    books.sample ? tap(el('button', 'do', W.own), () => { close(); scrollTo({ top: 0, behavior: 'smooth' }); board.focus(); }) : tap(el('button', 'do', W.counter), () => line.send({ t: 'door' })), tap(el('button', 'do quiet', W.tie), () => line.send({ t: 'pair' })),
  ];
}

// ---------- a sheet of paper for one thing ----------
const show = (...all) => { sheet.replaceChildren(...all); if (!dialog.open) dialog.showModal(); }, done = (...facts) => { if (facts.length) press(...facts); dialog.close(); };
const more = (label, value, by, save) => { const i = el('input'); i.type = 'number'; i.inputMode = 'decimal'; i.min = 0; i.value = value; const step = (d) => { i.value = Math.max(0, Math.round((Number(i.value) + d) * 100) / 100); save(Number(i.value)); }; i.addEventListener('input', () => save(Number(i.value) || 0)); return el('div', 'more', label, tap(el('button', '', '−'), () => step(-by)), i, tap(el('button', '', '+'), () => step(by))); };
function slate(g) {
  const now = { ...g }, facts = () => [...(now.price !== g.price ? [{ do: 'tag', good: g.id, rupees: now.price }] : []), ...(now.floor !== g.floor ? [{ do: 'floor', good: g.id, rupees: now.floor }] : []), ...(now.stock !== g.stock ? [{ do: 'out', good: g.id }, { do: 'stock', good: g.id, qty: now.stock }] : [])];
  show(el('h3', '', nameOf(g, books.language)), more(W.price, g.price, 1, (n) => { now.price = n; }), more(W.stock, g.stock, g.unit === 'kg' ? 1 : 6, (n) => { now.stock = n; }), more(W.floor, g.floor, 1, (n) => { now.floor = n; }), tap(el('button', 'do', W.save), () => done(...facts())), tap(el('button', 'away', W.gone), () => done({ do: 'gone', id: g.id })));
}
function fresh() { const name = el('input'); name.type = 'text'; let price = 0, qty = 0; show(el('h3', '', W.fresh), name, more(W.price, 0, 5, (n) => { price = n; }), more(W.stock, 0, 5, (n) => { qty = n; }), tap(el('button', 'do', W.save), () => (name.value.trim() ? done({ do: 'new', name: name.value.trim(), qty, unit: 'kg', ...(price && { rupees: price }) }) : name.focus()))); name.focus(); }
function person(name, owes) {
  const called = inLetters(name, books.language); let back = owes; const letter = `https://wa.me/?text=${encodeURIComponent(W.letter(called, books.name, rupees(owes)) + (books.upi ? ` UPI: ${books.upi}` : ''))}`, a = el('a', 'do quiet', W.remind); Object.assign(a, { href: letter, target: '_blank', rel: 'noreferrer' }); a.style.background = '#13213b12'; // opens WhatsApp with the words; the owner chooses who gets them, and sends them
  show(el('h3', '', called), el('p', 'all', el('span', '', ''), `₹${rupees(owes)}`), more(W.paid, owes, 10, (n) => { back = n; }), tap(el('button', 'do', W.save), () => (back > 0 ? done({ do: 'back', name, rupees: Math.min(back, owes) }) : done())), a);
}
function bill(b) {
  const l = books.language; show(el('h3', '', new Date(b.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })), ...b.lines.map((x, i) => el('div', 'line', el('b', '', nameOf(x, l)), el('b', '', `₹${rupees(x.amount)}`), el('em', '', `${amountOf(x.qty, x.unit, l)} × `, x.first !== x.price && el('s', '', String(x.first)), String(x.price)), el('span'), ...x.said.filter((t) => !b.lines[i + 1]?.said.includes(t)).map((t) => el('q', '', t)))), // one sentence, three things: it stands under the last of them
    el('p', 'all', el('span', '', b.how === 'book' ? inLetters(b.name, l) : { cash: W.cash, phone: W.phone }[b.how]), `₹${rupees(b.total)}`));
}
/**
 * A box finds its owner. The shop is still closed: one paints its name on the board, says what is sold here and where the
 * money goes, and then the shutter goes up.
 */
const shutter = $('.shutter'), board = $('.sign input'); let kind = 'vegetables';
function close(on = true) {
  mark('closed', on); shutter.classList.remove('up'); if (!on) return;
  const upi = el('input'), go = tap(el('button', 'do', W.open), () => { if (!board.value.trim()) { board.focus(); return; } line.send({ t: 'claim', name: board.value.trim(), upi: UPI.test(upi.value.trim()) ? upi.value.trim() : '', language: document.documentElement.lang, kind }); });
  Object.assign(upi, { type: 'text', placeholder: 'UPI: name@bank', autocapitalize: 'off', spellcheck: false }); board.placeholder = W.paint; board.value = '';
  const kinds = el('div', 'kinds', ...['vegetables', 'kirana', 'empty'].map((k, i) => tap(el('button', k === kind ? 'now' : '', W.kinds[i]), (e) => { kind = k; for (const b of kinds.children) b.classList.toggle('now', b === e.currentTarget); })));
  const tongues = el('div', 'tongues', ...LETTERS.map(([l, , letter]) => tap(el('button', l === document.documentElement.lang ? 'now' : '', letter), () => { const { value } = board; W = WORDS[l]; document.documentElement.lang = l; close(); board.value = value; })));
  shutter.replaceChildren(tongues, kinds, el('div', 'pay', upi, 'BarcodeDetector' in globalThis && tap(el('button', 'eye', W.scan), () => look(upi))), go, el('p', 'trial', W.trial), tap(el('button', 'later', W.look), () => close(false)));
}
const UPI = /^[\w.-]{2,}@[a-z][\w.-]+$/i;
/** The code that stands on the counter already, from any payment app: whoever has it does not need to know the address by heart. */
async function look(into) {
  const film = el('video'); let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { into.focus(); return; }
  Object.assign(film, { srcObject: stream, muted: true, playsInline: true }); show(film); film.play(); const eye = new BarcodeDetector({ formats: ['qr_code'] });
  while (dialog.open && film.isConnected) { for (const { rawValue } of await eye.detect(film).catch(() => [])) { const pay = URL.parse(rawValue), id = pay?.protocol === 'upi:' && pay.searchParams.get('pa'); if (id && UPI.test(id)) { into.value = id; if (!board.value.trim()) board.value = pay.searchParams.get('pn') ?? ''; dialog.close(); } } await new Promise((r) => { setTimeout(r, 150); }); }
  for (const track of stream.getTracks()) track.stop();
}
/** The shop is open under its own name. */
function opened(number) { mark('opening', true); shutter.classList.add('up'); setTimeout(() => { mark('opening', false); close(false); show(el('h3', '', W.keep), el('p', 'number', `${number.slice(0, 4)} ${number.slice(4)}`), el('p', '', W.lost), tap(el('button', 'do', W.save), () => dialog.close())); }, 1500); }
function knocked(pass) { show(el('h3', '', W.knock), tap(el('button', 'do', W.let), () => { line.send({ t: 'allow', pass, key: line.shop.key }); dialog.close(); }), tap(el('button', 'away', W.no), () => dialog.close())); }
/** This phone stands in front of the door. */
function outside(why) {
  mark('outside', true); if (why === 'shut') { show(el('h3', '', W.shut)); return; } const number = el('input'); Object.assign(number, { type: 'text', inputMode: 'numeric', maxLength: 9, placeholder: '0000 0000' });
  number.addEventListener('input', () => { const n = number.value.replace(/\D/g, ''); if (n.length === 8) line.prove(n); }); if (why === 'wrong_number' && dialog.open) { $('.sheet .away')?.remove(); sheet.append(el('p', 'away', W.wrong)); $('.sheet input').value = ''; return; }
  show(el('h3', '', W.ask), el('label', '', el('span', '', W.phone_lost), number));
}
const code = (text) => { const rows = qr(text), n = rows.length, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`); svg.innerHTML = `<path d="${qrPath(rows)}" fill="#0b1424" shape-rendering="crispEdges"/>`; return svg; };
$('.close').addEventListener('click', () => dialog.close()); dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

// ---------- the line, and the owner's voice ----------
const mark = (name, on) => document.body.classList.toggle(name, on), write = (text, mine = false) => { words.textContent = text; words.classList.toggle('mine', mine); }, silent = () => { clearTimeout(quiet); saying = ''; mic.finder?.strict(false); };
const scanned = location.hash.length > 1; adopt('beram-owner');
const line = new Line({
  books: (m) => { const first = !books; books = m.books; mark('outside', false); draw(); if (first && books.sample && scanned) close(); },
  shop: ({ number }) => { if (dialog.open && document.body.classList.contains('outside')) dialog.close(); if (number) opened(number); }, knock: ({ pass }) => knocked(pass), ready: () => { mark('lost', false); if (mic.open) line.send({ t: 'listen' }); }, away: () => mark('lost', true),
  words: ({ text, pace }) => { mic.finder?.pace(pace); if (saying) { voice.stop(); line.send({ t: 'quiet' }); silent(); } write(text); }, heard: ({ text }) => { if (text) write(text); }, meant: () => mic.finder?.meant(),
  say: ({ text, rate }) => { write(text, true); clearTimeout(told); told = setTimeout(() => { if (!mic.open) write(''); }, 6000); if (!rate) return; saying = text; mic.finder?.strict(true); voice.begin(rate); },
  sound: (bytes) => { if (saying) voice.add(bytes); }, said: () => { clearTimeout(quiet); quiet = setTimeout(silent, voice.left + 200); },
  door: ({ url, key }) => { const { shop } = line, link = `${url}/#${shop.id}.${key ?? shop.key}`; show(el('h3', '', W.counter), code(link), el('code', '', link)); },
  paired: ({ key }) => show(el('h3', '', W.tie), el('code', '', 'POST /money'), el('code', '', `Authorization: Bearer ${key}`)),
  trouble: ({ why }) => { if (['ask_owner', 'wrong_number', 'shut'].includes(why)) outside(why); else if (why === 'not_here') show(el('h3', '', W.own), el('code', '', 'npm start')); else if (why === 'no_key') mark('mute', true); console.warn('Beram:', why); },
}, { owner: true });
line.language = (navigator.language ?? 'te').slice(0, 2); if (!books && WORDS[line.language]) { W = WORDS[line.language]; document.documentElement.lang = line.language; }
const mic = new Mic({ start: (sound) => { line.send({ t: 'talk' }); line.sound(sound); }, more: (sound) => line.sound(sound), end: () => line.send({ t: 'over', by: 'owner' }), noise: () => line.send({ t: 'noise' }), gone: () => mark('on', false), away: () => mark('on', false), back: () => { mark('on', true); line.send({ t: 'listen' }); } });
$('.knob').addEventListener('click', async () => { if (mic.wanted) { mic.stop(); mark('on', false); write(''); return; } try { await mic.start(); line.send({ t: 'listen' }); mark('on', true); write(W.hint, true); } catch { input.focus(); } });
$('footer form').addEventListener('submit', (e) => { e.preventDefault(); const text = input.value.trim(); if (text) line.send({ t: 'text', by: 'owner', text }); input.value = ''; });
