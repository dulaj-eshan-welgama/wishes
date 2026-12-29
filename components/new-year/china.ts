// The "China" design, in flat colours: a red dragon comes down out of a dark blue night, over red pagodas and hills, among small firework stars.
// The night and the land are painted once on the back canvas. Only the dragon and the stars are drawn again in each frame.
import { redDragon } from './dragon';
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
export const FLOWN = 1.7;     // seconds until the dragon has come and the words begin
const RED = '#b62e37', DEEP = '#8f2631', GOLD = '#fe9331', TONES = ['#e8b07c', '#c53239', '#fe9331'];

const roof = (p: Pen, x: number, y: number, half: number, tall: number, colour = RED) => {
  p.fillStyle = colour; p.beginPath(); p.moveTo(x - half, y - 7); p.quadraticCurveTo(x - half * .55, y + 1, x - half * .36, y - tall); p.lineTo(x + half * .36, y - tall); p.quadraticCurveTo(x + half * .55, y + 1, x + half, y - 7);
  p.quadraticCurveTo(x + half * .96, y + 5, x + half * .8, y + 5); p.lineTo(x - half * .8, y + 5); p.quadraticCurveTo(x - half * .96, y + 5, x - half, y - 7); p.fill();
};
const lamp = (p: Pen, x: number, y: number) => { p.strokeStyle = GOLD; p.lineWidth = 1; p.beginPath(); p.moveTo(x, y - 12); p.lineTo(x, y); p.stroke(); p.fillStyle = GOLD; p.beginPath(); p.arc(x, y, 5, 0, TURN); p.fill(); };
const tower = (p: Pen, x: number, foot: number, k: number) => {
  p.save(); p.translate(x, foot); p.scale(k, k);
  p.fillStyle = RED; p.fillRect(-36, -28, 72, 28); p.fillRect(-26, -70, 52, 26); p.fillStyle = GOLD; p.fillRect(-26, -20, 52, 20); p.fillRect(-20, -62, 40, 12); p.fillStyle = '#1b172d'; p.fillRect(-6, -16, 12, 16); for (let i = -4; i < 5; i++) p.fillRect(i * 3 - .6, -62, 1.2, 12);
  roof(p, 0, -28, 72, 20); roof(p, 0, -70, 56, 20); p.fillStyle = RED; p.beginPath(); p.moveTo(-14, -88); p.quadraticCurveTo(-3, -96, 0, -116); p.quadraticCurveTo(3, -96, 14, -88); p.fill();
  for (const [a, b] of [[-66, -18], [66, -18], [-51, -60], [51, -60]]) lamp(p, a, b); p.restore();
};
const hall = (p: Pen, x: number, foot: number, k: number) => {
  p.save(); p.translate(x, foot); p.scale(k, k); p.fillStyle = RED; p.fillRect(-32, -46, 64, 46); p.fillStyle = DEEP; p.fillRect(-9, -26, 18, 26); p.fillStyle = GOLD; p.fillRect(-36, -40, 72, 5); p.fillRect(-36, -14, 15, 4); p.fillRect(21, -14, 15, 4);
  roof(p, 0, -44, 46, 24); p.fillStyle = GOLD; p.beginPath(); p.ellipse(0, -71, 6, 3.4, 0, 0, TURN); p.fill(); p.restore();
};
const gate = (p: Pen, x: number, foot: number, k: number) => {
  p.save(); p.translate(x, foot); p.scale(k, k); p.fillStyle = RED; p.fillRect(-30, -50, 8, 50); p.fillRect(22, -50, 8, 50); p.fillRect(-34, -36, 68, 6); p.fillStyle = GOLD; for (let i = -5; i < 6; i++) p.fillRect(i * 6 - 2, -42, 4, 6);
  roof(p, 0, -46, 58, 22); lamp(p, -52, -36); lamp(p, 52, -36); p.fillStyle = RED; p.beginPath(); p.arc(0, -70, 5, 0, TURN); p.fill(); p.restore();
};
const tree = (p: Pen, x: number, foot: number, k: number) => {
  p.save(); p.translate(x, foot); p.scale(k, k); p.strokeStyle = '#1b172d'; p.lineWidth = 3; p.beginPath(); p.moveTo(0, 0); p.lineTo(-2, -22); p.moveTo(-1, -12); p.lineTo(-14, -24); p.stroke();
  for (const [a, b, r, c] of [[-16, -32, 12, DEEP], [8, -34, 13, DEEP], [-4, -48, 15, RED]] as [number, number, number, string][]) { p.fillStyle = c; p.beginPath(); p.arc(a, b, r, 0, TURN); p.fill(); } p.restore();
};

