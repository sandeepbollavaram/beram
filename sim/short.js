// The shortest answers: "that's it", "okay", "no", "two". People do not say more, and Beram has to know from the moment what
// they mean. Written before anybody looked at what Beram makes of it. (Two things were changed after the first look: a bare "no"
// is no farewell, Beram names its price once more; and the Bengali এই alone is only "hey".)
//
//   node sim/short.js [show]        the rules alone

import { apply, openShop } from '../core/shop.js';
import { answer } from '../core/answer.js';
import { think } from '../server/mind.js';
import { before } from './latin.js';

/** over: two kilos of tomatoes are on the bill, that is all. deal: the shop has said 38. leave: 38 is too much. many: "how many kilos?" */
export const SHORT = {
  te: { over: ['అంతే', 'చాలు', 'అంతేనండి', 'ఇక చాలు'], deal: ['సరే', 'ఓకే', 'సరే ఇవ్వండి', 'అలాగే'], leave: ['వద్దు', 'వద్దులే', 'అవసరం లేదు'], many: ['రెండు', 'రెండు కిలోలు', 'అర కిలో'] },
  hi: { over: ['बस', 'बस इतना', 'इतना ही', 'हो गया बस'], deal: ['ठीक है', 'ओके', 'चलो ठीक है', 'दे दो'], leave: ['नहीं चाहिए', 'रहने दो', 'नहीं'], many: ['दो', 'दो किलो', 'आधा किलो'] },
  ta: { over: ['போதும்', 'அவ்வளவுதான்', 'அவ்ளோதான்', 'போதுங்க'], deal: ['சரி', 'ஓகே', 'சரி குடுங்க', 'சரிங்க'], leave: ['வேண்டாம்', 'வேணாம்', 'வேண்டாங்க'], many: ['ரெண்டு', 'ரெண்டு கிலோ', 'அரை கிலோ'] },
  kn: { over: ['ಸಾಕು', 'ಅಷ್ಟೇ', 'ಅಷ್ಟೆ ಸಾಕು', 'ಇಷ್ಟೇ'], deal: ['ಸರಿ', 'ಓಕೆ', 'ಆಯ್ತು', 'ಸರಿ ಕೊಡಿ'], leave: ['ಬೇಡ', 'ಬೇಡ ಬಿಡಿ', 'ಬೇಡಪ್ಪ'], many: ['ಎರಡು', 'ಎರಡು ಕಿಲೋ', 'ಅರ್ಧ ಕಿಲೋ'] },
  ml: { over: ['മതി', 'അത്രമതി', 'അത്രേയുള്ളൂ', 'ഇത്രമതി'], deal: ['ശരി', 'ഓക്കെ', 'ആയിക്കോട്ടെ', 'ശരി തരൂ'], leave: ['വേണ്ട', 'വേണ്ടാ', 'എന്നാ വേണ്ട'], many: ['രണ്ട്', 'രണ്ട് കിലോ', 'അര കിലോ'] },
  mr: { over: ['बस', 'बस एवढंच', 'एवढंच', 'झालं'], deal: ['ठीक आहे', 'ओके', 'चालेल', 'द्या'], leave: ['नको', 'राहू द्या', 'नको मला'], many: ['दोन', 'दोन किलो', 'अर्धा किलो'] },
  gu: { over: ['બસ', 'બસ આટલું જ', 'આટલું જ', 'થઈ ગયું'], deal: ['ઠીક છે', 'ઓકે', 'ચાલશે', 'સારું'], leave: ['નથી જોઈતું', 'રહેવા દો', 'ના જોઈએ'], many: ['બે', 'બે કિલો', 'અડધો કિલો'] },
  bn: { over: ['ব্যস', 'এই পর্যন্ত', 'এইটুকুই', 'আর না'], deal: ['ঠিক আছে', 'ওকে', 'আচ্ছা', 'দিন'], leave: ['লাগবে না', 'থাক', 'না থাক'], many: ['দুই', 'দুই কেজি', 'আধা কেজি'] },
  pa: { over: ['ਬੱਸ', 'ਬੱਸ ਇੰਨਾ', 'ਇੰਨਾ ਹੀ', 'ਹੋ ਗਿਆ'], deal: ['ਠੀਕ ਹੈ', 'ਓਕੇ', 'ਚਲੋ ਠੀਕ', 'ਦੇ ਦਿਓ'], leave: ['ਨਹੀਂ ਚਾਹੀਦਾ', 'ਰਹਿਣ ਦਿਓ', 'ਨਹੀਂ'], many: ['ਦੋ', 'ਦੋ ਕਿਲੋ', 'ਅੱਧਾ ਕਿਲੋ'] },
  od: { over: ['ବାସ୍', 'ସେତିକି', 'ଏତିକି', 'ହେଲା'], deal: ['ଠିକ୍ ଅଛି', 'ଓକେ', 'ହଉ', 'ଦିଅନ୍ତୁ'], leave: ['ଦରକାର ନାହିଁ', 'ଥାଉ', 'ନା ଥାଉ'], many: ['ଦୁଇ', 'ଦୁଇ କିଲୋ', 'ଅଧା କିଲୋ'] },
  en: { over: ['done', "that's it", 'enough', 'finished'], deal: ['ok', 'okay', 'fine', 'deal'], leave: ['no thanks', 'leave it', "I don't want it"], many: ['two', 'two kilos', 'half a kilo'] },
};
const step = (shop, ...facts) => apply(shop, { n: shop.n + 1, at: (shop.n + 1) * 1000, facts });
const START = { over: (l) => before(l, 'code'), deal: (l) => before(l, 'yes'), leave: (l) => before(l, 'yes'), many: (l) => step(before(l, 'less'), { do: 'topic', good: 'tomato', much: true }) };
export async function short(all = SHORT) {
  const out = []; for (const [language, kinds] of Object.entries(all)) for (const [kind, list] of Object.entries(kinds)) for (const said of list) {
    const shop = START[kind](language), { facts } = await think(said, shop), entry = { n: shop.n + 1, at: (shop.n + 1) * 1000, said, facts }, after = apply(shop, entry), plan = answer(shop, after, entry)?.plan, line = after.bill.lines.find((x) => x.good === 'tomato'), qty = /अर|अड|ad|half|ਅੱਧ|અડ|আধা|ଅଧା|అర|அரை|ಅರ್ಧ|അര|आधा/.test(said) ? 0.5 : 2;
    const right = { over: () => after.bill.status === 'paying' && plan?.act === 'total', deal: () => after.talk.tomato && !after.talk.tomato.open && after.talk.tomato.offers.at(-1) === 38, leave: () => !after.talk.tomato?.open && !after.bill.lines.length && facts.some((f) => f.do === 'no' || f.do === 'drop') || (/^(नहीं|ਨਹੀਂ)$/.test(said) && plan?.act === 'firm' && plan.price === 38), many: () => line?.qty === qty }[kind]();
    out.push({ language, kind, said, wrong: right ? null : `${JSON.stringify(facts)} ${plan?.act ?? ''}` });
  } return out;
}
if (process.argv[1]?.endsWith('short.js')) { const all = await short(), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} (${x.kind}) ${x.said}  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
