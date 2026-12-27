// The finger on the owner's phone. What this page gets is a signature, never the finger: see server/finger.js.
// A phone without a sensor asks for whatever opens its screen, that is as good.

const text = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''), bytes = (t) => Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const LONG = 60_000; // milliseconds the phone waits for the finger

/** Can this phone do it at all? */
export const can = async () => { try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } };
/** For the first time: the phone makes a key of its own for this shop, and keeps it. */
export async function make(dare, shop) {
  const { response: r, id } = await navigator.credentials.create({ publicKey: {
    challenge: bytes(dare), timeout: LONG, attestation: 'none', rp: { name: 'Beram' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: shop, displayName: shop },
    pubKeyCredParams: [-7, -257].map((alg) => ({ type: 'public-key', alg })), authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
  } });
  return { id, key: text(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), client: text(r.clientDataJSON) };
}
/** Every time after that. */
export async function use(dare, ids) {
  const { response: r, id } = await navigator.credentials.get({ publicKey: { challenge: bytes(dare), timeout: LONG, userVerification: 'required', allowCredentials: ids.map((x) => ({ type: 'public-key', id: bytes(x), transports: ['internal'] })) } });
  return { id, auth: text(r.authenticatorData), client: text(r.clientDataJSON), sign: text(r.signature) };
}
