// The "Japan" design: cream paper with the hemp-leaf pattern and gold flecks, a bank of flowers that opens at the foot of the page,
// a plum branch above, and petals that drift down. flowers.ts paints the motifs.
import { put, spring, type Motif } from './flowers';
type Pen = CanvasRenderingContext2D;
type Item = { kind: Motif; x: number; y: number; r: number; turn: number; at: number };
const TURN = Math.PI * 2;

export function japanGarden(still: boolean) {
  let seed = 5;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let paper: HTMLCanvasElement | null = null, key = '', items: Item[] = [], flecks: { x: number; y: number; r: number; a: number; at: number }[] = [];
  const petals = Array.from({ length: 26 }, (_, i) => ({ x: random(), y: random(), v: .035 + random() * .035, r: 4 + random() * 5, at: random() * TURN, pale: i % 3 === 0 }));

  const cloud = (p: Pen, x: number, y: number, u: number, colour: string, flip: number) => {     // the flat, rounded clouds of old Japanese screens
    p.save(); p.translate(x, y); p.scale(flip, 1); p.fillStyle = colour; p.strokeStyle = '#cfa24a'; p.lineWidth = 1.2;
    p.beginPath(); for (const [a, b, c] of [[0, 0, 5.2], [-1.4, 1, 5.4], [.9, 2, 3.4]]) p.roundRect(a * u, b * u, c * u, u * 1.02, u / 2);
    p.fill(); p.save(); p.globalAlpha = .8; for (const [a, b, c] of [[0, 0, 5.2], [-1.4, 1, 5.4], [.9, 2, 3.4]]) { p.beginPath(); p.roundRect((a + .18) * u, (b + .18) * u, (c - .36) * u, u * .66, u / 3); p.stroke(); } p.restore(); p.restore();
  };

  const paint = (w: number, h: number, dpr: number) => {
    const c = document.createElement('canvas'); c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
    const p = c.getContext('2d')!; p.scale(dpr, dpr); seed = 11;
    const g = p.createLinearGradient(0, 0, w * .4, h); g.addColorStop(0, '#fff8ea'); g.addColorStop(.55, '#fbeedb'); g.addColorStop(1, '#f6d9c4'); p.fillStyle = g; p.fillRect(0, 0, w, h);
    // The hemp-leaf pattern: every triangle has three lines from its corners to its centre.
    const a = Math.max(38, Math.min(w, h) * .115), tall = a * Math.sqrt(3) / 2; p.strokeStyle = '#d8a95a'; p.lineWidth = 1; p.beginPath();
    for (let j = -1; j < h / tall + 1; j++) for (let i = -1; i < w / a + 1; i++) {
      const x = i * a + (j & 1 ? a / 2 : 0), y = j * tall;
      for (const [q, r, s] of [[[x, y], [x + a, y], [x + a / 2, y + tall]], [[x + a, y], [x + a * 1.5, y + tall], [x + a / 2, y + tall]]]) {
        const cx = (q[0] + r[0] + s[0]) / 3, cy = (q[1] + r[1] + s[1]) / 3;
        for (const v of [q, r, s]) { p.moveTo(v[0], v[1]); p.lineTo(cx, cy); }
        p.moveTo(q[0], q[1]); p.lineTo(r[0], r[1]); p.lineTo(s[0], s[1]); p.lineTo(q[0], q[1]);
      }
    }
    p.globalAlpha = .42; p.stroke(); p.globalAlpha = 1;
    // The paper is plain where the words are.
    const clear = p.createRadialGradient(0, 0, 0, 0, 0, 1); clear.addColorStop(0, 'rgba(253,243,226,.96)'); clear.addColorStop(.6, 'rgba(253,243,226,.86)'); clear.addColorStop(1, 'rgba(253,243,226,0)');
    p.save(); p.translate(w / 2, h * .42); p.scale(Math.min(w * .72, 620), h * .46); p.fillStyle = clear; p.fillRect(-1, -1, 2, 2); p.restore();
    const u = Math.max(13, Math.min(w, h) * .036);
    cloud(p, -u * 1.2, h * .075, u, '#f6c9c4', 1); cloud(p, w + u * .4, h * .40, u, '#bfe0d8', -1); cloud(p, -u * 2, h * .60, u, '#f3dca6', 1);
    if (w > h) { cloud(p, w * .13, h * .3, u, '#bfe0d8', 1); cloud(p, w * .9, h * .62, u, '#f6c9c4', -1); }
    // The branch in the upper right corner.
    p.strokeStyle = '#5b3a2c'; p.lineCap = 'round'; const b = Math.min(w, h * .8);
    for (const [x0, y0, x1, y1, x2, y2, t] of [[1.02, .02, .84, .05, .70, .035, 5], [.86, .043, .80, .10, .72, .125, 3], [.93, .03, .92, .12, .95, .20, 3.4], [.93, .12, .89, .16, .87, .20, 2]]) { p.lineWidth = t * b / 390; p.beginPath(); p.moveTo(w - (1 - x0) * b, y0 * b); p.quadraticCurveTo(w - (1 - x1) * b, y1 * b, w - (1 - x2) * b, y2 * b); p.stroke(); }
    paper = c;

    items = []; const add = (kind: Motif, x: number, y: number, r: number, at: number, turn = 0) => items.push({ kind, x, y, r, turn, at });
    ([[.70, .035, .034, 0], [.76, .052, .026, 1], [.83, .042, .036, 2], [.72, .125, .03, 1], [.79, .095, .024, 0], [.95, .20, .032, 2], [.925, .11, .036, 0], [.87, .20, .024, 1], [.97, .045, .044, 1], [.90, .155, .02, 2]] as number[][]).forEach(([x, y, r, k], i) => add((['umeRed', 'umeWhite', 'umePink'] as Motif[])[k], w - (1 - x) * b, y * b, r * b, .3 + i * .09, i));
    // The flower bank. It is highest at both sides, and leaves the middle for the button.
    const s = Math.min(w * .165, h * .098, 96), n = Math.ceil(w / (s * 1.05));
    const lift = (x: number) => Math.abs(x / w - .5) ** 1.5 * 2.83;
    const from = <T,>(list: T[], i: number) => list[i % list.length];
    for (let i = 0; i <= n; i++) { const x = i / n * w, t = .2 + Math.abs(x / w - .5) * .9; add(from(['pine', 'bamboo', 'pineLight'] as Motif[], i), x, h - s * (.75 + 1.75 * lift(x)), s * (.95 + random() * .2), t, (random() - .5) * .3); }
    add('kadomatsu', s * 1.0, h - s * 2.55, s * 1.25, .5, 0); add('fan', w - s * 1.05, h - s * 2.7, s * 1.0, .6, .22);
    if (w > h) { add('fan', s * 3.4, h - s * 2.0, s * .9, .7, -.25); add('temari', w - s * 3.4, h - s * 1.7, s * .72, .7, 0); }
    for (let i = 0; i <= n; i++) { const x = (i + .5 * (random() - .5)) / n * w; add(from(['kikuRed', 'kikuWhite', 'umePink', 'kikuGold', 'tsubaki', 'kikuTeal', 'umeWhite', 'kikuPink', 'kikuPlum'] as Motif[], i * 4 + 1), x, h - s * (.35 + 1.35 * lift(x)), s * (.62 + random() * .2), .7 + Math.abs(x / w - .5) * 1.1, random() * 6); }
    const m = Math.ceil(n * 1.35);
    for (let i = 0; i <= m; i++) { const x = (i + .4 * (random() - .5)) / m * w; add(from(['umeWhite', 'kikuPink', 'umeRed', 'kikuGold', 'umePink', 'kikuRed', 'temari', 'kikuWhite'] as Motif[], i * 3), x, h - s * (.02 + .5 * lift(x)), s * (.42 + random() * .2), 1 + Math.abs(x / w - .5) * 1.1, random() * 6); }
    flecks = Array.from({ length: Math.round(70 + w * h / 9000) }, () => { const side = random() < .72; return { x: (side ? (random() < .5 ? random() ** 1.5 * .3 : 1 - random() ** 1.5 * .3) : random()) * w, y: random() * h, r: .8 + random() ** 3 * 4.2, a: random() * TURN, at: random() * TURN }; });
  };

  const fleck = (p: Pen, f: typeof flecks[0], shine: number) => {
    p.save(); p.translate(f.x, f.y); p.rotate(f.a); p.globalAlpha = .55 + .45 * shine; p.fillStyle = shine > .8 ? '#ffe9a8' : '#d9a83f';
    p.beginPath(); p.moveTo(-f.r, -f.r * .5); p.lineTo(f.r * .4, -f.r * .8); p.lineTo(f.r, f.r * .3); p.lineTo(-f.r * .3, f.r * .7); p.fill(); p.restore();
  };
  const OPEN = 4.2;     // seconds until every flower is open. After that they are part of the picture behind, which is not drawn again.
  let fixed = false;

  return (back: Pen, middle: Pen, _front: Pen, w: number, h: number, clock: number) => {
    const now = still ? 9 : clock, size = w + 'x' + h + back.canvas.width;
    if (key !== size) { key = size; fixed = false; paint(w, h, back.canvas.width / Math.max(1, w)); back.drawImage(paper!, 0, 0, w, h); flecks.forEach((f, i) => { if (i % 6) fleck(back, f, f.at / TURN); }); }
    middle.clearRect(0, 0, w, h);
    flecks.forEach((f, i) => { if (i % 6 === 0) fleck(middle, f, .5 + .5 * Math.sin(now * 1.6 + f.at)); });
    if (!fixed) {
      fixed = now > OPEN; const p = fixed ? back : middle;
      for (const i of items) { const k = fixed ? 1 : spring((now - i.at) * .95); put(p, i.kind, i.x, i.y, i.r * k, i.turn + (1 - k) * .8); }
    }
    for (const s of petals) {
      const y = ((s.y + now * s.v) % 1.1) * h - h * .05, x = s.x * w + Math.sin(now * .9 + s.at) * 26 + now * 5 % (w * .2), p = middle;
      p.save(); p.translate(x % (w + 20), y); p.rotate(now * .8 + s.at); p.scale(1, .45 + .5 * Math.abs(Math.sin(now * 1.3 + s.at))); p.globalAlpha = Math.min(1, Math.max(0, now * .8));
      p.fillStyle = s.pale ? '#fff' : '#f08c9d'; p.strokeStyle = 'rgba(190,60,85,.5)'; p.lineWidth = .7; p.beginPath(); p.moveTo(0, s.r); p.bezierCurveTo(-s.r * 1.3, 0, -s.r * .6, -s.r, 0, -s.r * .6); p.bezierCurveTo(s.r * .6, -s.r, s.r * 1.3, 0, 0, s.r); p.fill(); p.stroke(); p.restore();
    }
  };
}
