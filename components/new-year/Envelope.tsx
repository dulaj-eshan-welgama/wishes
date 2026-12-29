'use client';
import { useEffect, useRef, type RefObject } from 'react';
import { EnvelopeBack, EnvelopeFront } from './EnvelopeArt';

const LONG = 3850;     // how long it all takes, in milliseconds

// Opens the wish. The page itself is the card: it starts small inside the envelope, rises out of it, grows until it covers
// the screen, and by then the envelope has dropped away. A tap skips to the end.
export function Envelope({ name, card, onOpen }: { name: string; card: RefObject<HTMLElement | null>; onOpen: () => void }) {
  const behind = useRef<SVGSVGElement>(null), before = useRef<SVGSVGElement>(null);
  const done = useRef(onOpen);
  useEffect(() => { done.current = onOpen; });

  useEffect(() => {
    const page = card.current, a = behind.current, b = before.current;
    if (!page || !a || !b || !page.animate) { done.current(); return; }
    const w = page.clientWidth, h = page.clientHeight;
    const wide = Math.min(w * .82, h * .62, 480), k = wide / 500;
    const top = h * .6 - 165 * k, bottom = top + 330 * k;           // the envelope's edges on the screen
    for (const svg of [a, b]) Object.assign(svg.style, { width: 640 * k + 'px', left: (w - 640 * k) / 2 + 'px', top: top - 210 * k + 'px' });

    // The card may be longer than the envelope is deep, so whatever would show below the envelope is cut off.
    const s = wide * .87 / w, left = (w - w * s) / 2, inside = top + 10, out = Math.max(14, top - h * s * .72);
    const drop = h - top + 230 * k;
    page.style.setProperty('--round', 14 / s + 'px');
    const all: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], delay: number, duration: number, easing: string, first = false) =>
      all.push(el.animate(frames, { delay, duration, easing, fill: first ? 'both' : 'forwards' }));

    const arrive = [{ transform: 'translateY(60px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }];
    for (const svg of [a, b]) run(svg, arrive, 0, 800, 'cubic-bezier(.2,.75,.25,1)', true);
    run(page, [{ opacity: 0 }, { opacity: 1 }], 880, 10, 'linear', true);         // unseen until the flap is about to lift
    run(b.querySelector('.env-flap')!, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 900, 340, 'cubic-bezier(.5,0,.9,.6)', true);
    run(a.querySelector('.env-flap')!, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(-1)' }], 1240, 460, 'cubic-bezier(.1,.5,.3,1)', true);

    // The card rises, the envelope falls and the card grows. These overlap, so each moment is worked out here and the card never stops on the way.
    const part = (t: number, from: number, long: number) => Math.min(1, Math.max(0, (t - from) / long));
    const both = (x: number) => (x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
    const from = 1450, long = LONG - from, steps = 72, cardAt: Keyframe[] = [], envelopeAt: Keyframe[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = from + long * i / steps, up = both(part(t, from, 1250)), fallen = drop * part(t, 2450, 850) ** 2.2, grown = both(part(t, 2620, LONG - 2620));
      const size = s + (1 - s) * grown, x = left * (1 - grown), y = (inside + (out - inside) * up) * (1 - grown);
      const cut = Math.max(0, h - (bottom - 8 + fallen - y) / size);
      cardAt.push({ transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${size.toFixed(5)})`, clipPath: `inset(0px 0px ${cut.toFixed(1)}px 0px round ${(14 / size * (1 - grown)).toFixed(1)}px)` });
      envelopeAt.push({ transform: `translateY(${fallen.toFixed(2)}px)` });
    }
    run(page, cardAt, from, long, 'linear', true);
    for (const svg of [a, b]) run(svg, envelopeAt, from, long, 'linear');
    all.push(page.animate([{ opacity: 1 }, { opacity: 0 }], { pseudoElement: '::after', delay: LONG - 800, duration: 700, easing: 'ease-in-out', fill: 'forwards' }));

    const end = setTimeout(() => done.current(), LONG + 20);
    return () => { clearTimeout(end); all.forEach(x => x.cancel()); };
  }, [card]);

  return <><EnvelopeBack svg={behind} /><EnvelopeFront svg={before} name={name} /></>;
}
