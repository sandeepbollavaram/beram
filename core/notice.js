// What the owner's phone reports when money comes in: a message of the bank or of a payment app, in whatever words that
// app likes. Only money that has arrived counts. What cannot be read for certain is no payment.

const SUM = /(?:₹|(?<![a-z])(?:rs|inr)\.?|రూ\.?|रु\.?|ரூ\.?)\s*:?\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*(?:\.\d{1,2})?)\s*(?:rupees|రూపాయ|रुपये|रुपए|ரூபாய்)/gi;
const IN = /credited|received|has sent|sent you|paid you|you(?:'ve| have)? got|అందుకున్నారు|అందాయి|వచ్చాయి|జమ|क्रेडिट|मिले|प्राप्त|जमा|பெற்றீர்கள்|பெறப்பட்டது|வரவு|கிடைத்தது/i;
const NOT = /debited|you(?:'ve| have)? (?:paid|sent)|(?:paid|sent) to|request|fail|declin|pending|(?:will|shall|would|to) be|get up to|is your otp|otp (?:is|for)|loan|cash ?back|reward|voucher|refund|revers|is due|withdrawn|spent|mandate|autopay|డెబిట్|అభ్యర్థ|విఫల|పెండింగ్|डेबिट|अनुरोध|असफल|लंबित|டெபிட்|கோரிக்கை|தோல்வி/i;

/** A message -> { rupees, ref } or null. `ref` is the number of the payment, if the message names it. */
export function arrived(text) {
  const plain = String(text).normalize('NFC').replace(/\s+/g, ' ').slice(0, 1000);
  if (!IN.test(plain) || NOT.test(plain)) return null;
  for (const m of plain.matchAll(SUM)) {
    if (/bal\w*[^a-z]{0,4}$/i.test(plain.slice(0, m.index))) continue; // what is left in the bank
    const rupees = Number((m[1] ?? m[2]).replace(/,/g, '')), ref = plain.match(/(?<!\d)\d{12}(?!\d)/)?.[0] ?? null;
    return rupees > 0 && rupees < 1e6 ? { rupees, ref } : null;
  }
  return null;
}
