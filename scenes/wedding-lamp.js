// A tall Sri Lankan brass oil lamp with a rooster on top. Its wicks are lit one after another.
import { kit } from './kit';

export default kit.scene({ fit: [2.5, 3.6], sway: .3, tilt: () => .2, seconds: 3.6 }, ({ add, shape, at, times, pop, ease, clamp, random, TAU }, { small }) => {
  const FLOOR = -1.42, BRASS = '#d99a32', BRIGHT = '#f6c65c', DARK = '#a86c1c', rnd = random(31), T = shape.tube;
  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6), ball = shape.ball(14, 10);
  add([[disc, '#1d0508']], () => at(0, FLOOR - .02, 0, Math.PI / 2, 0, 0, 1.15), { kind: 2, gloss: .5 });

  // Turned brass: foot, stem with rings, and three dishes
  const lamp = [[shape.spin([[0, .16], [.12, .17], [.2, .13], [.42, .1], [.56, .06], [.58, 0], [0, 0]], 44), BRASS],
    [shape.spin([[.12, .15], [.09, .22], [.15, .28], [.09, .34], [.06, .44], [.06, .6], [.12, .65], [.06, .7], [.055, .9], [.1, .95], [.055, 1], [.05, 1.24], [.1, 1.3], [.05, 1.36], [.045, 1.62], [.09, 1.67], [.045, 1.72], [.04, 1.95], [.08, 2], [.03, 2.06]], 22), BRIGHT]];
  const dish = (r, y) => [shape.spin([[.04, 0], [r * .5, .015], [r * .86, .06], [r, .12], [r * 1.02, .135], [r * .96, .13], [r * .8, .085], [r * .4, .05], [.04, .045]], 44), BRASS, at(0, y, 0)];
  const dishes = [[.7, .76, 9], [.52, 1.16, 7], [.35, 1.56, 5]], lips = [];
  dishes.forEach(([r, y, n]) => {
    lamp.push(dish(r, y));
    lamp.push([T(Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * TAU) * r * 1.01, y + .132, Math.sin(i / 48 * TAU) * r * 1.01]), .013, 5, true), BRIGHT]);
    for (let i = 0; i < n; i++) {
      const a = (i + .25) / n * TAU;
      lips.push([Math.cos(a) * r * 1.03, y + .15, Math.sin(a) * r * 1.03]);
      lamp.push([ball, BRIGHT, at(Math.cos(a) * r, y + .118, Math.sin(a) * r, 0, -a, 0, .07, .03, .042)]);
      lamp.push([T([[Math.cos(a) * r * .84, y + .13, Math.sin(a) * r * .84], [Math.cos(a) * r * 1.03, y + .15, Math.sin(a) * r * 1.03]], .012, 5), '#fff4de']);
    }
  });
  add(lamp, () => at(0, FLOOR, 0), { gloss: 1.2 });

  // The rooster
  const bird = [[ball, BRASS, at(0, .13, 0, 0, 0, .25, .17, .115, .1)], [T([[.1, .16, 0], [.15, .26, 0], [.165, .35, 0]], t => .075 - t * .025, 10), BRIGHT], [ball, BRIGHT, at(.175, .37, 0, 0, 0, 0, .058)],
    [shape.spin([[.026, 0], [.002, .08]], 8), DARK, at(.22, .37, 0, 0, 0, -1.7)], [shape.tube([[0, 0, 0], [0, .08, 0]], t => .06 - t * .03, 10), BRASS, at(0, -.02, 0)]];
  for (const [x, y] of [[.14, .43], [.175, .45], [.21, .43]]) bird.push([ball, DARK, at(x, y, 0, 0, 0, 0, .023, .037, .012)]);
  bird.push([ball, DARK, at(.205, .315, 0, 0, 0, 0, .017, .035, .012)]);
  for (let i = 0; i < 6; i++) { const b = (i - 2.5) * .02; bird.push([T([[-.1, .16, b], [-.2, .28 + i * .02, b * 1.5], [-.29 - i * .008, .3 + i * .032, b * 2], [-.36, .19 + i * .045, b * 2.4]], t => .024 - t * .014, 6), i % 2 ? BRIGHT : BRASS]); }
  for (const s of [1, -1]) { bird.push([ball, BRIGHT, at(-.02, .14, s * .092, 0, 0, .3, .11, .062, .02)]); bird.push([ball, '#3b1a08', at(.19, .38, s * .05, 0, 0, 0, .01)]); }
  add(bird, () => at(0, FLOOR + 2.06, 0, 0, -.35, 0, 1.12), { gloss: 1.2 });

  // Flames, lit from the lowest dish upwards. A tap makes them flare.
  const flame = shape.spin([[.003, .2], [.02, .13], [.04, .06], [.034, .015], [.004, -.015]], 10);
  const fire = add([[flame, '#ff9d1c'], [flame, '#fff0a8', at(0, .005, .02, 0, 0, 0, .58)]], null, { gloss: 1 }), glow = add([[disc, '#ffb347']], null, { kind: 2, gloss: .4 });
  lips.forEach(([x, y, z], i) => {
    const lit = f => pop(clamp(f.open * 3.6 - .15 - i * .1)) * (1 + (f.calm ? 0 : Math.sin(f.time * 10 + i * 2.3) * .08) + (f.burst < 1 ? Math.sin(f.burst * Math.PI) * .7 : 0));
    fire(f => { const k = lit(f); return k > .01 ? at(x, FLOOR + y + .01, z, 0, 0, f.calm ? 0 : Math.sin(f.time * 5 + i) * .1, k) : null; });
    glow(f => { const k = lit(f); return k > .01 ? at(x * 1.02, FLOOR + y + .08, z + .03, 0, 0, 0, .21 * k) : null; });
  });
  add([[disc, '#ffa53a']], f => at(0, .1, -.9, 0, 0, 0, 1.75 * ease(f.open)), { kind: 2, gloss: .3 });

  // Araliya flowers around the foot
  const petal = shape.grid((u, v) => { const w = Math.sin(Math.PI * (.12 + v * .86)) * .36; return [(u - .5) * 2 * w + v * v * .16, .08 + v * .92, Math.sin(v * 2.6) * .3]; }, 5, 6);
  const flower = add([...Array.from({ length: 5 }, (_, i) => [petal, '#fffdf6', at(0, 0, 0, 0, 0, i / 5 * TAU)]), [shape.ball(10, 6), '#ffb52e', at(0, 0, .06, 0, 0, 0, .26, .26, .1)]], null, { gloss: .12 });
  const leaf = add([[shape.grid((u, v) => [(u - .5) * Math.sin(v * Math.PI) * .6, v * 1.3, Math.sin(v * 3) * .16 + Math.abs(u - .5) * .2], 4, 7), '#4f8a4c']], null, { gloss: .3 });
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * TAU, r = .74 + (i % 2) * .14, s = .15 + (i % 3) * .02, x = Math.cos(a) * r, z = Math.sin(a) * r;
    flower(f => at(x, FLOOR + .07 + (i % 2) * .02, z, -1.05, Math.PI / 2 - a, i, s * (.35 + .65 * pop(f.open, i / 16)) ));
    if (i % 2) leaf(f => at(x, FLOOR + .03, z, 1.45, Math.PI / 2 - a, 0, .3 * pop(f.open, i / 16)));
  }

  // Sparks rising
  const spark = add([[ball, '#ffd06a']], null, { gloss: 1 });
  for (let i = 0; i < (small ? 10 : 22); i++) {
    const a = rnd() * TAU, r = .3 + rnd() * .8, start = rnd(), speed = .05 + rnd() * .05;
    spark(f => { const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 6, (1 - t) * 6); return at(Math.cos(a + f.time * .15) * r, -.7 + t * 2.3, Math.sin(a + f.time * .15) * r, 0, 0, 0, .014 * edge * clamp(f.open * 2 - 1)); });
  }

  return f => { f.centre[1] += .13 * f.scale[1]; };
});
