import { occasions } from '@/occasions';

export type NavLink = { label: string; href: string };

// The menu. Occasions add themselves.
export const wishLinks: NavLink[] = Object.entries(occasions).map(([id, o]) => ({ label: o.label, href: `/wishes/${id}/` }));
export const inviteLinks: NavLink[] = [
  { label: 'Invitations', href: '/invitations/' },
  { label: 'Wedding website', href: '/wedding-website/' }
];
export const account: NavLink | null = { label: 'My account', href: '/account/' };
