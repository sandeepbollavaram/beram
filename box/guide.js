// Whoever comes for the first time does not know what to say. One line on the page is always the next sentence of a purchase:
// it can be said, or touched. It follows the bill and not a script, so it is right again after a detour.

/** Whoever stands here as the owner asks the books: three questions, one after the other. */
export const rule = (view, words, at = 0) => (view?.sample && words?.length ? { step: 'boss', text: words[at % words.length] } : null);

/** view: the counter. -> { step, text } or null. ask, offer, take, end: a sentence. owner: the purchase is over, now the other side */
export function guide(view, words) {
  if (!view?.sample || !words) return null; const { bill, talk } = view, offers = talk?.offers ?? [], [, ask, offer, take, end, owner] = words, last = offers.at(-1);
  if (bill.status === 'paid') return { step: 'owner', text: owner }; if (bill.status === 'paying') return null; // the phone comes up, and with it "pay"
  if (bill.lines.length && !talk?.open) return { step: 'end', text: end }; if (!offers.length) return { step: 'ask', text: ask };
  return offers.length === 1 && last > 9 ? { step: 'offer', text: offer.replace('{n}', last - 5) } : { step: 'take', text: take };
}
