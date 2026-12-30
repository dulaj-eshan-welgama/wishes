'use client';
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ends, rightToLeft, starts, year } from '@/lib/new-year';
import { byLetter, stepOf, timeWords } from '@/lib/motion';
import { makeNewYear } from '@/lib/site';
import { decode, known, whatsapp } from '@/lib/wish';
import { occasions } from '@/occasions';
import { units } from '@/occasions/new-year';
import type { Wish } from '@/occasions/types';
import { WhatsAppButton } from '../WhatsAppButton';
import { Words } from '../Words';
import { digits } from './digits';
import { LEAVE } from './balloons';
import { BalloonYear } from './BalloonYear';
import { Envelope } from './Envelope';
import { DRAWN, GoldDrawing } from './GoldDrawing';
import { FLOWN } from './china';
import { JapanYear } from './JapanYear';
import { startSky } from './sky';

const kind = occasions['new-year'];
const ID = 'new-year';
type Phase = 'wait' | 'wish' | 'over';
const phaseAt = (now: number): Phase => (now < starts() ? 'wait' : now < ends() ? 'wish' : 'over');
const NIGHT = '#0c1321';     // the colour of the pattern behind the countdown and the envelope
const LOTUS = ['#ffd24a', '#ff7ac8', '#4fe3e0', '#7be39a'];     // the lights of the tower
// How the words of each design arrive (app/motion.css). The older designs keep their soft movement, word by word.
const MOTION: Record<string, string> = { 'starry-night': 'front', 'lotus-tower': 'rise', 'rose-balloons': 'type', 'lantern-sky': 'rise', 'gold-mosque': 'fade', 'london-midnight': 'type', 'winter-night': 'glide', japan: 'slide', china: 'bounce' };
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
  const show = useRef<ReturnType<typeof startSky> | null>(null);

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
    // It wakes just as each second ends, so the numbers change at an even pace.
    let timer = 0;
    const tick = () => {
      clearTimeout(timer);
      const t = Date.now();
      setNow(t);
      timer = window.setTimeout(tick, ((starts() - t) % 1000 + 1000) % 1000 + 5);
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', tick); };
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
  const motion = phase === 'wish' ? MOTION[design] || 'soft' : 'soft';
  const theme = kind.themes[kind.designs[design].theme], words = kind.words[lang];
  const ready = !!card;
  const opening = phase === 'wish' && !opened && !still;

  // Midnight, or a change of what the preview shows, starts the words again.
  // The preview opens the envelope again each time it comes back from the countdown, but not for every change in the form.
  useEffect(() => { setPlaying(true); if (phase !== 'wish') setOpened(false); }, [phase]);
  useEffect(() => { if (phase === 'wish' && !opening && parent === self) letter.current?.focus({ preventScroll: true }); }, [phase, opening]);
  const inside = useRef(opening);
  useEffect(() => { inside.current = opening; if (!opening) show.current?.begin(); }, [opening]);
  useEffect(() => {
    if (!ready || !sky.current || phase === 'wait') return;
    const it = startSky([...sky.current.querySelectorAll<HTMLCanvasElement>(':scope>canvas')], design, phase === 'wish', inside.current, words.greeting, lang);
    show.current = it;
    return () => { it.stop(); show.current = null; };
  }, [ready, design, phase, round, lang, words]);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang; root.dir = rightToLeft.includes(lang) ? 'rtl' : 'ltr';
    const colour = phase === 'wait' || opening ? NIGHT : theme.bg;
    root.style.background = colour;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', colour);
  }, [lang, theme, phase, opening]);

  useLayoutEffect(() => {
    const root = page.current;
    if (!root || !playing || opening) return;
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-part=${name}]`);
    let t = phase !== 'wish' ? .1 : still ? .35 : design === 'rose-balloons' ? LEAVE + .8 : design === 'gold-mosque' ? DRAWN : design === 'china' ? FLOWN : design === 'japan' ? 1.6 : design === 'winter-night' ? 1.3 : .35;     // first the year changes, the letter balloons pass, the drawing is made, or the dragon flies by
    for (const name of design === 'winter-night' ? ['name', 'message', 'date', 'sign'] : ['greeting', 'name', 'message', 'phrase', 'sign', 'date']) {
      const el = part(name);
      if (el) t = timeWords(el, motion, t, stepOf(el, motion, .11, 2.2)) + .28;
    }
    part('actions')?.style.setProperty('--at', t.toFixed(2) + 's');
    const done = setTimeout(() => setPlaying(false), t * 1000 + 1500);
    return () => clearTimeout(done);
  }, [round, playing, phase, ready, opening, design, motion, still]);

  if (!card) return <div className="wait" role="status" aria-label="Opening" style={{ background: NIGHT }} />;

  const fill = (text: string) => text.replace(/\{(to|from)\}/g, (_, k: 'to' | 'from') => card[k]);
  const colours = { '--bg': theme.bg, '--glow': theme.glow, '--ink': theme.ink, '--button': theme.button, '--button-ink': theme.buttonInk };
  const anim = { className: playing && !opening ? 'play' : undefined, 'data-motion': motion };
  const letters = byLetter(motion) && card.message.length < 180;     // a long wish comes in word by word
  const starry = design === 'starry-night', balloons = design === 'rose-balloons', lanterns = design === 'lantern-sky', gold = design === 'gold-mosque', london = design === 'london-midnight', winter = design === 'winter-night', japan = design === 'japan', china = design === 'china';
  const latin = (text: string) => /^[\u0000-\u00ff\u2000-\u206f]*$/.test(text);     // what the handwriting font has
  const left = Math.max(0, Math.ceil((starts() - now) / 1000));

  return (
    <div className={`card ny ny-${opening ? 'opening' : phase} ${design}${card.message.length > 170 ? ' wordy' : ''}${embedded ? ' embedded' : ''}`} style={colours as CSSProperties} onClick={opening ? () => setOpened(true) : undefined}>
      {(phase === 'wait' || opening) && <div className="ny-pattern" aria-hidden="true" />}
      {opening && <Envelope name={card.to || words.greeting} card={sky} onOpen={() => setOpened(true)} />}
      <div className="ny-page" ref={sky}>
      {['back', 'middle', 'front'].map(layer => <canvas key={layer} className={'ny-' + layer} aria-hidden="true" />)}
      <main ref={page}>
        {phase === 'wait' && <section key={'wait' + round} {...anim}>
          {damaged && <p className="note" dir="ltr">This link is incomplete, so here is a sample. Ask the sender for the full link.</p>}
          {card.to ? <>
            <h1 data-part="name"><Words>{card.to}</Words></h1>
            <p className="ny-sent" data-part="message"><Words>{fill(words.sent)}</Words></p>
          </> : <h1 className="ny-sent alone" data-part="message"><Words>{fill(words.sent)}</Words></h1>}
          {left > 0 && left <= 10 ? <p className="ny-last" key={left}>{left}</p> : <Countdown left={left} lang={lang} />}
          <p>{words.wait}</p>
          <a className="ny-invite" href={makeNewYear} target="_blank" rel="noopener"><span>{words.make}</span><bdi dir="ltr">{new URL(makeNewYear).host}</bdi></a>
        </section>}
        {phase === 'wish' && <section key={'wish' + round} ref={letter} tabIndex={-1} onClick={() => setPlaying(false)} {...anim}>
          {balloons ? <>
            <div className="ny-words">
              <h1 className={'ny-greeting' + (latin(words.greeting) ? ' hand' : '')} data-part="greeting"><Words letters={letters}>{words.greeting}</Words></h1>
              {card.to && <p className="ny-name" data-part="name" dir="auto"><Words letters={letters}>{card.to}</Words></p>}
              <p className="msg" data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></p>
              <p className="ny-from" data-part="sign"><Words letters={letters}>{(words.love || '') + (latin(words.love || '') ? ',' : '')}</Words>{' '}<bdi><Words letters={letters}>{card.from}</Words></bdi></p>
            </div>
            <BalloonYear />
          </> : gold ? <>
            <GoldDrawing key={round} state={opening ? 'hold' : playing && !still ? 'draw' : 'done'} />
            {card.to && <p className="ny-name" data-part="name" dir="auto"><Words letters={letters}>{card.to}</Words></p>}
            <h1 className={'ny-line' + (/[\u0590-\u0fff]/.test(card.message) ? ' joined' : '') + (card.message.length > 60 ? ' long' : '')} data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></h1>
            <p className="ny-arabic" data-part="phrase" lang="ar" dir="rtl"><Words letters={letters}>كل عام وأنتم بخير</Words></p>
            <p className="ny-from" data-part="sign"><Words letters={letters}>{words.love || ''}</Words>{' '}<bdi><Words letters={letters}>{card.from}</Words></bdi></p>
            <p className="ny-date" data-part="date"><Words letters={letters}>{String(year)}</Words></p>
          </> : winter ? <>
            {card.to && <p className="ny-name" data-part="name" dir="auto"><Words letters={letters}>{card.to}</Words></p>}
            <h1 className={'ny-gilt' + (card.message.length > 90 ? ' long' : '') + (/[\u0590-\u0fff]/.test(card.message) ? ' joined' : '')} data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></h1>
            <p className="ny-date" data-part="date"><Words letters={letters}>{String(year)}</Words></p>
            <p className="ny-from" data-part="sign"><Words letters={letters}>{words.love || ''}</Words>{' '}<bdi><Words letters={letters}>{card.from}</Words></bdi></p>
          </> : japan ? <>
            <JapanYear key={round} moving={!opening && !still} hidden={opening} />
            <h1 className="ny-phrase" data-part="greeting" lang="ja" dir="ltr"><Words letters={letters}>あけましておめでとうございます</Words></h1>
            {lang !== 'ja' && <p className="ny-greeting" data-part="phrase"><Words letters={letters}>{words.greeting}</Words></p>}
            {card.to && <p className="ny-name" data-part="name" dir="auto"><Words letters={letters}>{card.to}</Words></p>}
            <p className="msg" data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></p>
            <p className="ny-from" data-part="sign"><Words letters={letters}>{words.love || ''}</Words>{' '}<bdi><Words letters={letters}>{card.from}</Words></bdi></p>
          </> : <>
          {china && <p className="ny-discs" lang="zh-Hant" dir="ltr" role="img" aria-label="新年快樂">{[...'新年快樂'].map((c, i) => <span key={i} style={{ '--i': i } as CSSProperties}><b>{c}</b></span>)}</p>}
          {!starry && <>{lanterns ? <img className="ny-year" src="/art/lantern-year.webp" width="620" height="837" alt={String(year)} /> : london || china ? <PlainYear /> : <Year colours={design === 'lotus-tower' ? LOTUS : COLOURS} />}<h1 className="ny-greeting" data-part="greeting"><Words letters={letters}>{words.greeting}</Words></h1></>}
          {card.to && <p className="ny-name" data-part="name" dir="auto"><Words letters={letters}>{card.to}</Words></p>}
          {starry ? <>
            <h1 className={'glitter ' + lettering(card.message)} data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></h1>
            <SilverYear />
            <p className="ny-from" data-part="sign"><Words letters={letters}>{words.love || ''}</Words>{' '}<br /><bdi><Words letters={letters}>{card.from}</Words></bdi></p>
          </> : <>
            <p className="msg" data-part="message" dir="auto"><Words letters={letters}>{card.message}</Words></p>
            <p className="ny-from" data-part="sign" dir="auto"><Words letters={letters}>{card.from}</Words></p>
          </>}
          </>}
          <div id="actions" data-part="actions">
            <WhatsAppButton id="reply" className="btn" href={whatsapp(fill(words.replyText))}>{words.reply}</WhatsAppButton>
            {!embedded && <a className="more" href={`/wishes/${ID}/`}>{words.make}</a>}
          </div>
        </section>}
        {phase === 'over' && <section>
          <h1 className="ny-greeting">{words.over}</h1>
          <p className="ny-home"><a className="btn" href="/">Wishes</a></p>
        </section>}
      </main>
      {!starry && !balloons && !lanterns && !gold && !london && !winter && !japan && !china && design !== 'lotus-tower' && <Scene design={design} />}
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
        return <div key={i}><b>{[...String(value).padStart(2, '0')].map((d, at) => <Digit key={at} value={d} />)}</b><span>{name}</span></div>;
      })}
    </div>
  );
}

// How the silver letters of the starry night are set: big and one or two words to a line when the wish is short, smaller when it is long.
// Scripts whose letters join, or carry signs, must not be spaced out.
function lettering(text: string) {
  const words = text.trim().split(/\s+/), length = text.length;
  const size = length > 150 ? 'long' : length > 48 || words.some(w => w.length > 14) ? 'medium' : words.length > 3 && words.some(w => w.length > 4) ? 'short narrow' : 'short';
  return size + (/[\u0590-\u0fff]/.test(text) ? ' joined' : '');
}
function PlainYear() { return <SilverYear look="ny-plain" />; }
function SilverYear({ look = 'ny-silver glitter' }: { look?: string }) {
  const next = String(year);
  return <p className={'ny-year ' + look} role="img" aria-label={next} dir="ltr">
    {[...next.slice(0, 3)].map((d, i) => <span key={i}>{d}</span>)}<span className="ny-last-digit"><span className="digit old">{String(year - 1)[3]}</span><span className="digit new">{next[3]}</span></span>
  </p>;
}

// One digit. When it changes, the old one rolls down and out while the new one rolls in from above. The others stay still.
function Digit({ value }: { value: string }) {
  const [shown, setShown] = useState({ now: value, was: '' });
  if (shown.now !== value) setShown({ now: value, was: shown.now });
  return <span className="roll">
    {shown.was && <span className="out" key={'was' + shown.was} aria-hidden="true">{shown.was}</span>}
    <span className={shown.was ? 'in' : undefined} key={shown.now}>{shown.now}</span>
  </span>;
}

// The old year, whose last digit falls away as the new one drops in.
function Year({ colours }: { colours: string[] }) {
  const digit = (d: string, i: number, cls = '') => (
    <g transform={`translate(${i * 92} 0)`} key={d + i + cls}><g className={'digit ' + cls}>
      <path d={digits[d]} fill="none" stroke="#3b1c2c" strokeWidth="16" strokeLinejoin="round" /><path d={digits[d]} fill={colours[i]} />
    </g></g>
  );
  const next = String(year);
  return (
    <svg className="ny-year" viewBox="-8 -14 392 122" role="img" aria-label={next}>
      {[...next].map((d, i) => (i < 3 ? digit(d, i) : [digit(String(year - 1)[3], 3, 'old'), digit(d, 3, 'new')]))}
    </svg>
  );
}

// The drawing at the foot of the page. It is hidden during the countdown, but ready for midnight. Only the chosen one is downloaded. It is put in the page itself so that CSS can move its parts.
function Scene({ design }: { design: string }) {
  const [drawing, setDrawing] = useState<{ design: string; svg: string } | null>(null);
  useEffect(() => {
    let wanted = true;
    fetch(`/art/${design}-scene.svg`).then(r => (r.ok ? r.text() : '')).then(svg => { if (wanted) setDrawing({ design, svg }); }).catch(() => { /* the words still show */ });
    return () => { wanted = false; };
  }, [design]);
  const svg = drawing?.design === design ? drawing.svg : '';
  return <Drawing svg={svg} />;
}
// Kept apart so that the ticking countdown does not put the drawing in the page again each second.
const Drawing = memo(function Drawing({ svg }: { svg: string }) {
  return <div className={svg ? 'ny-scene in' : 'ny-scene'} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
});
