// The still parts of the beach, painted once for each screen size. Everything is measured in units: the scene is 1000 units high.
export const HORIZON = 600, SHORE = 772, FX = 800;

type C = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export function randomizer(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function sheet(w: number, h: number) {
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w)); el.height = Math.max(1, Math.round(h));
  return el;
}
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

const table = (() => { const r = randomizer(27), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => table[((a & 255) << 8) | (b & 255)];
  return mix(mix(at(xi, yi), at(xi + 1, yi), u), mix(at(xi, yi + 1), at(xi + 1, yi + 1), u), v);
}
const cloud = (x: number, y: number) => noise(x, y) * .5 + noise(x * 2.1, y * 2.1) * .26 + noise(x * 4.3, y * 4.3) * .14 + noise(x * 8.7, y * 8.7) * .07 + noise(x * 17, y * 17) * .03;

export type Light = 'sunset' | 'dusk' | 'night';
const skies: Record<Light, { sky: [number, string][]; sea: [number, string][]; lit: string; shade: string; cover: number; amount: number }> = {
  sunset: {
    sky: [[0, '#1f2a68'], [.28, '#50408c'], [.52, '#a0558c'], [.72, '#e2756b'], [.88, '#fba45c'], [1, '#ffd08a']],
    sea: [[0, '#f3a36b'], [.18, '#c06f74'], [.55, '#6b4b80'], [1, '#3d3667']], lit: '#ffb07c', shade: '#6d3f78', cover: .5, amount: .85
  },
  dusk: {
    sky: [[0, '#0b1140'], [.35, '#241f63'], [.62, '#55347a'], [.82, '#96496f'], [.94, '#cf6a60'], [1, '#e58a62']],
    sea: [[0, '#a8596a'], [.2, '#6b4272'], [.6, '#302a5e'], [1, '#1c1d47']], lit: '#b0587a', shade: '#1d1b4c', cover: .5, amount: .75
  },
  night: {
    sky: [[0, '#01030d'], [.45, '#050b20'], [.8, '#0c1735'], [1, '#1a2447']],
    sea: [[0, '#131d3b'], [.3, '#0a1229'], [1, '#050a1a']], lit: '#28355c', shade: '#03060f', cover: .56, amount: .5
  }
};
const ramp = (stops: [number, string][]) => {
  const s = stops.map(([p, c]) => [p, rgb(c)] as const);
  return (t: number) => {
    let i = 1; while (i < s.length - 1 && s[i][0] < t) i++;
    const [a, ca] = s[i - 1], [b, cb] = s[i], k = clamp((t - a) / (b - a));
    return ca.map((v, j) => mix(v, cb[j], k));
  };
};

// Sky and sea. It fills the screen and does not move when people walk along the beach.
export function paintSky(el: HTMLCanvasElement, V: number, light: Light) {
  const c = el.getContext('2d')!, s = el.height / 1000, p = skies[light], r = randomizer(5);
  const w = Math.min(640, Math.round(V * .7)), h = 420, low = sheet(w, h), lc = low.getContext('2d')!, img = lc.createImageData(w, h);
  const sky = ramp(p.sky), sea = ramp(p.sea), lit = rgb(p.lit), shade = rgb(p.shade), hy = Math.round(h * HORIZON / SHORE_END);
  for (let y = 0; y < h; y++) {
    const above = y < hy, t = above ? y / hy : (y - hy) / (h - hy), base = above ? sky(t) : sea(t);
    for (let x = 0; x < w; x++) {
      const X = x / w * V, i = (y * w + x) * 4;
      let col = base;
      if (above) {
        const stretch = mix(2.2, 9, t * t), n = cloud(X / 260 + 3, t * stretch + 8), a = smooth((n - p.cover) / .2) * p.amount * mix(.55, 1, t);
        if (a > 0) {
          // Sunlight reaches the clouds from below, so their lower edge is bright.
          const edge = clamp((n - cloud(X / 260 + 3, t * stretch + 8.22)) * 5 + .45), k = edge * mix(.5, 1, t);
          col = base.map((v, j) => mix(v, mix(shade[j], lit[j], k), a));
        }
      } else {
        const z = 1 / (.05 + t), n = noise((X - V / 2) * z / 46 + 90, z * 7) - .5, m = noise((X - V / 2) * z / 15 + 30, z * 19) - .5;
        const k = 1 + (n * .42 + m * .3) * mix(.4, 1, t);
        col = base.map(v => v * k);
      }
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
    }
  }
  lc.putImageData(img, 0, 0);
  c.setTransform(s, 0, 0, s, 0, 0);
  c.imageSmoothingQuality = 'high';
  c.drawImage(low, 0, 0, V, SHORE_END);

  if (light !== 'sunset') for (let i = 0, n = Math.round(V * (light === 'night' ? .34 : .06)); i < n; i++) {
    const y = Math.pow(r(), 1.5) * 500, z = r();
    c.fillStyle = `rgba(${z > .8 ? '255,226,190' : '214,226,255'},${(.25 + r() * .7) * (1 - y / 620)})`;
    c.beginPath(); c.arc(r() * V, y, .5 + z * z * 1.3, 0, TAU); c.fill();
  }

  // Far land on both sides, with the lights of a small town.
  const land = (from: number, to: number, height: number, seed: number, lamps: number) => {
    c.beginPath(); c.moveTo(from, HORIZON + 2);
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = mix(from, to, t);
      c.lineTo(x, HORIZON - height * Math.pow(1 - t, .7) * (.62 + .5 * cloud(t * 5 + seed, seed)) - (i < steps ? noise(t * 60, seed) * 3.5 : 0));
    }
    c.lineTo(to, HORIZON + 2); c.closePath();
    c.fillStyle = light === 'sunset' ? '#4a2c56' : light === 'dusk' ? '#1d1840' : '#040815'; c.fill();
    for (let i = 0; i < lamps; i++) {
      const t = r() * .82, x = mix(from, to, t), y = HORIZON - 1 - r() * height * .3 * (1 - t);
      const g = c.createRadialGradient(x, y, 0, x, y, 6); g.addColorStop(0, 'rgba(255,205,120,.9)'); g.addColorStop(.2, 'rgba(255,180,90,.45)'); g.addColorStop(1, 'rgba(255,170,80,0)');
      c.globalAlpha = light === 'sunset' ? .45 : 1; c.fillStyle = g; c.fillRect(x - 6, y - 6, 12, 12);
    }
    c.globalAlpha = 1;
  };
  const reach = Math.min(420, V * .42);
  land(-10, reach, 62, 3, 34);
  land(V + 10, V - reach * .7, 40, 9, 14);
  // Haze along the horizon.
  const haze = c.createLinearGradient(0, HORIZON - 26, 0, HORIZON + 10), h0 = light === 'sunset' ? '255,196,130' : light === 'dusk' ? '214,120,110' : '60,80,130';
  haze.addColorStop(0, `rgba(${h0},0)`); haze.addColorStop(.75, `rgba(${h0},.3)`); haze.addColorStop(1, `rgba(${h0},0)`);
  c.fillStyle = haze; c.fillRect(0, HORIZON - 26, V, 36);
}
const SHORE_END = 810;

