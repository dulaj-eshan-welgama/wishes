// The "China" design: a red night with gold line fireworks, pagodas, lanterns and round clouds. The golden dragon first flies across the whole screen,
// close to us, and then swims through the air beside the words. dragon.ts paints it.
import { dragon } from './dragon';
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const TURN = Math.PI * 2;
export const FLOWN = 2.7;     // seconds until the dragon has passed and the words begin

const paintLantern = () => {
  const c = document.createElement('canvas'); c.width = 240; c.height = 420;
  const p = c.getContext('2d')!; p.translate(120, 0);
  const glow = p.createRadialGradient(0, 140, 40, 0, 140, 120); glow.addColorStop(0, 'rgba(255,170,60,.55)'); glow.addColorStop(1, 'rgba(255,120,40,0)'); p.fillStyle = glow; p.fillRect(-120, 20, 240, 240);
  const cap = (y: number, w: number) => { const g = p.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#a8690f'); g.addColorStop(.4, '#ffe08a'); g.addColorStop(1, '#a8690f'); p.fillStyle = g; p.beginPath(); p.roundRect(-w, y, w * 2, 14, 5); p.fill(); };
  const g = p.createRadialGradient(-8, 145, 8, 0, 140, 92); g.addColorStop(0, '#ffc65a'); g.addColorStop(.3, '#ff6a35'); g.addColorStop(.75, '#d81a23'); g.addColorStop(1, '#94081a');
  p.fillStyle = g; p.beginPath(); p.ellipse(0, 140, 90, 66, 0, 0, TURN); p.fill(); p.strokeStyle = 'rgba(255,214,120,.75)'; p.lineWidth = 2.4;
  for (const r of [90, 64, 36, 10]) { p.beginPath(); p.ellipse(0, 140, r, 66, 0, 0, TURN); p.stroke(); }
  p.font = '64px "Yuji Phrase"'; cap(68, 40); cap(198, 40);
  p.strokeStyle = '#e8b13c'; p.lineWidth = 4; p.beginPath(); p.moveTo(0, 0); p.lineTo(0, 68); p.moveTo(0, 212); p.lineTo(0, 262); p.stroke();
  p.fillStyle = '#e8b13c'; p.beginPath(); p.arc(0, 240, 9, 0, TURN); p.arc(0, 262, 11, 0, TURN); p.fill();
  p.lineWidth = 2.4; for (let i = -6; i <= 6; i++) { p.strokeStyle = i % 2 ? '#d81a23' : '#f04a3a'; p.beginPath(); p.moveTo(i * 1.4, 268); p.quadraticCurveTo(i * 2.6, 320, i * 2.8, 372 + (i % 3) * 5); p.stroke(); }
  return c;
};

export function chinaSky(still: boolean) {
  let seed = 31, land: HTMLCanvasElement | null = null, front: HTMLCanvasElement | null = null, key = '';
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lantern = paintLantern();
  const dust = Array.from({ length: 46 }, () => ({ x: random(), y: random(), v: .012 + random() * .03, r: .7 + random() * 1.7, at: random() * TURN }));

  const pagoda = (p: Pen, x: number, foot: number, u: number, floors: number, dark: string, edge: string) => {
    p.save(); p.translate(x, foot); p.scale(u, u); p.lineJoin = 'round'; let y = 0, w = 3 + floors * .32;
    for (let i = 0; i < floors; i++) {
      const tall = 1.45, next = w - .5;
      p.fillStyle = dark; p.fillRect(-w * .62, y - tall, w * 1.24, tall);
      p.fillStyle = '#ffc655'; for (let k = -1; k <= 1; k++) { p.globalAlpha = .85; p.beginPath(); p.roundRect(k * w * .38 - .24, y - tall * .72, .48, tall * .56, [.24, .24, 0, 0]); p.fill(); } p.globalAlpha = 1;
      y -= tall;
      p.fillStyle = dark; p.strokeStyle = edge; p.lineWidth = .09; p.beginPath(); p.moveTo(-w * 1.18, y - .42); p.quadraticCurveTo(-w * .85, y + .1, -w * .5, y + .12); p.lineTo(w * .5, y + .12); p.quadraticCurveTo(w * .85, y + .1, w * 1.18, y - .42);
      p.quadraticCurveTo(w * .72, y - .5, next * .6, y - 1.0); p.lineTo(-next * .6, y - 1.0); p.quadraticCurveTo(-w * .72, y - .5, -w * 1.18, y - .42); p.fill(); p.stroke();
      y -= .9; w = next;
    }
    p.beginPath(); p.moveTo(-.28, y); p.lineTo(0, y - 2.4); p.lineTo(.28, y); p.fillStyle = dark; p.fill(); p.stroke(); p.fillStyle = edge; for (const k of [.5, .95, 1.35]) { p.beginPath(); p.arc(0, y - k, .3 - k * .1, 0, TURN); p.fill(); } p.restore();
  };
  const TONES = [['#c8182a', '#ffd67a'], ['#f6d9a2', '#b5122f'], ['#8f0d1f', '#f0b93e'], ['#e9a83a', '#8f0d1f']];
  const puff = (p: Pen, x: number, y: number, r: number, tone: number) => {     // one round cloud with rings
    const [fill, line] = TONES[tone % 4]; p.fillStyle = fill; p.beginPath(); p.arc(x, y, r, 0, TURN); p.fill(); p.strokeStyle = line; p.lineWidth = Math.max(1.2, r * .045);
    for (const k of [.96, .72, .48, .24]) { p.beginPath(); p.arc(x, y, r * k, 0, TURN); p.stroke(); }
  };
  const drift = (p: Pen, x: number, y: number, u: number, flip: number) => {     // a long flat cloud with a curl
    p.save(); p.translate(x, y); p.scale(flip * u, u); p.strokeStyle = '#f0b93e'; p.lineCap = 'round'; p.lineWidth = .16;
    p.beginPath(); p.moveTo(-5, 0); p.lineTo(2, 0); p.arc(2, -1, 1, Math.PI / 2, -Math.PI, true); p.arc(1.65, -1, .62, Math.PI, Math.PI * .1, false); p.stroke();
    p.beginPath(); p.moveTo(-3.4, -.75); p.lineTo(-.2, -.75); p.arc(-.2, -1.6, .85, Math.PI / 2, -Math.PI * .9, true); p.moveTo(-6.4, .75); p.lineTo(-.6, .75); p.moveTo(.4, .75); p.lineTo(3.8, .75); p.stroke(); p.restore();
  };

  const paint = (w: number, h: number, dpr: number) => {
    const sheet = () => { const c = document.createElement('canvas'); c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr); const p = c.getContext('2d')!; p.scale(dpr, dpr); return [c, p] as const; };
    const [a, p] = sheet(), wide = w > h, u = Math.min(w, h * .62); seed = 9; land = a;
    const g = p.createRadialGradient(w * (wide ? .72 : .5), h * (wide ? .5 : .6), 0, w / 2, h * .5, Math.hypot(w, h) * .62); g.addColorStop(0, '#d01f2c'); g.addColorStop(.45, '#a30c1c'); g.addColorStop(1, '#570410'); p.fillStyle = g; p.fillRect(0, 0, w, h);
    // The moon behind the dragon.
    const mx = w * (wide ? .73 : .5), my = h * (wide ? .47 : .665), mr = wide ? Math.min(h * .36, w * .22) : u * .36; const moon = p.createRadialGradient(mx, my, 0, mx, my, mr); moon.addColorStop(0, 'rgba(255,196,84,.55)'); moon.addColorStop(1, 'rgba(255,140,60,.28)'); p.fillStyle = moon; p.beginPath(); p.arc(mx, my, mr, 0, TURN); p.fill(); p.strokeStyle = 'rgba(255,214,122,.6)'; p.lineWidth = 1.5; for (const k of [1, 1.06]) { p.beginPath(); p.arc(mx, my, mr * k, 0, TURN); p.stroke(); }
    // Hills far away.
    for (const [base, high, tone, s] of [[.86, .07, 'rgba(120,8,24,.75)', 2.1], [.90, .06, 'rgba(92,4,18,.9)', 3.3]] as [number, number, string, number][]) { p.fillStyle = tone; p.beginPath(); p.moveTo(0, h); for (let x = 0; x <= w; x += 6) p.lineTo(x, h * (base - high * Math.abs(Math.sin(x / u * s + s)) ** .8 * (.6 + .4 * Math.sin(x / u * 1.3 + s)))); p.lineTo(w, h); p.fill(); }
    pagoda(p, wide ? w * .945 : w * .86, h * (wide ? .92 : .915), u * .024, 5, '#4a030f', '#e8a93a'); pagoda(p, wide ? w * .50 : w * .13, h * (wide ? .945 : .925), u * .019, 4, '#4a030f', '#e8a93a'); if (wide) pagoda(p, w * .565, h * .95, u * .015, 3, '#5a0512', '#c98a2c');
    drift(p, w * .10, h * (wide ? .84 : .50), u * .022, 1); drift(p, w * .93, h * (wide ? .30 : .49), u * .022, -1); if (wide) { drift(p, w * .47, h * .24, u * .018, 1); drift(p, w * .06, h * .52, u * .014, 1); }
    const [b, q] = sheet(); front = b; const s = Math.min(u * .115, 74), n = Math.ceil(w / (s * 1.15)), lift = (x: number) => Math.abs(x / w - (wide ? .5 : .5)) ** 1.6 * 3.03;
    for (let row = 0; row < 3; row++) for (let i = 0; i <= n; i++) { const x = (i + (row % 2) * .5) / n * w, r = s * (.72 + random() * .38); puff(q, x, h + s * .1 - s * (1.5 - row * .78) * lift(x) - (2 - row) * s * .18, r, Math.floor(random() * 4)); }
  };

  // Fireworks made of lines, as on a paper cut: they open, and the lines run out from the middle.
  const spots: [number, number, number][] = [[.16, .30, .13], [.86, .34, .15], [.04, .22, .11], [.08, .56, .10], [.94, .14, .12], [.96, .25, .09], [.10, .74, .12]];
  const firework = (p: Pen, x: number, y: number, r: number, t: number, i: number) => {
    const open = 1 - (1 - Math.min(1, t / .9)) ** 3, gone = Math.max(0, (t - 1.1) / 1.3); if (gone >= 1) return;
    p.lineCap = 'round';
    for (const [n, a, b, tone] of [[16, .42, 1, '#ffd67a'], [16, .16, .52, '#ff7a4a'], [8, .05, .24, '#fff3d0']] as [number, number, number, string][]) {
      p.strokeStyle = p.fillStyle = tone; p.globalAlpha = (1 - gone) * .95; p.lineWidth = Math.max(1.3, r * .018);
      for (let k = 0; k < n; k++) {
        const c = (k + (n === 16 && a < .4 ? .5 : 0)) / n * TURN + i, e = b * open * (k % 2 ? .84 : 1), f = Math.min(e, a * open + (e - a * open) * gone);
        p.beginPath(); p.moveTo(x + Math.cos(c) * f * r, y + Math.sin(c) * f * r); p.lineTo(x + Math.cos(c) * e * r, y + Math.sin(c) * e * r); p.stroke();
        if (b === 1) { p.beginPath(); p.arc(x + Math.cos(c) * (e + .07) * r, y + Math.sin(c) * (e + .07) * r, r * .022, 0, TURN); p.fill(); }
      }
    }
    p.globalAlpha = 1;
  };

  return (back: Pen, middle: Pen, near: Pen, w: number, h: number, clock: number) => {
    const now = still ? 30 : clock, size = w + 'x' + h, wide = w > h, u = Math.min(w, h * .62);
    if (key !== size) { key = size; paint(w, h, back.canvas.width / Math.max(1, w)); }
    back.drawImage(land!, 0, 0, w, h);
    if (still) spots.slice(0, 3).forEach(([x, y, r], i) => firework(back, x * w, y * h, r * u, .9, i));
    else for (let i = 0; i < 3; i++) { const t = now - .3 - i * 1.15, turn = Math.floor(t / 3.45), [x, y, r] = spots[(turn * 3 + i) % 7] || spots[0]; if (t > 0) firework(back, x * w, y * h, r * u * 1.15, t % 3.45, turn); }
    for (const [x, long, k] of (wide ? [[.035, .10, .9], [.095, .02, .62], [.965, .08, .95], [.905, .01, .66], [.80, .0, .5]] : [[.09, .03, .78], [.91, .05, .82]])) {
      const s = u * .19 * k, y = long * h; middle.save(); middle.translate(x * w, -6); middle.rotate(Math.sin(now * 1.1 + x * 9) * .06); middle.strokeStyle = '#e8b13c'; middle.lineWidth = 1.5; middle.beginPath(); middle.moveTo(0, 0); middle.lineTo(0, y + 4); middle.stroke(); middle.drawImage(lantern, -s / 2, y, s, s * 1.75); middle.restore();
    }
    // First flight: large, from the lower left to the upper right, past everything.
    if (!still && now > .1 && now < 4.6) {
      const t = (now - .1) / 4.4, r = u * .085, long = Math.hypot(w, h) * .95;
      dragon(near, v => { const d = -r * 7 + t * (Math.hypot(w, h) + long + r * 14) - v * long, k = d / Math.hypot(w, h), a = Math.sin(k * 7.2 - .4) * u * .17; return [k * w + a * h / Math.hypot(w, h), h * (1.02 - k * 1.04) + a * w / Math.hypot(w, h)]; }, r, now);
    }
    // Then it stays: the head keeps to one side and waves run down the body.
    const come = still ? 1 : Math.min(1, Math.max(0, (now - 3.4) / 3.2)), e = 1 - (1 - come) ** 3;
    if (come > 0) {
      const cx = wide ? w * .72 : w * .49, cy = h * (wide ? .47 : .665), span = wide ? Math.min(w * .37, h * .80) : w * .84, tall = wide ? Math.min(h * .15, w * .085) : Math.min(h * .062, w * .15), r = wide ? Math.min(h * .038, w * .024) : u * .048;
      const hx = cx + span * (wide ? .30 : .31) + Math.sin(now * .5) * span * .03 - (1 - e) * w * 1.25, hy = cy - tall * .55 + Math.sin(now * .8) * tall * .14;
      const line = (v: number): Point => { const a = tall * Math.min(1, v * 5) * (1 - v * .25); return [hx - v * span * .86 + Math.sin(v * 9.6 - now * 1.4 + 1.3) * a * .30, hy + v * tall * .5 + (Math.sin(v * 9.6 - now * 1.4) - Math.sin(-now * 1.4) * Math.max(0, 1 - v * 5)) * a]; };
      dragon(middle, line, r, now);
      const px = hx + r * 5.4, py = hy + Math.sin(now * 1.7) * r * .7; const g = middle.createRadialGradient(px, py, 0, px, py, r * 2.6); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.28, 'rgba(255,244,200,.95)'); g.addColorStop(.36, 'rgba(255,190,80,.5)'); g.addColorStop(1, 'rgba(255,150,50,0)'); middle.fillStyle = g; middle.fillRect(px - r * 3, py - r * 3, r * 6, r * 6);     // the pearl it follows
    }
    middle.drawImage(front!, 0, 0, w, h);
    middle.fillStyle = '#ffd67a';
    for (const d of dust) { const y = h - ((d.y + now * d.v) % 1) * h; middle.globalAlpha = .25 + .6 * Math.abs(Math.sin(now * 1.4 + d.at)); middle.beginPath(); middle.arc((d.x + Math.sin(now * .4 + d.at) * .02) * w, y, d.r, 0, TURN); middle.fill(); }
    middle.globalAlpha = 1;
  };
}
