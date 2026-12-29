// The "Lotus Tower" design: the tower lit up at night beside the lake, drawn after Julach's pictures as original art.
// The land is drawn once. The water shows it again in thin strips that sway, and sky.ts draws each firework a second time, in the lake.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
export const LIGHTS = ['#ff8a2a', '#ff4b3c', '#ffd27a', '#4fdc86', '#ff6d24', '#ffffff'];

function seeded(seed: number) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

const across = (pen: Pen, half: number, ...stops: [number, string][]) => {
  const g = pen.createLinearGradient(-half, 0, half, 0);
  stops.forEach(([at, c]) => g.addColorStop(at, c));
  return g;
};
const halo = (pen: Pen, x: number, y: number, r: number, colour: string, alpha: number, tall = 1) => {
  pen.save(); pen.translate(x, y); pen.scale(1, tall);
  const g = pen.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, colour); g.addColorStop(.35, colour + '77'); g.addColorStop(1, colour + '00');
  pen.globalAlpha = alpha; pen.fillStyle = g; pen.fillRect(-r, -r, r * 2, r * 2); pen.restore();
};
// A band around the tower: half its width at the top and at the bottom.
const band = (pen: Pen, y: number, tall: number, top: number, bottom: number, fill: string | CanvasGradient) => {
  pen.fillStyle = fill; pen.beginPath();
  pen.moveTo(-top, y); pen.quadraticCurveTo(0, y + top * .1, top, y); pen.lineTo(bottom, y + tall); pen.quadraticCurveTo(0, y + tall + bottom * .12, -bottom, y + tall);
  pen.closePath(); pen.fill();
};

// The tower, 1000 high, its middle at x 0 and the water at y 1000.
function tower(pen: Pen) {
  pen.globalCompositeOperation = 'lighter';
  halo(pen, 0, 700, 190, '#0fb7a6', .42, 1.9); halo(pen, 0, 350, 210, '#e23aa8', .5); halo(pen, 0, 170, 110, '#ffb52e', .42, 1.7); halo(pen, 0, 985, 300, '#58e6c0', .4, .3);
  pen.globalCompositeOperation = 'source-over';
  // The shaft, turquoise above and green below.
  const shaft = () => { pen.beginPath(); pen.moveTo(-25, 470); pen.lineTo(-34, 900); pen.quadraticCurveTo(-38, 960, -66, 988); pen.lineTo(66, 988); pen.quadraticCurveTo(38, 960, 34, 900); pen.lineTo(25, 470); pen.closePath(); };
  const long = pen.createLinearGradient(0, 470, 0, 990);
  long.addColorStop(0, '#1fd6d2'); long.addColorStop(.5, '#25cfae'); long.addColorStop(1, '#4fe59a');
  shaft(); pen.fillStyle = long; pen.fill();
  shaft(); pen.fillStyle = across(pen, 40, [0, 'rgba(0,40,60,.72)'], [.3, 'rgba(210,255,245,.55)'], [.48, 'rgba(210,255,245,.12)'], [1, 'rgba(0,40,60,.78)']); pen.fill();
  pen.strokeStyle = 'rgba(0,60,70,.35)'; pen.lineWidth = 2.5;
  for (const x of [-11, 4, 17]) { pen.beginPath(); pen.moveTo(x * .8, 480); pen.lineTo(x * 1.25, 940); pen.stroke(); }
  // The building at its foot.
  band(pen, 962, 14, 92, 100, across(pen, 100, [0, '#0c4a50'], [.4, '#b9ffe4'], [1, '#0c4a50']));
  band(pen, 976, 24, 150, 160, across(pen, 160, [0, '#0a2c44'], [.45, '#6fe9d0'], [1, '#0a2c44']));
  pen.fillStyle = '#fff3c4';
  for (let x = -140; x <= 140; x += 14) pen.fillRect(x, 984, 7, 5);
  // The green rings under the flower.
  const green = across(pen, 56, [0, '#0a5a38'], [.35, '#a6ffb0'], [.6, '#2fce74'], [1, '#07452c']);
  band(pen, 452, 26, 38, 26, green); band(pen, 438, 12, 54, 46, green); band(pen, 424, 9, 50, 54, across(pen, 54, [0, '#6e1c5a'], [.4, '#ffe1f4'], [1, '#6e1c5a']));
  // The flower: rows of petals, the lower ones in front.
  pen.beginPath(); pen.moveTo(-46, 428); pen.bezierCurveTo(-84, 370, -66, 300, -38, 268); pen.lineTo(38, 268); pen.bezierCurveTo(66, 300, 84, 370, 46, 428); pen.closePath();
  pen.fillStyle = across(pen, 70, [0, '#7a1466'], [.4, '#ff8fd6'], [1, '#6a0f58']); pen.fill();
  const rows: [number, number, number, number, number][] = [[318, 48, 7, 62, 0], [350, 62, 7, 66, .5], [386, 66, 7, 72, 0], [426, 54, 7, 76, .5]];     // bottom, half width, how many, height, shift
  for (const [y, half, n, tall, shift] of rows) {
    const petals = Array.from({ length: n + 1 }, (_, i) => ((i + shift) / n - .5) * Math.PI * 1.02).filter(a => Math.abs(a) < 1.6).sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const a of petals) {
      const x = Math.sin(a) * half, wide = Math.max(4, Math.cos(a) * half * .36), lean = Math.sin(a) * 9;
      const g = pen.createLinearGradient(0, y - tall, 0, y);
      g.addColorStop(0, '#fff0fb'); g.addColorStop(.3, '#ff9bdc'); g.addColorStop(1, '#c4218c');
      pen.beginPath(); pen.moveTo(x + lean, y - tall); pen.bezierCurveTo(x + wide * 1.25 + lean * .6, y - tall * .62, x + wide, y - tall * .1, x, y);
      pen.bezierCurveTo(x - wide, y - tall * .1, x - wide * 1.25 + lean * .6, y - tall * .62, x + lean, y - tall); pen.closePath();
      pen.fillStyle = g; pen.globalAlpha = .62 + .38 * Math.cos(a); pen.fill(); pen.globalAlpha = 1;
      pen.strokeStyle = 'rgba(122,14,92,.75)'; pen.lineWidth = 2; pen.stroke();
    }
  }
  // The gold crown and the mast.
  const gold = (half: number) => across(pen, half, [0, '#8a4a00'], [.38, '#fff6c0'], [.6, '#ffc02e'], [1, '#8a4a00']);
  band(pen, 250, 18, 36, 44, gold(44)); band(pen, 232, 16, 24, 30, gold(30)); band(pen, 212, 20, 13, 19, gold(19));
  pen.fillStyle = gold(9); pen.beginPath(); pen.moveTo(-9, 214); pen.lineTo(-5, 110); pen.lineTo(-2, 0); pen.lineTo(2, 0); pen.lineTo(5, 110); pen.lineTo(9, 214); pen.closePath(); pen.fill();
  for (const [y, s] of [[52, 6], [112, 9], [166, 11]]) band(pen, y, 9, s, s, gold(s));
}

