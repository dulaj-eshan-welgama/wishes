import type { Metadata } from 'next';
import Image from 'next/image';
import { backdrop, DesignCard } from '@/components/DesignCard';
import { occasionPages, occasions } from '@/occasions';

type Props = { params: Promise<{ occasion: string }> };
export const dynamicParams = false;
export const generateStaticParams = occasionPages;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = occasions[(await params).occasion];
  return { title: o.title, description: `${o.line} Choose a 3D design, write your message and send it as a link.` };
}

// All the designs for one occasion.
export default async function Page({ params }: Props) {
  const { occasion } = await params, o = occasions[occasion];
  return (
    <main className="wrap occasion">
      <div className="banner" style={backdrop(occasion, o.designs[o.cover].theme)}>
        <div><h1>{o.title}</h1><p>{o.line}</p></div>
        <Image src={`/images/${o.cover}.webp`} alt="" width={640} height={640} preload />
      </div>
      <h2>Choose a design</h2>
      <div className="designs">{Object.keys(o.designs).map(d => <DesignCard key={d} occasion={occasion} design={d} />)}</div>
    </main>
  );
}
