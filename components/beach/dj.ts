// The DJ, the screen behind and the desk. Drawn again in every frame, around the point (0, 0) at the middle of the stage floor.
import { TAU, clamp } from './paint';

type C = CanvasRenderingContext2D;
export const DJ = { left: -200, top: -362, w: 400, h: 362 };
const BEAT = 60 / 124;

export function drawDJ(c: C, t: number, power: number) {
  const beat = t / BEAT, hit = Math.pow(1 - (beat % 1), 2), nod = Math.sin(beat * TAU) * 3.2, side = Math.sin(beat * TAU / 4) * 4;
  c.globalCompositeOperation = 'source-over'; c.lineCap = c.lineJoin = 'round';
  // Screen.
  c.save(); c.beginPath(); c.roundRect(-194, -340, 388, 262, 5); c.clip();
  const bg = c.createLinearGradient(0, -340, 0, -78); bg.addColorStop(0, '#1b0a45'); bg.addColorStop(1, '#4a1172'); c.fillStyle = bg; c.fillRect(-194, -340, 388, 262);
  c.lineWidth = 7;
  for (let i = 0; i < 6; i++) { const q = ((i + beat / 4) % 6) * 48; c.strokeStyle = `hsla(${185 + ((i * 40 + t * 12) % 140)},95%,62%,${.42 * (1 - q / 288) * power})`; c.beginPath(); c.arc(0, -214, q + 6, 0, TAU); c.stroke(); }
  for (let i = 0; i < 26; i++) { const h = 12 + 58 * Math.abs(Math.sin(i * 1.7 + t * 3.1) * Math.sin(i * .6 - t * 4.7)) * (.6 + hit * .5); c.fillStyle = `hsla(${188 + i * 5.4},95%,60%,.75)`; c.fillRect(-190 + i * 14.8, -80 - h, 10, h); }
  c.restore();

  c.save(); c.translate(side, nod * .35);
  const line = (w: number, color: string | CanvasGradient, ...p: number[]) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
  // T-shirt, lit blue-green from the left and pink from the right.
  const cloth = c.createLinearGradient(-62, 0, 62, 0); cloth.addColorStop(0, '#1b8f98'); cloth.addColorStop(.12, '#232038'); cloth.addColorStop(.72, '#2c1d3d'); cloth.addColorStop(1, '#c02a86');
  c.fillStyle = cloth; c.beginPath(); c.moveTo(-54, -90); c.bezierCurveTo(-52, -130, -68, -158, -58, -176); c.bezierCurveTo(-46, -192, -22, -194, 0, -194); c.bezierCurveTo(22, -194, 46, -192, 58, -176); c.bezierCurveTo(68, -158, 52, -130, 54, -90); c.closePath(); c.fill();
  c.fillStyle = '#d99b26'; c.font = '700 21px Jakarta,sans-serif'; c.textAlign = 'center'; c.fillText('2027', 1, -128);
  c.strokeStyle = '#e9b94f'; c.lineWidth = 3.4; c.setLineDash([2.5, 4.6]); c.beginPath(); c.moveTo(-26, -190); c.quadraticCurveTo(0, -132, 26, -190); c.stroke(); c.setLineDash([]);
  // Neck and head.
  c.save(); c.translate(0, nod); c.rotate(side * .009 + Math.sin(beat * TAU / 2) * .03);
  const skin = c.createLinearGradient(-38, 0, 38, 0); skin.addColorStop(0, '#2ba6a4'); skin.addColorStop(.13, '#6e3a3c'); skin.addColorStop(.55, '#a8505a'); skin.addColorStop(1, '#f0559c');
  c.fillStyle = '#7c3646'; c.beginPath(); c.roundRect(-14, -206, 28, 24, 8); c.fill();
  c.fillStyle = skin; c.beginPath(); c.moveTo(-34, -244); c.bezierCurveTo(-36, -214, -20, -197, 0, -197); c.bezierCurveTo(20, -197, 36, -214, 34, -244); c.bezierCurveTo(34, -286, -34, -286, -34, -244); c.fill();
  c.strokeStyle = '#5a2030'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-9, -212); c.quadraticCurveTo(2, -205, 13, -213); c.stroke();
  // Cap in the Wishes red, worn with the peak to one side.
  const cap = c.createLinearGradient(-38, 0, 38, 0); cap.addColorStop(0, '#5a0a1e'); cap.addColorStop(.5, '#a01230'); cap.addColorStop(1, '#ff3f6f');
  c.fillStyle = cap; c.beginPath(); c.moveTo(-37, -253); c.bezierCurveTo(-38, -300, 38, -300, 37, -253); c.quadraticCurveTo(0, -266, -37, -253); c.fill();
  c.beginPath(); c.moveTo(18, -260); c.bezierCurveTo(44, -266, 62, -258, 62, -250); c.bezierCurveTo(50, -249, 38, -248, 30, -252); c.closePath(); c.fill();
  // Glasses with a moving light.
  c.fillStyle = '#120c26'; c.beginPath(); c.roundRect(-34, -252, 68, 23, 10); c.fill();
  for (let i = 0; i < 11; i++) { const h = 3 + 12 * Math.abs(Math.sin(i * .9 + t * 7)) * (.55 + hit * .45); c.fillStyle = i % 2 ? '#38f2e0' : '#7af7ff'; c.fillRect(-29 + i * 5.4, -240.5 - h / 2, 3.4, h); }
  // Headphones.
  c.strokeStyle = '#17132b'; c.lineWidth = 7; c.beginPath(); c.arc(0, -246, 41, Math.PI * 1.04, Math.PI * 1.96); c.stroke();
  c.strokeStyle = `rgba(70,245,230,${.6 + hit * .4})`; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -246, 44, Math.PI * 1.06, Math.PI * 1.94); c.stroke();
  for (const d of [-1, 1]) { c.fillStyle = '#1b1730'; c.beginPath(); c.roundRect(d * 40 - 9, -256, 18, 34, 8); c.fill(); c.strokeStyle = d < 0 ? '#46f5e6' : '#ff62b4'; c.lineWidth = 2; c.stroke(); }
  c.restore();
  // Arms: the left hand turns the record, the right one goes up now and then.
  const up = clamp(Math.sin(t * .45) * 4 - 2.4), scratch = Math.sin(beat * TAU) * 6;
  const left = c.createLinearGradient(-90, 0, -40, 0); left.addColorStop(0, '#2ba6a4'); left.addColorStop(.35, '#7a4048'); left.addColorStop(1, '#8c4450');
  line(23, cloth, -56, -170, -76, -150, -80, -132); line(17, left, -80, -132, -92, -102, -72 + scratch, -84);
  c.fillStyle = '#8c4450'; c.beginPath(); c.ellipse(-68 + scratch, -83, 12, 8, .2, 0, TAU); c.fill();
  const ex = 80 + up * 12, ey = -132 - up * 34, hx = 66 + up * 28, hy = -84 - up * 146 + up * nod * 2;
  line(23, '#8d2468', 56, -170, 76, -152 - up * 10, ex, ey); line(17, '#e8589a', ex, ey, ex + 10, (ey + hy) / 2, hx, hy);
  c.fillStyle = '#f0669f'; c.beginPath(); c.ellipse(hx, hy, 11, 10, 0, 0, TAU); c.fill();
  if (up > .4) { c.lineWidth = 6; c.strokeStyle = '#f0669f'; c.beginPath(); c.moveTo(hx - 4, hy - 5); c.lineTo(hx - 7, hy - 21); c.moveTo(hx + 5, hy - 5); c.lineTo(hx + 9, hy - 20); c.stroke(); }
  c.restore();

  // Desk.
  c.fillStyle = '#171328'; c.beginPath(); c.moveTo(-138, -92); c.lineTo(138, -92); c.lineTo(152, -70); c.lineTo(-152, -70); c.closePath(); c.fill();
  for (const d of [-1, 1]) {
    c.fillStyle = '#0b0915'; c.beginPath(); c.ellipse(d * 78, -81, 36, 9.5, 0, 0, TAU); c.fill(); c.strokeStyle = d < 0 ? '#3ff0e2' : '#ff5cb0'; c.lineWidth = 2; c.stroke();
    const a = t * 3 + d; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(d * 78, -81); c.lineTo(d * 78 + Math.cos(a) * 32, -81 + Math.sin(a) * 8.4); c.stroke();
  }
  ['#ff4f7d', '#ffc23d', '#5be7ff', '#b77bff', '#ffffff', '#3ff0a8', '#ffc23d', '#ff4f7d'].forEach((k, i) => { c.globalAlpha = (Math.floor(beat * 2) + i * 3) % 8 < 4 ? 1 : .45; c.fillStyle = k; c.fillRect(-29 + (i % 4) * 15, -89 + (i >> 2) * 9, 12, 6); }); c.globalAlpha = 1;
  const front = c.createLinearGradient(0, -70, 0, 0); front.addColorStop(0, '#231a40'); front.addColorStop(1, '#0d0a1a'); c.fillStyle = front; c.fillRect(-152, -70, 304, 70);
  for (let i = 0; i < 21; i++) { const n = 1 + Math.round(5 * Math.abs(Math.sin(i * .7 + t * 2.6) * Math.cos(i * .33 - t * 3.7)) * (.5 + hit * .6)); for (let k = 0; k < 6; k++) { c.fillStyle = k < n ? `hsl(${186 + i * 7},92%,${56 + hit * 10}%)` : 'rgba(255,255,255,.05)'; c.fillRect(-145 + i * 13.9, -13 - k * 9.4, 10.4, 6.4); } }
}

