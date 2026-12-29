// The Japanese New Year motifs of the "Japan" design. Each is painted once at a good size, then only copied.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
export type Motif = keyof typeof motifs;
const GOLD = '#c79a3a';

const petal = (p: Pen, from: number, to: number, wide: number, inner: string, outer: string, line: string) => {
  const g = p.createLinearGradient(from, 0, to, 0); g.addColorStop(0, inner); g.addColorStop(1, outer);
  p.beginPath(); p.moveTo(from, 0);
  p.bezierCurveTo(from + (to - from) * .35, -wide, to - wide * .6, -wide * 1.15, to, 0); p.bezierCurveTo(to - wide * .6, wide * 1.15, from + (to - from) * .35, wide, from, 0);
  p.fillStyle = g; p.fill(); p.strokeStyle = line; p.lineWidth = .014; p.stroke();
};
const around = (p: Pen, n: number, turn: number, draw: (i: number) => void) => { for (let i = 0; i < n; i++) { p.save(); p.rotate(turn + i / n * TURN); draw(i); p.restore(); } };

// A chrysanthemum: five rings of petals, each turned a little from the one outside it.
const kiku = (dark: string, mid: string, light: string, line: string) => (p: Pen) => {
  [[.98, 22, .125], [.82, 20, .115], [.65, 17, .105], [.47, 13, .09], [.30, 9, .07]].forEach(([r, n, wide], k) => {
    p.fillStyle = dark; p.globalAlpha = .5; p.beginPath(); p.arc(0, 0, r * .86, 0, TURN); p.fill(); p.globalAlpha = 1;
    around(p, n, k * .16, () => petal(p, r * .22, r, wide, dark, k % 2 ? light : mid, line));
  });
  around(p, 9, 0, () => { p.fillStyle = '#f7d774'; p.beginPath(); p.arc(.075, 0, .033, 0, TURN); p.fill(); }); p.beginPath(); p.arc(0, 0, .045, 0, TURN); p.fill();
};
// A plum blossom: five round petals and long fine stamens.
const ume = (dark: string, light: string, line: string) => (p: Pen) => {
  around(p, 5, -Math.PI / 2, () => {
    const g = p.createRadialGradient(.18, 0, .02, .5, 0, .52); g.addColorStop(0, dark); g.addColorStop(.75, light); g.addColorStop(1, light);
    p.fillStyle = g; p.strokeStyle = line; p.lineWidth = .02; p.beginPath(); p.arc(.53, 0, .43, 0, TURN); p.fill(); p.stroke();
  });
  p.fillStyle = dark; p.beginPath(); p.arc(0, 0, .24, 0, TURN); p.fill();
  around(p, 15, .1, i => {
    const r = i % 2 ? .47 : .36; p.strokeStyle = '#fff3c9'; p.lineWidth = .016; p.beginPath(); p.moveTo(.05, 0); p.lineTo(r, 0); p.stroke();
    p.fillStyle = '#f3c64f'; p.beginPath(); p.arc(r, 0, .036, 0, TURN); p.fill();
  });
  p.fillStyle = '#f3c64f'; p.beginPath(); p.arc(0, 0, .08, 0, TURN); p.fill();
};
// A camellia: broad red petals around a thick bunch of yellow stamens.
const tsubaki = (p: Pen) => {
  for (const [r, wide, n, turn] of [[.95, .5, 5, 0], [.72, .42, 4, .5]]) around(p, n, turn, () => petal(p, .05, r, wide, '#7f0d25', '#cf2740', 'rgba(255,214,190,.55)'));
  p.fillStyle = '#fff1d6'; p.beginPath(); p.arc(0, 0, .25, 0, TURN); p.fill();
  around(p, 14, 0, () => { p.fillStyle = '#eeb52f'; p.beginPath(); p.arc(.2, 0, .055, 0, TURN); p.fill(); });
  around(p, 7, .2, () => { p.fillStyle = '#f7cf5a'; p.beginPath(); p.arc(.09, 0, .05, 0, TURN); p.fill(); });
};
// A bunch of pine needles, spread like a fan, as on New Year cards.
const pine = (dark: string, light: string) => (p: Pen) => {
  for (const [x, y, r] of [[-.42, .18, .55], [.42, .18, .55], [0, -.02, .72]]) {
    p.save(); p.translate(x, y + .28); const g = p.createRadialGradient(0, 0, .05, 0, 0, r); g.addColorStop(0, dark); g.addColorStop(1, light);
    p.fillStyle = g; p.beginPath(); p.moveTo(0, .06); p.arc(0, 0, r, Math.PI * 1.03, -.03 * Math.PI); p.closePath(); p.fill();
    p.strokeStyle = 'rgba(250,232,176,.85)'; p.lineWidth = .014;
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.04 + i / 16 * .92); p.beginPath(); p.moveTo(0, 0); p.lineTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); p.stroke(); }
    p.restore();
  }
};
const bamboo = (p: Pen) => {
  for (const [a, r] of [[-2.5, .8], [-1.95, .98], [-1.45, .86], [-.95, .96], [-.45, .76]]) { p.save(); p.translate(0, .5); p.rotate(a); petal(p, .03, r * 1.35, .14, '#1f6a50', '#6fb383', 'rgba(250,232,176,.7)'); p.strokeStyle = 'rgba(250,240,200,.6)'; p.lineWidth = .012; p.beginPath(); p.moveTo(.08, 0); p.lineTo(r * 1.2, 0); p.stroke(); p.restore(); }
};
// A folding fan with a sun over waves.
const fan = (p: Pen) => {
  p.translate(0, .62); const a = Math.PI * 1.14, b = Math.PI * 1.86;
  const part = (r: number, s: number) => { p.beginPath(); p.arc(0, 0, r, a, b); p.arc(0, 0, s, b, a, true); p.closePath(); };
  p.strokeStyle = '#6d3b22'; p.lineWidth = .035; for (let i = 0; i <= 10; i++) { const t = a + (b - a) * i / 10; p.beginPath(); p.moveTo(0, 0); p.lineTo(Math.cos(t) * .6, Math.sin(t) * .6); p.stroke(); }
  part(1.3, .5); const g = p.createRadialGradient(0, 0, .5, 0, 0, 1.3); g.addColorStop(0, '#fff4da'); g.addColorStop(1, '#f6cfa0'); p.fillStyle = g; p.fill();
  p.save(); part(1.3, .5); p.clip(); p.fillStyle = '#c9283e'; p.beginPath(); p.arc(.18, -.98, .23, 0, TURN); p.fill();
  for (let row = 0; row < 4; row++) for (let i = -7; i < 8; i++) for (const [r, c] of [[.17, '#1c4f78'], [.12, '#f7ecd3'], [.075, '#1c4f78']] as [number, string][]) { p.fillStyle = c; p.beginPath(); p.arc(i * .3 + (row % 2) * .15, -.70 + row * .1, r, 0, TURN); p.fill(); }
  p.strokeStyle = 'rgba(120,70,30,.25)'; p.lineWidth = .012; for (let i = 0; i <= 20; i++) { const t = a + (b - a) * i / 20; p.beginPath(); p.moveTo(Math.cos(t) * .5, Math.sin(t) * .5); p.lineTo(Math.cos(t) * 1.3, Math.sin(t) * 1.3); p.stroke(); }
  p.restore(); part(1.3, .5); p.strokeStyle = GOLD; p.lineWidth = .035; p.stroke(); p.fillStyle = GOLD; p.beginPath(); p.arc(0, 0, .06, 0, TURN); p.fill();
};
// Kadomatsu, which stands at the door at New Year: three cut bamboos, pine, a straw band with a red and white knot.
const kadomatsu = (p: Pen) => {
  for (const [x, top, w] of [[-.27, -.55, .24], [.27, -.32, .24], [0, -.96, .27]]) {
    const g = p.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#2c7a52'); g.addColorStop(.4, '#8cc78c'); g.addColorStop(1, '#1f5f42');
    p.fillStyle = g; p.beginPath(); p.moveTo(x - w / 2, .7); p.lineTo(x - w / 2, top + .26); p.lineTo(x + w / 2, top); p.lineTo(x + w / 2, .7); p.fill();
    p.fillStyle = '#fbf0cd'; p.strokeStyle = '#2c7a52'; p.lineWidth = .02; p.beginPath(); p.ellipse(x, top + .13, w * .74, .055, -Math.atan2(.26, w), 0, TURN); p.fill(); p.stroke();
    p.strokeStyle = 'rgba(20,70,48,.7)'; for (const y of [top + .5, top + .88]) { p.beginPath(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.stroke(); }
  }
  for (const x of [-.42, .42, 0]) { p.save(); p.translate(x, .28 - (x ? 0 : -.06)); p.scale(.46, .46); pine('#174f3c', '#3f8f63')(p); p.restore(); }
  p.fillStyle = '#d9b36a'; p.fillRect(-.5, .42, 1, .5); p.strokeStyle = '#a97e35'; p.lineWidth = .014; for (let i = 0; i <= 20; i++) { p.beginPath(); p.moveTo(-.5 + i * .05, .42); p.lineTo(-.5 + i * .05, .92); p.stroke(); }
  p.fillStyle = '#c9283e'; p.fillRect(-.5, .54, 1, .07); p.fillStyle = '#fff'; p.fillRect(-.5, .64, 1, .07);
  p.save(); p.translate(.0, .6); p.scale(.17, .17); ume('#b3203a', '#f7a3b0', '#fff')(p); p.restore();
};
// A silk ball, wound with coloured thread.
const temari = (p: Pen) => {
  p.beginPath(); p.arc(0, 0, .92, 0, TURN); p.save(); p.clip(); p.fillStyle = '#b3203a'; p.fillRect(-1, -1, 2, 2);
  around(p, 8, 0, i => { petal(p, .02, .95, .28, '#fff4da', i % 2 ? '#f2b8bf' : '#e8b84e', '#fff'); petal(p, .2, .8, .14, '#1c4f78', '#3a86a0', '#fff'); });
  const g = p.createRadialGradient(-.3, -.35, .1, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,0,20,.35)'); p.fillStyle = g; p.fillRect(-1, -1, 2, 2);
  p.restore(); p.strokeStyle = GOLD; p.lineWidth = .03; p.stroke();
};

const LINE = 'rgba(255,240,205,.75)';
const motifs = {
  kikuRed: kiku('#7f0d25', '#c9283e', '#e2566a', LINE), kikuWhite: kiku('#e6b98a', '#fff7ea', '#ffffff', 'rgba(190,140,80,.6)'), kikuGold: kiku('#b66a12', '#eeb52f', '#fbdc7d', 'rgba(255,248,220,.8)'),
  kikuPink: kiku('#b8405f', '#f2a0ae', '#fbd0d4', 'rgba(255,255,255,.8)'), kikuTeal: kiku('#0f4f5c', '#2f8d93', '#7fc6c0', LINE), kikuPlum: kiku('#40215f', '#7d4a99', '#b58ac6', LINE),
  umeRed: ume('#8d1029', '#d8344e', 'rgba(255,225,205,.8)'), umePink: ume('#d8546f', '#fbc4cb', 'rgba(255,255,255,.9)'), umeWhite: ume('#f0a5ae', '#fffaf2', 'rgba(200,120,110,.55)'),
  tsubaki, pine: pine('#123f35', '#2f7a5a'), pineLight: pine('#1f5f5f', '#5fa79a'), bamboo, fan, kadomatsu, temari
};

const made: Partial<Record<Motif, HTMLCanvasElement>> = {};
export function motif(name: Motif) {
  if (made[name]) return made[name];
  const c = document.createElement('canvas'); c.width = c.height = 300;
  const p = c.getContext('2d')!; p.translate(150, 150); p.scale(136, 136); p.lineJoin = 'round'; motifs[name](p);
  return made[name] = c;
}
// Puts one motif at x, y with radius r.
export function put(p: Pen, name: Motif, x: number, y: number, r: number, turn = 0) {
  if (r <= 0) return;
  p.save(); p.translate(x, y); p.rotate(turn); const s = r * 150 / 136; p.drawImage(motif(name), -s, -s, s * 2, s * 2); p.restore();
}
// Grows from 0 to 1, goes a little past it and settles.
export const spring = (t: number) => (t <= 0 ? 0 : t >= 1.2 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(8 * t));
