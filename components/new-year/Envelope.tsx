'use client';
import { useEffect, useRef, type RefObject } from 'react';

// Opens the wish. The page itself is the card: it starts small inside the envelope, rises out of it, grows until it covers
// the screen, and by then the envelope has dropped away. A tap skips to the end.
// The paths share one drawing area, 640 by 560. The envelope is 500 wide and 330 high in it, its top edge at 210.
const FLAP = 'M72 212H568L336 412Q320 424 304 412Z';
const stars = [[150, 262, 15], [250, 246, 10], [330, 268, 16], [430, 250, 11], [500, 270, 14], [200, 300, 9], [390, 304, 10], [290, 316, 8]];
const star = ([x, y, r]: number[]) => 'M' + Array.from({ length: 14 }, (_, i) => {
  const a = i * Math.PI / 7, d = i % 2 ? r * .45 : r;
  return `${(x + d * Math.sin(a)).toFixed(1)} ${(y - d * Math.cos(a)).toFixed(1)}`;
}).join('L') + 'Z';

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
    const place = (y: number) => `translate(${left}px,${y}px) scale(${s})`;
    const cut = (y: number) => Math.max(0, h - (bottom - 8 - y) / s), clip = (px: number) => `inset(0 0 ${px}px 0 round ${14 / s}px)`;
    const drop = h - top + 230 * k, clear = Math.min(1, cut(out) * s / drop);
    page.style.setProperty('--round', 14 / s + 'px');
    const all: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], delay: number, duration: number, easing: string, first = false) =>
      all.push(el.animate(frames, { delay, duration, easing, fill: first ? 'both' : 'forwards' }));

    const pop = [{ transform: 'translateY(40px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }];
    run(a, pop, 0, 450, 'cubic-bezier(.3,1.4,.5,1)', true); run(b, pop, 0, 450, 'cubic-bezier(.3,1.4,.5,1)', true);
    run(page, [{ opacity: 0 }, { opacity: 1 }], 640, 10, 'linear', true);         // unseen until the flap is about to lift
    run(b.querySelector('.env-flap')!, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 750, 280, 'ease-in', true);
    run(a.querySelector('.env-flap')!, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(-1)' }], 1030, 300, 'ease-out', true);
    run(page, [{ transform: place(inside), clipPath: clip(cut(inside)) }, { transform: place(out), clipPath: clip(cut(out)) }], 1250, 950, 'cubic-bezier(.3,.1,.2,1)', true);
    const fall = 'cubic-bezier(.5,0,.8,.6)';                                       // the cut follows the envelope down at the same pace
    for (const svg of [a, b]) run(svg, [{ transform: 'none' }, { transform: `translateY(${drop}px)` }], 2300, 600, fall);
    run(page, [{ clipPath: clip(cut(out)) }, { clipPath: clip(0), offset: clear }, { clipPath: clip(0) }], 2300, 600, fall);
    run(page, [{ transform: place(out) }, { transform: 'none' }], 2650, 750, 'cubic-bezier(.6,0,.2,1)');
    run(page, [{ clipPath: clip(0) }, { clipPath: 'inset(0 0 0 0 round 0px)' }], 2900, 500, 'ease-in');

    all.push(page.animate([{ opacity: 1 }, { opacity: 0 }], { pseudoElement: '::after', delay: 2900, duration: 450, fill: 'forwards' }));

    const end = setTimeout(() => done.current(), 3420);
    return () => { clearTimeout(end); all.forEach(x => x.cancel()); };
  }, [card]);

  return <>
    <svg className="env env-behind" viewBox="0 0 640 560" ref={behind} aria-hidden="true">
      <rect x="70" y="210" width="500" height="330" rx="16" fill="#8f1431" stroke="#3b1c2c" strokeWidth="5" />
      <g className="env-flap"><path d={FLAP} fill="#b5122f" stroke="#3b1c2c" strokeWidth="5" strokeLinejoin="round" /><path d={stars.map(star).join('')} fill="#ffc83d" /></g>
    </svg>
    <svg className="env env-before" viewBox="0 0 640 560" ref={before} aria-hidden="true">
      <g stroke="#3b1c2c" strokeWidth="5" strokeLinejoin="round">
        <path d="M70 226 304 402 70 530ZM570 226 336 402 570 530Z" fill="#f6e6cf" />
        <path d="M70 526 298 370Q320 356 342 370L570 526Q570 540 554 540H86Q70 540 70 526Z" fill="#fff6ea" />
      </g>
      <text x="320" y="500" textAnchor="middle" fill="#3b1c2c" fontSize={Math.min(46, 520 / Math.max(1, name.length))}>{name}</text>
      <g className="env-flap">
        <path d={FLAP} fill="#fffaf2" stroke="#3b1c2c" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="320" cy="396" r="34" fill="#b5122f" stroke="#3b1c2c" strokeWidth="5" /><path d={star([320, 397, 20])} fill="#ffc83d" />
      </g>
    </svg>
  </>;
}
