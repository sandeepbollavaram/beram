// The owner types with English letters too: "aaj kitne ki bikri hui", "bees kilo tamatar aaya, pachis rupaye kilo".
// Written before anybody looked at what Beram makes of it.
//
//   node sim/latinboss.js [later] [show]        the rules alone, no model, no cost

import { readFileSync } from 'node:fs';
import { questions } from '../core/ask.js';
import { openShop } from '../core/shop.js';
import { typed } from '../core/typed.js';
import { think } from '../server/mind.js';

/** [language, sentence, what it means]. A question to the books: today, best, low, profit, debts, stock X, sold X. Or what came in: stock X n [cost]; tag X n: the new price; out X */
export const BOSS = [
  ['te', 'eeroju entha ammam', 'today'], ['te', 'emi ayipotunnayi', 'low'], ['te', 'entha labham vachindi', 'profit'], ['te', 'ullipaya entha undi', 'stock onion'], ['te', 'iravai kilolu tamata vachayi', 'stock tomato 20'], ['te', 'tamata dhara nalabhai aidu cheyi', 'tag tomato 45'],
  ['hi', 'aaj kitne ki bikri hui', 'today'], ['hi', 'sabse zyada kya bika', 'best'], ['hi', 'kya kya khatam ho raha hai', 'low'], ['hi', 'aaj kitna munafa hua', 'profit'], ['hi', 'kitna udhaar baki hai', 'debts'], ['hi', 'aloo kitna bacha hai', 'stock potato'], ['hi', 'bees kilo tamatar aaya', 'stock tomato 20'], ['hi', 'das kilo pyaz aaya tees rupaye kilo', 'stock onion 10 30'], ['hi', 'tamatar ka daam paintalis kar do', 'tag tomato 45'], ['hi', 'bhindi khatam ho gayi', 'out okra'],
  ['ta', 'innaikku evlo vithom', 'today'], ['ta', 'ethu adhigama vithuchu', 'best'], ['ta', 'evlo laabam', 'profit'], ['ta', 'vengayam evlo irukku', 'stock onion'], ['ta', 'irubathu kilo thakkali vandhuchu', 'stock tomato 20'],
  ['kn', 'ivattu eshtu vyapara aaytu', 'today'], ['kn', 'eshtu labha', 'profit'], ['kn', 'eerulli eshtu ide', 'stock onion'], ['ml', 'innu ethra vittu', 'today'], ['ml', 'ethra laabham', 'profit'], ['mr', 'aaj kiti vikri jhali', 'today'], ['mr', 'kiti nafa jhala', 'profit'], ['gu', 'aaje ketlu vechan thayu', 'today'], ['gu', 'ketlo nafo thayo', 'profit'],
  ['bn', 'aaj koto bikri holo', 'today'], ['bn', 'koto labh holo', 'profit'], ['pa', 'ajj kinni vikri hoi', 'today'], ['od', 'aaji kete bikri hela', 'today'], ['en', 'aaj total sale kitna hua', 'today'], ['en', 'stock mein kya kam hai', 'low'],
];
/** The second list, written after the repair and before trying it. */
export const LATER = [
  ['te', 'ivala vyaparam entha', 'today'], ['te', 'edi ekkuva ammudupoyindi', 'best'], ['te', 'evaru entha baaki', 'debts'], ['te', 'padi kilolu ullipayalu vachayi', 'stock onion 10'], ['te', 'tamatalu ayipoyayi', 'out tomato'], ['te', 'inka enni kilolu bangaladumpa undi', 'stock potato'],
  ['hi', 'aaj ka hisab batao', 'today'], ['hi', 'aaj kya zyada bika', 'best'], ['hi', 'kaun sa saman khatm hone wala hai', 'low'], ['hi', 'kis par kitna udhar hai', 'debts'], ['hi', 'pyaj kitne kilo bache hain', 'stock onion'], ['hi', 'pandrah kilo aloo aaye bees rupay kilo', 'stock potato 15 20'], ['hi', 'pyaz pachas rupaye kar do', 'tag onion 50'], ['hi', 'aaj kitni kamai hui', 'today'], ['hi', 'tamatar khatam', 'out tomato'],
  ['ta', 'inniku viyabaram evlo', 'today'], ['ta', 'yaar evlo kadan', 'debts'], ['ta', 'thakkali evlo meethi irukku', 'stock tomato'], ['ta', 'pathu kilo vengayam vanthuchu', 'stock onion 10'], ['kn', 'yavudu hechu marata aytu', 'best'], ['kn', 'enu khali agtide', 'low'], ['kn', 'hattu kilo tomato bantu', 'stock tomato 10'],
  ['ml', 'enthu theerarayi', 'low'], ['ml', 'savala ethra undu', 'stock onion'], ['mr', 'kanda kiti shillak ahe', 'stock onion'], ['mr', 'kay sampat aalay', 'low'], ['gu', 'shu khalas thava avyu chhe', 'low'], ['gu', 'dungli ketli baki chhe', 'stock onion'], ['bn', 'ki ki shesh hoye asche', 'low'], ['bn', 'alu koto ache', 'stock potato'], ['pa', 'ajj kinna munafa hoya', 'profit'], ['od', 'aji labha kete hela', 'profit'],
  ['en', 'aaj ka profit kitna hai', 'profit'], ['en', '20 kilo pyaz aaya 25 rupees', 'stock onion 20 25'],
];
const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
export async function boss(list = BOSS) {
  const out = []; for (const [language, said, means] of list) {
    const shop = openShop({ ...kind, name: 'Sri Lakshmi', language }), [what, good, a, b] = means.split(' '), text = typed(said, language), asked = questions(text, shop), facts = asked.length ? asked : (await think(said, shop, { by: 'owner' })).facts, [f] = facts;
    const right = f && facts.length === 1 && (a ? f.good === good && (what === 'stock' ? f.do === 'stock' && f.qty === Number(a) && (!b || [f.cost, f.rupees].includes(Number(b))) : f.do === what && f.rupees === Number(a)) : what === 'out' ? f.do === 'out' && f.good === good : f.do === 'tell' && f.about === what && (!good || f.good === good));
    out.push({ language, said, means, wrong: right ? null : `${text} ${JSON.stringify(facts)}` });
  } return out;
}
if (process.argv[1]?.endsWith('latinboss.js')) { const all = await boss(process.argv.includes('later') ? LATER : BOSS), wrong = all.filter((x) => x.wrong); if (process.argv.includes('show')) for (const x of wrong) console.log(`${x.language} ${x.said}  (${x.means})  ->  ${x.wrong}`); console.log(`${all.length - wrong.length} of ${all.length} right`); process.exit(wrong.length ? 1 : 0); }
