// The "Balloons" design: balloons that rise, spell the greeting across the screen and fly away, then a few small ones that keep passing.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
// When the letters start to leave, in seconds. The words of the card come in then.
export const LEAVE = 3.1;

export function picture(w: number, h: number, draw: (c: Pen) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!);
  return canvas;
}

// A shiny balloon: light from the left, two window reflections, and its string. mark draws on it, under the shine. 300 by 560, the balloon 260 wide.
export const balloonOf = (light: string, main: string, deep: string, mark?: (c: Pen) => void, scale = 1) => picture(300 * scale, 560 * scale, c => {
  c.scale(scale, scale);
  c.strokeStyle = deep; c.globalAlpha = .7; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(150, 330); c.bezierCurveTo(130, 400, 172, 460, 146, 556); c.stroke();
  c.globalAlpha = .94;
  const body = () => { c.beginPath(); c.moveTo(150, 324); c.bezierCurveTo(90, 296, 20, 220, 20, 138); c.bezierCurveTo(20, 60, 78, 12, 150, 12); c.bezierCurveTo(222, 12, 280, 60, 280, 138); c.bezierCurveTo(280, 220, 210, 296, 150, 324); c.closePath(); };
  const g = c.createRadialGradient(120, 120, 10, 150, 150, 190);
  g.addColorStop(0, light); g.addColorStop(.45, main); g.addColorStop(1, deep);
  c.fillStyle = g; body(); c.fill();
  c.beginPath(); c.moveTo(150, 318); c.lineTo(136, 340); c.quadraticCurveTo(150, 334, 164, 340); c.closePath(); c.fill();
  body(); c.clip();
  c.lineWidth = 9; c.strokeStyle = light; c.globalAlpha = .55; body(); c.stroke();
  if (mark) { c.globalAlpha = .94; mark(c); }
  const shine = (x: number, y: number, r: number, a: number) => {
    const s = c.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(255,255,255,' + a + ')'); s.addColorStop(.5, 'rgba(255,255,255,' + a * .6 + ')'); s.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = 1; c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  shine(108, 104, 40, .85); shine(172, 86, 34, .45);
  c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.7)';
  c.beginPath(); c.arc(150, 140, 112, Math.PI * .86, Math.PI * 1.12); c.stroke();
});

// light, main, deep
const COLOURS = [['#ff9db4', '#dd3560', '#a01040'], ['#ffe7a6', '#d9a23a', '#94631a'], ['#b9d2f7', '#4c7fd0', '#27509a'], ['#ffc4dc', '#e8639c', '#b23470'], ['#c9efd0', '#4fae7d', '#25744e'], ['#dccbfa', '#8e67cf', '#5c3a9c']];
const PALE = [['#fff6d8', '#dcb45c', '#a87b2c'], ['#ffffff', '#f1eeee', '#c9c5c8'], ['#ffe9ea', '#f2bfc4', '#d58f9a'], ['#eef2f8', '#aeb8c9', '#8490a6']];
const DOTS = ['#b9697a', '#adb6c5'];
const FONT = 'Jakarta,SinhalaSans,TamilSans,system-ui,sans-serif';

// One letter to a balloon. Scripts whose letters join or carry signs, and long words, get a whole word on each balloon.
export function rowsOf(greeting: string, lang: string) {
  const text = greeting.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').trim().toLocaleUpperCase(lang);
  const rows = text.split(/\s+/).flatMap(word => (/^[\u3040-\u30ff\u4e00-\u9fff]+$/.test(word) ? word.match(/.{1,5}/gu)! : [word]));
  const apart = !/[\u0590-\u109f]/.test(text) && rows.every(r => [...r].length < 10);
  return apart ? rows.map(r => [...r]) : rows.map(r => [r]);
}

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

