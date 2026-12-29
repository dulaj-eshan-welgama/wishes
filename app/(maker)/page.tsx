import Image from 'next/image';
import { DesignCard, Picture } from '@/components/DesignCard';
import { cardOf } from '@/lib/art';
import { occasions } from '@/occasions';

const steps = [
  ['Choose a design', 'Pick the occasion, then a 2D or 3D design that suits them.'],
  ['Write your message', 'Use one of our messages or your own, in English, Sinhala or Tamil.'],
  ['Send the link', 'Share it on WhatsApp. They tap it and the design opens on their phone.']
];
const favourites = [['birthday', 'party-balloons'], ['valentine', 'tea-for-two'], ['graduation', 'book-stack'], ['birthday', 'king-coconut'], ['wedding', 'wedding-lamp'], ['valentine', 'elephant-pair']];
const questions = [
  ['Do I need an account?', 'Yes, to make a wish. It is free and takes an email and a password. The person who gets your wish does not need one.'],
  ['Do they need an app to open it?', 'No. The link opens in the browser that is already on their phone or computer.'],
  ['Will it work on a slow connection?', 'Yes. Each wish is smaller than a typical photo. If a phone can’t show a 3D design, it shows a picture of it with your message.'],
  ['Can I change a wish after I send it?', 'No. Your message is stored inside the link, so a sent link stays the same. Make the change here and send the new link.'],
  ['Who can read my message?', 'Anyone who has the link. We don’t keep a copy of the names or the message in a wish.']
];

export default function Page() {
  return <main>
    <section className="hero">
      <div className="wrap">
        <div>
          <h1>Send a wish on WhatsApp</h1>
          <p>Choose a design, write your message and send the link. It opens on their phone, with no app to install.</p>
          <a className="btn" href="#occasions">Make a wish</a>
        </div>
        <div className="group" aria-hidden="true">
          {['love-letter', 'proud-graduate', 'party-cat'].map(d => <Image key={d} src={cardOf(d)} alt="" width={800} height={500} preload />)}
        </div>
      </div>
    </section>

    <section className="band wrap" id="occasions">
      <h2>What are you celebrating?</h2>
      <div className="tiles">
        {Object.entries(occasions).map(([id, o]) => (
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
