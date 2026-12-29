// "tamatar kitne ka hai", "rendu kilolu ullipaya ivvandi": on a laptop people type their own language with English letters,
// each in their own spelling, and they mix two languages in one sentence. Written before anybody looked at what Beram makes of it.
//
//   node sim/latin.js [later] [show]        the rules alone, no model, no cost

import { readFileSync } from 'node:fs';
import { apply, openShop } from '../core/shop.js';
import { think } from '../server/mind.js';

/** [language of the page, sentence, what it means]. ask X, want X n, price n (tomatoes, 40, were asked for before), less, yes, code (two kilos of tomatoes are on the bill) */
export const LATIN = [
  ['te', 'tomato entha', 'ask tomato'], ['te', 'ullipaya entha andi', 'ask onion'], ['te', 'rendu kilolu ullipaya ivvandi', 'want onion 2'], ['te', 'ara kilo pachi mirchi', 'want chilli 0.5'], ['te', 'muppai ki istara', 'price 30'], ['te', 'konchem thagginchandi', 'less'], ['te', 'anthe', 'code'], ['te', 'mottham entha', 'code'],
  ['hi', 'tamatar kitne ka hai', 'ask tomato'], ['hi', 'aloo kaise diye bhaiya', 'ask potato'], ['hi', 'do kilo pyaz dena', 'want onion 2'], ['hi', 'aadha kilo hari mirch', 'want chilli 0.5'], ['hi', 'tees mein doge', 'price 30'], ['hi', 'thoda kam karo', 'less'], ['hi', 'theek hai', 'yes'], ['hi', 'bas itna hi', 'code'], ['hi', 'total kitna hua', 'code'],
  ['ta', 'thakkali enna vilai', 'ask tomato'], ['ta', 'rendu kilo vengayam kudunga', 'want onion 2'], ['ta', 'muppathukku tharuveengala', 'price 30'], ['ta', 'konjam kurainga', 'less'], ['ta', 'avlo than', 'code'], ['ta', 'mothham evlo', 'code'],
  ['kn', 'tomato eshtu', 'ask tomato'], ['kn', 'eradu kilo eerulli kodi', 'want onion 2'], ['kn', 'ashte', 'code'], ['ml', 'thakkali ethra', 'ask tomato'], ['ml', 'randu kilo savala tharu', 'want onion 2'], ['ml', 'athra mathi', 'code'],
  ['mr', 'kanda kasa dila', 'ask onion'], ['mr', 'don kilo batata dya', 'want potato 2'], ['gu', 'tameta no bhav shu che', 'ask tomato'], ['gu', 'be kilo dungli aapo', 'want onion 2'], ['bn', 'tometo koto kore', 'ask tomato'], ['bn', 'dui keji peyaj din', 'want onion 2'], ['pa', 'aloo kinne de', 'ask potato'], ['pa', 'do kilo gande de deo', 'want onion 2'], ['od', 'aalu kete', 'ask potato'],
  ['en', 'two kilo tamatar dena', 'want tomato 2'], ['en', 'one kilo ullipaya kavali', 'want onion 1'], ['en', 'aloo kitna per kg', 'ask potato'], ['en', 'onion rate entha', 'ask onion'], ['en', 'total entha ayindi', 'code'], ['en', 'thakkali one kilo please', 'want tomato 1'],
  ['te', 'నాకు two kilos tomatoes కావాలి', 'want tomato 2'], ['hi', 'मुझे one kilo potato चाहिए', 'want potato 1'], ['ta', 'எனக்கு two kilo onion வேணும்', 'want onion 2'], ['hi', 'भैया, onion rate क्या है', 'ask onion'],
];
/** The second list, written after the repair and before trying it: other spellings, other sentences. */
export const LATER = [
  ['te', 'tamata entha andi', 'ask tomato'], ['te', 'naku oka kilo bangaladumpalu kavali', 'want potato 1'], ['te', 'ullipayalu moodu kilolu', 'want onion 3'], ['te', 'inkem vaddu', 'code'], ['te', 'inka taggincharaa', 'less'], ['te', 'total entha', 'code'], ['te', 'muppai rupayalaki ivvandi', 'price 30'],
  ['hi', 'pyaaz ka bhav kya hai', 'ask onion'], ['hi', 'mujhe teen kilo aalu chahiye', 'want potato 3'], ['hi', 'ek kilo tamatar de do', 'want tomato 1'], ['hi', 'tis rupaye me de do', 'price 30'], ['hi', 'kuch kam kijiye', 'less'], ['hi', 'aur kuch nahi', 'code'], ['hi', 'kitna hua sab milake', 'code'], ['hi', 'dedh kilo baingan', 'want brinjal 1.5'], ['hi', 'thik hai bhai', 'yes'],
  ['ta', 'vengayam evalavu', 'ask onion'], ['ta', 'oru kilo thakkali venum', 'want tomato 1'], ['ta', 'pothum', 'code'], ['ta', 'vera onnum vendam', 'code'], ['ta', 'moonu kilo urulaikilangu', 'want potato 3'], ['kn', 'eerulli bele eshtu', 'ask onion'], ['kn', 'ondu kilo tomato beku', 'want tomato 1'], ['kn', 'saaku', 'code'], ['kn', 'swalpa kammi maadi', 'less'],
  ['ml', 'savala vila ethra', 'ask onion'], ['ml', 'oru kilo thakkali venam', 'want tomato 1'], ['ml', 'mathi athrayullu', 'code'], ['mr', 'batata kiti la', 'ask potato'], ['mr', 'ek kilo kande dya', 'want onion 1'], ['mr', 'jara kami kara', 'less'], ['gu', 'bataka ketla na', 'ask potato'], ['gu', 'ek kilo tameta aapjo', 'want tomato 1'], ['bn', 'alur dam koto', 'ask potato'], ['bn', 'ek keji alu lagbe', 'want potato 1'], ['pa', 'tamatar da ki bhaa hai', 'ask tomato'], ['pa', 'bas ji', 'code'], ['od', 'piaja kilo kete', 'ask onion'],
  ['en', 'can you do it for 30', 'price 30'], ['en', 'give me two kilos aloo', 'want potato 2'], ['en', 'bhaiya one kilo onion dena', 'want onion 1'], ['en', 'that is all', 'code'], ['en', 'tomatoes ek kilo please', 'want tomato 1'], ['en', 'kitna hua total', 'code'], ['te', 'okkati kilo tomato chalu', 'want tomato 1'],
];
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8')); export const CHILLI = kind.goods.find((g) => /chilli/.test(g.id)).id;
/** The shop before the sentence: empty, tomatoes asked for, or two kilos of them on the bill. */
export function before(language, means) {
  let shop = openShop({ ...kind, name: 'Sri Lakshmi', language }), n = 0; const go = (...facts) => { shop = apply(shop, { n: ++n, at: n * 1000, facts }); };
  if (/^(price|less|yes)/.test(means)) { go({ do: 'ask', good: 'tomato' }, { do: 'price', good: 'tomato', rupees: 40, by: 'shop' }); if (means === 'yes') go({ do: 'price', good: 'tomato', rupees: 35, by: 'customer' }, { do: 'price', good: 'tomato', rupees: 38, by: 'shop' }); } else if (means === 'code') go({ do: 'want', good: 'tomato', qty: 2 });
  return shop;
}
export function fits(facts, means) {
  const [what, a, b] = means.split(' '), good = a === 'chilli' ? CHILLI : a, f = facts.at(-1); if (!f) return false;
  return { ask: () => f.do === 'ask' && f.good === good, want: () => ['want', 'more', 'only'].includes(f.do) && f.good === good && f.qty === Number(b), price: () => f.do === 'price' && f.rupees === Number(a) && f.by === 'customer', less: () => f.do === 'cheaper', yes: () => f.do === 'yes', code: () => f.do === 'code' }[what]();
}
export async function latin(list = LATIN) { const out = []; for (const [language, said, means] of list) { const { facts } = await think(said, before(language, means)); out.push({ language, said, means, wrong: fits(facts, means) ? null : JSON.stringify(facts) }); } return out; }
if (process.argv[1]?.endsWith('latin.js')) { const all = await latin(process.argv.includes('later') ? LATER : LATIN), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  (${x.means})  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
