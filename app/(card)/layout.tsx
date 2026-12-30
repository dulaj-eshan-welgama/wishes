import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons } from '@/lib/meta';
import { Analytics } from '@/components/Analytics';
import '../fonts.css';
import '../card-fonts.css';
import '../motion.css';
import './card.css';
import './lettering.css';
import '../art.css';

export const metadata: Metadata = { robots: { index: false }, icons };
export const viewport: Viewport = { themeColor: '#ffffff', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}<Analytics /></body></html>;
}
