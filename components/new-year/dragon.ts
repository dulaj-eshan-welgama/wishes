// The golden dragon of the "China" design. Its body is one long strip of scales, laid along a moving line slice by slice.
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const TURN = Math.PI * 2;
const INK = '#5c1206', JADE = ['#0c5a55', '#1f9a86', '#a6e3c4'];

let strip: HTMLCanvasElement | null = null;
const LONG = 512, TALL = 128;     // the strip: back at the top, belly at the bottom, and it repeats
function scales() {
  if (strip) return strip;
  const c = document.createElement('canvas'); c.width = LONG; c.height = TALL;
  const p = c.getContext('2d')!;
  const g = p.createLinearGradient(0, 0, 0, TALL); g.addColorStop(0, '#a34a08'); g.addColorStop(.2, '#e08a14'); g.addColorStop(.45, '#ffc93f'); g.addColorStop(.75, '#e8951c'); g.addColorStop(1, '#8c3a08');
  p.fillStyle = g; p.fillRect(0, 0, LONG, TALL);
  const s = 32;
  for (let x = LONG + s; x > -s * 2; x -= s / 2) {
    const odd = Math.round(x / (s / 2)) & 1;
    for (let y = -s; y < TALL; y += s * .74) {
      const cy = y + (odd ? s * .37 : 0) + 6, k = cy / TALL, a = p.createRadialGradient(x - 5, cy - 5, 2, x, cy, s * .62);
      const [m, d] = k < .22 ? ['#e79a24', '#8f3c06'] : k < .6 ? ['#ffe27a', '#d07a10'] : ['#ffc247', '#a94e0a'];
      a.addColorStop(0, m); a.addColorStop(.72, d); a.addColorStop(1, d); p.fillStyle = a; p.strokeStyle = '#7a2a06'; p.lineWidth = 1.6;
      p.beginPath(); p.ellipse(x, cy, s * .46, s * .40, 0, 0, TURN); p.fill(); p.stroke();
      p.strokeStyle = 'rgba(255,240,180,.55)'; p.lineWidth = 1.2; p.beginPath(); p.arc(x + 2, cy, s * .36, Math.PI * .75, Math.PI * 1.25); p.stroke();
    }
  }
  const belly = TALL * .74; p.fillStyle = '#fbe3b0'; p.fillRect(0, belly, LONG, TALL - belly);
  for (let x = 0; x < LONG; x += 32) { const b = p.createLinearGradient(x, 0, x + 32, 0); b.addColorStop(0, '#d98f3e'); b.addColorStop(.35, '#fff0c8'); b.addColorStop(1, '#efb765'); p.fillStyle = b; p.fillRect(x, belly, 32, TALL); p.fillStyle = '#9a4a12'; p.fillRect(x, belly, 1.6, TALL); }
  p.fillStyle = '#9a4a12'; p.fillRect(0, belly - 1.5, LONG, 2.5);
  const shade = p.createLinearGradient(0, 0, 0, TALL); shade.addColorStop(0, 'rgba(90,16,4,.75)'); shade.addColorStop(.16, 'rgba(90,16,4,0)'); shade.addColorStop(.84, 'rgba(90,16,4,0)'); shade.addColorStop(1, 'rgba(90,16,4,.7)');
  p.fillStyle = shade; p.fillRect(0, 0, LONG, TALL);
  return strip = c;
}

// A lock of hair or a flame: it starts at 0,0, points along x, and bends.
function lock(p: Pen, long: number, wide: number, bend: number, colours = JADE) {
  const g = p.createLinearGradient(0, 0, long, bend); g.addColorStop(0, colours[0]); g.addColorStop(.55, colours[1]); g.addColorStop(1, colours[2]);
  p.beginPath(); p.moveTo(0, -wide); p.bezierCurveTo(long * .35, -wide * 1.5, long * .6, bend * .1 - wide, long, bend);
  p.bezierCurveTo(long * .62, bend * .5 + wide * .9, long * .35, wide * 1.3, 0, wide); p.closePath();
  p.fillStyle = g; p.fill(); p.strokeStyle = '#f6cf6a'; p.lineWidth = .05; p.stroke();
}
const FIRE = ['#c4240f', '#f2701c', '#ffd95e'];
const at = (p: Pen, x: number, y: number, turn: number, draw: () => void) => { p.save(); p.translate(x, y); p.rotate(turn); draw(); p.restore(); };