export function balloonShow(greeting: string, lang: string, still: boolean) {
  const rows = rowsOf(greeting, lang), whole = rows.every(r => [...r[0]].length > 1);
  let count = 0;
  const letters = rows.flatMap((row, y) => row.map((text, x) => ({ text, x, y, n: row.length, i: count++, at: Math.random() * TURN, late: Math.random() * .45, tilt: (Math.random() - .5) * .2, face: null as HTMLCanvasElement | null })));
  const paint = () => letters.forEach(l => {
    const [light, main, deep] = COLOURS[(l.i * 5 + l.y * 2) % COLOURS.length];
    l.face = balloonOf(light, main, deep, c => {
      let size = 150;
      c.font = `700 ${size}px ${FONT}`;
      size = Math.min(size, size * 212 / c.measureText(l.text).width);
      c.font = `700 ${size}px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const m = c.measureText(l.text);
      c.fillText(l.text, 150, 152 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }, 1.4);
  });
  if (!still) { paint(); document.fonts?.load(`700 40px ${FONT}`, greeting).then(paint).catch(() => { /* the phone's own font is used */ }); }

  const small = still ? [] : Array.from({ length: 7 }, (_, i) => ({ x: i % 2 ? .02 + Math.random() * .2 : .78 + Math.random() * .2, late: i * 1.9, slow: 13 + Math.random() * 6, size: .05 + Math.random() * .045, at: Math.random() * TURN, face: balloonOf(PALE[i % 4][0], PALE[i % 4][1], PALE[i % 4][2]) }));
  // A few dots along the edges, where there are no words. BalloonYear.tsx has the others. Always in the same places.
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots = Array.from({ length: 22 }, (_, i) => ({ x: i % 3 ? (i % 2 ? random() * .035 : 1 - random() * .035) : random(), y: i % 3 ? random() : i % 2 ? random() * .07 : 1 - random() * .06, r: 2.2 + random() * 3.2, colour: DOTS[i % 2], at: random() * TURN }));
  const stamp = (pen: Pen, face: HTMLCanvasElement, x: number, y: number, size: number, turn: number) => {
    pen.save(); pen.translate(x, y); pen.rotate(turn); pen.drawImage(face, -size * .577, -size * .577, size * 1.154, size * 2.154); pen.restore();
  };

  let key = '';
  // Says whether it drew on the front canvas.
  return (back: Pen, middle: Pen, front: Pen, w: number, h: number, clock: number) => {
    const now = w + 'x' + h + 'x' + back.canvas.width;
    if (key !== now) back.clearRect(0, 0, w, h);
    if (key !== now) for (const d of dots) {
      back.fillStyle = d.colour; back.beginPath();
      back.arc(d.x * w + Math.sin(d.at) * 5, d.y * h + Math.cos(d.at) * 7, d.r * (w > 700 ? 1.5 : 1), 0, TURN); back.fill();
    }
    key = now;
    for (const s of small) {
      const t = (clock - LEAVE - 1 - s.late) / s.slow, size = Math.min(w, h) * s.size + 14;
      if (t > 0) stamp(middle, s.face, s.x * w + Math.sin(clock * .7 + s.at) * size * .3, h + size - (t % 1) * (h + size * 3.4), size, Math.sin(clock * .8 + s.at) * .06);
    }
    if (clock > LEAVE + 3 || still) return false;
    const widest = Math.max(...rows.map(r => r.length)), step = whole ? .9 : 1.16;     // one row to the next, in balloons
    const size = whole ? Math.min(w * .5, h * .74 / (rows.length * step + .4), 300) : Math.min(w * .96 / (widest * .9 + .1), h * .74 / (rows.length * step + .2), 210);
    const top = (h - size * (rows.length - 1) * step) / 2 - size * .1;
    for (const l of letters) {
      if (!l.face) continue;
      const come = ease((clock - l.late * .8) / 1.7), go = Math.max(0, (clock - LEAVE + .25 - l.late) / 1.7) ** 2;
      const x = w / 2 + (whole ? (rows.length > 1 ? (l.y % 2 ? .22 : -.22) * size : 0) : (l.x - (l.n - 1) / 2) * size * .9) + Math.sin(clock * 1.1 + l.at) * size * .035;
      const y = top + l.y * size * step + (whole ? 0 : Math.sin(l.i * 2.4) * size * .09) + Math.cos(clock * 1.4 + l.at) * size * .04 + (1 - come) * h * 1.25 - go * h * 1.3;
      if (y > -size * 2.2) stamp(front, l.face, x, y, size, l.tilt + Math.sin(clock * 1.2 + l.at) * .05);
    }
    return true;
  };
}
