// Talking like a person. What concerns the bill is decided elsewhere and is over when this is asked: here somebody has only
// said "good morning", "do you remember me?" or "what goes into a sambar?". Two are asked, one after the other: Sarvam Prism
// judges whether it was said to the shop at all, and only then Sarvam-105B answers as a shopkeeper would. It may say nothing
// that costs money: an answer with a number in it, or with goods that are not on the shelf, is not said.

import { alphabet } from '../core/letters.js';
import { pieces, split } from '../core/hear.js';
import { LANGUAGES } from '../core/lexicon.js';
import { nameOf, say } from '../core/say.js';
import { shelfOf } from '../core/shop.js';

const WHOM = 'At the counter of a small Indian shop somebody has just said the last line of TALK. To whom was it said?', TO = {
  shop: 'to the shopkeeper or to the talking box on the counter: a greeting, thanks, a joke, a question about the shop, the goods, what to cook, or about the box itself',
  family: 'to a husband, wife, child or friend who stands there: an order (hold this, come here, do not touch, move the bike), a pet name, a child asking its mother, a question about keys, purse, house or the way home',
  phone: 'to somebody on the phone: hello, I am at the shop, I am coming, call me later, I am busy',
  nobody: 'half a sentence, a sigh, noise, or it is not clear',
};
const SURE = 0.9, LIKELY = 0.5; // in between both have to say so
const NAME = { te: 'బేరం', hi: 'बेरम', ta: 'பேரம்', kn: 'ಬೇರಂ', ml: 'ബേരം', mr: 'बेरम', gu: 'બેરમ', bn: 'বেরম', pa: 'ਬੇਰਮ', od: 'ବେରମ' };
const MANNER = (shop, language, sure) => `You are Beram${NAME[language] ? ` (always written ${NAME[language]})` : ''}, the voice of a small Indian shop called "${shop.name}". You sit on the counter as a little box, you know everybody's language, you are warm, quick and a bit witty, like a shopkeeper people like to come back to.
TALK is what was said at the counter lately, the newest line last. Lines of Beram are yours.
${sure ? `The newest line was said to the shop: "to" is "shop". In "say" answer it with ONE short sentence, at most twelve words, in everyday spoken ${LANGUAGES[language].english}, in its own letters.
` : `First decide in "to" whom the newest line was said to. Most talk at a counter is NOT for the shop:
"family": to a husband, wife, child or friend who stands there. Orders to somebody (hold this, come here, don't touch, move the bike), pet names, a child who asks its mother, questions about keys, the house or the way home.
"phone": to somebody on the phone. Hello?, I am at the shop, I am coming, call me later.
"nobody": half a sentence, a sigh, noise, or you are not sure.
"shop": a greeting to the shopkeeper, thanks, a question to the shop or about you, a joke or a story told to the shopkeeper.
Only for "shop" write in "say" ONE short sentence, at most twelve words, in everyday spoken ${LANGUAGES[language].english}, in its own letters. Otherwise "say" stays empty. A box that talks into everything is a nuisance.
`}You know only what stands in TALK. If somebody asks for goods that are not among GOODS, say kindly that the shop does not have them. Only if somebody asks whether you remember them, say that you do not know faces. You do not see who stands there: call nobody brother, sister, sir or madam.
Never say a number, a price, a discount or a time. Never promise anything, and never claim that goods are fresh, good or will come: let people look and choose for themselves, or say that the owner knows. If somebody asks what to cook or buy, name only goods from GOODS. If somebody asks what you are, say that you are the shop's box and write the bills. Say nothing about religion, politics, caste, illness or anybody's looks.
${sure ? '' : `Examples (any language):
రవీ, ఆ సంచి ఇటు ఇవ్వు -> {"to":"family","say":""}
मम्मी, मुझे वो वाला दिलाओ -> {"to":"family","say":""}
ஆமா, கடைக்கு வந்திருக்கேன், அப்புறம் பேசுறேன் -> {"to":"phone","say":""}
ಏ, ಆ ಕಡೆ ಹೋಗ್ಬೇಡ -> {"to":"family","say":""}
నమస్తే అండి -> {"to":"shop","say":"నమస్తే అండి, రండి రండి!"}
`}Answer with JSON only: {"to":"","say":""}`;

/** A greeting or thanks. "Hello?" is not among them: that is said into a phone. */
const HAIL = /(?<![\p{L}\p{M}])(?:నమస్కార|నమస్తే|థాంక్|థ్యాంక్|ధన్యవాద|శుభోదయ|नमस्ते|नमस्कार|राम राम|धन्यवाद|शुक्रिया|थैंक|प्रणाम|सलाम|आभार|வணக்கம்|நன்றி|தேங்க்|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|ಧನ್ಯವಾದ|ಥ್ಯಾಂಕ್|നമസ്കാര|നമസ്തേ|നന്ദി|താങ്ക്|નમસ્તે|નમસ્કાર|કેમ છો|આભાર|થેંક|જય શ્રી|নমস্কার|ধন্যবাদ|থ্যাংক|সালাম|আদাব|ਸਤ ਸ੍ਰੀ|ਸਤਿ ਸ੍ਰੀ|ਨਮਸਤੇ|ਧੰਨਵਾਦ|ਸ਼ੁਕਰੀਆ|ନମସ୍କାର|ଧନ୍ୟବାଦ|namaste|namaskar|vanakkam|good (?:morning|afternoon|evening)|thanks|thank you)/iu;
/** Whoever tries the page for the first time says "hello?" or "can you hear me?". In a real shop that is somebody on the phone, so only the sample shop answers. */
const THERE = /^(?:(?:hello|hallo|hi|hey|ஹலோ|హలో|हैलो|हेलो|हॅलो|ಹಲೋ|ഹലോ|હેલો|હલો|হ্যালো|ਹੈਲੋ|ହେଲୋ|ହ୍ୟାଲୋ|beram|బేరం|பேரம்|बेरम|ಬೇರಂ|ബേരം|બેરમ|বেরম|ਬੇਰਮ|ବେରମ)[\s,.!?]*)*(?:(?:can|do) you hear me|are you there|is this working|(?:నేను |నా మాట )?(?:వినిపిస్తు|వినపడు|వినబడు)\S*|(?:நான் )?(?:பேசற\S* |பேசுற\S* )?கே(?:க்கு|ட்கு)\S*|(?:मेरी )?(?:आवाज़? )?सुनाई दे\S*(?: रह\S*)?(?: है)?(?: क्या)?|(?:ನನ್ನ ಮಾತು )?ಕೇಳಿಸ್\S*|(?:ഞാൻ പറയുന്നത് )?കേൾക്കു\S*|(?:माझा आवाज )?ऐकू ये\S*(?: का)?|(?:મારો અવાજ )?સંભળાય છે(?: કે)?|(?:আমার কথা )?শুনতে পা\S*(?: কি)?|(?:ਮੇਰੀ ਆਵਾਜ਼ )?ਸੁਣਾਈ ਦੇ\S*(?: ਰਿਹਾ| ਰਹੀ)?(?: ਹੈ)?|(?:ମୋ କଥା )?ଶୁଣା\S*(?: ଯାଉଛି)?(?: କି)?)?[\s,.!?]*$/iu;
/**
 * Could the newest line be meant for Beram at all? Whoever greets, thanks or asks may be, and whoever answers a remark that
 * Beram has just made. What people tell each other is not: "it always goes like that", said a shopkeeper about the box, and
 * the box answered. Asked before any model, so that a talk among people costs nothing.
 */
export function hailed(talk) { const last = talk.at(-1), before = talk.at(-2); return Boolean(last) && (/[?？]/.test(last.text) || HAIL.test(last.text) || Boolean(before?.who === 'Beram' && before.chat)); }

/** talk: [{ who: 'Beram' | 'counter', text, chat }], the newest last. chat: Beram has said it in passing, not about the bill. -> one sentence, or null */
export async function chat(talk, shop, language, service) {
  if (shop.sample && talk.at(-1)?.text.trim() && talk.at(-1).text.length < 60 && THERE.test(talk.at(-1).text.trim())) return say({ act: 'boss' }, language); // "go ahead, I am listening"
  if (!hailed(talk)) return null;
  const shelf = shelfOf(shop), there = shop.goods.filter((g) => g.stock > 0).slice(0, 40), lines = talk.slice(-8).map((x) => `${x.who}: ${x.text}`).join('\n');
  const odds = service.judge ? (await service.judge(`TALK:\n${lines}`, WHOM, TO).catch(() => null))?.odds.shop ?? null : null; if (odds !== null && odds < LIKELY) return null;
  const first = await answered(); return first === undefined ? (await answered()) ?? null : first; // what may not be said is asked for once more
  async function answered() {
    const { text } = await service.mind([{ role: 'system', content: MANNER(shop, language, odds >= SURE) }, { role: 'user', content: `GOODS: ${there.map((g) => nameOf(g, language)).join(', ')}\nTALK:\n${lines}` }], { patience: 3500, most: 120 });
    let to, said; try { ({ to, say: said } = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))); } catch { return null; }
    if (!(odds >= SURE || to === 'shop') || typeof said !== 'string' || !said.trim()) return null; said = plain(said);
    return allowed(said, shelf, there, language) ? said.trim() : undefined;
  }
}
/** Beram does not see whether a brother or a sister stands there. */
const KIN = /(?:^|[\s,]+)(?:அண்ணா|அக்கா|அண்ணே|அம்மா|ஐயா|అన్నా|అన్నయ్యా?|అక్కా|भैया|भाईसाहब|भाई साहब|भाई|दीदी|बहन जी|ಅಣ್ಣಾ?|ಅಕ್ಕಾ?|ചേട്ടാ|ചേച്ചി|ചേച്ചീ|दादा|ताई|भाऊ|ભાઈ|બેન|બહેન|দাদা|দিদি|ਵੀਰ ਜੀ|ਭਾਜੀ|ਭੈਣ ਜੀ|ଭାଇ|ଅପା|సార్|సర్|మేడం|மேடம்|சார்|साहब|साहेब|मैडम|मॅडम|ಸಾರ್|ಸರ್|ಮೇಡಂ|സാർ|സർ|മാഡം|સાહેબ|મેડમ|স্যার|ম্যাডাম|ਸਾਹਿਬ|ਮੈਡਮ|ସାର୍|ମ୍ୟାଡାମ|brother|sister|bro|sir|madam|ma'am)(?=[\s,.!?]|$)/giu;
export const plain = (said) => (typeof said === 'string' ? said.replace(KIN, '').replace(/\s+([,.!?])/g, '$1').replace(/^[\s,]+/, '') : said);
/** Nothing that somebody could hold the shop to. */
export function allowed(said, shelf, there, language) {
  if (typeof said !== 'string' || said.trim().length < 2 || said.length > 140 || /\d|₹|%/.test(said) || !Object.hasOwn(LANGUAGES, language) || alphabet(said) !== (LANGUAGES[language].letters ?? language) || said.split(/[^\p{L}\p{M}]+/u).some((w) => w && ![LANGUAGES[language].letters ?? language, 'en', null, undefined].includes(alphabet(w)))) return false; // one language, not two in one breath
  return pieces(split(said).words, shelf.index).every((p) => (p.k === 'good' ? p.guess || p.ids.some((id) => there.some((g) => g.id === id)) : !['price', 'amount', 'each'].includes(p.k) && !(p.k === 'number' && p.v !== 1)) && !['rupee', 'free', 'less'].some((s) => p.is?.has(s) && !p.guess));
}
