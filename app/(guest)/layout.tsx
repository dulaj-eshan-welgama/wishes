import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons } from '@/lib/meta';
import '../fonts.css';
import './guest.css';
import '../art.css';

// The Worker replaces the title and adds the names and the photo for WhatsApp.
export const metadata: Metadata = { title: 'Invitation', robots: { index: false }, icons };
export const viewport: Viewport = { themeColor: '#f3ead9', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