export const shoreAt = (x: number) => SHORE + Math.sin(x / 210 + 1) * 9 + Math.sin(x / 83) * 3;

function palm(c: C, x: number, y: number, h: number, lean: number, seed: number, color: string, rim: string) {
  const r = randomizer(seed), tx = x + lean, ty = y - h;
  const at = (t: number) => [x + lean * t * t, y - h * t] as const;
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i <= 24; i++) { const [a, b] = at(i / 24); c.lineTo(a - mix(h * .03, h * .013, i / 24) - (i % 2) * .8, b); }
  for (let i = 24; i >= 0; i--) { const [a, b] = at(i / 24); c.lineTo(a + mix(h * .03, h * .013, i / 24) + (i % 2) * .8, b); }
  c.fill();
  c.lineCap = 'round';
  const count = 11, L = h * .46;
  for (let f = 0; f < count; f++) {
    const a = -Math.PI * (1.12 - 1.24 * f / (count - 1)) + (r() - .5) * .16, len = L * (.82 + r() * .3), drop = .5 + r() * .28 + Math.abs(Math.cos(a)) * .16;
    const point = (t: number) => [tx + Math.cos(a) * len * t, ty + Math.sin(a) * len * t * .8 + drop * len * t * t] as const;
    c.strokeStyle = color; c.lineWidth = h * .009; c.beginPath(); c.moveTo(tx, ty);
    for (let t = .1; t <= 1.001; t += .1) c.lineTo(...point(t));
    c.stroke();
    for (const side of [-1, 1]) {
      c.lineWidth = Math.max(1.3, h * .0052); c.strokeStyle = side < 0 ? color : rim; c.beginPath();
      for (let t = .1; t < 1; t += .034) {
        const [px, py] = point(t), [qx, qy] = point(t + .02), d = Math.atan2(qy - py, qx - px), l = len * .25 * Math.pow(Math.sin(Math.PI * clamp(t * .86 + .1)), .8) * (.8 + r() * .3);
        const b = d + side * (.85 + r() * .15);
        c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(b) * l * .55, py + Math.sin(b) * l * .5, px + Math.cos(b) * l * .9, py + Math.sin(b) * l * .75 + l * .38);
      }
      c.stroke();
    }
  }
  c.fillStyle = color;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(tx + (r() - .5) * h * .07, ty + h * .02 + r() * h * .03, h * .018, 0, TAU); c.fill(); }
}