// Laser fans from the four lamps on the stage frame.
const colors = ['255,60,190', '70,130,255', '60,240,230', '190,80,255', '120,255,110'];
export function drawLasers(c: C, xs: number[], y: number, t: number, power: number, soft: number) {
  if (power <= 0) return;
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'butt';
  xs.forEach((x, i) => {
    const color = colors[(((i + Math.floor(t / 7.5)) % 5) + 5) % 5], n = 9, swing = Math.sin(t * .55 + i * 1.3) * .5 + (i - 1.5) * -.13, open = .75 + .5 * Math.sin(t * .8 + i * 2.1), len = 1150;
    const g = c.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(${color},${power})`); g.addColorStop(.35, `rgba(${color},${power * .5})`); g.addColorStop(1, `rgba(${color},0)`);
    c.beginPath(); for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + swing + ((k / (n - 1)) - .5) * open; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); }
    c.strokeStyle = g; if (soft > .5) { c.globalAlpha = .17; c.lineWidth = 7; c.stroke(); } c.globalAlpha = .85; c.lineWidth = 1.6; c.stroke();
    const q = 26 + 8 * Math.sin(t * 6 + i), o = c.createRadialGradient(x, y, 0, x, y, q); o.addColorStop(0, `rgba(255,255,255,${power})`); o.addColorStop(.25, `rgba(${color},${power * .8})`); o.addColorStop(1, `rgba(${color},0)`); c.globalAlpha = 1; c.fillStyle = o; c.fillRect(x - q, y - q, q * 2, q * 2);
  });
}