function leg(p: Pen, swing: number, far: boolean) {
  p.save(); p.rotate(swing); p.lineJoin = p.lineCap = 'round';
  const skin = far ? ['#a85a10', '#7c3408'] : ['#ffc63c', '#c46a0e'];
  for (const [t, l] of [[2.7, 1.5], [2.3, 1.2]]) at(p, -.1, .9, t, () => lock(p, l, .22, .3, FIRE));
  const g = p.createLinearGradient(-.6, 0, .8, 0); g.addColorStop(0, skin[1]); g.addColorStop(.5, skin[0]); g.addColorStop(1, skin[1]);
  p.fillStyle = g; p.strokeStyle = INK; p.lineWidth = .08;
  p.beginPath(); p.moveTo(-.65, -.2); p.quadraticCurveTo(-.75, .9, -.25, 1.3); p.lineTo(.55, 2.15); p.lineTo(.98, 1.85); p.lineTo(.42, 1.05); p.quadraticCurveTo(.75, .3, .55, -.2); p.quadraticCurveTo(0, -.85, -.65, -.2); p.closePath(); p.fill(); p.stroke();
  at(p, .8, 2.02, .35 - swing * .6, () => {
    for (const a of [-1.0, -.35, .3, 2.6]) at(p, 0, 0, a, () => {
      p.fillStyle = skin[0]; p.beginPath(); p.ellipse(.42, 0, .42, .17, 0, 0, TURN); p.fill(); p.stroke();
      p.fillStyle = '#fff6df'; p.beginPath(); p.moveTo(.72, -.13); p.quadraticCurveTo(1.15, -.14, 1.32, .22); p.quadraticCurveTo(1.0, .12, .74, .13); p.fill(); p.stroke();
    });
    p.fillStyle = skin[0]; p.beginPath(); p.arc(0, 0, .3, 0, TURN); p.fill();
  });
  p.restore();
}

