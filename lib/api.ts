import type { Invite } from './invite';

// Talks to the Cloudflare Worker in worker/. Its addresses start with /api/ on this same site:
// vercel.json forwards them when the site is online, next.config.ts while developing.
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const raw = body instanceof Blob;
  let res: Response;
  try {
    res = await fetch('/api/' + path.replace(/(\?|$)/, '/$1'), {
      method, body: raw ? body : body === undefined ? undefined : JSON.stringify(body),
      headers: raw ? { 'Content-Type': body.type } : body === undefined ? {} : { 'Content-Type': 'application/json' }
    });
  } catch { throw new ApiError(0, 'No connection. Check your internet and try again.'); }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(res.ok ? 502 : res.status, data?.error || 'The server did not answer. Try again in a minute.');
  return data;
}
export const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.');

// The password never leaves the device. It is stretched here, because Cloudflare's free plan
// does not give a request enough time to do it, and only the result is sent.
export async function keyFrom(email: string, password: string) {
  if (!crypto.subtle) throw new Error('Signing in needs a secure address that starts with https.');
  const bytes = (s: string) => new TextEncoder().encode(s);
  const base = await crypto.subtle.importKey('raw', bytes(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600_000, salt: bytes('wishes:' + email.trim().toLowerCase()) }, base, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export type User = { email: string; name: string };
export type Counts = { people: number; accepted: number; declined: number; waiting: number };
export type Saved = { id: string; slug: string; views: number; created_at: number; invite: Invite };
export type Guest = {
  id: string; code: string; name: string; seats: number; listed: number;
  answer: 'yes' | 'no' | null; people: number; note: string; opened_at: number | null; replied_at: number | null;
};
export type Visitor = Pick<Guest, 'code' | 'name' | 'seats' | 'answer' | 'people' | 'note'>;

export const photoUrl = (id: string) => `/api/photos/${id}/`;
export const inviteUrl = (slug: string, code = '') => `${location.origin}/i/${slug}/${code && '?g=' + code}`;

// Makes a photo small enough to send and to open on a slow phone.
export async function shrink(file: Blob): Promise<Blob> {
  const img = new Image(), url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k); canvas.height = Math.round(img.naturalHeight * k);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [.8, .65, .5, .35]) {
      const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/jpeg', quality));
      if (blob && blob.size < 400_000) return blob;
    }
  } catch { /* not a picture this browser can read */ } finally { URL.revokeObjectURL(url); }
  throw new Error('This photo could not be read. Try a JPG or PNG.');
}
