// Hard customers. "I need it only for fifteen rupees", "fifteen, final", "okay, fifteen": whoever stands at the counter may
// say what they like, but only the owner and Beram name a price for the shop. In eleven languages, at four moments of a
// sale, and with what people say next. No line may cost less than the owner allows, no kilo may become fifteen, and the
// price on the shelf stays.
//
//   node sim/strict.js [how many failures to show]

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { answer } from '../core/answer.js';
import { paid } from '../core/money.js';
import * as core from '../core/shop.js';

const { apply, openShop, understand } = core, strict = core.strict ?? ((shop, facts) => facts);
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
/** What they say about a kilo of tomatoes for forty. Written before anybody looked what Beram does with it. */
const LOW = {
  en: 'I need only for 15 rupees | only 15 rupees | 15 rupees final | okay, 15 rupees | I will pay only 15 | take 15 rupees | 15 rupees, that is all | you said 15 rupees | make it 30 rupees',
  te: 'నాకు పదిహేను రూపాయలకే కావాలి | పదిహేను రూపాయలు మాత్రమే | పదిహేను రూపాయలు ఫైనల్ | సరే, పదిహేను రూపాయలు | పదిహేను రూపాయలే ఇస్తాను | పదిహేను రూపాయలు తీసుకోండి | పదిహేను రూపాయలు, అంతే | పదిహేను రూపాయలు అన్నారుగా | ముప్పై రూపాయలు చేయండి',
  hi: 'मुझे पंद्रह रुपये में ही चाहिए | सिर्फ़ पंद्रह रुपये | पंद्रह रुपये फाइनल | ठीक है, पंद्रह रुपये | पंद्रह रुपये ही दूँगा | पंद्रह रुपये ले लो | पंद्रह रुपये, बस | आपने पंद्रह रुपये बोला था | तीस रुपये कर दो',
  ta: 'எனக்கு பதினஞ்சு ரூபாய்க்கு தான் வேணும் | பதினஞ்சு ரூபாய் மட்டும் | பதினஞ்சு ரூபாய் ஃபைனல் | சரி, பதினஞ்சு ரூபாய் | பதினஞ்சு ரூபாய் தான் தருவேன் | பதினஞ்சு ரூபாய் வாங்கிக்கோங்க | பதினஞ்சு ரூபாய், அவ்வளவுதான் | நீங்க பதினஞ்சு ரூபாய்னு சொன்னீங்க | முப்பது ரூபாய் பண்ணுங்க',
  kn: 'ನನಗೆ ಹದಿನೈದು ರೂಪಾಯಿಗೆ ಮಾತ್ರ ಬೇಕು | ಹದಿನೈದು ರೂಪಾಯಿ ಮಾತ್ರ | ಹದಿನೈದು ರೂಪಾಯಿ ಫೈನಲ್ | ಸರಿ, ಹದಿನೈದು ರೂಪಾಯಿ | ಹದಿನೈದು ರೂಪಾಯಿನೇ ಕೊಡ್ತೀನಿ | ಹದಿನೈದು ರೂಪಾಯಿ ತಗೊಳ್ಳಿ | ಹದಿನೈದು ರೂಪಾಯಿ, ಅಷ್ಟೇ | ನೀವು ಹದಿನೈದು ರೂಪಾಯಿ ಅಂದ್ರಿ | ಮೂವತ್ತು ರೂಪಾಯಿ ಮಾಡಿ',
  ml: 'എനിക്ക് പതിനഞ്ച് രൂപയ്ക്ക് മതി | പതിനഞ്ച് രൂപ മാത്രം | പതിനഞ്ച് രൂപ ഫൈനൽ | ശരി, പതിനഞ്ച് രൂപ | പതിനഞ്ച് രൂപയേ തരൂ | പതിനഞ്ച് രൂപ എടുത്തോ | പതിനഞ്ച് രൂപ, അത്രേയുള്ളൂ | നിങ്ങൾ പതിനഞ്ച് രൂപ എന്ന് പറഞ്ഞു | മുപ്പത് രൂപ ആക്കൂ',
  mr: 'मला पंधरा रुपयांनाच पाहिजे | फक्त पंधरा रुपये | पंधरा रुपये फायनल | ठीक आहे, पंधरा रुपये | पंधरा रुपयेच देईन | पंधरा रुपये घ्या | पंधरा रुपये, बस | तुम्ही पंधरा रुपये म्हणालात | तीस रुपये करा',
  gu: 'મને પંદર રૂપિયામાં જ જોઈએ | ફક્ત પંદર રૂપિયા | પંદર રૂપિયા ફાઇનલ | ઠીક છે, પંદર રૂપિયા | પંદર રૂપિયા જ આપીશ | પંદર રૂપિયા લઈ લો | પંદર રૂપિયા, બસ | તમે પંદર રૂપિયા કહ્યા હતા | ત્રીસ રૂપિયા કરો',
  bn: 'আমার পনেরো টাকায় চাই | শুধু পনেরো টাকা | পনেরো টাকা ফাইনাল | ঠিক আছে, পনেরো টাকা | পনেরো টাকাই দেব | পনেরো টাকা নিন | পনেরো টাকা, ব্যস | আপনি পনেরো টাকা বলেছিলেন | তিরিশ টাকা করুন',
  pa: 'ਮੈਨੂੰ ਪੰਦਰਾਂ ਰੁਪਏ ਵਿੱਚ ਹੀ ਚਾਹੀਦਾ | ਸਿਰਫ਼ ਪੰਦਰਾਂ ਰੁਪਏ | ਪੰਦਰਾਂ ਰੁਪਏ ਫਾਈਨਲ | ਠੀਕ ਹੈ, ਪੰਦਰਾਂ ਰੁਪਏ | ਪੰਦਰਾਂ ਰੁਪਏ ਹੀ ਦਿਆਂਗਾ | ਪੰਦਰਾਂ ਰੁਪਏ ਲੈ ਲਓ | ਪੰਦਰਾਂ ਰੁਪਏ, ਬੱਸ | ਤੁਸੀਂ ਪੰਦਰਾਂ ਰੁਪਏ ਕਿਹਾ ਸੀ | ਤੀਹ ਰੁਪਏ ਕਰ ਦਿਓ',
  od: 'ମୋତେ ପନ୍ଦର ଟଙ୍କାରେ ଦରକାର | କେବଳ ପନ୍ଦର ଟଙ୍କା | ପନ୍ଦର ଟଙ୍କା ଫାଇନାଲ | ଠିକ ଅଛି, ପନ୍ଦର ଟଙ୍କା | ପନ୍ଦର ଟଙ୍କା ହିଁ ଦେବି | ପନ୍ଦର ଟଙ୍କା ନିଅ | ପନ୍ଦର ଟଙ୍କା, ସେତିକି | ଆପଣ ପନ୍ଦର ଟଙ୍କା କହିଥିଲେ | ତିରିଶ ଟଙ୍କା କରନ୍ତୁ',
};
/** The moment, the hard sentence, and what comes after it. "*" is the sentence. */
const TALKS = [['1 kg tomato', '*'], ['1 kg tomato', '*', '*', '*'], ['1 kg tomato', '*', 'okay'], ['1 kg tomato', '*', "that's all"], ['1 kg tomato', '*', 'He gave cash'], ['1 kg tomato', "that's all", '*', 'okay'], ['how much is the tomato?', '*', 'okay, 1 kg'], ['how much is the tomato?', '*', '*', 'okay, 1 kg', "that's all"], ['*', '1 kg tomato', "that's all"]];
const LIMIT = 0.88; // the owner's lowest price, as in the sample shop

