// "Some tomatoes, please." A wish without an amount: Beram must ask how much, and never put a kilo of its own on the bill.
// The owner of the first shop said it at the box, a kilo appeared, and he asked for ten thousand sentences like it. Here
// they are, in eleven languages: put together from what people say before, after and instead of an amount.
//
//   node sim/vague.js [how many of each language] [show, 0 for nothing] [te,hi,…]

import { readFileSync, writeSync } from 'node:fs';
import { answer } from '../core/answer.js';
import { say } from '../core/say.js';
import { apply, openShop, strict, understand } from '../core/shop.js';
import { dice } from './people.js';

/** some: words for no amount. call: how one begins. wish: {s} some, {g} the product. bare: a wish with nothing at all. both: {g} some of this, {h} and of that. left: {g} some, {a} {h}: an amount of something else. two: "two kilos" and what it means. then: answers to the question. more: what is no answer yet. */
export const SAY = {
  te: { some: ['కొన్ని', 'కొంచెం', 'కాస్త', 'కొద్దిగా', 'కాసిన్ని'], call: ['', 'అన్నా, ', 'అమ్మా, ', 'బాబూ, ', 'ఏమండీ, '], wish: ['{s} {g} ఇవ్వండి', '{s} {g} కావాలి', 'నాకు {s} {g} కావాలి', '{s} {g} వెయ్యండి', '{g} {s} ఇవ్వు', '{s} {g}', '{g} {s} కావాలి'], bare: ['{g} ఇవ్వండి', '{g} కావాలి', 'నాకు {g} కావాలి'], both: ['{s} {g}, {s} {h} ఇవ్వండి'], left: ['{s} {g}, {a} {h} ఇవ్వండి'], two: 'రెండు కిలోల', then: [['రెండు కిలోలు', 2], ['అర కిలో', 0.5], ['ఒక కిలో చాలు', 1], ['మూడు', 3]], more: ['సరే', 'సరే ఇవ్వండి'] },
  hi: { some: ['थोड़े', 'कुछ', 'थोड़ी', 'थोड़ा', 'ज़रा'], call: ['', 'भैया, ', 'भाई साहब, ', 'दीदी, ', 'सुनिए, '], wish: ['{s} {g} दे दो', '{s} {g} चाहिए', 'मुझे {s} {g} चाहिए', '{s} {g} दीजिए', '{g} {s} देना', '{s} {g}', '{s} {g} दे दीजिए'], bare: ['{g} दीजिए', '{g} चाहिए', 'मुझे {g} चाहिए'], both: ['{s} {g}, {s} {h} दीजिए'], left: ['{s} {g}, {a} {h} दीजिए'], two: 'दो किलो', then: [['दो किलो', 2], ['आधा किलो', 0.5], ['एक किलो', 1], ['तीन', 3]], more: ['ठीक है', 'हाँ दे दो'] },
  ta: { some: ['கொஞ்சம்', 'சில', 'கொஞ்சூண்டு'], call: ['', 'அண்ணா, ', 'அக்கா, ', 'ஐயா, ', 'தம்பி, '], wish: ['{s} {g} குடுங்க', '{s} {g} வேணும்', 'எனக்கு {s} {g} வேணும்', '{s} {g} போடுங்க', '{g} {s} குடுங்க', '{s} {g}', '{g} {s} வேணும்'], bare: ['{g} குடுங்க', '{g} வேணும்', 'எனக்கு {g} வேணும்'], both: ['{s} {g}, {s} {h} குடுங்க'], left: ['{s} {g}, {a} {h} குடுங்க'], two: 'ரெண்டு கிலோ', then: [['ரெண்டு கிலோ', 2], ['அரை கிலோ', 0.5], ['ஒரு கிலோ போதும்', 1], ['மூணு', 3]], more: ['சரி', 'சரி குடுங்க'] },
  kn: { some: ['ಸ್ವಲ್ಪ', 'ಒಂದಿಷ್ಟು', 'ಕೆಲವು'], call: ['', 'ಅಣ್ಣಾ, ', 'ಅಮ್ಮಾ, ', 'ಸರ್, ', 'ರೀ, '], wish: ['{s} {g} ಕೊಡಿ', '{s} {g} ಬೇಕು', 'ನನಗೆ {s} {g} ಬೇಕು', '{s} {g} ಹಾಕಿ', '{g} {s} ಕೊಡಿ', '{s} {g}', '{g} {s} ಬೇಕು'], bare: ['{g} ಕೊಡಿ', '{g} ಬೇಕು', 'ನನಗೆ {g} ಬೇಕು'], both: ['{s} {g}, {s} {h} ಕೊಡಿ'], left: ['{s} {g}, {a} {h} ಕೊಡಿ'], two: 'ಎರಡು ಕೆಜಿ', then: [['ಎರಡು ಕೆಜಿ', 2], ['ಅರ್ಧ ಕೆಜಿ', 0.5], ['ಒಂದು ಕೆಜಿ ಸಾಕು', 1], ['ಮೂರು', 3]], more: ['ಸರಿ', 'ಸರಿ ಕೊಡಿ'] },
  ml: { some: ['കുറച്ച്', 'കുറച്ചു', 'അല്പം'], call: ['', 'ചേട്ടാ, ', 'ചേച്ചി, ', 'സാർ, ', 'മോനേ, '], wish: ['{s} {g} തരൂ', '{s} {g} വേണം', 'എനിക്ക് {s} {g} വേണം', '{s} {g} എടുക്കൂ', '{g} {s} തരൂ', '{s} {g}', '{g} {s} വേണം'], bare: ['{g} തരൂ', '{g} വേണം', 'എനിക്ക് {g} വേണം'], both: ['{s} {g}, {s} {h} തരൂ'], left: ['{s} {g}, {a} {h} തരൂ'], two: 'രണ്ട് കിലോ', then: [['രണ്ട് കിലോ', 2], ['അര കിലോ', 0.5], ['ഒരു കിലോ മതി', 1], ['മൂന്ന്', 3]], more: ['ശരി', 'ശരി തരൂ'] },
  mr: { some: ['थोडे', 'थोडी', 'थोडेसे', 'काही', 'जरा'], call: ['', 'दादा, ', 'ताई, ', 'काका, ', 'अहो, '], wish: ['{s} {g} द्या', '{s} {g} हवे', 'मला {s} {g} हवे', '{s} {g} पाहिजे', '{g} {s} द्या', '{s} {g}', '{g} {s} पाहिजे'], bare: ['{g} द्या', '{g} पाहिजे', 'मला {g} हवे'], both: ['{s} {g}, {s} {h} द्या'], left: ['{s} {g}, {a} {h} द्या'], two: 'दोन किलो', then: [['दोन किलो', 2], ['अर्धा किलो', 0.5], ['एक किलो', 1], ['तीन', 3]], more: ['ठीक आहे', 'बरं द्या'] },
  gu: { some: ['થોડા', 'થોડી', 'થોડાક', 'જરા'], call: ['', 'ભાઈ, ', 'બેન, ', 'કાકા, ', 'સાંભળો, '], wish: ['{s} {g} આપો', '{s} {g} જોઈએ', 'મને {s} {g} જોઈએ', '{s} {g} આપજો', '{g} {s} આપો', '{s} {g}', '{g} {s} જોઈએ'], bare: ['{g} આપો', '{g} જોઈએ', 'મને {g} જોઈએ'], both: ['{s} {g}, {s} {h} આપો'], left: ['{s} {g}, {a} {h} આપો'], two: 'બે કિલો', then: [['બે કિલો', 2], ['અડધો કિલો', 0.5], ['એક કિલો', 1], ['ત્રણ', 3]], more: ['સારું', 'સારું આપો'] },
  bn: { some: ['কিছু', 'একটু', 'অল্প', 'খানিকটা'], call: ['', 'দাদা, ', 'দিদি, ', 'ভাই, ', 'শুনুন, '], wish: ['{s} {g} দিন', '{s} {g} চাই', 'আমার {s} {g} চাই', '{s} {g} দেবেন', '{g} {s} দিন', '{s} {g}', '{s} {g} লাগবে'], bare: ['{g} দিন', '{g} চাই', 'আমার {g} লাগবে'], both: ['{s} {g}, {s} {h} দিন'], left: ['{s} {g}, {a} {h} দিন'], two: 'দুই কেজি', then: [['দুই কেজি', 2], ['আধ কেজি', 0.5], ['এক কেজি', 1], ['তিন', 3]], more: ['ঠিক আছে', 'আচ্ছা দিন'] },
  pa: { some: ['ਥੋੜ੍ਹੇ', 'ਥੋੜ੍ਹੀ', 'ਕੁਝ', 'ਥੋੜੇ', 'ਜ਼ਰਾ'], call: ['', 'ਭਾਜੀ, ', 'ਵੀਰ ਜੀ, ', 'ਭੈਣ ਜੀ, ', 'ਸੁਣੋ, '], wish: ['{s} {g} ਦਿਓ', '{s} {g} ਚਾਹੀਦੇ', 'ਮੈਨੂੰ {s} {g} ਚਾਹੀਦੇ', '{s} {g} ਦੇ ਦਿਓ', '{g} {s} ਦਿਓ', '{s} {g}', '{s} {g} ਦੇਣਾ'], bare: ['{g} ਦਿਓ', '{g} ਚਾਹੀਦੇ', 'ਮੈਨੂੰ {g} ਚਾਹੀਦੇ'], both: ['{s} {g}, {s} {h} ਦਿਓ'], left: ['{s} {g}, {a} {h} ਦਿਓ'], two: 'ਦੋ ਕਿਲੋ', then: [['ਦੋ ਕਿਲੋ', 2], ['ਅੱਧਾ ਕਿਲੋ', 0.5], ['ਇੱਕ ਕਿਲੋ', 1], ['ਤਿੰਨ', 3]], more: ['ਠੀਕ ਹੈ', 'ਠੀਕ ਹੈ ਦਿਓ'] },
  od: { some: ['କିଛି', 'ଟିକେ', 'ଅଳ୍ପ', 'ଟିକିଏ'], call: ['', 'ଭାଇ, ', 'ଦିଦି, ', 'ଆଜ୍ଞା, ', 'ଶୁଣନ୍ତୁ, '], wish: ['{s} {g} ଦିଅ', '{s} {g} ଦରକାର', 'ମୋର {s} {g} ଦରକାର', '{s} {g} ଦିଅନ୍ତୁ', '{g} {s} ଦିଅ', '{s} {g}', '{g} {s} ଦରକାର'], bare: ['{g} ଦିଅ', '{g} ଦରକାର', 'ମୋର {g} ଦରକାର'], both: ['{s} {g}, {s} {h} ଦିଅ'], left: ['{s} {g}, {a} {h} ଦିଅ'], two: 'ଦୁଇ କିଲୋ', then: [['ଦୁଇ କିଲୋ', 2], ['ଅଧା କିଲୋ', 0.5], ['ଗୋଟେ କିଲୋ', 1], ['ତିନି', 3]], more: ['ଠିକ୍ ଅଛି', 'ହଉ ଦିଅ'] },
  en: { some: ['some', 'a few', 'a little', 'a bit of', 'a lot of'], call: ['', 'brother, ', 'sir, ', 'hello, ', 'please, '], wish: ['give me {s} {g}', 'I want {s} {g}', 'I need {s} {g}', '{s} {g} please', '{s} {g}', 'can I have {s} {g}', 'I would like {s} {g}'], bare: ['give me {g}', 'I want {g}', 'I need {g}'], both: ['give me {s} {g} and {s} {h}'], left: ['give me {s} {g} and {a} {h}'], two: 'two kilos of', then: [['two kilos', 2], ['half a kilo', 0.5], ['one kilo is enough', 1], ['three', 3]], more: ['okay', 'okay give me'] },
};
const shopOf = (kind) => JSON.parse(readFileSync(new URL(`../shops/${kind}.json`, import.meta.url), 'utf8')), SHOPS = ['vegetables', 'kirana'].map(shopOf);

