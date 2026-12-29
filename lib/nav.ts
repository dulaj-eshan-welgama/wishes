import { occasions } from '@/occasions';

export type NavLink = { label: string; href: string; season?: boolean };

// Every page people can go to. The footer lists them all. Occasions add themselves.
export const wishLinks: NavLink[] = Object.entries(occasions).map(([id, o]) => ({ label: o.label, href: `/wishes/${id}/`, season: o.season }));
export const inviteLinks: NavLink[] = [
  { label: 'Invitations', href: '/invitations/' },
  { label: 'Wedding website', href: '/wedding-website/' }
];
// Left out of the menu at the top. Take a line away to show that link there again.
const hidden = ['/wishes/graduation/', '/wishes/wedding/', '/invitations/', '/wedding-website/'];
export const menuLinks = [...wishLinks, ...inviteLinks].filter(l => !hidden.includes(l.href));
export const account: NavLink | null = { label: 'My account', href: '/account/' };
