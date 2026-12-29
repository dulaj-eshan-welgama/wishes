import { firstOccasion, occasions } from '@/occasions';
import type { Wish } from '@/occasions/types';
import { siteUrl } from './site';

// Turns a wish into a link and back. The wish lives after the # sign,
// so browsers never send the names or the message to the server.
const KEYS: Record<keyof Wish, string> = { to: 't', from: 'f', message: 'm', lang: 'l', theme: 'c', design: 'd', motion: 'a' };
const LIMITS: Record<keyof Wish, number> = { to: 40, from: 40, message: 600, lang: 5, theme: 20, design: 20, motion: 20 };
const fields = Object.keys(KEYS) as (keyof Wish)[];

export function encode(occasion: string, wish: Wish) {
  const small: Record<string, string> = {};
  for (const k of fields) if (wish[k]) small[KEYS[k]] = wish[k];
  let s = '';
  new TextEncoder().encode(JSON.stringify(small)).forEach(b => { s += String.fromCharCode(b); });
  return occasion + '/' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// wish is null when the link holds none or is damaged.
export function decode(hash: string, fallback = firstOccasion): { occasion: string; wish: Wish | null; damaged?: boolean } {
  const [id, data] = hash.replace(/^#/, '').split('/');
  const occasion = Object.keys(occasions).includes(id) ? id : fallback;
  if (!data) return { occasion, wish: null };
  try {
    const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/'));
    const small = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    const wish = {} as Wish;
    for (const k of fields) wish[k] = String(small[KEYS[k]] || '').slice(0, LIMITS[k]);
    return { occasion, wish };
  } catch {
    return { occasion, wish: null, damaged: true };
  }
}

export function linkFor(occasion: string, wish: Wish) {
  // The form is at /make/<occasion>/, two folders below the site's own address.
  const base = siteUrl ? siteUrl + '/' : new URL('../../', location.href).href;
  return `${base}wish/${occasion}/#${encode(occasion, wish)}`;
}

// The key if the list has it, otherwise the first one. Links can hold anything, so this checks own keys only.
export const known = (list: object, key: string) => {
  const keys = Object.keys(list);
  return keys.includes(key) ? key : keys[0];
};

export const whatsapp = (text: string) => 'https://wa.me/?text=' + encodeURIComponent(text);
