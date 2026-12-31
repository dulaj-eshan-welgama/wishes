import type { CSSProperties } from 'react';
import Image from 'next/image';
import { measurementId } from '@/lib/analytics';
import { DesignCard, Picture } from '@/components/DesignCard';
import { cardOf } from '@/lib/art';
import { mainAddress } from '@/lib/meta';
import { isPaused } from '@/lib/paused';
import { publicUrl } from '@/lib/site';
import { openOccasions } from '@/occasions';

export const metadata = mainAddress('/');

// The name Google shows with the site.
const about = {
  '@context': 'https://schema.org', '@type': 'WebSite', name: 'Wishes', url: publicUrl + '/',
  publisher: { '@type': 'Organization', name: 'DDWorks', url: 'https://ddworks.online/' }
};

const steps = [
  ['Choose a design', 'Pick the occasion, then a 2D or 3D design that suits them.'],
  ['Write your message', 'Use one of our messages or your own, in English, Sinhala or Tamil.'],
  ['Send the link', 'Share it on WhatsApp. They tap it and the design opens on their phone.']
];
// Designs shown on this page, best first. The ones lib/paused.ts leaves out are skipped.
const shown = (designs: string[][], count: number) => designs.filter(([occasion]) => !isPaused(occasion)).slice(0, count);
const hero = shown([['valentine', 'love-letter'], ['graduation', 'proud-graduate'], ['birthday', 'birthday-words'], ['birthday', 'party-cat']], 3);
const favourites = shown([['birthday', 'party-balloons'], ['valentine', 'tea-for-two'], ['graduation', 'book-stack'], ['birthday', 'king-coconut'], ['wedding', 'wedding-lamp'], ['valentine', 'elephant-pair'], ['valentine', 'heart-ring'], ['birthday', 'birthday-cake']], 6);
const questions = [
  ['Do I need an account?', 'Yes, to make a wish. It is free and takes an email and a password. The person who gets your wish does not need one.'],
  ['Do they need an app to open it?', 'No. The link opens in the browser that is already on their phone or computer.'],
  ['Will it work on a slow connection?', 'Yes. Each wish is smaller than a typical photo. If a phone can’t show a 3D design, it shows a picture of it with your message.'],
  ['Can I change a wish after I send it?', 'No. Your message is stored inside the link, so a sent link stays the same. Make the change here and send the new link.'],
  ['Who can read my message?', 'Anyone who has the link. We don’t keep a copy of the names or the message in a wish.'],
  ...(measurementId ? [['Do you count visits?', 'Yes, with Google Analytics. It tells us which pages are opened, on what kind of device and in which country, and how wishes are sent. It uses cookies in most countries. The names and messages in a wish are never sent to Google.']] : [])
];

export default function Page() {
  return <main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
    <section className="festival" aria-labelledby="beach">
      <picture><source media="(min-width:700px)" srcSet="/images/beach-wide.webp" /><img src="/images/beach-tall.webp" alt="" width={860} height={1000} fetchPriority="low" /></picture>
      <div className="wrap">
        <h2 id="beach">Spend New Year’s Eve on the beach</h2>
        <p>Watch the sunset, light a lantern and take photos. At midnight on your clock, drones count down and the fireworks start.</p>
        <a className="btn" href="/beach/">Go to the beach</a>
      </div>
    </section>

    <section className="hero">
      <div className="wrap">
        <div>
          <h1>Send a wish on WhatsApp</h1>
          <p>Choose a design, write your message and send the link. It opens on their phone, with no app to install.</p>
          <a className="btn" href="#occasions">Make a wish</a>
        </div>
        <div className="group" aria-hidden="true">
          {hero.map(([, d]) => <Image key={d} src={cardOf(d)} alt="" width={800} height={500} preload />)}
        </div>
      </div>
    </section>

    <section className="band wrap" id="occasions">
      <h2>What are you celebrating?</h2>
      <div className="tiles" style={{ '--tiles': openOccasions.length } as CSSProperties}>
        {openOccasions.map(([id, o]) => (
          <a className={o.season ? 'tile season' : 'tile'} key={id} href={`/wishes/${id}/`}>
            <Picture occasion={id} design={o.cover} /><span className="name">{o.label}</span>
          </a>
        ))}
      </div>
    </section>

    <section className="tint" id="how">
      <div className="wrap band">
        <h2>How it works</h2>
        <ol className="steps">{steps.map(([title, text], i) => <li key={title}><span className="num">{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div>
    </section>

    <section className="band wrap">
      <h2>Start with one of these</h2>
      <div className="designs">{favourites.map(([o, d]) => <DesignCard key={d} occasion={o} design={d} />)}</div>
    </section>

    <section className="ask" id="questions">
      <div className="wrap">
        <h2>Questions</h2>
        <div>{questions.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
  </main>;
}
