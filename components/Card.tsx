'use client';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { isArt } from '@/lib/art';
import { lettering, readyFonts } from '@/lib/lettering';
import { byLetter, motionOf, stepOf, timeWords } from '@/lib/motion';
import { rightToLeft } from '@/lib/new-year';
import { isPaused } from '@/lib/paused';
import { decode, known, whatsapp } from '@/lib/wish';
import { occasions } from '@/occasions';
import type { Wish } from '@/occasions/types';
import { DesignView } from './DesignView';
import { WhatsAppButton } from './WhatsAppButton';
import { Words } from './Words';

type Shown = { occasion: string; card: Wish; damaged?: boolean };

// The page a recipient opens. It knows nothing about any one occasion: the words, colours and designs all come from the occasion named in the link.
export function Card({ occasion: fallback }: { occasion: string }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [embedded, setEmbedded] = useState(false);
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);         // goes up each time the text animation starts again
  const [playing, setPlaying] = useState(true);
  const current = useRef<Wish | null>(null);     // the wish as last received
  const letter = useRef<HTMLElement>(null), page = useRef<HTMLElement>(null);

  // The wish is in the link, which only the browser can read.
  useEffect(() => {
    let latest = 0;
    const read = async () => {
      const { occasion, wish, damaged } = decode(location.hash, fallback), turn = ++latest;
      const card = { ...occasions[occasion].sample, ...wish };
      current.current = card;
      setOpen(false);
      await readyFonts(known(occasions[occasion].designs, card.design), card.to + card.from + card.message);
      if (turn !== latest) return;
      setShown({ occasion, damaged, card: current.current });
      setPlaying(true); setRound(n => n + 1);
    };
    read();
    addEventListener('hashchange', read);
    return () => { latest = -1; removeEventListener('hashchange', read); };
  }, [fallback]);

  // The form shows this page as its live preview and sends changes here.
  useEffect(() => {
    if (parent === self) return;
    setEmbedded(true);
    const listen = (e: MessageEvent) => {
      if (e.source !== parent || e.data?.app !== 'wishes') return;
      const next = e.data.wish as Partial<Wish> | undefined, now = current.current;
      if (next && now && Object.entries(next).some(([k, v]) => now[k as keyof Wish] !== v)) {
        current.current = { ...now, ...next };
        setShown(s => s && { ...s, card: { ...s.card, ...next } });
        setPlaying(false);
      }
      if (typeof e.data.open === 'boolean') { setOpen(e.data.open); setPlaying(true); setRound(n => n + 1); }
    };
    addEventListener('message', listen);
    parent.postMessage({ app: 'wishes', ready: true }, '*');
    return () => removeEventListener('message', listen);
  }, []);

  const card = shown?.card, kind = shown && occasions[shown.occasion];
  const motion = motionOf(card?.motion || '');
  const design = kind && card ? known(kind.designs, card.design) : '';
  const theme = kind && card && kind.themes[known(kind.themes, card.theme)];
  const lang = kind && card ? known(kind.words, card.lang) : 'en';

  // Start times: the name, then the message, the signature and the buttons.
  useLayoutEffect(() => {
    const root = page.current;
    if (!root || !playing) return;
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-part=${name}]`);
    const play = (name: string, start: number, step: number, limit?: number) => {
      const el = part(name)!;
      return timeWords(el, motion, start, stepOf(el, motion, step, limit));
    };
    let t = open ? (isArt(design) ? 1.5 : .9) : .1;     // a 2D card is still on its way out of the envelope
    t = play('name', t, .14) + .45;
    if (open) {
      t = play('message', t, .12, 3) + .3;    // long messages go faster
      t = play('sign', t, .1) + .35;
      part('actions')!.style.setProperty('--at', t.toFixed(2) + 's');
      if (part('caption')) play('caption', 1, .16);
    } else t = play('sent', t, .1);
    const done = setTimeout(() => setPlaying(false), t * 1000 + 1500);
    return () => clearTimeout(done);
  }, [round, playing, open, motion, design, !shown]);

  useEffect(() => {
    if (!theme) return;
    document.documentElement.lang = lang;
    document.documentElement.style.background = theme.bg;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.bg);
  }, [lang, theme]);

  // Shown straight from the server while the rest downloads.
  if (!shown || !card || !kind || !theme) {
    const first = occasions[fallback], start = first.themes[first.sample.theme];
    return <div className="wait" role="status" aria-label="Opening" style={{ background: start.bg, color: start.ink }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 11.5 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3.5-3 7-10 13z" /></svg></div>;
  }
  const words = kind.words[lang], fill = (text: string) => text.replace(/\{(to|from)\}/g, (_, k: 'to' | 'from') => card[k]);
  const dir = rightToLeft.includes(lang) ? 'rtl' : 'ltr';
  const style = lettering[design], letters = byLetter(motion) && (!style?.joined || motion === 'fade');
  const anim = { className: playing ? 'play' : undefined, 'data-motion': motion };
  const colours = { '--bg': theme.bg, '--glow': theme.glow, '--ink': theme.ink, '--button': theme.button, '--button-ink': theme.buttonInk, '--petal': theme.petal, '--core': theme.core, '--name': `"${style.font}"`, '--si': `"${style.si}"`, '--ta': `"${style.ta}"` };

  return (
    <div className={`card${open ? ' open' : ''}${embedded ? ' embedded' : ''}`} data-look={style.look} data-body={style.body} style={colours as CSSProperties}>
      <div id="bg" />
      <main ref={page}>
        <DesignView design={design} theme={theme} open={open} lang={lang} motion={motion}>
          {kind.designs[design].caption && (
            <div className="caption"><p {...anim} data-part="caption" key={round}><Words letters={letters}>{words.greeting}</Words></p></div>
          )}
        </DesignView>
        {!open ? (
          <section id="closed" dir={dir} key={'closed' + round} {...anim}>
            {shown.damaged && <p id="note" className="note">This link is incomplete, so here is a sample. Ask the sender for the full link.</p>}
            <h1 data-part="name"><Words letters={letters}>{card.to}</Words></h1>
            <p className="sent" data-part="sent"><Words letters={letters}>{fill(words.sent)}</Words></p>
            <button id="open" className="btn" onClick={() => {
              setOpen(true); setPlaying(true); setRound(n => n + 1);
              if (!embedded) requestAnimationFrame(() => letter.current?.focus({ preventScroll: true }));
            }}>{words.open}</button>
          </section>
        ) : (
          // A tap on the text shows all of it at once.
          <section id="letter" dir={dir} key={'letter' + round} ref={letter} tabIndex={-1} onClick={() => setPlaying(false)} {...anim}>
            <h1 data-part="name"><Words letters={letters}>{card.to}</Words></h1>
            <p id="message" dir="auto" className="msg" data-part="message"><Words>{card.message}</Words></p>
            <p className="sign" data-part="sign"><Words letters={letters}>{fill(words.sign)}</Words></p>
            <div id="actions" data-part="actions">
              <WhatsAppButton id="reply" className="btn" href={whatsapp(fill(words.replyText))}>{words.reply}</WhatsAppButton>
              {!embedded && <a id="make" className="more" href={isPaused(shown.occasion) ? '/#occasions' : `/wishes/${shown.occasion}/`}>{words.make}</a>}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
