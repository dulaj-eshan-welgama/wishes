import { artThemes } from './art';
import type { Theme } from '@/occasions/types';

// What an invitation holds. The form, the guest page and the Cloudflare Worker all use this file,
// so a new field is added here once.
export type Kind = 'card' | 'wedding';
export type Part = { name: string; time: string; place: string };
export type Invite = {
  kind: Kind; event: string;
  title: string;                    // a card's headline, for events without a couple
  one: string; two: string;         // the couple
  hosts: string; message: string;
  date: string; time: string;       // 2027-02-14 and 18:30, in Sri Lankan time
  place: string; address: string; map: string;
  parts: Part[];                    // the order of the day
  story: string; dress: string; phone: string;
  photos: string[];
  lang: string; theme: string; design: string; letters: string;
  reply: boolean; replyBy: string; most: number;
};

const TEXT = {
  event: 20, title: 80, one: 40, two: 40, hosts: 160, message: 500, date: 10, time: 5, place: 80, address: 160, map: 500,
  story: 1200, dress: 80, phone: 20, lang: 5, theme: 20, design: 30, letters: 20, replyBy: 10
} as const;
export const limits = { ...TEXT, parts: 8, photos: 4, most: 20 };

export const blank: Invite = {
  kind: 'card', event: 'wedding', title: '', one: '', two: '', hosts: '', message: '', date: '', time: '', place: '', address: '', map: '',
  parts: [], story: '', dress: '', phone: '', photos: [], lang: 'en', theme: 'ivory', design: 'flower-heart', letters: 'classic',
  reply: true, replyBy: '', most: 4
};

const isDate = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s));
const isTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v : '').slice(0, max);

// Makes a safe invitation out of anything: drafts, form data and what arrives over the network.
export function clean(input: unknown): Invite {
  const from = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const out = { ...blank, kind: from.kind === 'wedding' ? 'wedding' : 'card' } as Invite;
  for (const k of Object.keys(TEXT) as (keyof typeof TEXT)[]) if (typeof from[k] === 'string') out[k] = text(from[k], TEXT[k]);
  for (const k of ['date', 'replyBy'] as const) if (!isDate(out[k])) out[k] = '';
  if (!isTime(out.time)) out.time = '';
  if (!/^https?:\/\/[^\s]+$/i.test(out.map)) out.map = '';
  out.phone = out.phone.replace(/[^\d+ ]/g, '');
  out.parts = (Array.isArray(from.parts) ? from.parts : []).slice(0, limits.parts).map(p => {
    const time = text(p?.time, 5);
    return { name: text(p?.name, 60), time: isTime(time) ? time : '', place: text(p?.place, 80) };
  });
  out.photos = (Array.isArray(from.photos) ? from.photos : []).filter(p => typeof p === 'string' && /^[a-z0-9]{24}$/.test(p)).slice(0, limits.photos);
  out.reply = from.reply !== false;
  out.most = Math.max(1, Math.min(limits.most, Math.round(Number(from.most)) || blank.most));
  return out;
}

// Events with a couple ask for two names, the others for a headline.
export const events: Record<string, { label: string; couple?: boolean; hint?: string }> = {
  wedding: { label: 'Wedding', couple: true },
  homecoming: { label: 'Homecoming', couple: true },
  engagement: { label: 'Engagement', couple: true },
  birthday: { label: 'Birthday', hint: 'Senuri is turning 5' },
  graduation: { label: 'Graduation', hint: 'Dinuka is graduating' },
  house: { label: 'House warming', hint: 'Come and see our new home' },
  party: { label: 'Party', hint: 'New Year’s Eve at our place' }
};
export const eventOf = (i: Invite) => (Object.hasOwn(events, i.event) ? i.event : 'wedding');
export const hasCouple = (i: Invite) => i.kind === 'wedding' || !!events[eventOf(i)].couple;
export const nameOf = (i: Invite) => (hasCouple(i) ? [i.one, i.two].map(s => s.trim()).filter(Boolean).join(' & ') : i.title.trim());

// What is still empty and must not be, in the order of the form.
export function missing(i: Invite): Partial<Record<keyof Invite, string>> {
  const need: Partial<Record<keyof Invite, string>> = {};
  if (hasCouple(i)) {
    if (!i.one.trim()) need.one = 'Add the first name.';
    if (!i.two.trim()) need.two = 'Add the second name.';
  } else if (!i.title.trim()) need.title = 'Add a headline.';
  if (!i.date) need.date = 'Choose the date.';
  if (!i.place.trim()) need.place = 'Add the place.';
  return need;
}

export const letterings: Record<string, string> = { classic: 'Classic', script: 'Handwritten', plain: 'Plain' };

export const themes: Record<string, Theme> = {
  ivory: { label: 'Ivory', bg: '#f3ead9', glow: '#fffaf0', ink: '#43301a', button: '#7a5318', buttonInk: '#fffaf0', petal: '#fffdf8', core: '#f2ab1d', blush: '#ffb3b0', shade: '#cfa08e', inner: '#8a6a3a' },
  maroon: { label: 'Maroon', bg: '#5b1020', glow: '#8a2033', ink: '#ffe9cf', button: '#d99b26', buttonInk: '#40080f', petal: '#fff6e8', core: '#f6b52c', blush: '#f0a58f', shade: '#b9606a', inner: '#33060f' },
  leaf: { label: 'Green', bg: '#234234', glow: '#3d6751', ink: '#f6f0dc', button: '#d99b26', buttonInk: '#1c3126', petal: '#fffdf4', core: '#f4b52b', blush: '#f7d7a4', shade: '#86a892', inner: '#14281f' },
  pink: { label: 'Pink', bg: '#f7d9d6', glow: '#fff1ee', ink: '#5c1a2e', button: '#b5122f', buttonInk: '#fff4f1', petal: '#fffaf8', core: '#f5a93b', blush: '#ff9fae', shade: '#cf8391', inner: '#a14a5e' },
  sea: { label: 'Blue', bg: '#173a5c', glow: '#2f638f', ink: '#eef6ff', button: '#d99b26', buttonInk: '#12304d', petal: '#fbfdff', core: '#f9bf45', blush: '#cfe3f7', shade: '#7f9fbe', inner: '#0c2238' },
  ...artThemes
};

export const mapLink = (i: Invite) =>
  i.map || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([i.place, i.address].filter(Boolean).join(', '));
export const startOf = (i: Invite) => (i.date ? Date.parse(`${i.date}T${i.time || '09:00'}:00+05:30`) : 0);
// Replies are open until the end of the last day, in Sri Lanka.
export const repliesClosed = (i: Invite, now = Date.now()) => {
  const last = i.replyBy || i.date;
  return !!last && now > Date.parse(last + 'T23:59:59+05:30');
};
