import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons } from '@/lib/meta';
import { Analytics } from '@/components/Analytics';
import '../fonts.css';
import './beach.css';

export const metadata: Metadata = { icons };
export const viewport: Viewport = { themeColor: '#0f1d36', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}<Analytics /></body></html>;
}
