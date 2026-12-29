// A tall white wedding cake. The tiers rise one after another and flowers open down one side.
import { kit } from './kit';

export default kit.scene({ fit: [2.8, 3.35], sway: .32, tilt: () => .17, seconds: 3.6 }, ({ add, shape, at, times, pop, ease, clamp, random, TAU }, { small }) => {
  const FLOOR = -1.36, ICING = '#fffaf2', PEARL = '#ffffff', GOLD = '#dca544', rnd = random(6);
  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6), bead = shape.ball(8, 5), T = shape.tube;
  add([[disc, '#4a2a22']], () => at(0, FLOOR - .02, 0, Math.PI / 2, 0, 0, 1.45), { kind: 2, gloss: .35 });
  add([[shape.spin([[0, .13], [1.0, .13], [1.04, .1], [1, .07], [.34, .05], [.42, 0], [0, 0]], 40), GOLD]], () => at(0, FLOOR, 0), { gloss: 1.1 });

  // [bottom, radius, height, order]
  const tiers = [[.13, .86, .52, 0], [.65, .64, .5, .15], [1.15, .44, .46, .5], [1.61, .27, .38, .85]];
  const rise = (y, order) => f => {
    const t = order ? clamp(f.open * 2.4 - order) : 1, k = order ? pop(t) : 1;
    return k ? at(0, FLOOR + y + (1 - ease(t)) * .55, 0, 0, 0, 0, k) : null;
  };
  tiers.forEach(([y, r, h, order], n) => {
    const p = [[shape.spin([[0, 0], [r, 0], [r, .03], [r, h - .035], [r - .03, h], [0, h]], 44), ICING]];
    const beads = Math.round(r * 38);
    for (let i = 0; i < beads; i++) { const a = i / beads * TAU; p.push([bead, PEARL, at(Math.cos(a) * (r + .01), .03, Math.sin(a) * (r + .01), 0, 0, 0, .037)]); }
    if (n % 2 === 0) {                                      // icing garlands with a pearl at each end
      const swags = n ? 7 : 11;
      for (let i = 0; i < swags; i++) {
        const line = Array.from({ length: 9 }, (_, k) => { const a = (i + k / 8) / swags * TAU, d = 1 - (k / 4 - 1) ** 2; return [Math.cos(a) * (r + .018), h - .08 - d * .15, Math.sin(a) * (r + .018)]; });
        const a = i / swags * TAU;
        p.push([T(line, .017, 6), '#f3dfc4'], [bead, GOLD, at(Math.cos(a) * (r + .02), h - .08, Math.sin(a) * (r + .02), 0, 0, 0, .034)]);
      }
    } else {                                                // a gold band and upright lines
      for (const q of [.12, h - .1]) p.push([T(Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * TAU) * (r + .006), q, Math.sin(i / 40 * TAU) * (r + .006)]), .014, 5, true), GOLD]);
      const lines = Math.round(r * 34);
      for (let i = 0; i < lines; i++) { const a = i / lines * TAU, x = Math.cos(a) * (r + .004), z = Math.sin(a) * (r + .004); p.push([T([[x, .14, z], [x, h - .12, z]], .008, 4), '#f0dfc8']); }
    }
    add(p, rise(y, order), { gloss: .3 });
  });

  // Flowers winding down the cake: roses and araliya with leaves
  const petal = shape.grid((u, v) => { const w = Math.sin(Math.PI * (.12 + v * .86)) * .36; return [(u - .5) * 2 * w + v * v * .16, .08 + v * .92, Math.sin(v * 2.6) * .3]; }, 5, 6);
  const araliya = Array.from({ length: 5 }, (_, i) => [petal, '#fffdf6', at(0, 0, 0, 0, 0, i / 5 * TAU)]);
  araliya.push([shape.ball(10, 6), '#ffb52e', at(0, 0, .06, 0, 0, 0, .26, .26, .1)]);
  const rose = c => [[shape.ball(18, 12), c, at(), 'rose']];
  const leaf = [[shape.grid((u, v) => [(u - .5) * Math.sin(v * Math.PI) * .7, v * 1.2, Math.sin(v * 3) * .16 + Math.abs(u - .5) * .22], 4, 7), '#7fa071']];
  const kinds = [add(rose('#f3a6a6')), add(araliya, null, { gloss: .12 }), add(rose('#d9626f')), add(rose('#ffe0cf'))], green = add(leaf, null, { gloss: .2 });
  const spots = [];
  tiers.forEach(([y, r, h], n) => {
    const from = 1.25 - n * .42, count = [8, 6, 5, 0][n];
    for (let i = 0; i < count; i++) spots.push([from - .5 + i / (count - 1) * 1.05, y + h * .1 + Math.sin(i * 2.2) * .05 + (i % 2) * .1 - (n ? .02 : 0), r + .07, .1 + ((i * 3) % 4) * .016, n]);
  });
  spots.forEach(([a, y, r, s, n], i) => {
    const order = .3 + n * .15 + (i % 5) * .05, turn = Math.PI / 2 - a, grow = f => pop(f.open, order);
    const put = (f, out, size, rz) => at(Math.cos(a) * (r + out), FLOOR + y, Math.sin(a) * (r + out), -.25, turn, rz, size * grow(f));
    kinds[i % 4](f => put(f, i % 4 === 1 ? .06 : 0, i % 4 === 1 ? s * 1.35 : s, i));
    green(f => put(f, -.03, .2, i * 2.4));
    if (i % 2) green(f => put(f, -.04, .17, i * 2.4 + 2.6));
  });
  // A posy on top
  [[0, .13, 0, .15, 0], [.15, .06, .08, .12, 1], [-.15, .06, .08, .12, 2], [.02, .05, .17, .115, 3], [0, .06, -.14, .12, 2]].forEach(([x, y, z, s, k], i) =>
    kinds[k](f => at(x, FLOOR + 1.99 + y, z, -.5, x * 3, i, (k === 1 ? 1.4 : 1) * s * pop(f.open, .75 + i * .05))));

  const bits = [add([[petal, '#fffaf0']], null, { gloss: .1 }), add([[petal, '#f7b9b4']], null, { gloss: .1 })];
  for (let i = 0; i < (small ? 12 : 24); i++) {
    const x = rnd() * 2.9 - 1.45, start = rnd(), speed = .035 + rnd() * .035, z = rnd() * 1.4 - 1, a = rnd() * TAU;
    bits[i % 2](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8), burst = f.burst < 1.5 ? 1 + Math.sin(f.burst / 1.5 * Math.PI) * .8 : 1;
      return at((x + Math.sin(f.time * .8 + a) * .1) * burst, 1.5 - t * 3, z, f.time * .9 + a, a, f.time * .6 + a, .12 * edge * clamp(f.open * 3 - 1.5));
    });
  }

  // Shut, it sits larger and in the middle of the frame.
  return f => { const w = 1 - ease(f.open * 1.6), k = 1 + w * 0.2; f.scale[0] *= k; f.scale[1] *= k; f.centre[1] += (0.08 + w * 0.85) * f.scale[1]; };
});
