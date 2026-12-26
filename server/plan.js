// "What should I buy tomorrow?" An agent in Sarvam Cowork gets the numbers of the day, looks up whether tomorrow is a
// festival, and proposes a list for the wholesale market (cowork/agents.js). Beram checks every line of it before the owner
// sees it, and the owner decides. Names of customers and what they owe never leave the shop.

import { alphabet } from '../core/letters.js';
import { LANGUAGES } from '../core/lexicon.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], STEP = { kg: 0.5, litre: 0.5 }, MOST = { piece: 200, kg: 60 };

/** What the agent is told. date: of today, YYYY-MM-DD */
export function question(shop) {
  const next = new Date(`${shop.day.date}T12:00:00Z`); next.setUTCDate(next.getUTCDate() + 1); const sold = {};
  for (const b of shop.day.bills) for (const l of b.lines) sold[l.good] = Math.round(((sold[l.good] ?? 0) + l.qty) * 1000) / 1000;
  return { tomorrow: next.toISOString().slice(0, 10), weekday: DAYS[next.getUTCDay()], language: LANGUAGES[shop.language].english, goods: shop.goods.map((g) => ({ id: g.id, name: g.names.en ?? Object.values(g.names)[0], unit: g.unit, left: g.stock, sold: sold[g.id] ?? 0 })) };
}

/** The agent's answer -> { note, lines: [{ good, qty, unit, why }] }, with only what this shop sells and what a shop can carry home. */
export function checked(answer, asked, shop) {
  const goods = new Map(asked.goods.map((g) => [g.id, g])), seen = new Set(), own = LANGUAGES[shop.language].letters ?? shop.language;
  const said = (x, most) => (typeof x === 'string' && x.trim() && x.length <= most && !/[\d₹%]|https?:/.test(x) && alphabet(x) === own ? x.trim() : ''); // a number that nobody has counted is no reason
  const lines = (Array.isArray(answer?.buy) ? answer.buy : []).flatMap(({ id, qty, why }) => {
    const g = goods.get(id), step = STEP[g?.unit] ?? 1, many = Math.round(Number(qty) / step) * step; if (!g || seen.has(id) || !(many > 0)) return []; seen.add(id);
    return many > Math.max(MOST[g.unit] ?? 40, g.sold * 8) ? [] : [{ good: id, qty: many, unit: g.unit, why: said(why, 60) }]; // more than a week's worth is a mistake, not a plan
  });
  return { note: said(answer?.tomorrow, 160), lines };
}

export async function plan(shop, service) { const asked = question(shop), { found } = await service.agent('market', JSON.stringify(asked)); return checked(found, asked, shop); }
