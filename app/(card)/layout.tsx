import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from '@/lib/site';
import '../fonts.css';
import '../motion.css';
import './card.css';

const title = 'Someone sent you a Valentine', description = 'Open the link to see it.';
// Vercel gives its own address while building, so the picture works there without any setting.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const address = siteUrl || (vercel ? 'https://' + vercel : '');

export const metadata: Metadata = {
  title, description,
  robots: { index: false },
  icons: '/images/icon.svg',
  // The picture WhatsApp shows with the link. It needs the full address of the site.
  ...(address && { metadataBase: new URL(address), openGraph: { title, description, images: '/images/share.jpg' } })
};
export const viewport: Viewport = { themeColor: '#b5122f', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
