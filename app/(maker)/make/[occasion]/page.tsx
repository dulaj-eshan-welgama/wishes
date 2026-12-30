import { mainAddress, pictureFor, shareMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { Paused } from '@/components/Paused';
import { SeasonOver } from '@/components/new-year/SeasonOver';
import { Maker } from '@/components/Maker';
import { isPaused } from '@/lib/paused';
import { occasionPages, occasions } from '@/occasions';

type Props = { params: Promise<{ occasion: string }> };
export const dynamicParams = false;
export const generateStaticParams = occasionPages;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { occasion } = await params, o = occasions[occasion];
  if (isPaused(occasion)) return { title: 'Not available right now', robots: { index: false } };
  const title = `Make a ${o.thing}`, description = `Write your message, see how it looks and send your ${o.thing} as a link.`;
  return { title, description, ...shareMeta(title, description, pictureFor(occasion)), ...mainAddress(`/make/${occasion}/`) };
}

export default async function Page({ params }: Props) {
  const { occasion } = await params;
  if (isPaused(occasion)) return <Paused />;
  if (!occasions[occasion].season) return <Maker occasion={occasion} />;
  return <><SeasonOver /><div className="season"><Maker occasion={occasion} /></div></>;
}
