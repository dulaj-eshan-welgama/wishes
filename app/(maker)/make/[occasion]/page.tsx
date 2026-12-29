import type { Metadata } from 'next';
import { SeasonOver } from '@/components/new-year/SeasonOver';
import { Maker } from '@/components/Maker';
import { occasionPages, occasions } from '@/occasions';

type Props = { params: Promise<{ occasion: string }> };
export const dynamicParams = false;
export const generateStaticParams = occasionPages;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = occasions[(await params).occasion];
  return { title: `Make a ${o.thing}`, description: `Write your message, see how it looks and send your ${o.thing} as a link.` };
}

export default async function Page({ params }: Props) {
  const { occasion } = await params;
  if (!occasions[occasion].season) return <Maker occasion={occasion} />;
  return <><SeasonOver /><div className="season"><Maker occasion={occasion} /></div></>;
}
