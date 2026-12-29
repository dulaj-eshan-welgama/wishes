// The sky of the "Starry night" design: black, full of small stars, with fireworks resting around the edges
// that fade and open again in turn. Everything is drawn once and then only stamped, so it is quick on cheap phones.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
export const MUTED = ['#d0607c', '#df8d45', '#86a8e6', '#978cd8', '#5db98a', '#ffffff'];

// The same sky every time, so it does not jump when the card leaves its envelope.
function seeded(seed: number) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

// x and y are parts of the screen, r of its smaller side. inner: how open the middle is. dots: many short lights in place of long streaks.
type Resting = { x: number; y: number; r: number; colour: string; tip: string; n: number; inner: number; haze: number; dots?: boolean; at: number };
const resting: Resting[] = [
  { x: .17, y: .03, r: .3, colour: '#b8506c', tip: '#f3b6c4', n: 74, inner: .16, haze: .1, at: 2 },
  { x: .79, y: .17, r: .2, colour: '#d98a45', tip: '#ffd9a6', n: 58, inner: .12, haze: .5, at: 5.5 },
  { x: 0, y: .47, r: .19, colour: '#6f93d6', tip: '#dbe8ff', n: 46, inner: .3, haze: .4, at: 3.4 },
  { x: 1, y: .6, r: .25, colour: '#8279c4', tip: '#dcd8ff', n: 74, inner: .34, haze: .12, dots: true, at: 6.4 },
  { x: .2, y: .84, r: .2, colour: '#b04a63', tip: '#ffc3cd', n: 48, inner: .08, haze: .1, at: 4.6 },
  { x: .76, y: .97, r: .25, colour: '#3f9a70', tip: '#c4f5da', n: 66, inner: .4, haze: .3, dots: true, at: 2.8 }
];
const CYCLE = 10;

const sheet = (w: number, h: number, dpr: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
  const pen = canvas.getContext('2d')!;
  pen.scale(dpr, dpr);
  return { canvas, pen };
};

function openFirework(o: Resting, r: number, dpr: number, random: () => number) {
  const half = r * 1.2, { canvas, pen } = sheet(half * 2, half * 2, dpr);
  pen.translate(half, half);
  const haze = pen.createRadialGradient(0, 0, 0, 0, 0, r);
  haze.addColorStop(0, o.colour); haze.addColorStop(.45, o.colour + '66'); haze.addColorStop(1, o.colour + '00');
  pen.globalAlpha = o.haze; pen.fillStyle = haze; pen.fillRect(-half, -half, half * 2, half * 2);
  pen.globalCompositeOperation = 'lighter'; pen.lineCap = 'round';
  const at = (a: number, d: number) => [Math.cos(a) * d * r, Math.sin(a) * d * r + d * d * r * .1] as const;     // a little bent down by its weight
  const dot = (x: number, y: number, s: number, alpha: number) => {
    pen.globalAlpha = alpha * .3; pen.fillStyle = o.colour; pen.beginPath(); pen.arc(x, y, s * 2.8, 0, TURN); pen.fill();
    pen.globalAlpha = alpha; pen.fillStyle = o.tip; pen.beginPath(); pen.arc(x, y, s, 0, TURN); pen.fill();
  };
  for (let i = 0; i < o.n; i++) {
    const a = i / o.n * TURN + (random() - .5) * .16, end = i % 3 ? .74 + random() * .26 : .4 + random() * .35;
    const start = o.inner * (.7 + random() * .6), steps = 9;
    pen.strokeStyle = o.colour;
    for (let k = 0; k < steps; k++) {
      if (o.dots && random() < .4) continue;
      const p = at(a, start + (end - start) * k / steps), q = at(a, start + (end - start) * (k + (o.dots ? .55 : 1)) / steps);
      pen.globalAlpha = .18 + .72 * k / steps; pen.lineWidth = .7 + k / steps * 1.1;
      pen.beginPath(); pen.moveTo(...p); pen.lineTo(...q); pen.stroke();
      if (o.dots && random() < .5) dot(...q, .5 + random() * .7, .8);
    }
    dot(...at(a, end + .02), .8 + random() * 1.1, .95);
  }
  return { canvas, half };
}

// Returns a function that draws the sky at a moment, for a screen of this size.
export function starrySky(w: number, h: number, dpr: number) {
  const random = seeded(2027), side = Math.min(w, h * .8);
  // Three sheets of stars that twinkle in turn. There are fewer in the middle, where the words are.
  const sheets = [0, 1, 2].map(() => {
    const { canvas, pen } = sheet(w, h, dpr);
    for (let n = Math.min(3000, Math.round(w * h / 380)); n--;) {
      const x = random(), y = random(), middle = Math.hypot((x - .5) * w / side * 1.9, (y - .5) * 1.7);
      if (random() > middle + .12) continue;
      pen.globalAlpha = .3 + random() * .65; pen.fillStyle = random() < .8 ? '#e9ebf2' : '#b9c3dd';
      pen.beginPath(); pen.arc(x * w, y * h, .35 + random() ** 3 * 1.25, 0, TURN); pen.fill();
    }
    return canvas;
  });
  const fires = resting.map(o => ({ ...o, ...openFirework(o, o.r * side, dpr, random) }));
  return (pen: Pen, clock: number) => {
    sheets.forEach((s, i) => { pen.globalAlpha = .72 + .28 * Math.sin(clock * 1.7 + i * 2.1); pen.drawImage(s, 0, 0, w, h); });
    for (const f of fires) {
      const age = (clock + f.at) % CYCLE, grow = 1 - (1 - Math.min(1, age / 1.3)) ** 4, size = f.half * (.12 + .88 * grow);
      pen.globalAlpha = Math.min(1, age * 5) * Math.min(1, (CYCLE - age) / 1.8) * (.88 + .12 * Math.sin(clock * 7 + f.at));
      pen.drawImage(f.canvas, f.x * w - size, f.y * h - size, size * 2, size * 2);
    }
    pen.globalAlpha = 1;
  };
}
