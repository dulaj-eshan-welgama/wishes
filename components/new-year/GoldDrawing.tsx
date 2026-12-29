'use client';
import { useEffect, useRef } from 'react';

// The "Golden mosque" design: a pen draws the picture line by line. Two pens work on the two sides at once.
// The lines are thin where the pen starts and lifts, as if drawn by hand. The picture is 620 by 410.
type Line = { d: string; pen?: number; fine?: boolean; fill?: boolean };
const arch = (x: number) => `M${x} 330V286C${x} 270 ${x + 10} 265 ${x + 12} 257C${x + 15} 265 ${x + 25} 270 ${x + 24} 286V331`;
const side: Line[] = [
  { d: 'M150 331Q148 285 151 238' }, { d: 'M144 239Q200 243 262 240' }, { d: 'M147 230Q205 235 262 231', fine: true },
  { d: arch(163) }, { d: arch(195) }, { d: arch(227) },
  { d: 'M170 230C156 204 186 192 201 170C217 192 246 204 231 230' }, { d: 'M184 229C178 206 194 194 200 178', fine: true }, { d: 'M201 171V157' }, { d: 'M201 157A3.4 3.4 0 1 0 200 157Z', fill: true },
  { d: 'M106 332L111 196' }, { d: 'M137 331L132 195' }, { d: 'M121 328L121 204', fine: true },
  { d: 'M100 196Q121 203 143 195' }, { d: 'M103 184Q121 189 140 183' }, { d: 'M103 184L101 196M112 187V199M121 188V200M131 187V199M140 183L142 195', fine: true },
  { d: 'M112 184L114 132' }, { d: 'M131 183L128 131' }, { d: 'M105 132Q121 137 137 131' }, { d: 'M108 123Q121 127 134 122' },
  { d: 'M112 123C109 106 118 100 121 84C125 100 134 106 130 122' }, { d: 'M121 85V66' }, { d: 'M119 50A8 8 0 1 0 129 59A6.6 6.6 0 1 1 119 50Z', fill: true }
];
const middle: Line[] = [
  { d: 'M262 331V204Q311 199 361 204V331' }, { d: 'M275 330V266C276 241 300 236 311 216C323 236 347 241 347 266V330' }, { d: 'M290 330V276C291 256 304 252 311 239C319 252 332 256 332 276V330' },
  { d: 'M224 203Q311 192 398 202' }, { d: 'M233 200V178M389 200V177' }, { d: 'M226 178Q311 186 396 177' },
  { d: 'M250 197V190Q255 183 260 190V197M276 196V188Q281 181 286 188V196M306 195V187Q311 180 316 187V195M336 196V188Q341 181 346 188V196M362 197V190Q367 183 372 190V197', fine: true },
  { d: 'M237 177C208 126 270 108 311 60C353 108 414 126 385 177' }, { d: 'M264 180C246 134 288 112 308 74', fine: true }, { d: 'M358 180C376 134 335 112 314 74', fine: true }, { d: 'M311 181V84', fine: true },
  { d: 'M311 61V36' }, { d: 'M305 18A11 11 0 1 0 321 27A9 9 0 1 1 305 18Z', fill: true }
];
const mirrored = (d: string) => 'mirror ' + d;
const lines: Line[] = [
  { d: 'M44 40A37 37 0 1 0 98 88A31 31 0 1 1 44 40Z', fill: true },
  ...side, ...side.map(l => ({ ...l, d: mirrored(l.d), pen: 1 })), ...middle.map((l, i) => ({ ...l, pen: i % 2 })),
  { d: 'M22 341C170 330 430 328 598 337C634 342 520 353 330 352C190 353 96 362 200 368C330 374 540 360 478 381C410 400 240 384 140 399' }
];
const SPEED = 1050, GOLD = '#e0ae45';
type Dot = { x: number; y: number; r: number };
type Stroke = { dots: Dot[]; from: number; to: number; fill: boolean };