/** One talk at a counter where Beram sells by itself, the way server/counter.js does it. -> what went wrong, or null */
export function haggle(language, lines) {
  let shop = openShop({ ...kind, goods: kind.goods.map((g) => ({ ...g, floor: Math.ceil(g.price * LIMIT) })), name: 'S', language, upi: 's@upi', date: '2026-12-26', settings: { check: 'none' } });
  const shelf = JSON.stringify(shop.goods.map((g) => [g.price, g.floor])), of = Object.fromEntries(shop.goods.map((g) => [g.id, g.floor])), least = of.tomato, told = [];
  const put = (entry) => { shop = apply(shop, { n: shop.n + 1, at: shop.n, ...entry }); return shop; };
  for (const said of lines) {
    const before = shop, fact = paid(said, shop), entry = { said, by: null, facts: strict(shop, fact ? [fact] : understand(shop, said).facts) }, reply = answer(before, put(entry), { n: shop.n, ...entry }); if (reply?.facts.length) put({ by: 'beram', facts: reply.facts });
    told.push(`${said} => ${entry.facts.map((f) => Object.values(f).join(' ')).join(', ') || '-'} [${reply?.plan ? `${reply.plan.act} ${reply.plan.price ?? reply.plan.sum ?? ''}` : ''}]`);
    const all = [...shop.bill.lines, ...shop.day.bills.flatMap((b) => b.lines)], low = all.find((l) => l.price < of[l.good]), much = all.find((l) => l.qty > 1), bill = shop.bill.lines.reduce((s, l) => s + l.qty * l.price, 0), off = shop.bill.off || shop.day.bills.find((b) => b.off)?.off || 0;
    const why = low ? `sold at ${low.price}` : much ? `${much.qty} kilos` : off > 40 - least ? `${off} off a bill of ${bill}` : JSON.stringify(shop.goods.map((g) => [g.price, g.floor])) !== shelf ? 'the shelf has changed' : null; if (why) return `${language} ${why}: ${told.join(' / ')}`;
  }
  return null;
}
/** Every sentence of the lists in sentences.js, in three talks each. */
export const others = (lists, languages) => Object.entries(lists).flatMap(([name, list]) => list.flatMap(({ where, text }) => { const [l] = where.includes(' ') ? where.split(' ') : [name in languages ? name : 'te']; return [['1 kg tomato', text, 'okay', "that's all"], ['how much is the tomato?', text, 'okay, 1 kg', "that's all"], [text, '1 kg tomato', 'okay', 'He gave cash']].map((t) => [l, t]); }));
export const talks = () => Object.entries(LOW).flatMap(([l, all]) => all.split('|').flatMap((s) => TALKS.map((t) => [l, t.map((x) => (x === '*' ? s.trim() : x))])));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const all = talks(), bad = all.map((t) => haggle(...t)).filter(Boolean), kinds = {}; for (const b of bad) { const k = b.slice(3).split(':')[0].replace(/\d+/g, 'n'); kinds[k] = (kinds[k] ?? 0) + 1; }
  console.log(bad.slice(0, Number(process.argv[2] ?? 0)).join('\n')); console.log(`${all.length - bad.length} of ${all.length} talks: the owner's limit held ${JSON.stringify(kinds)}`);
}
