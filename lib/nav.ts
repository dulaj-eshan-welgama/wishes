import { openOccasions } from '@/occasions';
import { isPaused } from './paused';

export type NavLink = { label: string; href: string; season?: boolean };

// Every page people can go to. Occasions add themselves. lib/paused.ts leaves some out for now.
export const wishLinks: NavLink[] = openOccasions.map(([id, o]) => ({ label: o.label, href: `/wishes/${id}/`, season: o.season }));
export const inviteLinks: NavLink[] = [
  { label: 'Invitations', href: '/invitations/' },
  { label: 'Wedding website', href: '/wedding-website/' }
].filter(l => !isPaused(l.href.slice(1, -1)));
export const menuLinks = [...wishLinks, ...inviteLinks];
export const account: NavLink | null = { label: 'My account', href: '/account/' };
