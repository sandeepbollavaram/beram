// The owner puts a finger on their own phone, and the box knows who is standing there. The finger never leaves the phone:
// the phone keeps a secret key behind it (WebAuthn, https://www.w3.org/TR/webauthn-3/) and signs a number that this server
// has just made up. Kept here is only the public key, which opens nothing.

const from64 = (text) => Buffer.from(String(text ?? ''), 'base64url'), { subtle } = globalThis.crypto;
const HOW = { '-7': [{ name: 'ECDSA', namedCurve: 'P-256' }, { name: 'ECDSA', hash: 'SHA-256' }], '-257': [{ name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, 'RSASSA-PKCS1-v1_5'] }; // phones, and Windows Hello
export const MOST = 3; // so many people may be owners of one shop
export const dare = () => Buffer.from(globalThis.crypto.getRandomValues(new Uint8Array(32))).toString('base64url');

/** What the browser says it has signed: for this very question, on this very page. */
function meant(client, type, asked, origin) { try { const said = JSON.parse(from64(client).toString('utf8')); return Boolean(asked) && said.type === type && said.challenge === asked && said.origin === origin && !said.crossOrigin; } catch { return false; } }
/** Two numbers in a wrapping (DER) -> the 64 bytes that the crypto of the browser and of Cloudflare want. */
export function unwrap(sign) {
  const out = Buffer.alloc(64); let at = 2; if (sign[0] !== 0x30 || sign[1] !== sign.length - 2) return null;
  for (const end of [32, 64]) { if (sign[at] !== 2) return null; const long = sign[at + 1], n = sign.subarray(at + 2, at + 2 + long), bare = n.subarray(Math.max(0, n.findIndex((x) => x !== 0))); if (n.length !== long || bare.length > 32) return null; bare.copy(out, end - bare.length); at += 2 + long; }
  return at === sign.length ? out : null;
}
/** A finger is shown for the first time. -> { id, key, alg } to be kept, or null */
export async function shown({ id, key, alg, client } = {}, asked, origin) {
  if (!HOW[alg] || !/^[\w-]{16,1400}$/.test(id ?? '') || !/^[\w-]{40,900}$/.test(key ?? '') || !meant(client, 'webauthn.create', asked, origin)) return null;
  try { await subtle.importKey('spki', from64(key), HOW[alg][0], false, ['verify']); return { id, key, alg: Number(alg) }; } catch { return null; }
}
/** Is it one of these fingers, now, on this page? */
export async function fits(fingers, { id, auth, client, sign } = {}, asked, origin) {
  const finger = fingers.find((f) => f.id === id), data = from64(auth); if (!finger || data.length < 37 || !meant(client, 'webauthn.get', asked, origin)) return false;
  const here = Buffer.from(await subtle.digest('SHA-256', Buffer.from(new URL(origin).hostname))); if (!data.subarray(0, 32).equals(here) || (data[32] & 0b101) !== 0b101) return false; // somebody was there, and the phone has checked who
  const [how, check] = HOW[finger.alg], signed = finger.alg === -7 ? unwrap(from64(sign)) : from64(sign); if (!signed) return false;
  try { return await subtle.verify(check, await subtle.importKey('spki', from64(finger.key), how, false, ['verify']), signed, Buffer.concat([data, Buffer.from(await subtle.digest('SHA-256', from64(client)))])); } catch { return false; }
}