function head(p: Pen, clock: number) {
  const wave = (i: number, much = .1) => Math.sin(clock * 3.2 + i * .9) * much;
  p.lineJoin = p.lineCap = 'round';
  // Mane.
  [[-.2, -.7, -2.75, 2.7], [.2, -1.0, -2.45, 2.3], [-.4, -.3, -2.95, 3.1], [-.5, .1, 3.12, 3.2], [-.4, .5, 2.9, 2.9], [-.1, .85, 2.62, 2.5], [.3, 1.0, 2.3, 1.9], [0, -.9, -2.2, 1.9], [-.5, -.1, -3.05, 3.6], [-.4, .3, 3.0, 3.4], [.1, .95, 2.45, 2.7], [-.3, -.55, -2.85, 3.3]].forEach(([x, y, a, l], i) => at(p, x, y, a + wave(i), () => lock(p, l, .25, .5 * (i % 2 ? 1 : -1) + wave(i, .4))));
  // Horns, like a stag's.
  for (const [x, y, k, tone] of [[1.0, -1.1, .9, '#a86a22'], [.6, -1.05, 1, '#f0c777']] as [number, number, number, string][]) at(p, x, y, 0, () => {
    p.scale(k, k);
    for (const [c, extra] of [[INK, .14], [tone, 0]] as [string, number][]) {
      p.strokeStyle = c;
      for (const [w, pts] of [[.34, [0, 0, -.2, -.9, -1.0, -1.25]], [.24, [-1.0, -1.25, -1.7, -1.5, -2.2, -2.15]], [.2, [-.75, -1.15, -.8, -1.8, -.45, -2.3]], [.15, [-1.5, -1.5, -2.1, -1.35, -2.6, -1.45]]] as [number, number[]][]) {
        p.lineWidth = w + extra; p.beginPath(); p.moveTo(pts[0], pts[1]); p.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); p.stroke();
      }
    }
  });
  at(p, .25, -.75, -2.6 + wave(3, .06), () => lock(p, 1.25, .3, -.15, ['#a34a08', '#f0a52c', '#ffe08a']));     // ear
  // Beard, then the lower jaw.
  [[1.5, 1.25, 1.95, 1.7], [1.95, 1.4, 1.75, 1.9], [2.4, 1.4, 1.5, 1.6], [1.1, 1.1, 2.2, 1.5]].forEach(([x, y, a, l], i) => at(p, x, y, a + wave(i + 4, .13), () => lock(p, l, .22, .35)));
  const gold = p.createLinearGradient(0, -1.4, 0, 1.4); gold.addColorStop(0, '#d57a10'); gold.addColorStop(.4, '#ffd04a'); gold.addColorStop(.75, '#f0a024'); gold.addColorStop(1, '#b45a0c');
  p.strokeStyle = INK; p.lineWidth = .09;
  p.fillStyle = '#7d0a14'; p.beginPath(); p.moveTo(.9, .2); p.lineTo(3.3, -.05); p.lineTo(3.0, 1.15); p.lineTo(1.0, 1.1); p.fill();
  p.fillStyle = '#ef5a4a'; p.beginPath(); p.moveTo(1.1, .85); p.bezierCurveTo(1.9, .3, 2.6, .55, 3.35, .45 + wave(1, .08)); p.bezierCurveTo(2.9, .85, 2.2, .8, 1.5, 1.15); p.fill(); p.stroke();
  p.fillStyle = gold; p.beginPath(); p.moveTo(.5, .5); p.bezierCurveTo(1.1, 1.0, 1.9, .98, 2.75, .92); p.bezierCurveTo(3.1, .85, 3.3, 1.05, 3.12, 1.3); p.bezierCurveTo(2.7, 1.62, 1.4, 1.6, .5, 1.15); p.closePath(); p.fill(); p.stroke();
  p.fillStyle = '#fffbea'; for (const [x, t] of [[1.6, .3], [1.95, .26], [2.3, .26], [2.75, .5]]) { p.beginPath(); p.moveTo(x - .13, .98); p.lineTo(x + .02, .98 - t); p.lineTo(x + .15, .96); p.closePath(); p.fill(); p.stroke(); }
  // Upper teeth, then the skull, the snout and the lip.
  p.fillStyle = '#fffbea'; for (const [x, t] of [[1.55, .3], [1.85, .3], [2.15, .28], [2.45, .3], [2.95, .62]]) { p.beginPath(); p.moveTo(x - .15, .12); p.lineTo(x + .04, .12 + t); p.lineTo(x + .17, .08); p.closePath(); p.fill(); p.stroke(); }
  p.fillStyle = gold; p.beginPath(); p.moveTo(-.55, -.95); p.bezierCurveTo(-.1, -1.3, .4, -1.45, 1.0, -1.42); p.bezierCurveTo(1.5, -1.4, 1.75, -1.1, 2.05, -.85);
  p.bezierCurveTo(2.3, -.75, 2.5, -1.2, 2.95, -1.12); p.bezierCurveTo(3.45, -1.02, 3.6, -.55, 3.42, -.15); p.bezierCurveTo(3.3, .18, 2.95, .18, 2.7, .08); p.bezierCurveTo(2.3, -.1, 2.0, .3, 1.55, .3);
  p.bezierCurveTo(1.25, .32, 1.2, .55, 1.05, .8); p.bezierCurveTo(.8, 1.25, .1, 1.25, -.55, .95); p.closePath(); p.fill(); p.stroke();
  p.strokeStyle = '#fff0c4'; p.lineWidth = .13; p.beginPath(); p.moveTo(3.34, -.08); p.bezierCurveTo(3.15, .08, 2.9, .04, 2.7, -.06); p.bezierCurveTo(2.3, -.24, 2.0, .16, 1.5, .16); p.stroke();
  // Wrinkles on the nose, the nostril.
  p.strokeStyle = '#a34a08'; p.lineWidth = .07; for (const x of [2.1, 2.32, 2.54]) { p.beginPath(); p.moveTo(x, -.78 + (x - 2.3) * -.25); p.quadraticCurveTo(x + .1, -.55, x - .02, -.35); p.stroke(); }
  p.fillStyle = INK; p.beginPath(); p.ellipse(3.12, -.62, .17, .12, -.5, 0, TURN); p.fill(); p.strokeStyle = '#ffe79a'; p.lineWidth = .07; p.beginPath(); p.arc(3.08, -.62, .29, Math.PI * .8, Math.PI * 1.9); p.stroke();
  // Scales on the cheek, and a fin behind it.
  p.strokeStyle = 'rgba(122,42,6,.8)'; p.lineWidth = .06; for (const [x, y] of [[-.2, -.5], [-.25, .05], [-.15, .55], [.2, -.2], [.2, .32], [.35, .78]]) { p.beginPath(); p.arc(x, y, .24, Math.PI * .5, Math.PI * 1.5); p.stroke(); }
  [[.55, .55, 2.75, 1.0], [.6, .8, 2.45, 1.0], [.6, .3, 3.05, .95]].forEach(([x, y, a, l], i) => at(p, x, y, a + wave(i, .07), () => lock(p, l, .16, .15, FIRE)));
  // The eye under a flaming brow.
  p.fillStyle = '#fffdf2'; p.strokeStyle = INK; p.lineWidth = .1; p.beginPath(); p.ellipse(1.42, -.62, .37, .31, .15, 0, TURN); p.fill(); p.stroke();
  p.fillStyle = '#c4240f'; p.beginPath(); p.arc(1.52, -.6, .22, 0, TURN); p.fill(); p.fillStyle = '#160405'; p.beginPath(); p.arc(1.55, -.6, .13, 0, TURN); p.fill(); p.fillStyle = '#fff'; p.beginPath(); p.arc(1.6, -.68, .06, 0, TURN); p.fill();
  [[1.72, -.98, -2.75, 1.55], [1.5, -1.12, -2.5, 1.35], [1.8, -.86, -3.0, 1.2]].forEach(([x, y, a, l], i) => at(p, x, y, a + wave(i, .06), () => lock(p, l, .17, -.25)));
  // Two long whiskers.
  for (const [y, s, tone] of [[-.25, 0, '#f0b63c'], [-.35, 1.5, '#ffe9a6']] as [number, number, string][]) {
    p.strokeStyle = tone; const n = 22; let x = 3.2, q = y;
    for (let i = 0; i < n; i++) { const u = i / n, X = 3.2 + Math.sin(u * 2.9) * 1.15 - u * u * 4.4, Q = y + (s ? -1.0 : 1.0) * Math.sin(u * 2.4) * 1.5 + Math.sin(u * 7 - clock * 3.4 + s) * .38 * u; p.lineWidth = .17 * (1 - u) + .03; p.beginPath(); p.moveTo(x, q); p.lineTo(X, Q); p.stroke(); x = X; q = Q; }
  }
}

