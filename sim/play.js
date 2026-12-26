// Plays invented mornings with the rules alone and checks every bill, every price, the stock and the account book.
//   node sim/play.js [how many, 1000] [number of the first one] [how many mistakes to show] [one language only]

import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { paid } from '../core/money.js';
import { apply, openShop, understand } from '../core/shop.js';
import { morning } from './people.js';

const kind = JSON.parse(readFileSync(new URL('../shops/vegetables.json', import.meta.url), 'utf8'));
export const state = (shop) => ({
  bills: shop.day.bills.map((b) => ({ lines: b.lines.map((l) => `${l.good} ${l.qty} ${l.price}`).sort(), total: b.total, how: b.how, name: b.name })),
  price: Object.fromEntries(shop.goods.map((g) => [g.id, g.price])), stock: Object.fromEntries(shop.goods.map((g) => [g.id, g.stock])), book: { ...shop.book },
});
export function play(story) {
  let shop = openShop({ ...kind, name: 'Sim', language: story.language, upi: 'sim@upi', date: '2026-12-25' }); shop.settings.check = 'none';
  const trace = []; let wrong = null;
  for (const [i, step] of story.steps.entries()) {
    const fact = paid(step.said, shop), heard = understand(shop, step.said), facts = fact ? [fact] : heard.facts;
    shop = apply(shop, { n: i + 1, at: i, said: step.said, by: step.by, facts }); trace.push(`   ${step.said}  =>  ${facts.map((f) => Object.values(f).join(' ')).join(', ') || '-'}`);
    if (step.truth && !wrong) { const now = state(shop); for (const k of Object.keys(step.truth)) if (!isDeepStrictEqual(now[k], step.truth[k])) { wrong = { k, now: now[k], want: step.truth[k], trace: [...trace] }; break; } }
  }
  return { wrong, checks: story.steps.filter((s) => s.truth).length };
}
export const goods = kind.goods;

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [many = '1000', first = '1', show = '0', only] = process.argv.slice(2), count = {}, start = performance.now(), wrong = []; let sentences = 0;
  for (let i = 0; i < Number(many); i++) {
    const story = morning(Number(first) + i, goods, { only }), done = play(story); sentences += story.steps.length;
    for (const k of ['all', story.language]) { const c = count[k] ??= [0, 0]; c[0]++; if (!done.wrong) c[1]++; }
    if (done.wrong) wrong.push({ story, ...done.wrong });
  }
  for (const w of wrong.slice(0, Number(show))) { const diff = (x) => (Array.isArray(x) ? JSON.stringify(x.at(-1)) : JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k, v]) => w.now[k] !== w.want[k])))); console.log(`${w.story.seed} ${w.story.language}  ${w.k}: ${diff(w.now)}  must be ${diff(w.want)}\n${w.trace.slice(-9).join('\n')}\n`); }
  for (const [k, [all, right]] of Object.entries(count)) console.log(`${k.padEnd(4)} ${String(all).padStart(5)} mornings, ${((right / all) * 100).toFixed(1)}% without a mistake`);
  console.log(`${sentences} sentences in ${((performance.now() - start) / 1000).toFixed(1)} s`);
}
