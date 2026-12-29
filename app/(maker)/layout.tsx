import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons } from '@/lib/meta';
import { seasonScript } from '@/lib/new-year';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import '../fonts.css';
import '../motion.css';
import './maker.css';

export const metadata: Metadata = {
  title: { default: 'Wishes: 3D cards you send as a link', template: '%s | Wishes' },
  description: 'Make a 3D birthday, graduation, wedding or Valentine wish and send it on WhatsApp.',
  icons
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: seasonScript }} /><SiteHeader />{children}<SiteFooter /></body></html>;
}