export type Pose = 'calm' | 'cheer' | 'phone' | 'one' | 'sit';
export function person(c: C, x: number, y: number, h: number, pose: Pose, r: () => number, color: string, rim: string) {
  const dress = r() > .62, long = r() > .5, wide = .92 + r() * .2, turn = (r() - .5) * .06;
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(h * wide, -h);
  c.fillStyle = c.strokeStyle = color; c.lineCap = c.lineJoin = 'round';
  const line = (w: number, ...p: number[]) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  if (pose === 'sit') { c.translate(0, -.42); c.beginPath(); c.ellipse(0, .455, .155, .062, 0, 0, TAU); c.fill(); for (const q of [-1, 1]) line(.075, q * .09, .45, q * (.17 + r() * .03), .47); }
  else for (const s of [-1, 1]) { line(.078, s * .05, .48, s * (.058 + r() * .02), .24); line(.058, s * .066, .25, s * .072, .02); line(.05, s * .072, .015, s * .09, .015); }
  const body = () => {
    c.beginPath(); c.moveTo(-.112, .8); c.quadraticCurveTo(-.06, .835, 0, .835); c.quadraticCurveTo(.06, .835, .112, .8);
    c.bezierCurveTo(.118, .7, .078, .64, .082, .57);
    if (dress && pose !== 'sit') { c.lineTo(.15, .29); c.quadraticCurveTo(0, .26, -.15, .29); } else { c.lineTo(pose === 'sit' ? .12 : .1, .44); c.lineTo(pose === 'sit' ? -.12 : -.1, .44); }
    c.lineTo(-.082, .57); c.bezierCurveTo(-.078, .64, -.118, .7, -.112, .8); c.closePath(); c.fill();
  };
  body();
  line(.05, 0, .82, 0, .88);
  c.beginPath(); c.ellipse(0, .928, .056, .07, 0, 0, TAU); c.fill();
  if (long) { c.beginPath(); c.moveTo(-.062, .95); c.bezierCurveTo(-.075, 1.02, .075, 1.02, .062, .95); c.bezierCurveTo(.075, .86, .085, .79, .06, .755); c.quadraticCurveTo(0, .735, -.06, .755); c.bezierCurveTo(-.085, .79, -.075, .86, -.062, .95); c.fill(); }
  else if (r() > .6) { c.beginPath(); c.ellipse(0, 1.0, .026, .026, 0, 0, TAU); c.fill(); }
  const arm = (s: number, ex: number, ey: number, hx: number, hy: number) => { line(.048, s * .1, .785, s * ex, ey); line(.038, s * ex, ey, s * hx, hy); c.beginPath(); c.arc(s * hx, hy, .024, 0, TAU); c.fill(); };
  const a = r() * .05;
  if (pose === 'calm') { arm(1, .15, .65, .125, .5); arm(-1, .15, .65, .125, .5); }
  if (pose === 'sit') { arm(1, .16, .64, .19, .48); arm(-1, .16, .64, .19, .48); }
  if (pose === 'cheer') { arm(1, .2 + a, .92, .2 - a, 1.12 + a); arm(-1, .19 + a, .94, .22, 1.1 + a); }
  if (pose === 'one') { arm(1, .17, .94, .13 + a, 1.15); arm(-1, .15, .65, .12, .5); }
  if (pose === 'phone') { arm(1, .17, .88, .035, 1.05); arm(-1, .17, .88, .035, 1.05); }
  // A thin edge of light on the hair and one shoulder.
  c.strokeStyle = rim; c.lineWidth = .01; c.globalAlpha = .75;
  c.beginPath(); c.arc(0, long ? .952 : .934, .058, .35, 1.7); c.stroke();
  c.beginPath(); c.moveTo(.05, .83); c.quadraticCurveTo(.09, .822, .114, .795); c.stroke(); c.globalAlpha = 1;
  if (pose === 'phone') { c.fillStyle = '#0a0c14'; c.fillRect(-.05, 1.03, .1, .062); c.fillStyle = '#bcd4ff'; c.fillRect(-.044, 1.036, .088, .05); }
  c.restore();
}

