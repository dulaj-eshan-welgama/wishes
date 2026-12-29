import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons } from '@/lib/meta';
import { seasonScript } from '@/lib/new-year';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { openOccasions } from '@/occasions';
import '../fonts.css';
import '../motion.css';
import './maker.css';

const names = openOccasions.filter(([, o]) => !o.season).map(([, o]) => o.label);
const occasionNames = names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0];
export const metadata: Metadata = {
  title: { default: 'Wishes: 3D cards you send as a link', template: '%s | Wishes' },
  description: `Make a ${occasionNames} wish and send it on WhatsApp.`,
  icons
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: seasonScript }} /><SiteHeader />{children}<SiteFooter /></body></html>;
}
