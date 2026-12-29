'use client';
import { useLayoutEffect, useRef, type RefObject } from 'react';

// The envelope, drawn after Julach's design: cream paper, crimson edges, thin gold lines and a wax seal.
// Both layers share one drawing area, 640 by 560. The envelope is 500 wide and 330 high in it, its top edge at 210.
const CRIMSON = '#a3132f', GOLD = '#d2a84a', ROSE = '#cf6f72';
const FLAP = 'M72 216C76 240 86 250 100 260L300 398Q320 412 340 398L540 260C554 250 564 240 568 216Q568 212 562 212H78Q72 212 72 216Z';
const FLAP_LINE = 'M92 214C94 226 104 236 116 244L306 376Q320 386 334 376L524 244C536 236 546 226 548 214';
const POCKET = 'M72 534C76 512 88 500 102 490L300 360Q320 346 340 360L538 490C552 500 564 512 568 534Q568 540 560 540H80Q72 540 72 534Z';
const POCKET_LINE = 'M92 538C94 524 106 514 118 506L306 382Q320 372 334 382L522 506C534 514 546 524 548 538';
const NAME = { size: 54, widest: 280, middle: 306, line: 499 };

const spot = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
const burst = (r: number, n = 12) => Array.from({ length: n }, (_, i) => `M${spot(r * .38, i * Math.PI * 2 / n)}L${spot(i % 2 ? r * .72 : r, i * Math.PI * 2 / n)}`).join('');
const star = (r: number, points: number, inner: number) => 'M' + Array.from({ length: points * 2 }, (_, i) => spot(i % 2 ? r * inner : r, i * Math.PI / points - Math.PI / 2)).join('L') + 'Z';
const sparkle = (r: number) => `M0 ${-r}Q${r * .14} ${-r * .14} ${r} 0 ${r * .14} ${r * .14} 0 ${r} ${-r * .14} ${r * .14} ${-r} 0 ${-r * .14} ${-r * .14} 0 ${-r}Z`;
// A wax seal is round, but never quite.
const wax = (r: number) => {
  const p = Array.from({ length: 48 }, (_, i) => { const a = i * Math.PI / 24; return spot(r + Math.sin(a * 5 + .6) * 1.7 + Math.sin(a * 3) * 1.5 + Math.sin(a * 8) * .7, a); });
  return 'M' + p.join('L') + 'Z';
};
const ribbon = 'M-12-14q12 0 8 9t8 8 6 10 8 5', curl = 'M-10-8q14-6 14 4t-10 4 2-10 14 10';

type Doodle = [x: number, y: number, path: string, colour: string, filled?: boolean, turn?: number];
const onSides: Doodle[] = [
  [104, 305, burst(20), GOLD], [147, 342, ribbon, ROSE], [117, 349, star(7, 5, .45), ROSE, true], [177, 361, 'M0 7C-12-1-8-9-3-8Q0-7 0-4 0-7 3-8C8-9 12-1 0 7Z', GOLD, true],
  [203, 370, sparkle(6), GOLD, true], [116, 393, 'M-23-14H23V14H-23ZM-23-14 0 4 23-14M-23 14-6-1M23 14 6-1', ROSE, false, -9], [177, 404, ribbon, GOLD, false, 60], [138, 436, star(11, 5, .45), ROSE, true],
  [216, 392, curl, ROSE], [102, 452, curl, GOLD, false, 40], [86, 352, curl, ROSE, false, 80],
  [535, 304, burst(20), ROSE], [467, 386, burst(34, 20), GOLD], [535, 451, burst(21), GOLD], [510, 343, 'M-10 12-4-14 12 2ZM-6 0 4 6', ROSE], [551, 356, 'M-10 16-4-6 8 4ZM2-10l3-8M8-6l8-6M10 2l8 0', GOLD],
  [508, 424, ribbon, ROSE, false, 70], [462, 336, curl, GOLD], [493, 343, sparkle(4), GOLD, true], [552, 402, curl, GOLD, false, 90]
];
const onFlap: Doodle[] = [[178, 249, burst(21), GOLD], [212, 287, sparkle(8), GOLD, true], [468, 242, sparkle(13), GOLD, true], [440, 275, sparkle(9), GOLD, true]];
const inLining: Doodle[] = [[150, 246, sparkle(12), GOLD, true], [216, 270, burst(15), GOLD], [262, 238, sparkle(7), GOLD, true], [320, 290, burst(24, 16), GOLD], [384, 240, sparkle(9), GOLD, true], [430, 268, burst(15), GOLD], [492, 246, sparkle(12), GOLD, true], [290, 340, sparkle(6), GOLD, true], [356, 344, sparkle(6), GOLD, true]];
const Doodles = ({ list, opacity }: { list: Doodle[]; opacity: number }) => (
  <g opacity={opacity} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {list.map(([x, y, d, colour, filled, turn = 0], i) => <path key={i} d={d} transform={`translate(${x} ${y}) rotate(${turn})`} fill={filled ? colour : 'none'} stroke={filled ? 'none' : colour} />)}
  </g>
);
// A soft shadow made of wide faint lines, which is far cheaper to move than a blur.
const Shade = ({ d }: { d: string }) => <g fill="none" stroke="#5a2a14" strokeOpacity=".06" transform="translate(0 4)">{[16, 11, 7].map(w => <path key={w} d={d} strokeWidth={w} />)}</g>;

