import { googleClientId } from '../../lib/google';

// Checks the ID token that "Continue with Google" gives the browser:
// https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
// The two settings are for test.mjs only. Online they are not set.
type Settings = { GOOGLE_KEYS?: string; GOOGLE_CLIENT_ID?: string };
type Claims = { iss?: string; aud?: string; exp?: number; sub?: string; email?: string; email_verified?: boolean; name?: string; hd?: string };

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const read = <T>(s: string) => JSON.parse(new TextDecoder().decode(bytes(s))) as T;

export async function googlePerson(token: string, env: object) {
  const { GOOGLE_KEYS: address = 'https://www.googleapis.com/oauth2/v3/certs', GOOGLE_CLIENT_ID: client = googleClientId } = env as Settings;
  const [head, body, signature, extra] = token.split('.');
  if (!client || !head || !body || !signature || extra !== undefined) return null;
  let kid: unknown, alg: unknown, claims: Claims, signed: Uint8Array<ArrayBuffer>;
  try { ({ kid, alg } = read<{ kid: unknown; alg: unknown }>(head)); claims = read<Claims>(body); signed = bytes(signature); } catch { return null; }
  if (alg !== 'RS256') return null;

  const res = await fetch(address, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!res.ok) throw new Error('Google did not return its keys: ' + res.status);
  const jwk = (await res.json<{ keys: (JsonWebKey & { kid: string })[] }>()).keys.find(k => k.kid === kid);
  if (!jwk) return null;
  const rsa = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e }, rsa, false, ['verify']);
  if (!await crypto.subtle.verify(rsa.name, key, signed, new TextEncoder().encode(`${head}.${body}`))) return null;

  const { iss, aud, exp, sub, email_verified, hd } = claims, email = claims.email?.trim().toLowerCase();
  if ((iss !== 'https://accounts.google.com' && iss !== 'accounts.google.com') || aud !== client) return null;
  if (!exp || exp * 1000 < Date.now() || !sub || !email || email.length > 200 || email_verified !== true) return null;
  // Google vouches for who owns the email now only when it runs the mailbox itself.
  return { sub, email, name: claims.name?.trim() || '', proven: email.endsWith('@gmail.com') || !!hd };
}
