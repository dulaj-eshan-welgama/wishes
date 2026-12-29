// Two gold rings, one with a stone. They start apart and link together, with petals falling around them.
import { kit } from './kit';

export default kit.scene({ fit: [2.75, 2.6], sway: .36, tilt: () => .1, seconds: 3 }, ({ add, shape, at, times, ease, pop, clamp, random, TAU }, { small }) => {
  const GOLD = '#eab04a', LIGHT = '#ffd98a', rnd = random(21);
  // A band with a rounded outside, wider than it is thick
  const band = (r, w, t, colour) => [shape.grid((u, v) => {
    const a = u * TAU, b = v * TAU, k = r + Math.cos(b) * t;
    return [Math.cos(a) * k, Math.sin(a) * k, Math.sin(b) * w];
  }, small ? 48 : 80, 14), colour];
  const his = [band(.7, .125, .062, GOLD)];
  for (const s of [1, -1]) his.push([shape.tube(Array.from({ length: 64 }, (_, i) => [Math.cos(i / 64 * TAU) * .755, Math.sin(i / 64 * TAU) * .755, s * .06]), .013, 5, true), LIGHT]);
  const hers = [band(.62, .085, .055, LIGHT)];
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + s * (.26 + i * .125); hers.push([shape.ball(8, 6), '#f4fbff', at(Math.cos(a) * .685, Math.sin(a) * .685, 0, 0, 0, 0, .042 - i * .003)]); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; hers.push([shape.tube([[Math.cos(a) * .05, .66, Math.sin(a) * .05], [Math.cos(a) * .15, .85, Math.sin(a) * .15]], .018, 6), LIGHT]); }

  // The stone: flat faces, light and dark in turn, so it sparkles as it moves
  const cut = 10, faces = [];
  const ringAt = (r, y, half) => Array.from({ length: cut }, (_, i) => { const a = (i + half) / cut * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const top = ringAt(.11, .1, 0), mid = ringAt(.19, .03, .5), low = [0, -.17, 0], tints = ['#ffffff', '#bfe3f5', '#e9f7ff', '#8fc4e2', '#f7fcff'];
  const face = (p, i) => faces.push([{ p, f: p.length === 3 ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]], flat: true }, tints[i % 5], at(0, .87, 0)]);
  for (let i = 0; i < cut; i++) {
    const n = (i + 1) % cut;
    face([top[i], mid[i], top[n]], i * 3); face([mid[i], mid[n], top[n]], i * 2 + 1);
    face([mid[i], low, mid[n]], i * 3 + 2); face([[0, .1, 0], top[i], top[n]], i % 2);
  }

  const glide = f => ease(f.open * 1.5), sit = (f, i) => f.calm ? 0 : Math.sin(f.time * .9 + i) * .025;
  const left = f => { const t = glide(f), turn = f.burst < 1.6 ? ease(f.burst / 1.6) * TAU : 0; return at(-.72 + .3 * t, -.16 + sit(f, 0), .0, 0, .5 - .05 * t + (1 - t) * 1.2 + turn, .12); };
  const right = f => { const t = glide(f), turn = f.burst < 1.6 ? ease(f.burst / 1.6) * TAU : 0; return at(.78 - .4 * t, -.1 + sit(f, 2) + Math.sin(t * Math.PI) * .25, 0, 0, -.65 - (1 - t) * 1.4 - turn, -.2); };
  add(his, left, { gloss: 1.5 });
  add(hers, right, { gloss: 1.5 });
  add(faces, right, { gloss: 1.6 });

  // Glints
  const glint = { p: [], f: [] };
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? .13 : 1; glint.p.push([Math.cos(a) * r, Math.sin(a) * r, 0]); }
  for (let i = 1; i < 7; i++) glint.f.push([0, i, i + 1]);
  const shine = add([[glint, '#ffffff']], null, { gloss: 0 });
  [[.0, 1, .12, .15], [-.62, .45, .2, .1], [-.98, -.45, .1, .07], [.92, .28, .1, .08], [.2, -.72, .2, .08]].forEach(([x, y, z, s], i) => shine(f => {
    const k = f.calm ? .8 : Math.max(0, Math.sin(f.time * 1.6 + i * 1.7)) ** 3;
    if (i) return at(x, y, z, 0, 0, f.time * .3, s * k * f.open);
    const m = times(right(f), at(0, .98, .12)); return at(m[12], m[13], m[14] + .1, 0, 0, f.time * .3, s * k * f.open);
  }));

  // Araliya petals drifting down
  const petal = shape.grid((u, v) => { const w = Math.sin(Math.min(1, v * 1.02) * Math.PI) ** .7 * .5 * (.6 + v * .5); return [(u - .5) * 2 * w * .5, v - .5, Math.sin(v * 3) * .16 + (u - .5) ** 2 * .5]; }, 6, 8);
  const kinds = [add([[petal, '#fffaf0']], null, { gloss: .12 }), add([[petal, '#ffd9d2']], null, { gloss: .12 }), add([[petal, '#ffe7a8']], null, { gloss: .12 })];
  for (let i = 0; i < (small ? 14 : 28); i++) {
    const x = rnd() * 2.9 - 1.45, start = rnd(), speed = .035 + rnd() * .035, z = rnd() * 1.6 - 1, a = rnd() * TAU, s = .13 + rnd() * .08;
    kinds[i % 3](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8);
      return at(x + Math.sin(f.time * .8 + a) * .12, 1.4 - t * 2.8, z, f.time * .9 + a, a + f.time * .3, f.time * .6 + a, s * edge * (.35 + .65 * clamp(f.open * 2)));
    });
  }
});