export function EnvelopeBack({ svg }: { svg: RefObject<SVGSVGElement | null> }) {
  return (
    <svg className="env env-behind" viewBox="0 0 640 560" ref={svg} aria-hidden="true">
      <rect x="71" y="211" width="498" height="328" rx="8" fill="#7d0e25" stroke={CRIMSON} strokeWidth="4" />
      <g className="env-flap"><path d={FLAP} fill="#8f1431" stroke={CRIMSON} strokeWidth="4" strokeLinejoin="round" /><path d={FLAP_LINE} fill="none" stroke={GOLD} strokeWidth="2" /><Doodles list={inLining} opacity={.9} /></g>
    </svg>
  );
}

export function EnvelopeFront({ svg, name }: { svg: RefObject<SVGSVGElement | null>; name: string }) {
  // A very long name takes two lines, broken at the space nearest its middle.
  const words = name.trim().split(/\s+/), cut = words.map((_, i) => Math.abs(words.slice(0, i).join(' ').length - name.length / 2));
  const at = name.length > 22 && words.length > 1 ? Math.max(1, cut.indexOf(Math.min(...cut))) : 0;
  const lines = at ? [words.slice(0, at).join(' '), words.slice(at).join(' ')] : [name];
  const text = useRef<SVGTextElement>(null), flourish = useRef<SVGPathElement>(null);
  // Any name in any script: a long one is written smaller, and the gold flourish follows its width.
  useLayoutEffect(() => {
    let wanted = true;
    const fit = () => {
      const t = text.current;
      if (!wanted || !t) return;
      t.setAttribute('font-size', String(NAME.size));
      const spans = [...t.children] as SVGTSpanElement[], long = Math.max(1, ...spans.map(s => s.getComputedTextLength())), k = Math.min(spans.length > 1 ? .62 : 1, NAME.widest / long), half = Math.max(46, long * k / 2);
      t.setAttribute('font-size', String(NAME.size * k));
      spans.forEach((s, i) => s.setAttribute('y', String(NAME.line + 5 * (spans.length - 1) - (spans.length - 1 - i) * NAME.size * k * 1.12)));
      const l = NAME.middle - half * .45, r = NAME.middle + half;
      flourish.current?.setAttribute('d', `M${l} 523C${l + half * .6} 508 ${r - half * .4} 526 ${r + 14} 514C${r + 48} 504 ${r + 50} 474 ${r + 30} 474C${r + 13} 474 ${r + 13} 494 ${r + 28} 491`);
    };
    fit();
    document.fonts?.ready.then(fit);
    return () => { wanted = false; };
  }, [name]);
  return (
    <svg className="env env-before" viewBox="0 0 640 560" ref={svg} aria-hidden="true">
      <defs>
        <linearGradient id="env-paper" x2="0" y2="1"><stop stopColor="#fffaf0" /><stop offset="1" stopColor="#fbefd9" /></linearGradient>
        <linearGradient id="env-side"><stop stopColor="#f7e3cb" /><stop offset=".3" stopColor="#fff6e8" /><stop offset=".7" stopColor="#fff6e8" /><stop offset="1" stopColor="#f7e3cb" /></linearGradient>
        <radialGradient id="env-wax" cx=".38" cy=".3" r=".8"><stop stopColor="#d93350" /><stop offset=".5" stopColor="#b01533" /><stop offset="1" stopColor="#7d0b22" /></radialGradient>
      </defs>
      <path d="M71 224Q71 214 80 221L304 384 71 536ZM569 224Q569 214 560 221L336 384 569 536Z" fill="url(#env-side)" stroke={CRIMSON} strokeWidth="4" strokeLinejoin="round" />
      <Doodles list={onSides} opacity={.72} />
      <Shade d={POCKET} />
      <path d={POCKET} fill="url(#env-paper)" stroke={CRIMSON} strokeWidth="4" strokeLinejoin="round" />
      <path d={POCKET_LINE} fill="none" stroke={GOLD} strokeWidth="2" />
      <path ref={flourish} fill="none" stroke={GOLD} strokeWidth="2.8" strokeLinecap="round" />
      <text ref={text} x={NAME.middle} textAnchor="middle" fill="#4a2318" fontSize={NAME.size}>{lines.map((line, i) => <tspan key={i} x={NAME.middle} y={NAME.line}>{line}</tspan>)}</text>
      <g className="env-flap">
        <Shade d={FLAP} />
        <path d={FLAP} fill="url(#env-paper)" stroke={CRIMSON} strokeWidth="4" strokeLinejoin="round" />
        <path d={FLAP_LINE} fill="none" stroke={GOLD} strokeWidth="2" />
        <Doodles list={onFlap} opacity={.95} />
        <g transform="translate(320 386)">
          <path d={wax(47)} fill="#3b0a14" opacity=".28" transform="translate(1 5)" />
          <path d={wax(47)} fill="url(#env-wax)" />
          <path d={wax(43)} fill="none" stroke="#f0798b" strokeOpacity=".35" strokeWidth="2" />
          <circle r="34" fill="#a5122e" stroke="#7a0a20" strokeWidth="3" /><path d="M-33 9A34 34 0 0 0 33 9" fill="none" stroke="#e8566f" strokeOpacity=".55" strokeWidth="2" />
          {/* The Wishes envelope, from public/images/wishes-icon.svg */}
          <g transform="translate(0 -2) scale(.066) translate(-512 -512)" fill="none" stroke="#f0b45c" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round">
            <path d="M212 434C366 304 432 128 512 128S658 304 812 434M277 462 405 634M746 462 619 634M212 434V870Q212 895 240 895H784Q812 895 812 870V434M231 872 458 576Q483 541 512 541T565 576L792 872" />
          </g>
          <path d="M-31-27Q-20-39-4-41" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
