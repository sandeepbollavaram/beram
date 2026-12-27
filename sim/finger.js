// A pretend phone with a finger on it: it signs as a real one does, see server/finger.js.
import { createHash, generateKeyPairSync, sign as signs } from 'node:crypto';

const b64 = (x) => Buffer.from(x).toString('base64url');
export function phone(alg = -7) {
  const { publicKey, privateKey } = alg === -7 ? generateKeyPairSync('ec', { namedCurve: 'P-256' }) : generateKeyPairSync('rsa', { modulusLength: 2048 }), id = b64(createHash('sha256').update(publicKey.export({ type: 'spki', format: 'der' })).digest()), client = (type, challenge, origin) => Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
  return { id, make: (challenge, origin) => ({ id, key: b64(publicKey.export({ type: 'spki', format: 'der' })), alg, client: b64(client('webauthn.create', challenge, origin)) }),
    use: (challenge, origin, flags = 5) => { const c = client('webauthn.get', challenge, origin), auth = Buffer.concat([createHash('sha256').update(new URL(origin).hostname).digest(), Buffer.from([flags, 0, 0, 0, 1])]), all = Buffer.concat([auth, createHash('sha256').update(c).digest()]); return { id, auth: b64(auth), client: b64(c), sign: b64(signs('sha256', all, privateKey)) }; } };
}
