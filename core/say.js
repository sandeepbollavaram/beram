// What Beram says. The shop decides what is said, these are only the words; so no number can be wrong.

import { alphabet, rewrite } from './letters.js';
import WORDS from './talk/all.js';

const own = (all, language) => all[language] ?? all.en;

/** In the letters of the language, even if nobody has said yet what it is called in it. */
export const nameOf = (good, language) => good.names[language] ?? good.names.en ?? inLetters(Object.values(good.names)[0], language);
export const inLetters = (name, language) => (language === 'en' || ['en', language].includes(alphabet(name) ?? 'en') ? name : rewrite(name, language));
/** "2 kilos" on a screen. */
export const amountOf = (qty, unit, language) => spoken(qty, unit, language).replace(/ of$/, '');
/** "2 kilos of", in a sentence. */
function spoken(qty, unit, language) {
  const w = own(WORDS, language);
  return (unit === 'kg' && w.half[qty]) || `${Math.round(qty * 100) / 100} ${(qty === 1 && w.one?.units?.[unit]) || (w.units[unit] ?? '')}`.trim();
}
/** From a lakh on with commas: 89,99,100, not 8999100. */
const lakhs = (x) => (typeof x === 'number' && x >= 100_000 ? x.toLocaleString('en-IN') : x);
/** plan: { act, good, unit, price, sum, qty, name, how }. `turn` chooses among the ways to say it. */
export function say(plan, language, turn = 0) {
  const w = own(WORDS, language), { act, good } = plan;
  if (act === 'list') return `${plan.name}.`;
  if (act === 'several') return plan.plans.map((p) => say(p, language, turn)).join(' ');
  if (plan.both) return `${amountOf(plan.both.qty, good.unit, language)}: ${say({ ...plan, price: plan.both.sum, both: null }, language, turn)}`; // "2 kilos: I can do 76."
  if (act === 'priced') return `${say({ ...plan, act: 'stock' }, language, turn)} ${say({ ...plan, act: 'tag' }, language, turn)}`; // so much has come, and that is the price now
  if (act === 'howmany') return `${say({ ...plan, act: 'price' }, language, turn)} ${say({ act: 'much' }, language, turn)}`; // what it costs, and how much of it
  const few = String(plan.qty) === '1' ? w.one?.[act] : String(plan.qty) === '0' ? w.zero?.[act] : null, list = few ? [few] : act === 'check' ? [`${w.check[plan.how]}${plan.ask ? ` ${w.sure}` : ''}`] : act === 'price' && !['kg', 'litre'].includes(good?.unit) ? w.priceEach : act === 'sacks' && good?.unit !== 'kg' ? w.sacksEach : w[act];
  const fill = { g: good && nameOf(good, language), p: lakhs(plan.price), n: lakhs(plan.sum), a: typeof plan.qty === 'number' && good ? spoken(plan.qty, good.unit, language) : plan.qty, x: Array.isArray(plan.name) ? plan.name.join(` ${w.and} `) : plan.name };
  return list[turn % list.length].replace(/\{(\w)\}/g, (_, k) => fill[k] ?? '').replace(/\s+([.,?।])/g, '$1').replace(/ of(?=[,.])/g, '').replace(/\s{2,}/g, ' ').trim();
}
/** The one figure an owner has asked for, to be shown large while it is said. -> { rupees } or { amount }, and what it belongs to; null if there is no such figure */
export function figure(plan, language) {
  const { act, sum, price, qty, good, name } = plan ?? {}, of = good ? nameOf(good, language) : name ?? null;
  if (act === 'left') return { amount: amountOf(qty, good.unit, language), of };
  const rupees = { today: sum, profit: sum, owes: sum, debts: sum, sold: sum, best: sum, cost: price }[act]; return Number.isFinite(rupees) ? { rupees, ...(of && act !== 'debts' && { of }) } : null;
}
