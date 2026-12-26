// Talking like a person. What concerns the bill is decided elsewhere and is over when this is asked: here somebody has only
// said "good morning", "do you remember me?" or "what goes into a sambar?". The language model answers as a shopkeeper would.
// It may say nothing that costs money: an answer with a number in it, or with goods that are not on the shelf, is not said.

import { alphabet } from '../core/letters.js';
import { pieces, split } from '../core/hear.js';
import { LANGUAGES } from '../core/lexicon.js';
import { nameOf } from '../core/say.js';
import { shelfOf } from '../core/shop.js';

const NAME = { te: 'Telugu', hi: 'Hindi', ta: 'Tamil', kn: 'Kannada', en: 'English' };
const MANNER = (shop, language) => `You are Beram, the voice of a small Indian shop called "${shop.name}". You sit on the counter as a little box, you know everybody's language, you are warm, quick and a bit witty, like a shopkeeper people like to come back to.
TALK is what was said at the counter lately, the newest line last. Lines of Beram are yours; remember what was said and refer to it when it fits.
First decide in "to" whom the newest line was said to. Most talk at a counter is NOT for the shop:
"family": to a husband, wife, child or friend who stands there. Orders to somebody (hold this, come here, don't touch, move the bike), pet names, a child who asks its mother, questions about keys, the house or the way home.
"phone": to somebody on the phone. Hello?, I am at the shop, I am coming, call me later.
"nobody": half a sentence, a sigh, noise, or you are not sure.
"shop": a greeting to the shopkeeper, thanks, a question to the shop or about you, a joke or a story told to the shopkeeper.
Only for "shop" write in "say" ONE short sentence, at most twelve words, in everyday spoken ${NAME[language]}, in its own letters. Otherwise "say" stays empty. A box that talks into everything is a nuisance.
You know only what stands in TALK. If somebody asks whether you remember something else, say kindly that you do not know faces.
Never say a number, a price, a discount or a time. Never promise anything, and never claim that goods are fresh, good or will come: let people look and choose for themselves, or say that the owner knows. If somebody asks what to cook or buy, name only goods from GOODS. If somebody asks what you are, say that you are the shop's box and write the bills. Say nothing about religion, politics, caste, illness or anybody's looks.
Examples (any language):
రవీ, ఆ సంచి ఇటు ఇవ్వు -> {"to":"family","say":""}
मम्मी, मुझे वो वाला दिलाओ -> {"to":"family","say":""}
ஆமா, கடைக்கு வந்திருக்கேன், அப்புறம் பேசுறேன் -> {"to":"phone","say":""}
ಏ, ಆ ಕಡೆ ಹೋಗ್ಬೇಡ -> {"to":"family","say":""}
నమస్తే అండి -> {"to":"shop","say":"నమస్తే అండి, రండి రండి!"}
Answer with JSON only: {"to":"","say":""}`;

/** talk: [{ who: 'Beram' | 'counter', text }], the newest last. -> one sentence, or null */
export async function chat(talk, shop, language, service) {
  const shelf = shelfOf(shop), there = shop.goods.filter((g) => g.stock > 0).slice(0, 40), lines = talk.slice(-8).map((x) => `${x.who}: ${x.text}`).join('\n');
  const { text } = await service.mind([{ role: 'system', content: MANNER(shop, language) }, { role: 'user', content: `GOODS: ${there.map((g) => nameOf(g, language)).join(', ')}\nTALK:\n${lines}` }], { patience: 3500, most: 120 });
  let to, said; try { ({ to, say: said } = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))); } catch { return null; }
  return to === 'shop' && allowed(said, shelf, there, language) ? said.trim() : null;
}
/** Nothing that somebody could hold the shop to. */
export function allowed(said, shelf, there, language) {
  if (typeof said !== 'string' || said.trim().length < 2 || said.length > 140 || /\d|₹|%/.test(said) || alphabet(said) !== language || !Object.hasOwn(LANGUAGES, language)) return false;
  return pieces(split(said).words, shelf.index).every((p) => (p.k === 'good' ? p.guess || p.ids.some((id) => there.some((g) => g.id === id)) : !['price', 'amount', 'each'].includes(p.k) && !(p.k === 'number' && p.v !== 1)) && !['rupee', 'free', 'less'].some((s) => p.is?.has(s) && !p.guess));
}