// The curve of a hanging cable.
const hang = (a: number[], b: number[], sag: number, t: number) => [mix(a[0], b[0], t), mix(a[1], b[1], t) + sag * 4 * t * (1 - t)] as const;
const cables: [number[], number[], number, number][] = [
  [[58, 395], [262, 372], 46, 11], [[262, 372], [478, 392], 52, 12], [[58, 395], [350, 448], 40, 13], [[350, 448], [478, 392], 26, 7],
  [[58, 430], [262, 408], 58, 9], [[262, 408], [478, 430], 60, 9], [[-30, 250], [262, 372], 70, 15], [[478, 392], [640, 640], 66, 11]
];
const poles = [[58, 385, 872], [262, 362, 846], [350, 440, 792], [478, 380, 862]];
export const stageX = (W: number) => W - 250;

// Sand, palms, the corner with bulbs on the left and the stage on the right.
export function paintGround(el: HTMLCanvasElement, W: number, night: boolean) {
  const c = el.getContext('2d')!, s = el.height / 1000, r = randomizer(41), sx = stageX(W);
  c.setTransform(s, 0, 0, s, 0, 0);
  const dark = night ? '#03050c' : '#1d1027', rim = night ? '#141a33' : '#4b2740';
  const small = W <= 1240 ? .8 : 1;
  palm(c, 10, 830, 560 * small, 50, 3, dark, rim); palm(c, -44, 850, 430 * small, 90, 8, dark, rim);
  palm(c, W - 4, 830, 590 * small, -34, 5, dark, rim); palm(c, W + 40, 850, 440 * small, -80, 11, dark, rim);

  c.beginPath(); c.moveTo(0, 1000);
  for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, shoreAt(x));
  c.lineTo(W + 10, 1000); c.closePath();
  const g = c.createLinearGradient(0, 760, 0, 1000);
  (night ? [[0, '#141a30'], [.14, '#1b1c2b'], [.5, '#171520'], [1, '#0b0a11']] : [[0, '#8c5868'], [.14, '#935a52'], [.5, '#6f3f3b'], [1, '#3c2229']]).forEach(([p, k]) => g.addColorStop(p as number, k as string));
  c.fillStyle = g; c.fill();
  // Footprints and grains.
  c.globalCompositeOperation = 'source-atop';
  const grain = sheet(256, 256), gc = grain.getContext('2d')!, gi = gc.createImageData(256, 256);
  for (let i = 0; i < 65536; i++) { const v = noise((i % 256) / 7, (i >> 8) / 3.4) * .6 + table[i] * .4 > .5 ? 255 : 0; gi.data.fill(v, i * 4, i * 4 + 3); gi.data[i * 4 + 3] = Math.abs(table[(i * 7) & 65535] - .5) * 74; }
  gc.putImageData(gi, 0, 0);
  c.globalAlpha = night ? .35 : .55; c.fillStyle = c.createPattern(grain, 'repeat')!; c.save(); c.scale(.9, .5); c.fillRect(0, 1500, W / .9 + 10, 500); c.restore(); c.globalAlpha = 1;
  for (let i = 0; i < W / 9; i++) { const y = 800 + r() * 200, k = (y - 700) / 200; c.fillStyle = `rgba(0,0,0,${.05 + r() * .1})`; c.beginPath(); c.ellipse(r() * W, y, 9 * k, 3 * k, 0, 0, TAU); c.fill(); }

  const pool = (x: number, y: number, rx: number, ry: number, color: string, a: number) => {
    c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(${color},${a})`); q.addColorStop(.5, `rgba(${color},${a * .38})`); q.addColorStop(1, `rgba(${color},0)`); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const k = night ? 1 : .6;
  pool(260, 880, 400, 130, '255,160,62', .62 * k); pool(sx, 880, 400, 120, '214,50,190', .5 * k); pool(sx - 180, 900, 250, 80, '40,190,220', .3 * k);
  c.globalCompositeOperation = 'source-over';

  // Bulb corner: a wooden frame, cushions, a low table and glowing balls on pebbles.
  c.lineCap = 'round';
  const wood = (x1: number, y1: number, x2: number, y2: number, w: number) => {
    const n = Math.hypot(x2 - x1, y2 - y1), q = c.createLinearGradient(x1 - (y2 - y1) / n * w / 2, y1 + (x2 - x1) / n * w / 2, x1 + (y2 - y1) / n * w / 2, y1 - (x2 - x1) / n * w / 2);
    q.addColorStop(0, '#2c170c'); q.addColorStop(.45, night ? '#8f5524' : '#8a5130'); q.addColorStop(.7, '#c9843c'); q.addColorStop(1, '#3a1e0f');
    c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + 3, (y1 + y2) / 2 + 3, x2, y2); c.stroke();
  };
  wood(350, 440, 352, 792, 7); wood(58, 404, 352, 452, 6); wood(478, 402, 350, 452, 6);
  poles.forEach(([x, top, foot], i) => { if (i !== 2) wood(x, top, x + (i - 1) * 4, foot, i === 1 ? 9 : 11); });
  wood(50, 402, 270, 378, 8); wood(254, 378, 490, 400, 8);
  const cushion = (x: number, y: number, w: number, h: number, a: string, b: string) => {
    const q = c.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y, w * .58, h * .2, 0, 0, TAU); c.fill();
    c.fillStyle = q; c.beginPath(); c.moveTo(x - w / 2, y - h * .1); c.bezierCurveTo(x - w * .56, y - h * 1.1, x - w * .3, y - h * .95, x, y - h); c.bezierCurveTo(x + w * .3, y - h * .95, x + w * .56, y - h * 1.1, x + w / 2, y - h * .1); c.quadraticCurveTo(x, y + h * .18, x - w / 2, y - h * .1); c.fill();
  };
  cushion(148, 846, 82, 40, '#d79b5e', '#6b3a22'); cushion(392, 850, 92, 42, '#c44a4a', '#5a1a22'); cushion(436, 868, 74, 36, '#e2b473', '#7a4526');
  c.fillStyle = '#2a150b'; c.fillRect(226, 822, 6, 38); c.fillRect(306, 822, 6, 38);
  const top = c.createLinearGradient(0, 812, 0, 826); top.addColorStop(0, '#e0a058'); top.addColorStop(1, '#5e3216'); c.fillStyle = top; c.beginPath(); c.ellipse(269, 819, 56, 8, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(200,235,255,.3)'; c.fillRect(246, 796, 8, 20); c.fillRect(286, 796, 8, 20);
  for (let i = 0; i < 170; i++) {
    const x = r() * 540 - 20, y = 880 + Math.pow(r(), .8) * 110, z = (y - 800) / 90, w = (5 + r() * 8) * z, v = Math.round((night ? 28 : 44) + r() * 26);
    c.fillStyle = `rgb(${v + 34},${v + 12},${v})`; c.beginPath(); c.ellipse(x, y, w, w * .55, r(), 0, TAU); c.fill();
    c.fillStyle = `rgba(255,190,110,${.12 + r() * .22})`; c.beginPath(); c.ellipse(x - w * .1, y - w * .2, w * .6, w * .22, 0, 0, TAU); c.fill();
  }
  const ball = (x: number, y: number, q: number) => {
    pool(x, y, q * 5, q * 2.6, '255,170,70', .5); const b = c.createRadialGradient(x, y + q * .2, q * .1, x, y, q); b.addColorStop(0, '#fffbe6'); b.addColorStop(.55, '#ffe19a'); b.addColorStop(1, '#f59a35'); c.fillStyle = b; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill();
  };
  [[34, 902, 11], [108, 884, 8], [96, 936, 14], [186, 902, 9], [214, 950, 15], [262, 892, 8], [318, 926, 12], [352, 896, 8], [420, 940, 14], [452, 902, 9], [508, 930, 12], [30, 968, 16]].forEach(([x, y, q]) => ball(x, y, q));
  // Warm light on the sand cannot reach the sky, but a soft glow surrounds the frame.
  c.globalCompositeOperation = 'lighter'; pool(265, 560, 330, 260, '255,140,50', night ? .13 : .06);
  for (const [a, b, sag, n] of cables) {
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(12,8,10,.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a[0], a[1]);
    for (let i = 1; i <= 20; i++) c.lineTo(...hang(a, b, sag, i / 20));
    c.stroke();
    for (let i = 0; i < n; i++) {
      const [x, y] = hang(a, b, sag, (i + .5) / n), q = 4.6 + r() * 1.4;
      c.globalCompositeOperation = 'lighter'; const o = c.createRadialGradient(x, y + 6, 0, x, y + 6, q * 6.5);
      o.addColorStop(0, 'rgba(255,196,96,.62)'); o.addColorStop(.25, 'rgba(255,150,50,.24)'); o.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = o; c.fillRect(x - q * 7, y - q * 6, q * 14, q * 14);
      c.globalCompositeOperation = 'source-over'; c.fillStyle = '#1a1210'; c.fillRect(x - 1.7, y - 1, 3.4, 4);
      c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(x, y + 7, q * .72, q, 0, 0, TAU); c.fill();
    }
  }

  // Stage.
  const box = (x: number, y: number, w: number, h: number, q: number) => { c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(sx, 856, 262, 18, 0, 0, TAU); c.fill();
  c.fillStyle = '#0b0a16'; box(sx - 238, 822, 476, 32, 3);
  const edge = c.createLinearGradient(sx - 238, 0, sx + 238, 0); edge.addColorStop(0, '#19d3e6'); edge.addColorStop(.5, '#c13bf0'); edge.addColorStop(1, '#ff2f8e');
  c.fillStyle = edge; c.fillRect(sx - 238, 822, 476, 3.4);
  const truss = (x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n, w = 7; c.strokeStyle = night ? '#4b4f74' : '#5d5570'; c.lineWidth = 2.6;
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x1 - uy * w * d, y1 + ux * w * d); c.lineTo(x2 - uy * w * d, y2 + ux * w * d); c.stroke(); }
    c.lineWidth = 1.5; c.beginPath(); for (let i = 0, d = 1; i <= n; i += 14, d = -d) c.lineTo(x1 + ux * i - uy * w * d, y1 + uy * i + ux * w * d); c.stroke();
  };
  truss(sx - 212, 446, sx - 212, 822); truss(sx + 212, 446, sx + 212, 822); truss(sx - 226, 440, sx + 226, 440);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = sx + d * 262 - 36, y = 660 + i * 58; c.fillStyle = '#0d0c17'; box(x, y, 72, 56, 4); c.strokeStyle = d < 0 ? 'rgba(40,220,235,.4)' : 'rgba(255,60,170,.45)'; c.lineWidth = 1.2; c.stroke();
    for (const [q, k2] of [[21, '#1c1a2b'], [15, '#0a0912'], [6, '#2d2a42']] as [number, string][]) { c.fillStyle = k2; c.beginPath(); c.arc(x + 36, y + 28, q, 0, TAU); c.fill(); }
  }
  for (const x of emitters) { c.fillStyle = '#12111f'; box(sx + x - 11, 446, 22, 17, 3); }

  // People sitting at the front, between the two corners.
  for (let x = 560; x < W - 470; x += 130 + r() * 130) for (let i = 0; i < 2; i++) person(c, x + i * 44, 926 + r() * 14, 168 + r() * 20, 'sit', r, dark, night ? '#33406e' : '#c06a58');
}
export const emitters = [-200, -70, 70, 200];

// One row of people. They stand between the bulbs and the stage, with a few in front of it.
export function paintCrowd(el: HTMLCanvasElement, W: number, row: number, cheer: boolean, night: boolean, top: number) {
  const c = el.getContext('2d')!, s = el.height / (1000 - top), r = randomizer(100 + row * 17);
  c.setTransform(s, 0, 0, s, 0, -top * s);
  const color = night ? ['#070a16', '#05070f', '#04050b'][row] : ['#3a2140', '#2a1732', '#1f1026'][row], rim = night ? '#4a5a96' : '#e08a62';
  const foot = [790, 836, 862][row], gap = [62, 118, 138][row];
  // People stand in twos and threes, with the sea visible between them.
  let group = 2;
  for (let x = row ? 40 + row * 34 : 20; x < W; x += group-- > 0 ? gap * (.5 + r() * .25) : ((group = Math.floor(r() * 3)), gap * (1.3 + r() * 1.1))) {
    const y = foot + r() * 10, corner = x < 520, stage = x > W - 470, k = r(), seed = Math.floor(r() * 1e6);
    if (row && corner) continue;
    if (stage && row === 0) continue;
    const mood: Pose = cheer ? (k < .5 ? 'cheer' : k < .72 ? 'phone' : k < .9 ? 'one' : 'calm') : stage ? (k < .3 ? 'one' : k < .45 ? 'cheer' : 'calm') : k < .12 ? 'phone' : k < .2 ? 'one' : 'calm';
    person(c, x, y, (y - HORIZON) * (stage ? .52 : .74) * (.82 + (seed % 100) / 350), mood, randomizer(seed), color, stage && night ? '#b04ad0' : rim);
  }
}
