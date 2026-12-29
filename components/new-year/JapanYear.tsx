'use client';
import { useEffect, useRef } from 'react';
import { year } from '@/lib/new-year';
import { put, spring, type Motif } from './flowers';
import { DIGIT_WIDTH, numbers } from './numbers';

const KINDS: Motif[] = ['kikuRed', 'umeWhite', 'kikuGold', 'umePink', 'kikuWhite', 'umeRed', 'kikuPink', 'kikuTeal', 'umeWhite', 'kikuPlum'];
const WIDE = DIGIT_WIDTH * 4 + 4, TALL = 84;

// The year in dark numbers that fill with flowers.
export function JapanYear({ moving, hidden }: { moving: boolean; hidden: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, p = canvas.getContext('2d');
    if (!p) return;
    let seed = 41, frame = 0, begun = 0;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const shape = new Path2D();
    [...String(year)].forEach((d, i) => shape.addPath(new Path2D(numbers[+d]), new DOMMatrix().translate(2 + i * DIGIT_WIDTH, 79)));
    // Flowers stand on a loose grid, so that no part of a number stays empty.
    const flowers: { x: number; y: number; r: number; turn: number; kind: Motif; at: number }[] = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 15; i++) {
      const x = (i + .25 + random() * .5 + (row % 2) * .5) * WIDE / 15, y = 3 + (row + .2 + random() * .6) * TALL / 5;
      flowers.push({ x, y, r: 6.5 + random() * 5.5, turn: random() * 6, kind: KINDS[Math.floor(random() * KINDS.length)], at: x / WIDE * .9 + random() * .6 });
    }
    flowers.sort((a, b) => b.r - a.r);
    const draw = (t: number) => {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth * dpr;
      if (!w) return;
      if (canvas.width !== Math.round(w)) { canvas.width = Math.round(w); canvas.height = Math.round(w * TALL / WIDE); }
      p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, canvas.width, canvas.height); p.scale(canvas.width / WIDE, canvas.width / WIDE);
      p.save(); p.clip(shape);
      const g = p.createLinearGradient(0, 0, 0, TALL); g.addColorStop(0, '#16213f'); g.addColorStop(1, '#3a1636'); p.fillStyle = g; p.fillRect(0, 0, WIDE, TALL);
      p.fillStyle = '#e2b95c'; let s = 7; for (let i = 0; i < 260; i++) { s = (s * 16807) % 2147483647; const a = s % 2500 / 10; s = (s * 16807) % 2147483647; p.globalAlpha = .3 + (s % 7) / 12; p.fillRect(a, s % 840 / 10, .5, .5); }
      p.globalAlpha = 1;
      for (const f of flowers) { const k = spring((t - f.at) * 1.1); put(p, f.kind, f.x, f.y, f.r * k, f.turn + (1 - k) * 1.5); }
      p.restore();
      p.lineJoin = 'round'; p.strokeStyle = '#1a1c3a'; p.lineWidth = 1.5; p.stroke(shape); p.strokeStyle = '#d9ab4c'; p.lineWidth = .5; p.stroke(shape);
    };
    if (moving) { const step = (now: number) => { begun ||= now; const t = (now - begun) / 1000; draw(t); if (t < 3.2) frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step); }
    else draw(hidden ? 0 : 9);
    const again = () => draw(hidden ? 0 : 9);
    addEventListener('resize', again);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', again); };
  }, [moving, hidden]);
  return <canvas ref={ref} className="ny-year ny-bloom" role="img" aria-label={String(year)} />;
}
