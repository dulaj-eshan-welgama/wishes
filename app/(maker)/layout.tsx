import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { icons, shareMeta } from '@/lib/meta';
import { ends, seasonScript } from '@/lib/new-year';
import { festivalScript } from '@/lib/festival';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { openOccasions } from '@/occasions';
import { Analytics } from '@/components/Analytics';
import '../fonts.css';
import '../motion.css';
import './maker.css';

// New Year is named until the first build after it ends.
const names = openOccasions.filter(([, o]) => !o.season || Date.now() < ends()).map(([, o]) => o.label);
const list = (word: string) => names.length > 1 ? `${names.slice(0, -1).join(', ')} ${word} ${names.at(-1)}` : names[0];
const title = `Wishes: ${list('and')} cards you send as a link`;
const description = `Make a ${list('or')} wish with a 2D or 3D card and your own message, and send it on WhatsApp. Free, with nothing to install.`;
export const metadata: Metadata = {
  title: { default: title, template: '%s | Wishes' },
  description,
  ...shareMeta(title, description),
  icons
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: seasonScript + ';' + festivalScript }} /><SiteHeader />{children}<SiteFooter /><Analytics /></body></html>;
}
