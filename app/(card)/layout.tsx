import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../fonts.css';
import '../motion.css';
import './card.css';

export const metadata: Metadata = { robots: { index: false }, icons: '/images/icon.svg' };
export const viewport: Viewport = { themeColor: '#ffffff', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