// line(u) gives the place of the body, from the head (0) to the tip of the tail (1). r is half the thickness of the body.
export function dragon(p: Pen, line: (u: number) => Point, r: number, clock: number) {
  const n = 260, raw: Point[] = Array.from({ length: n + 1 }, (_, i) => line(i / n)), far = [0];
  for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const long = far[n], step = Math.max(1.6, r * .13), count = Math.floor(long / step);
  let k = 0;
  const spine = Array.from({ length: count + 1 }, (_, i) => {
    const d = i * step; while (k < n - 1 && far[k + 1] < d) k++;
    const t = (d - far[k]) / Math.max(.001, far[k + 1] - far[k]), a = raw[k], b = raw[k + 1];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, turn: 0 };
  });
  spine.forEach((s, i) => { const a = spine[Math.max(0, i - 2)], b = spine[Math.min(count, i + 2)]; s.turn = Math.atan2(a.y - b.y, a.x - b.x); });
  const thick = (u: number) => r * (u < .3 ? .78 + .22 * Math.sin(u / .3 * Math.PI / 2) : Math.max(.10, 1 - ((u - .3) / .7) ** 1.7 * .92));
  const put = (u: number, draw: () => void, side = 0) => { const s = spine[Math.min(count, Math.max(0, Math.round(u * count)))], w = thick(u); p.save(); p.translate(s.x, s.y); p.rotate(s.turn); p.translate(0, side * w); p.scale(w, w); draw(); p.restore(); };
  const legs: [number, number][] = [[.17, 0], [.56, 1.7]];
  for (const [u, o] of legs) put(u - .03, () => { p.scale(.95, .95); leg(p, .5 + Math.sin(clock * 2 + o + 1) * .3, true); }, .4);
  // The end of the tail is a flame.
  put(1, () => { p.scale(10, 10); [[Math.PI, 2.6, .3], [2.75, 2.0, .5], [-2.75, 2.0, -.5], [2.35, 1.3, .3], [-2.35, 1.3, -.3]].forEach(([a, l, b], i) => at(p, .3, 0, a + Math.sin(clock * 3 + i) * .1, () => lock(p, l * .8, .22, b))); });
  // The crest along the back.
  const spikes = Math.round(long / (r * .72));
  for (let i = spikes; i > 1; i--) { const u = i / spikes * .985; put(u, () => { p.rotate(-2.25 + Math.sin(clock * 3 - i * .5) * .08); lock(p, 1.25, .34, -.42); }, -.62); }
  const skin = scales(), pace = TALL / (2 * r);
  for (let i = count; i >= 0; i--) {
    const s = spine[i], w = thick(i / count), more = w * Math.abs(Math.atan2(Math.sin(s.turn - spine[Math.max(0, i - 1)].turn), Math.cos(s.turn - spine[Math.max(0, i - 1)].turn))) * 1.6;     // on the outside of a bend the slices are wider, so no gap shows
    const from = (LONG * 40 - i * step * pace) % LONG, wide = Math.min(LONG - from, (step + 1.6) * pace);
    p.save(); p.translate(s.x, s.y); p.rotate(s.turn); p.drawImage(skin, from, 0, Math.max(1, wide), TALL, -step * .5 - .8 - more, -w, step + 1.6 + more * 2, w * 2); p.restore();
  }
  for (const [u, o] of legs) put(u, () => leg(p, .15 + Math.sin(clock * 2 + o) * .3, false), .35);
  const s = spine[0]; p.save(); p.translate(s.x, s.y); p.rotate(s.turn * .75); p.scale(r * 1.02, r * 1.02); head(p, clock); p.restore();
}
