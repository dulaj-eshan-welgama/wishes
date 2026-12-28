import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from '@/lib/site';
import '../fonts.css';
import '../motion.css';
import './card.css';

const title = 'Someone sent you a Valentine', description = 'Open the link to see it.';
export const metadata: Metadata = {
  title, description,
  robots: { index: false },
  icons: '/images/icon.svg',
  // The picture WhatsApp shows with the link. It needs the full address of the site.
  ...(siteUrl && { metadataBase: new URL(siteUrl), openGraph: { title, description, images: '/images/share.jpg' } })
};
export const viewport: Viewport = { themeColor: '#b5122f', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
