// Fireworks over the sea. The place of every spark is worked out from its age, so a photo can draw the same moment again, larger.
import { HORIZON, TAU, clamp, mix, randomizer, smooth } from './paint';

type Kind = 'peony' | 'willow' | 'ring' | 'crackle' | 'mine';
type Burst = { kind: Kind; at: number; x: number; y: number; from: number; R: number; life: number; color: string; tip: string; dirs: Float32Array; rise: number; heard: boolean };
const GOLD = '255,190,92';
const pairs: [string, string][] = [[GOLD, '255,236,190'], ['255,70,96', '255,206,140'], ['70,226,196', '196,132,255'], ['120,160,255', '255,255,255'], ['255,96,190', '110,240,220'], ['190,120,255', '255,214,130'], ['120,240,140', '255,240,200'], ['255,150,60', '255,240,210']];

export function makeFireworks(V: number, hear: (what: 'rise' | 'boom' | 'crackle', x: number, size: number) => void) {
  const r = randomizer(Date.now() & 0xffff);
  let list: Burst[] = [], next = 0, opened = false, last = -1e9;
  const tall = V < 760, big = tall ? 190 : 250;
  const add = (at: number, kind: Kind, x = V * (.08 + r() * .84), y = 90 + r() * 260, size = .62 + r() * .5) => {
    const n = kind === 'mine' ? 26 : kind === 'willow' ? 74 : kind === 'ring' ? 46 : 92, dirs = new Float32Array(n * 3), [color, tip] = kind === 'willow' || kind === 'mine' ? [GOLD, '255,240,205'] : pairs[Math.floor(r() * pairs.length)], tilt = r() * Math.PI, flat = .35 + r() * .5;
    for (let i = 0; i < n; i++) {
      let a: number, b: number, k = .9 + r() * .1;
      if (kind === 'ring') { const q = i / n * TAU, u = Math.cos(q), v = Math.sin(q) * flat; a = u * Math.cos(tilt) - v * Math.sin(tilt); b = u * Math.sin(tilt) + v * Math.cos(tilt); k = 1; }
      else if (kind === 'mine') { const q = -Math.PI / 2 + (i / (n - 1) - .5) * 1.15; a = Math.cos(q) * 1; b = Math.sin(q); k = .7 + r() * .4; }
      else { const z = r() * 2 - 1, q = r() * TAU, w = Math.sqrt(1 - z * z); a = Math.cos(q) * w; b = Math.sin(q) * w; }
      dirs[i * 3] = a * k; dirs[i * 3 + 1] = b * k; dirs[i * 3 + 2] = r();
    }
    list.push({ kind, at, x, y: kind === 'mine' ? HORIZON - 2 : y, from: x + (r() - .5) * 70, R: big * size * (kind === 'willow' ? 1.12 : kind === 'mine' ? 1.1 : kind === 'ring' ? .8 : 1), life: kind === 'willow' ? 4.6 : kind === 'mine' ? 2.2 : 2.9, color, tip, dirs, rise: kind === 'mine' ? 0 : 1.15, heard: false });
    if (kind !== 'mine') hear('rise', x / V, size);
  };
  const pick = (): Kind => { const k = r(); return k < .4 ? 'peony' : k < .65 ? 'willow' : k < .82 ? 'crackle' : 'ring'; };

  return {
    flash: 0, flashColor: GOLD, flashX: V / 2, flashY: 200,
    // t: seconds after midnight. The show runs for an hour.
    step(t: number, busy: number) {
      if (t < last - 1) { list = []; opened = false; }
      if (t < -1.2 || t > 3600) { list = list.filter(b => t - b.at < b.life); next = 0; last = t; return; }
      if (!opened) {
        opened = true; next = Math.max(t, 1.5);
        if (t < 3) {
          for (let i = 0; i < 5; i++) add(i % 2 * .12, 'mine', V * (.14 + i * .18));
          add(0, 'willow', V * .5, 150, 1.1); add(.35, 'peony', V * .2, 210, .95); add(.35, 'peony', V * .8, 210, .95); add(1.1, 'willow', V * .28, 130, 1); add(1.1, 'willow', V * .74, 130, 1);
        }
      }
      if (t - last > 3) next = t;
      last = t;
      while (t >= next) {
        const u = t % 48, wave = t < 75 || t > 3540 ? 1 : u < 26 ? .62 : .24;
        if (list.length < 12 * busy) { add(next + 1.15, pick()); if (wave > .9 && r() < .3) add(next + 1.25, 'mine', V * (.15 + r() * .7)); }
        next += mix(2.6, .5, wave) * (.6 + r() * .8) / busy;
      }
      list = list.filter(b => t - b.at < b.life);
      this.flash = 0;
      for (const b of list) {
        const a = t - b.at; if (a < 0) continue;
        if (!b.heard) { b.heard = true; if (a < .5) { hear('boom', b.x / V, b.R / big); if (b.kind === 'crackle' || b.kind === 'willow') hear('crackle', b.x / V, b.R / big); } }
        const f = Math.exp(-a * 3.2) * (b.kind === 'mine' ? .3 : 1) * b.R / big; if (f > this.flash) { this.flash = f; this.flashColor = b.color; this.flashX = b.x; this.flashY = b.y; }
      }
    },
    draw(c: CanvasRenderingContext2D, t: number, soft: number) {
      if (!list.length) return;
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const b of list) {
        const a = t - b.at;
        if (a < 0) {
          const p = 1 + a / b.rise; if (p < 0) continue;
          const at = (q: number) => { const e = 1 - (1 - q) ** 2; return [mix(b.from, b.x, e), mix(HORIZON, b.y, e)] as const; };
          c.strokeStyle = `rgba(255,214,150,${.75 * (1 - p * .5)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(...at(Math.max(0, p - .1))); c.lineTo(...at(p)); c.stroke(); continue;
        }
        const willow = b.kind === 'willow', mine = b.kind === 'mine', drag = willow ? 1.5 : 2.3, fall = willow ? 34 : mine ? 120 : 26, tail = (willow ? .95 : mine ? .4 : .34) * Math.min(1, .4 + a), life = a / b.life, n = b.dirs.length / 3;
        const fade = smooth((1 - life) / (willow ? .75 : .55)), reach = (q: number) => b.R * (1 - Math.exp(-drag * q)), sink = (q: number) => fall * q * q * (willow ? .9 : .7);
        const steps = willow ? 4 : 2;
        for (let k = 0; k < steps; k++) {
          const q1 = Math.max(0, a - tail * (1 - k / steps)), q2 = Math.max(0, a - tail * (1 - (k + 1) / steps)), r1 = reach(q1), r2 = reach(q2), s1 = sink(q1), s2 = sink(q2);
          c.beginPath();
          for (let i = 0; i < n; i++) { const dx = b.dirs[i * 3], dy = b.dirs[i * 3 + 1]; c.moveTo(b.x + dx * r1, b.y + dy * r1 + s1); c.lineTo(b.x + dx * r2, b.y + dy * r2 + s2); }
          const near = (k + 1) / steps;
          if (soft > .5 && k === steps - 1) { c.strokeStyle = `rgba(${b.color},${.08 * fade})`; c.lineWidth = 8; c.stroke(); c.lineWidth = 4.6; c.stroke(); }
          c.strokeStyle = `rgba(${b.color},${fade * near * (willow ? .62 : .8)})`; c.lineWidth = willow ? 1.6 : 2.1; c.stroke();
        }
        // The bright heads.
        const R = reach(a), S = sink(a), young = clamp(1 - a * 1.6);
        c.beginPath();
        for (let i = 0; i < n; i++) {
          const w = b.dirs[i * 3 + 2]; if (life > .35 && Math.sin(t * 34 + w * 90) < (b.kind === 'crackle' ? .35 : -.3) + life * .5) continue;
          const x = b.x + b.dirs[i * 3] * R, y = b.y + b.dirs[i * 3 + 1] * R + S; c.moveTo(x, y); c.lineTo(x + .01, y);
        }
        c.strokeStyle = `rgba(${life > .2 ? b.tip : '255,250,235'},${fade})`; c.lineWidth = (willow ? 2.4 : 3.6) * (1 - life * .5); c.stroke();
        if (young > 0 && !mine) {
          const q = 40 + a * 300, g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, q); g.addColorStop(0, `rgba(255,248,226,${young * .9})`); g.addColorStop(.3, `rgba(${b.color},${young * .35})`); g.addColorStop(1, `rgba(${b.color},0)`); c.fillStyle = g; c.fillRect(b.x - q, b.y - q, q * 2, q * 2);
        }
      }
    }
  };
}
export type Fireworks = ReturnType<typeof makeFireworks>;