export function lotusView(w: number, h: number, dpr: number) {
  const wide = w >= h, horizon = Math.round(h * (wide ? .79 : .8)), tall = h * (wide ? .7 : .37), x = w * (wide ? .73 : .5), k = tall / 1000;
  const random = seeded(27);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, horizon * dpr);
  const pen = canvas.getContext('2d')!;
  pen.scale(dpr, dpr);
  // Far buildings, then trees, all dark against the sky. unit keeps them the same size next to the tower.
  const unit = tall / 320, far = ['#0b1440', '#0d184b'];
  for (let at = -20; at < w + 40;) {
    const width = (14 + random() * 22) * unit, high = (random() < .18 ? 46 + random() * 44 : 12 + random() * 22) * unit;
    if (random() < .72) {
      pen.fillStyle = far[random() < .5 ? 0 : 1]; pen.fillRect(at, horizon - high, width, high);
      for (let a = at + 3 * unit; a < at + width - 3 * unit; a += 4.4 * unit) for (let b = horizon - high + 4 * unit; b < horizon - 8 * unit; b += 5.4 * unit) {
        if (random() < .34) { pen.globalAlpha = .4 + random() * .5; pen.fillStyle = random() < .8 ? '#ffd58a' : '#9fd8ff'; pen.fillRect(a, b, 1.9 * unit, 2.1 * unit); pen.globalAlpha = 1; }
      }
    }
    at += width + random() * 16 * unit;
  }
  pen.fillStyle = '#050a22';
  for (let at = -20; at < w + 20; at += 7 * unit) {
    const away = Math.min(1, Math.abs(at - x) / (120 * unit)), r = (4 + random() * 8 * away + 5 * away * (1 + Math.sin(at / (47 * unit)))) * unit;
    pen.beginPath(); pen.arc(at, horizon - r * .5, r, 0, TURN); pen.fill();
  }
  pen.save(); pen.translate(x, horizon - tall); pen.scale(k, k); tower(pen); pen.restore();
  pen.fillStyle = '#050a22'; pen.fillRect(0, horizon - 2.5 * unit, w, 2.5 * unit);
  // Lamps along the shore.
  const lamps = ['#ffd27a', '#ffd27a', '#ff9d3c', '#ffffff', '#5ff0c8', '#ff6b6b'];
  pen.globalCompositeOperation = 'lighter';
  for (let at = random() * 12; at < w; at += (9 + random() * 26) * unit) {
    const c = lamps[Math.floor(random() * lamps.length)], y = horizon - (3 + random() * 4) * unit;
    halo(pen, at, y, 6 * unit, c, .8); pen.globalAlpha = 1; pen.fillStyle = '#fff'; pen.fillRect(at - .7 * unit, y - .7 * unit, 1.4 * unit, 1.4 * unit);
  }

  const stars = Array.from({ length: Math.min(260, Math.round(w * h / 3200)) }, () => ({ x: random() * w, y: random() ** 1.4 * horizon * .85, r: .4 + random() ** 3 * 1.1, at: random() * 6 }));
  const beam = (p: Pen, angle: number, colour: string) => {
    p.save(); p.translate(x, horizon - 10 * unit); p.rotate(angle);
    const long = tall * 1.5, g = p.createLinearGradient(0, 0, 0, -long);
    g.addColorStop(0, colour + '66'); g.addColorStop(1, colour + '00');
    p.fillStyle = g; p.beginPath(); p.moveTo(-2, 0); p.lineTo(-long * .07, -long); p.lineTo(long * .07, -long); p.lineTo(2, 0); p.closePath(); p.fill(); p.restore();
  };
  const depth = h - horizon, squeeze = Math.min(1.9, Math.max(1, tall * 1.05 / depth));

  // The empty sky and lake.
  const air = document.createElement('canvas');
  air.width = 4; air.height = Math.max(1, h);
  const c = air.getContext('2d')!, sky = c.createLinearGradient(0, 0, 0, horizon), lake = c.createLinearGradient(0, horizon, 0, h);
  sky.addColorStop(0, '#040820'); sky.addColorStop(.55, '#0a1450'); sky.addColorStop(1, '#1b3184');
  lake.addColorStop(0, '#142566'); lake.addColorStop(.5, '#0a1445'); lake.addColorStop(1, '#040922');
  c.fillStyle = sky; c.fillRect(0, 0, 4, horizon); c.fillStyle = lake; c.fillRect(0, horizon, 4, depth);
  const beams = (p: Pen, clock: number) => {
    p.globalCompositeOperation = 'lighter';
    beam(p, -.95 + Math.sin(clock * .32) * .24, '#3f8cff'); beam(p, .92 + Math.sin(clock * .27 + 2) * .26, '#37d6d0');
    p.globalCompositeOperation = 'source-over';
  };

  return {
    horizon,
    // Where a light in the sky shows in the lake.
    mirror: (y: number) => horizon + (horizon - y) / squeeze, flat: 1 / squeeze,
    // First, behind everything: the sky, its stars and the lake.
    behind(p: Pen, clock: number) {
      p.drawImage(air, 0, 0, w, h);
      p.fillStyle = '#dfe6ff';
      for (const s of stars) { p.globalAlpha = .35 + .3 * Math.sin(clock * 1.5 + s.at); p.beginPath(); p.arc(s.x, s.y, s.r, 0, TURN); p.fill(); }
      p.save(); p.globalAlpha = .5; p.beginPath(); p.rect(0, horizon, w, depth); p.clip();
      p.translate(0, horizon + horizon / squeeze); p.scale(1, -1 / squeeze); beams(p, clock); p.restore();
    },
    // Over the fireworks, so that they burst behind the tower.
    land(p: Pen, clock: number) { beams(p, clock); p.drawImage(canvas, 0, 0, w, horizon); },
    // Last, over the fireworks' own reflection: the land in the water, in strips that sway more the nearer they are.
    water(p: Pen, clock: number) {
      for (let d = 0; d < depth;) {
        const t = d / depth, strip = Math.min(depth - d, 2 + t * 4), top = horizon - (d + strip) * squeeze;
        if (top < horizon - tall * 1.1) break;
        const sway = (Math.sin(d * .55 - clock * 2.6) + .6 * Math.sin(d * .21 + clock * 1.5)) * (.4 + t * 3.4);
        p.globalAlpha = .82 - t * .4;
        p.save(); p.translate(sway, horizon + d + strip); p.scale(1, -1);
        p.drawImage(canvas, 0, Math.max(0, top) * dpr, canvas.width, strip * squeeze * dpr, 0, 0, w, strip + .4);
        p.restore();
        d += strip;
      }
      p.globalAlpha = 1;
    }
  };
}
