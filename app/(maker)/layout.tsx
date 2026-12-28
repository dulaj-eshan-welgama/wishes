import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../fonts.css';
import '../motion.css';
import './maker.css';

export const metadata: Metadata = {
  title: '3D Valentine maker',
  description: 'Make a Valentine in 3D and send it as a link.',
  icons: '/images/icon.svg'
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
