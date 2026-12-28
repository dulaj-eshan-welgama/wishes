import Image from 'next/image';
import { Maker } from '@/components/Maker';

const questions = [
  ['Do they need an app to open it?', 'No. The link opens in the browser that is already on their phone or computer.'],
  ['Will it work on a slow connection?', 'Yes. Each Valentine is smaller than a typical photo. If a phone can’t show 3D, it shows a picture of the design with your message.'],
  ['Can I change it after I send it?', 'No. Your message is stored inside the link, so a sent link stays the same. Make the change here and send the new link.'],
  ['Who can read my message?', 'Anyone who has the link. We don’t keep a copy of the names or the message.']
];

export default function Page() {
  return <>
    <header>
      <div className="wrap">
        <a className="logo" href="#top"><Image src="/images/icon.svg" alt="" width={34} height={34} />Wishes</a>
        <nav><a href="#make">Designs</a><a href="#questions">Questions</a></nav>
        <a className="btn small" href="#make">Make yours</a>
      </div>
    </header>

    <section className="hero" id="top">
      <div className="wrap">
        <div>
          <h1>Send a 3D Valentine on WhatsApp</h1>
          <p>Choose a design, write your message and send the link. It opens on their phone, with no app to install.</p>
          <a className="btn gold" href="#make">Make a Valentine</a>
        </div>
        <Image src="/images/balloons.webp" alt="Heart balloons with the word LOVE" width={640} height={640} preload />
      </div>
    </section>

    <Maker />

    <section className="ask" id="questions">
      <div className="wrap">
        <h2>Questions</h2>
        <div>
          {questions.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>

    <footer><div className="wrap"><span>Wishes</span><a href="#make">Make a Valentine</a></div></footer>
  </>;
}
