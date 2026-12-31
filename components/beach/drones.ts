// The drone show: about 500 lights that fly from one picture to the next. Which picture is shown depends only on the time,
// so someone who opens the page in the middle of the countdown sees the right number.
import { TAU, clamp, randomizer, smooth } from './paint';

const glyphs: Record<string, string> = {
  0: 'M50 0C85 0 100 30 100 70S85 140 50 140 0 110 0 70 15 0 50 0Z', 1: 'M18 30L56 0V140', 2: 'M4 38C4 12 24 0 50 0C78 0 97 15 97 40C97 75 40 95 2 140H100',
  3: 'M5 22C15 6 32 0 50 0C78 0 94 14 94 35C94 56 76 67 46 67C78 67 99 80 99 103C99 126 78 140 49 140C28 140 10 132 1 114', 4: 'M74 140V0L0 98H100',
  5: 'M90 0H17L9 62C20 52 34 48 50 48C80 48 99 67 99 94C99 122 79 140 49 140C28 140 12 132 2 116', 6: 'M84 6C40 -10 2 30 2 88C2 122 22 140 51 140C80 140 98 121 98 95C98 69 80 52 52 52C26 52 4 68 2 88',
  7: 'M2 0H98L38 140', 8: 'M50 66C22 66 8 52 8 33C8 13 24 0 50 0C76 0 92 13 92 33C92 52 78 66 50 66C18 66 1 82 1 103C1 126 20 140 50 140C80 140 99 126 99 103C99 82 82 66 50 66Z',
  9: 'M16 134C60 150 98 110 98 52C98 18 78 0 49 0C20 0 2 19 2 45C2 71 20 88 48 88C74 88 96 72 98 52',
  H: 'M4 0V140M96 0V140M4 70H96', A: 'M0 140L50 0L100 140M21 92H79', P: 'M8 140V0H55C85 0 98 16 98 39S85 78 55 78H8', Y: 'M0 0L50 68L100 0M50 78V140', N: 'M5 140V0L95 140V0', E: 'M94 0H10V140H94M20 68H80',
  W: 'M-8 0L22 140L50 36L78 140L108 0', R: 'M8 140V0H55C85 0 98 16 98 39S85 78 55 78H8M56 86L98 140'
};
type P = [number, number];
const traced: Record<string, { path: SVGPathElement; length: number }> = {};
function trace(ch: string) {
  if (!traced[ch]) { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', glyphs[ch]); traced[ch] = { path, length: path.getTotalLength() }; }
  return traced[ch];
}
// Dots along the lines of a letter, `gap` apart, in one or more lanes.
function dots(ch: string, x: number, y: number, k: number, gap: number, lanes: number) {
  const { path, length } = trace(ch), n = Math.max(4, Math.round(length * k / gap)), out: P[] = [];
  for (let l = 0; l < lanes; l++) for (let i = 0; i < n; i++) {
    const at = (i + (l % 2) / 2) / (n - (/[08]/.test(ch) ? 0 : 1)) * length, a = path.getPointAtLength(Math.max(0, at - .6)), b = path.getPointAtLength(Math.min(length, at + .6)), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, o = (l - (lanes - 1) / 2) * gap;
    out.push([x + (a.x + b.x) / 2 * k - (b.y - a.y) / d * o, y + (a.y + b.y) / 2 * k + (b.x - a.x) / d * o]);
  }
  return out;
}
function row(text: string, cx: number, y: number, k: number, gap: number, lanes: number) {
  const step = 136 * k, width = [...text].reduce((w, ch) => w + (ch === ' ' ? .55 : 1) * step, 0) - 36 * k, out: P[] = [];
  let x = cx - width / 2;
  for (const ch of text) { if (ch === ' ') { x += .55 * step; continue; } out.push(...dots(ch, x, y, k, gap, lanes)); x += step; }
  return out;
}
// Round bursts, like fireworks drawn with drones.
function burst(cx: number, cy: number, R: number, n: number) {
  const out: P[] = [], outer = Math.round(n * .5);
  for (let i = 0; i < outer; i++) out.push([cx + Math.cos(i / outer * TAU) * R, cy + Math.sin(i / outer * TAU) * R]);
  for (let i = 0; i < n - outer; i++) { const q = R * .82 * Math.sqrt((i + .5) / (n - outer)), a = i * 2.399963; out.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  return out;
}

export const COUNT = 520;
type Shape = { points: P[]; main: number; tint: number; second: number };
export function makeShow(V: number) {
  const tall = V < 760, cx = V / 2, r = randomizer(77), saved: Record<string, Shape> = {};
  const fill = (points: P[], places: [number, number, number][]) => {
    let left = COUNT - points.length;
    places.forEach(([x, y, R], i) => { const n = Math.floor(left / (places.length - i)); left -= n; points.push(...burst(x, y, R, n)); });
    return points.slice(0, COUNT);
  };
  const build = (key: string): Shape => {
    if (/^\d+$/.test(key) && +key <= 10) {
      const cy = tall ? 262 : 285, k = tall ? 1.3 : 1.75, R = tall ? Math.min(V * .42, 178) : 232, main = row(key, cx, cy - 70 * (key === '10' && tall ? 1.2 : k), key === '10' && tall ? 1.2 : k, tall ? 8 : 9.5, 3), points = [...main], left = COUNT - main.length;
      for (let i = 0; i < left; i++) { const ring = i % 2, a = Math.floor(i / 2) / Math.ceil(left / 2) * TAU - TAU / 4; points.push([cx + Math.cos(a) * (R - ring * 11), cy + Math.sin(a) * (R - ring * 11)]); }
      return { points, main: main.length, tint: +key <= 3 ? 2 : 0, second: +key <= 3 ? 1 : 3 };
    }
    if (key === 'happy') {
      if (tall) {
        const k = Math.min(V * .74 / 644, .54), h = 140 * k, y = 150, main = [...row('HAPPY', cx, y, k, 6.4, 1), ...row('NEW', cx, y + h * 1.28, k, 6.4, 1), ...row('YEAR', cx, y + h * 2.56, k, 6.4, 1)];
        return { points: fill([...main], [[cx - V * .3, 262, 36], [cx + V * .3, 262, 36]]), main: main.length, tint: 0, second: 1 };
      }
      const k = Math.min(V * .7 / 1000, .92), h = 140 * k, main = [...row('HAPPY', cx, 226, k, 10.5, 1), ...row('NEW YEAR', cx, 226 + h * 1.34, k, 10.5, 1)], w = 500 * k;
      return { points: fill([...main], [[cx - w * .92, 205, 56], [cx - w * .4, 128, 58], [cx + w * .3, 118, 58], [cx + w * .94, 190, 56]]), main: main.length, tint: 0, second: 1 };
    }
    if (key === 'heart') {
      const points: P[] = [], k = tall ? 11.5 : 14;
      for (let i = 0; i < COUNT; i++) { const l = [1, .88, .76, .5][i % 4], a = Math.floor(i / 4) / (COUNT / 4) * TAU + (i % 4) * .02; points.push([cx + 16 * Math.sin(a) ** 3 * k * l, 270 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k * l]); }
      return { points, main: COUNT, tint: 1, second: 1 };
    }
    if (key === 'home') { return { points: Array.from({ length: COUNT }, () => [cx + (r() - .5) * V * .7, 612 + r() * 20] as P), main: COUNT, tint: 0, second: 0 }; }
    // A year in big numbers.
    const k = Math.min(V * .86 / 530, 1.45), main = row(key.slice(1), cx, 290 - 70 * k, k, tall ? 6.6 : 10.5, 2);
    return { points: fill([...main], tall ? [[cx - V * .27, 150, 44], [cx + V * .27, 150, 44], [cx, 400, 40]] : [[cx - 480 * k, 220, 60], [cx + 480 * k, 220, 60]]), main: main.length, tint: key === 'y2027' ? 2 : 0, second: 1 };
  };
  const shape = (key: string) => (saved[key] ??= build(key));

  // Seconds from midnight, and the picture for them. The third value is how long the flight takes.
  const plan = (t: number): [string, number, number] => {
    if (t < -36) return ['home', -1e9, .01];
    if (t < -11.2) return ['y2026', -36, 9];
    if (t < -9.45) return ['10', -11.2, 1.15];
    if (t < .8) { const n = Math.ceil(-t - .45); return [String(Math.max(0, n)), -(n + .45), .43]; }
    if (t >= 3592) return ['home', 3592, 7];
    const loop = Math.floor((t - .8) / 46), at = .8 + loop * 46, u = t - at;
    return u < 24 ? ['happy', at, 2.2] : u < 36 ? ['y2027', at + 24, 2.4] : ['heart', at + 36, 2.4];
  };
  const x = new Float32Array(COUNT), y = new Float32Array(COUNT), fx = new Float32Array(COUNT), fy = new Float32Array(COUNT), wait = Float32Array.from({ length: COUNT }, () => r());
  let now = '', was: Shape | null = null, order = new Uint16Array(COUNT), last = NaN;

  // Each light goes to a spot near it, so the lights do not cross the whole sky.
  const assign = (s: Shape) => {
    const sortBy = (px: (i: number) => number, py: (i: number) => number) => {
      const ids = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => px(a) - px(b)), out: number[] = [], strip = 26;
      for (let i = 0; i < COUNT; i += strip) out.push(...ids.slice(i, i + strip).sort((a, b) => py(a) - py(b)));
      return out;
    };
    const a = sortBy(i => fx[i], i => fy[i]), b = sortBy(i => s.points[i][0], i => s.points[i][1]);
    order = new Uint16Array(COUNT); a.forEach((id, i) => { order[id] = b[i]; });
  };
  const show = {
    x, y, tint: new Uint8Array(COUNT), glow: 0,
    step(t: number) {
      const [key, at, fly] = plan(t);
      if (key !== now || t < last) {
        const first = !now || t < last || t - last > 2; was = now && !first ? shape(now) : null;
        if (first) { const s = shape(plan(at - .1)[0]); s.points.forEach(([px, py], i) => { x[i] = px; y[i] = py; }); }
        fx.set(x); fy.set(y); now = key; assign(shape(key));
      }
      last = t;
      const s = shape(key), short = fly < 1, u = (t - at) / fly;
      show.glow = key === 'home' ? (t > 0 ? 1 - smooth(u) : 0) : at === -36 ? smooth(u * 5) : 1;
      for (let i = 0; i < COUNT; i++) {
        const [px, py] = s.points[order[i]], late = short ? wait[i] * .12 : wait[i] * .35, p = smooth((u - late) / (1 - late)), arc = short ? 0 : Math.sin(p * Math.PI) * (wait[i] - .5) * 60;
        const drift = p >= 1 && !short ? Math.sin(t * .9 + px * .02) * 1.1 : 0;
        x[i] = fx[i] + (px - fx[i]) * p + arc; y[i] = fy[i] + (py - fy[i]) * p + arc * .5 + drift;
        if (p > .5 || !was) show.tint[i] = order[i] < s.main ? s.tint : s.second;
      }
    }
  };
  return show;
}
export type Show = ReturnType<typeof makeShow>;

const tints = ['190,205,255', '255,96,170', '255,204,104', '90,225,255'];
let dotsArt: HTMLCanvasElement[] | null = null;
export function drawDrones(c: CanvasRenderingContext2D, show: Show, t: number, V: number) {
  if (show.glow <= .01) return;
  dotsArt ??= tints.map(color => {
    const el = document.createElement('canvas'); el.width = el.height = 48; const g = el.getContext('2d')!, q = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    q.addColorStop(0, '#fff'); q.addColorStop(.16, '#fff'); q.addColorStop(.26, `rgba(${color},.95)`); q.addColorStop(.45, `rgba(${color},.3)`); q.addColorStop(1, `rgba(${color},0)`); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return el;
  });
  const size = V < 760 ? 11.5 : 15;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < COUNT; i++) {
    c.globalAlpha = show.glow * clamp(.86 + .14 * Math.sin(t * 5 + i * 1.7));
    c.drawImage(dotsArt[show.tint[i]], show.x[i] - size / 2, show.y[i] - size / 2, size, size);
  }
  c.globalAlpha = 1;
}
