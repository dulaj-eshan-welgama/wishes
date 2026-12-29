import type { Metadata } from 'next';
import { Card } from '@/components/Card';
import { cardMeta } from '@/lib/meta';
import { occasionPages, occasions } from '@/occasions';

type Props = { params: Promise<{ occasion: string }> };
export const dynamicParams = false;
// New Year has a page of its own, in ../new-year/.
export const generateStaticParams = () => occasionPages().filter(p => !occasions[p.occasion].season);

// Each occasion has its own title and picture in the WhatsApp chat.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { occasion } = await params;
  return cardMeta(`Someone sent you a ${occasions[occasion].thing}`, `/images/share-${occasion}.jpg`);
}

export default async function Page({ params }: Props) {
  return <>
    <Card occasion={(await params).occasion} />
    <noscript><p style={{ padding: 24 }}>Turn on JavaScript to open this wish.</p></noscript>
  </>;
}