export function chinaSky(still: boolean) {
  let key = '', dragon: ReturnType<typeof redDragon> | null = null;
  // x, y, size, colour. On a wide screen there are more.
  const tall = [[.10, .035, 24, 0], [.93, .235, 20, 2], [.09, .25, 16, 1], [.05, .44, 18, 2], [.95, .50, 22, 1], [.07, .66, 15, 0], [.94, .70, 16, 0]];
  const wide = [[.05, .13, 30, 0], [.13, .36, 18, 1], [.045, .56, 24, 2], [.44, .13, 22, 1], [.47, .40, 26, 2], [.93, .46, 30, 1], [.60, .56, 22, 0], [.76, .62, 26, 2], [.43, .64, 16, 0], [.89, .66, 16, 1]];

  const paint = (p: Pen, w: number, h: number) => {
    const flat = w > h, u = Math.min(w / 390, h / 620) * (flat ? .95 : 1);
    p.fillStyle = '#1b172d'; p.fillRect(0, 0, w, h);
    p.fillStyle = '#e8b07c'; for (let i = 1; i < 60; i++) { p.globalAlpha = .25 + (i % 5) * .1; p.fillRect((i * .6180339 % 1) * w, (i * .4142135 % 1) * h * .75, 1.6, 1.6); } p.globalAlpha = 1;
    const hill = (colour: string, base: number, high: number, long: number, at: number) => { p.fillStyle = colour; p.beginPath(); p.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) p.lineTo(x, h - (base + high * (.6 * Math.sin(x / long / u + at) + .4 * Math.sin(x / long / u * 2.3 + at * 2))) * u); p.lineTo(w, h); p.fill(); };
    hill('#3a1a2e', 132, 26, 78, .6); hill('#541c2f', 104, 20, 60, 2.2); hill('#712030', 74, 12, 90, 4.1);
    if (flat) { tower(p, w * .60, h - 30 * u, 1.05 * u); hall(p, w * .77, h - 34 * u, 1.1 * u); gate(p, w * .92, h - 32 * u, 1.05 * u); hall(p, w * .07, h - 34 * u, .9 * u); tree(p, w * .15, h - 32 * u, .9 * u); tree(p, w * .69, h - 32 * u, .9 * u); }
    else { tower(p, w * .17, h - 34 * u, .92 * u); gate(p, w * .87, h - 36 * u, .9 * u); }
    hill('#8f2631', 34, 6, 70, 1); if (flat) { tree(p, w * .845, h - 20 * u, .8 * u); tree(p, w * .515, h - 20 * u, .8 * u); }
  };

  return (back: Pen, middle: Pen, _front: Pen, w: number, h: number, clock: number) => {
    const now = still ? 30 : clock, flat = w > h, size = w + 'x' + h + back.canvas.width, k = flat ? Math.min(w * .53 / 475, h * .56 / 190) : Math.min(w / 400, h * .36 / 190);
    if (key !== size) { key = size; paint(back, w, h); dragon = redDragon(k * middle.canvas.width / Math.max(1, w)); }
    middle.clearRect(0, 0, w, h);
    (flat ? wide : tall).forEach(([x, y, r, c], i) => {
      const t = still ? 1.2 : (now + i * .83) % 5.2, open = Math.min(1, t / .7), s = r * (1 - (1 - open) ** 3) * (flat ? Math.min(1.5, h / 640) : 1), a = t > 3.4 ? Math.max(0, 1 - (t - 3.4) / 1.1) : 1;
      if (a <= 0 || s <= 0) return;
      middle.globalAlpha = a; middle.strokeStyle = TONES[c]; middle.lineWidth = 1.6; middle.beginPath();
      for (let n = 0; n < 12; n++) { const q = n / 12 * TURN, l = s * (n % 2 ? .62 : 1); middle.moveTo(x * w + Math.cos(q) * s * .12, y * h + Math.sin(q) * s * .12); middle.lineTo(x * w + Math.cos(q) * l, y * h + Math.sin(q) * l); }
      middle.stroke();
    });
    middle.globalAlpha = 1;
    const t = still ? 1 : Math.min(1, now / 1.9), come = 1 - (1 - t) ** 3;
    middle.save(); if (flat) middle.translate(w - 562 * k, h * .05); else middle.translate(w / 2 - 272 * k, 0); middle.scale(k, k); dragon!(middle, now, come); middle.restore();
  };
}
