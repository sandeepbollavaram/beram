// For a server that strangers may use. Every rupee that goes to Sarvam is counted: for the whole day, and for each guest.
// When a purse is empty Beram goes on without Sarvam: one can type, the rules understand, and it answers in writing.

import { PRICE } from './sarvam.js';
import { today } from './shops.js';

/** day, guest: rupees. -> (guest) => { ear, mind, voice, empty(), spent } ; `guest` is any object that stays the same for one visitor */
export function purse(service, { day = Infinity, guest: each = Infinity } = {}) {
  let date = '', all = 0; const own = new WeakMap();
  const roll = () => { const now = today(); if (now !== date) { date = now; all = 0; } };
  return (guest) => {
    const pay = (rupees) => { roll(); all += rupees; own.set(guest, (own.get(guest) ?? 0) + rupees); }, empty = () => { roll(); return all >= day || (own.get(guest) ?? 0) >= each; };
    return {
      empty, get spent() { return own.get(guest) ?? 0; },
      ear(options) { const e = service.ear(options); return { ...e, sound(bytes) { pay((bytes.length / 32_000) * PRICE.second); e.sound(bytes); } }; },
      async mind(...a) { if (empty()) throw new Error('The purse is empty'); const r = await service.mind(...a); pay(r.rupees); return r; },
      async* voice(text, language) { if (empty()) return; pay(text.length * PRICE.letter); yield* service.voice(text, language); },
    };
  };
}
