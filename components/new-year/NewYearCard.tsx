'use client';
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ends, rightToLeft, starts, year } from '@/lib/new-year';
import { timeWords } from '@/lib/motion';
import { decode, known, whatsapp } from '@/lib/wish';
import { occasions } from '@/occasions';
import { units } from '@/occasions/new-year';
import type { Wish } from '@/occasions/types';
import { Words } from '../Words';
import { digits } from './digits';
import { Envelope } from './Envelope';
import { startSky } from './sky';

const kind = occasions['new-year'];
const ID = 'new-year';
type Phase = 'wait' | 'wish' | 'over';
const phaseAt = (now: number): Phase => (now < starts() ? 'wait' : now < ends() ? 'wish' : 'over');
const COLOURS = ['#ffc83d', '#ff6f86', '#5fd0d6', '#fff6ea'];

// The page a recipient opens: a countdown to midnight by their own clock, then the wish, then nothing once 1 January is over.
export function NewYearCard() {
  const [card, setCard] = useState<Wish | null>(null);
  const [damaged, setDamaged] = useState(false);
  const [embedded, setEmbedded] = useState(false);
  const [asked, setAsked] = useState<Phase | null>(null);   // the form's preview may look at either part at any time
  const [now, setNow] = useState(0);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [opened, setOpened] = useState(false);              // the card is out of its envelope
  const [still, setStill] = useState(false);                // the person asked their device for less movement
  const current = useRef<Wish | null>(null);
  const page = useRef<HTMLElement>(null), sky = useRef<HTMLDivElement>(null), letter = useRef<HTMLElement>(null);

  useEffect(() => {
    const read = () => {
      const { occasion, wish, damaged } = decode(location.hash, ID);
      const mine = occasion === ID;
      current.current = { ...kind.sample, ...(mine && wish) };
      setCard(current.current); setDamaged(!!damaged || !mine); setNow(Date.now()); setRound(n => n + 1);
      setOpened(false); setStill(matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  // The clock is read each time, so a phone that slept shows the right time as soon as it wakes.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);

  useEffect(() => {
    if (parent === self) return;
    setEmbedded(true);
    const listen = (e: MessageEvent) => {
      if (e.source !== parent || e.data?.app !== 'wishes') return;
      const next = e.data.wish as Partial<Wish> | undefined, old = current.current;
      if (next && old && Object.entries(next).some(([k, v]) => old[k as keyof Wish] !== v)) {
        current.current = { ...old, ...next };
        setCard(current.current); setPlaying(false);
      }
      if (typeof e.data.open === 'boolean') { setAsked(e.data.open ? 'wish' : 'wait'); setPlaying(true); setRound(n => n + 1); }
    };
    addEventListener('message', listen);
    parent.postMessage({ app: 'wishes', ready: true }, '*');
    return () => removeEventListener('message', listen);
  }, []);

  const phase = asked || phaseAt(now);
  const design = known(kind.designs, card?.design || ''), lang = known(kind.words, card?.lang || '');
  const theme = kind.themes[kind.designs[design].theme], words = kind.words[lang];
  const ready = !!card;
  const opening = phase === 'wish' && !opened && !still;

  // Midnight, or a change of what the preview shows, starts the words again.
  // The preview opens the envelope again each time it comes back from the countdown, but not for every change in the form.
  useEffect(() => { setPlaying(true); if (phase !== 'wish') setOpened(false); }, [phase]);
  useEffect(() => { if (phase === 'wish' && !opening && parent === self) letter.current?.focus({ preventScroll: true }); }, [phase, opening]);
  useEffect(() => (ready && sky.current ? startSky([...sky.current.querySelectorAll<HTMLCanvasElement>(':scope>canvas')], design, phase === 'wish' && !opening) : undefined), [ready, design, phase, opening, round]);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang; root.dir = rightToLeft.includes(lang) ? 'rtl' : 'ltr';
    root.style.background = theme.bg;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.bg);
  }, [lang, theme]);

  useLayoutEffect(() => {
    const root = page.current;
    if (!root || !playing || opening) return;
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-part=${name}]`);
    let t = phase === 'wish' ? 1 : .1;       // the year comes first
    for (const name of ['greeting', 'name', 'message', 'sign']) {
      const el = part(name);
      if (el) t = timeWords(el, 'bounce', t, Math.min(.12, 2.4 / Math.max(1, el.querySelectorAll('.w').length))) + .3;
    }
    part('actions')?.style.setProperty('--at', t.toFixed(2) + 's');
    const done = setTimeout(() => setPlaying(false), t * 1000 + 1500);
    return () => clearTimeout(done);
  }, [round, playing, phase, ready, opening]);

  if (!card) return <div className="wait" role="status" aria-label="Opening" style={{ background: '#0f1d36' }} />;

  const fill = (text: string) => text.replace(/\{(to|from)\}/g, (_, k: 'to' | 'from') => card[k]);
  const colours = { '--bg': theme.bg, '--glow': theme.glow, '--ink': theme.ink, '--button': theme.button, '--button-ink': theme.buttonInk };
  const anim = { className: playing ? 'play' : undefined, 'data-motion': 'bounce' };
  const left = Math.max(0, Math.ceil((starts() - now) / 1000));

  return (
    <div className={`card ny ny-${opening ? 'opening' : phase} ${design}${embedded ? ' embedded' : ''}`} style={colours as CSSProperties} onClick={opening ? () => setOpened(true) : undefined}>
      {opening && <Envelope name={card.to} card={sky} onOpen={() => setOpened(true)} />}
      <div className="ny-page" ref={sky}>
      {['back', 'middle', 'front'].map(layer => <canvas key={layer} className={'ny-' + layer} aria-hidden="true" />)}
      <main ref={page}>
        {phase === 'wait' && <section key={'wait' + round} {...anim}>
          {damaged && <p className="note" dir="ltr">This link is incomplete, so here is a sample. Ask the sender for the full link.</p>}
          <h1 data-part="name"><Words>{card.to}</Words></h1>
          <p className="ny-sent" data-part="message"><Words>{fill(words.sent)}</Words></p>
          {left > 0 && left <= 10 ? <p className="ny-last" key={left}>{left}</p> : <Countdown left={left} lang={lang} />}
          <p>{words.wait}</p>
        </section>}
        {phase === 'wish' && <section key={'wish' + round} ref={letter} tabIndex={-1} onClick={() => setPlaying(false)} {...anim}>
          <Year />
          <h1 className="ny-greeting" data-part="greeting"><Words>{words.greeting}</Words></h1>
          <p className="ny-name" data-part="name" dir="auto"><Words>{card.to}</Words></p>
          <p className="msg" data-part="message" dir="auto"><Words>{card.message}</Words></p>
          <p className="ny-from" data-part="sign" dir="auto"><Words>{card.from}</Words></p>
          <div id="actions" data-part="actions">
            <a id="reply" className="btn" href={whatsapp(fill(words.replyText))} target="_blank" rel="noopener">{words.reply}</a>
            {!embedded && <a className="more" href={`/wishes/${ID}/`}>{words.make}</a>}
          </div>
        </section>}
        {phase === 'over' && <section>
          <h1 className="ny-greeting">{words.over}</h1>
          <p className="ny-home"><a className="btn" href="/">Wishes</a></p>
        </section>}
      </main>
      <Scene design={design} time={phase === 'wait' ? new Date(now) : null} />
      </div>
    </div>
  );
}

const SECONDS = [86400, 3600, 60, 1];
function Countdown({ left, lang }: { left: number; lang: string }) {
  let rest = left;
  return (
    <div className="ny-count" role="timer">
      {units[lang].map((name, i) => {
        const value = Math.floor(rest / SECONDS[i]);
        rest -= value * SECONDS[i];
        return <div key={i}><b key={value}>{String(value).padStart(2, '0')}</b><span>{name}</span></div>;
      })}
    </div>
  );
}

// The old year, whose last digit falls away as the new one drops in.
function Year() {
  const digit = (d: string, i: number, cls = '') => (
    <g transform={`translate(${i * 92} 0)`} key={d + i + cls}><g className={'digit ' + cls}>
      <path d={digits[d]} fill="none" stroke="#3b1c2c" strokeWidth="16" strokeLinejoin="round" /><path d={digits[d]} fill={COLOURS[i]} />
    </g></g>
  );
  const next = String(year);
  return (
    <svg className="ny-year" viewBox="-8 -14 392 122" role="img" aria-label={next}>
      {[...next].map((d, i) => (i < 3 ? digit(d, i) : [digit(String(year - 1)[3], 3, 'old'), digit(d, 3, 'new')]))}
    </svg>
  );
}

// The drawing at the foot of the page. Only the chosen one is downloaded. It is put in the page itself so that CSS can move its parts.
function Scene({ design, time }: { design: string; time: Date | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<{ design: string; svg: string } | null>(null);
  useEffect(() => {
    let wanted = true;
    fetch(`/art/${design}-scene.svg`).then(r => (r.ok ? r.text() : '')).then(svg => { if (wanted) setDrawing({ design, svg }); }).catch(() => { /* the words still show */ });
    return () => { wanted = false; };
  }, [design]);
  // The clock shows the real time while waiting, then turns forward to twelve.
  const minutes = time ? time.getHours() * 60 + time.getMinutes() + time.getSeconds() / 60 : null;
  useEffect(() => {
    const turn = (id: string, deg: number) => { const el = box.current?.querySelector<SVGElement>('#' + id); if (el) el.style.transform = `rotate(${deg}deg)`; };
    turn('hour', minutes === null ? 360 : minutes / 2 % 360); turn('minute', minutes === null ? 360 : minutes * 6 % 360);
  }, [minutes, drawing]);
  const svg = drawing?.design === design ? drawing.svg : '';
  return <Drawing box={box} svg={svg} />;
}
// Kept apart so that the ticking clock does not put the drawing in the page again each second.
const Drawing = memo(function Drawing({ box, svg }: { box: RefObject<HTMLDivElement | null>; svg: string }) {
  return <div className={svg ? 'ny-scene in' : 'ny-scene'} ref={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
});
