// A purchase that plays by itself on the box, before anybody has touched it. In the first test in a real shop the shopkeeper
// had to be told what the box does. Whoever sees it do it once needs no telling. It is no film: the rules of the shop
// work it out, with its own goods and prices, as they would for a customer.

import ALL from '../box/words/all.js';
import { answer } from '../core/answer.js';
import { total } from '../core/bill.js';
import { say } from '../core/say.js';
import { apply, counter, openShop, strict, understand } from '../core/shop.js';

/** shop: a sample shop. -> [{ text, mine, view }]: what the customer says, and what Beram answers (mine), with the screen of that moment */
export function show(shop) {
  const { language, goods, name, upi, settings } = shop, [, ask, offer, take, end] = ALL[language].box.try, steps = []; let now = openShop({ kind: shop.kind, goods, name, language, upi, sample: true, settings, date: shop.day.date }), n = 0;
  const write = (more) => { const before = now, entry = { n: ++n, at: n, ...more }; now = apply(now, entry); return { before, entry }; };
  const goes = (text, facts) => {
    const { before, entry } = write({ ...(text && { said: text }), facts }), reply = answer(before, now, entry); if (text) steps.push({ text, mine: false, view: counter(now) });
    if (reply?.facts.length) write({ by: 'beram', facts: reply.facts }); if (reply?.plan) steps.push({ text: say(reply.plan, language, 1), mine: true, view: counter(now) });
  };
  const says = (text) => goes(text, strict(now, understand(now, text).facts));
  says(ask); const price = now.talk[now.topic]?.offers.at(-1); if (!price) return []; says(offer.replace('{n}', price - 5)); says(take); says(end); if (total(now.bill)) goes(null, [{ do: 'money', rupees: total(now.bill) }]);
  return steps;
}