let ready: { strokes: Stroke[]; ends: number } | null = null;
function strokes() {
  if (ready) return ready;
  const free = [0, 0], list: Stroke[] = [];
  for (const [n, line] of lines.entries()) {
    const flip = line.d.startsWith('mirror ');
    // One line may lift the pen: each part is its own stroke.
    for (const part of line.d.replace('mirror ', '').split(/(?=M)/)) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', part);
      const long = path.getTotalLength(), count = Math.max(3, Math.ceil(long / 1.6)), wide = line.fine ? 1.05 : line.fill ? .9 : 1.75;
      const dots = Array.from({ length: count + 1 }, (_, i) => {
        const t = i / count, at = path.getPointAtLength(t * long);
        const press = Math.min(1, t * long / 26 + .35, (1 - t) * long / 34 + .22) * (.86 + .2 * Math.sin(t * long / 31 + n * 1.7) + .1 * Math.sin(t * long / 11 + n));
        return { x: flip ? 622 - at.x : at.x, y: at.y + Math.sin(t * long / 23 + n * 2.1) * .55, r: wide * press };
      });
      const pen = line.pen || 0, last = n === lines.length - 1;
      const from = last ? Math.max(...free) - .5 : free[pen], to = from + Math.max(.07, long / SPEED);
      free[pen] = to + .02; list.push({ dots, from, to, fill: !!line.fill });
    }
  }
  return (ready = { strokes: list, ends: Math.max(...free) });
}
// When the words may come in: when the last line is finished, in seconds.
export const DRAWN = 4.6;

export function GoldDrawing({ state }: { state: 'hold' | 'draw' | 'done' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, pen = canvas?.getContext('2d');
    if (!canvas || !pen) return;
    const { strokes: all, ends } = strokes(), hurry = ends / DRAWN;
    let frame = 0, start = 0, k = 1, finished = 0;
    const paint = (s: Stroke, a: number, b: number) => {
      pen.fillStyle = GOLD; pen.strokeStyle = GOLD; pen.lineCap = 'round';
      for (let i = Math.max(1, a); i <= b; i++) { const p = s.dots[i - 1], q = s.dots[i]; pen.lineWidth = p.r + q.r; pen.beginPath(); pen.moveTo(p.x, p.y); pen.lineTo(q.x, q.y); pen.stroke(); }
      if (s.fill && b === s.dots.length - 1) { pen.beginPath(); s.dots.forEach((d, i) => (i ? pen.lineTo(d.x, d.y) : pen.moveTo(d.x, d.y))); pen.fill(); }
    };
    // What is finished stays on the canvas; each frame only adds the new part of each line.
    let reached = all.map(() => 0);
    const upTo = (t: number) => all.forEach((s, i) => {
      const last = s.dots.length - 1, part = Math.min(1, Math.max(0, (t - s.from) / (s.to - s.from))), to = Math.floor((1 - (1 - part) ** 1.5) * last + .001);
      if (part > 0 && to > reached[i]) { paint(s, reached[i], part === 1 ? last : to); reached[i] = part === 1 ? last : to; }
    });
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, canvas.clientWidth * dpr); canvas.height = Math.max(1, canvas.clientHeight * dpr);
      k = canvas.width / 620; pen.setTransform(k, 0, 0, k, 0, 0);
      reached = all.map(() => 0); upTo(state === 'done' ? ends + 1 : finished);
    };
    size();
    const step = (now: number) => {
      start ||= now; finished = (now - start) / 1000 * hurry; upTo(finished);
      if (finished < ends + .1) frame = requestAnimationFrame(step);
    };
    if (state === 'draw') frame = requestAnimationFrame(step);
    addEventListener('resize', size);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); };
  }, [state]);
  return <canvas ref={ref} className="ny-drawing" role="img" aria-label="A mosque under a crescent moon, drawn in gold lines" />;
}
