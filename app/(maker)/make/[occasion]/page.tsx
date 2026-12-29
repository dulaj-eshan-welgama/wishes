import type { Metadata } from 'next';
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
  return <Maker occasion={(await params).occasion} />;
}