/** Every sentence that can be put together, each one once. -> [{ language, shop, kind, said: [..], good, other }] */
export function* sentences(language) {
  const w = SAY[language], fill = (t, x) => t.replace(/\{(\w)\}/g, (_, k) => x[k]);
  for (const shop of SHOPS) {
    const goods = shop.goods.filter((g) => g.names[language] && g.stock > 0), weighed = goods.filter((g) => ['kg', 'litre'].includes(g.unit));
    for (const [i, g] of goods.entries()) {
      const name = g.names[language], loose = weighed.includes(g), h = weighed.filter((x) => x !== g)[i % (weighed.length - 1)];
      for (const call of w.call) {
        for (const s of w.some) for (const t of w.wish) yield { language, shop, kind: 'some', said: call + fill(t, { s, g: name }), good: g.id };
        if (loose) for (const t of w.bare) yield { language, shop, kind: 'nothing said', said: call + fill(t, { g: name }), good: g.id };
        if (loose && h) for (const s of w.some) { for (const t of w.both) yield { language, shop, kind: 'two wishes', said: call + fill(t, { s, g: name, h: h.names[language] }), good: g.id, other: h.id }; if (h.unit === 'kg') for (const t of w.left) yield { language, shop, kind: 'one of two', said: call + fill(t, { s, g: name, h: h.names[language], a: w.two }), good: g.id, other: h.id, amount: 2 }; }
      }
    }
  }
}
/** One customer: the sentence, Beram's question, "all right" (which is no amount), then a real one. -> null, or what went wrong */
export function serve(x, turn = 0) {
  const w = SAY[x.language]; let shop = openShop({ ...x.shop, name: 'S', language: x.language, upi: 's@upi', date: '2026-12-26' }), n = 0; const lines = () => shop.bill.lines.map((l) => `${l.good} ${l.qty}`).join(', ');
  const talk = (text) => { const heard = understand(shop, text), facts = strict(shop, heard.facts), before = shop, entry = { n: ++n, at: n, by: null, facts }; shop = apply(shop, entry); const a = answer(before, shop, entry); if (a?.facts.length) shop = apply(shop, { n: ++n, at: n, by: 'beram', facts: a.facts }); return { act: a?.plan?.act, about: a?.plan?.good?.id, text: a?.plan && say(a.plan, x.language, turn), heard }; };
  const first = talk(x.said), want = x.amount ? `${x.other} ${x.amount}` : '';
  if (lines() !== want) return `the bill says "${lines()}", not "${want}"`; if (first.act !== 'howmany' || (!x.other && first.about !== x.good) || (x.amount && first.about !== x.good)) return `asked nothing (${first.act ?? 'silent'} ${first.about ?? ''}; ${JSON.stringify(first.heard.facts)})`;
  if (!first.heard.sure || first.heard.share < 1) return `a word is not known (${first.heard.share.toFixed(2)})`;
  const [yes, [reply, qty]] = [w.more[turn % w.more.length], w.then[turn % w.then.length]], again = talk(yes); if (lines() !== want) return `"${yes}" became "${lines()}"`; if (!['howmany', 'much'].includes(again.act)) return `"${yes}": did not ask again (${again.act})`;
  talk(reply); const now = shop.bill.lines.find((l) => l.good === first.about); if (now?.qty !== qty) return `"${reply}" became "${lines()}"`; return null;
}
if (process.argv[1]?.endsWith('vague.js')) {
  const each = Number(process.argv[2]) || Infinity, show = process.argv[3], count = {}, wrong = []; let all = 0; const seen = new Set();
  for (const l of process.argv[4]?.split(',') ?? Object.keys(SAY)) { const { roll } = dice(l.charCodeAt(0) * 31 + l.charCodeAt(1)), list = [...sentences(l)], take = each < list.length ? list.map((x) => [roll(), x]).sort((a, b) => a[0] - b[0]).slice(0, each).map(([, x]) => x) : list; let good = 0;
    for (const [i, x] of take.entries()) { const key = `${l} ${x.shop.goods[0].id} ${x.said}`; if (seen.has(key)) continue; seen.add(key); all++; const why = serve(x, i); if (why) wrong.push({ l, kind: x.kind, said: x.said, why }); else good++; } count[l] = `${good} of ${[...seen].filter((k) => k.startsWith(`${l} `)).length}`; }
  if (Number(show)) { const by = {}; for (const x of wrong) (by[`${x.l} ${x.kind} ${x.why.replace(/"[^"]*"|\{.*|[a-z]+ \d.*/g, '…').slice(0, 40)}`] ??= []).push(x); for (const [k, v] of Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, Number(show) || 40)) console.log(`${String(v.length).padStart(5)}  ${k}\n         ${v[0].said}  ->  ${v[0].why.slice(0, 170)}`); }
  writeSync(1, `${Object.entries(count).map(([l, c]) => `${l} ${c}`).join('   ')}\n${all - wrong.length} of ${all} sentences right\n`); process.exitCode = wrong.length ? 1 : 0;
}
