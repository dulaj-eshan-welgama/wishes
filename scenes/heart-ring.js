// A red heart-shaped ring with a satin bow. Small hearts appear around it, and confetti falls.
// The greeting inside the ring is ordinary page text (see `caption` in the occasion file).
import { kit } from './kit';

export default kit.scene({ fit: [2.85, 2.75], sway: .2, seconds: 3 }, ({ add, shape, at, times, pop, random, TAU }, { small }) => {
  const SIZE = 1.16, line = t => { const [x, y] = shape.heartLine(t); return [x * SIZE, (y - .02) * SIZE]; };
  const path = Array.from({ length: 72 }, (_, i) => [...line(i / 72), 0]);
  add([[shape.tube(path, .062, 12, true), '#c4122d']], () => at());

  const satin = '#b80f28', dark = '#8f0a1f', bow = [];
  for (const side of [0, Math.PI]) {
    bow.push([shape.loop(.5, .46, .34), satin, times(at(0, 0, .02, 0, 0, side ? -.22 : .22), at(0, 0, 0, side ? -.85 : .85, side, 0))]);
    bow.push([shape.loop(.34, .3, .24), '#cf1a35', at(0, 0, .1, side ? -.95 : .95, side, 0)]);
    const s = side ? -1 : 1;
    bow.push([shape.grid((u, v) => {
      const w = .07 + v * .1, notch = v > .99 ? Math.abs(u - .5) * .16 - .08 : 0;
      return [s * (.03 + v * .22) + (u - .5) * w * 2, -v * .36 - notch, .03 + Math.sin(v * 5) * .035];
    }, 6, 10), dark, at()]);
  }
  bow.push([shape.heart(.5, 24, 8), '#e2203c', at(0, 0, .16, 0, 0, 0, .12)]);
  const top = line(0)[1];
  add(bow, f => at(0, top + .06, .1, 0, 0, 0, .95 + .12 * pop(f.open, 0)), { gloss: .7 });

  const puffy = shape.heart(.55, 30, 10);
  const red = add([[puffy, '#c8102c', at(), 'dots']]), pale = add([[puffy, '#ffeaf1', at(), 'pinkDots']]);
  const spots = [[.1, .13], [.17, .2], [.235, .17], [.31, .24], [.385, .18], [.44, .19], [.505, .3], [.585, .2], [.67, .16], [.74, .2], [.805, .17], [.885, .18]];
  spots.forEach(([t, s], i) => {
    const [x, y] = line(t), out = i % 3 === 1 ? 1.08 : .97, n = (i * 5) % spots.length / spots.length;
    (i % 2 ? pale : red)(f => at(x * out, y * out, .14 + (i % 3) * .06, 0, Math.sin(f.time * .8 + i) * .35, Math.sin(i * 2.3) * .3 + Math.sin(f.time + i) * .05, s * pop(f.open, n)));
  });

  const rnd = random(5), flake = shape.grid((u, v) => [(u - .5) * .06, (v - .5) * .035, 0], 1, 1);
  const colours = [add([[flake, '#e9b44c']]), add([[flake, '#d5152f']]), add([[flake, '#ffd98a']])];
  for (let i = 0; i < (small ? 18 : 40); i++) {
    const x = rnd() * 2.7 - 1.35, start = rnd(), speed = .05 + rnd() * .05, z = rnd() * .8 - .4, a = rnd() * TAU;
    colours[i % 3](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8);
      return at(x + Math.sin(f.time + a) * .05, 1.4 - t * 2.8, z, f.time * 2 + a, a, f.time + a, f.open * edge);
    });
  }
});
