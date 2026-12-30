import type { Metadata } from 'next';
import Image from 'next/image';
import { Paused } from '@/components/Paused';
import { SeasonOver } from '@/components/new-year/SeasonOver';
import { backdrop, DesignCard, Picture } from '@/components/DesignCard';
import { isArt, pictureOf } from '@/lib/art';
import { mainAddress, pictureFor, shareMeta } from '@/lib/meta';
import { year } from '@/lib/new-year';
import { isPaused } from '@/lib/paused';
import { occasionPages, occasions, offered } from '@/occasions';

type Props = { params: Promise<{ occasion: string }> };
export const dynamicParams = false;
export const generateStaticParams = occasionPages;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { occasion } = await params, o = occasions[occasion];
  if (isPaused(occasion)) return { title: 'Not available right now', robots: { index: false } };
  const title = `${o.title}${o.season ? ' ' + year : ''}: cards to send on WhatsApp`;
  const description = `${offered(occasion).length} ${o.label} cards for your own message, sent as a link. ${o.line}`;
  return { title, description, ...shareMeta(title, description, pictureFor(occasion)), ...mainAddress(`/wishes/${occasion}/`) };
}

// All the designs for one occasion.
export default async function Page({ params }: Props) {
  const { occasion } = await params, o = occasions[occasion];
  if (isPaused(occasion)) return <Paused />;
  const flat = offered(occasion).filter(isArt), deep = offered(occasion).filter(d => !isArt(d));
  const list = (designs: string[]) => <div className="designs">{designs.map(d => <DesignCard key={d} occasion={occasion} design={d} />)}</div>;
  return <>
    {o.season && <SeasonOver />}
    <main className={o.season ? 'wrap occasion season' : 'wrap occasion'}>
      <div className="banner" style={backdrop(occasion, o.designs[o.cover].theme)}>
        <div><h1>{o.title}</h1><p>{o.line}</p></div>
        {isArt(o.cover) ? <Picture occasion={occasion} design={o.cover} first /> : <Image src={pictureOf(o.cover)} alt="" width={640} height={640} preload />}
      </div>
      <h2>Choose a design</h2>
      {!deep.length ? list(flat) : flat.length ? <><h3>2D designs</h3>{list(flat)}<h3>3D designs</h3>{list(deep)}</> : list(deep)}
    </main>
  </>;
}
