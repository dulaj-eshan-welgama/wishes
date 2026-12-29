// A birthday cake. The tiers drop into place one by one, then the candles light up.
import { kit } from './kit';

export default kit.scene({ fit: [2.9, 3.2], sway: .3, tilt: () => .24, seconds: 3.4 }, ({ add, shape, at, times, pop, ease, clamp, random, TAU }, { small }) => {
  const FLOOR = -1.12, CREAM = '#fff3e2', PINK = '#ff9db5', rnd = random(4);
  const ball = shape.ball(12, 8), disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6);

  add([[disc, '#1d3f63']], f => at(0, FLOOR - .1, 0, Math.PI / 2, 0, 0, 1.55), { kind: 2, gloss: .4 });
  add([[shape.spin([[0, .05], [1.16, .05], [1.2, .02], [1.16, -.02], [.4, -.05], [0, -.05]], 40), '#ffffff']], () => at(0, FLOOR - .02, 0), { gloss: .6 });

  // One tier: the cake, a pool of icing that runs over the edge, and beads around the foot.
  const tier = (r, h, cake, icing, n) => {
    const drip = u => .1 + .075 * Math.sin(u * TAU * n) + .045 * Math.sin(u * TAU * (n * 2 - 3) + 1);
    const out = [[shape.spin([[0, 0], [r, 0], [r, .03], [r, h - .04], [r - .05, h], [0, h]], 40), cake],
      [shape.grid((u, v) => {
        const a = u * TAU, over = Math.max(0, v - .5) * 2, R = v < .5 ? v * 2 * (r - .02) : r + .028 * Math.sin(Math.min(over * 3, 1.57));
        return [Math.cos(a) * R, h + .03 - (over ? .03 * Math.min(1, over * 4) + over * drip(u) * 1.6 : 0), Math.sin(a) * R];
      }, small ? 60 : 96, 12), icing]];
    const beads = Math.round(r * 32);
    for (let i = 0; i < beads; i++) { const a = i / beads * TAU; out.push([shape.ball(8, 5), icing, at(Math.cos(a) * r, .045, Math.sin(a) * r, 0, 0, 0, .055)]); }
    return out;
  };
  const SPRINKLE = ['#ffc62e', '#2f9fe0', '#f0466e', '#5cbf6a'];
  const dots = (r, h, count) => Array.from({ length: count }, (_, i) => {
    const a = rnd() * TAU, y = .12 + rnd() * (h - .36);
    return [ball, SPRINKLE[i % 4], at(Math.cos(a) * (r + .004), y, Math.sin(a) * (r + .004), 0, 0, 0, .026)];
  });

  // The bottom tier waits; the others drop onto it.
  const drop = (y, order) => f => {
    const t = clamp(f.open * 2.6 - order), k = pop(t);
    return k ? at(0, FLOOR + y + (1 - ease(t)) * .8, 0, 0, 0, 0, k) : null;
  };
  add([...tier(.92, .56, CREAM, PINK, 9), ...dots(.92, .56, 60)], () => at(0, FLOOR, 0), { gloss: .3 });
  add([...tier(.64, .5, '#ffd1dc', '#fffaf4', 7), ...dots(.64, .5, 36)], drop(.56, .1), { gloss: .3 });

  const top = [...tier(.38, .4, CREAM, PINK, 5)];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    top.push([shape.spin([[.085, 0], [.075, .05], [.04, .09], [.005, .14]], 10), '#fffaf4', at(Math.cos(a) * .3, .4, Math.sin(a) * .3)]);
    top.push([ball, '#d6173a', at(Math.cos(a) * .3, .56, Math.sin(a) * .3, 0, 0, 0, .05)]);
  }
  add(top, drop(1.06, .55), { gloss: .35 });

  // Candles: three on top, five around the middle step. [x, z, height]
  const candles = [[0, .07, 1.46], [-.13, -.05, 1.46], [.13, -.05, 1.46]];
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; candles.push([Math.cos(a) * .77, Math.sin(a) * .77, .56]); }
  const flame = shape.spin([[.004, .17], [.024, .1], [.042, .04], [.03, 0], [.004, -.02]], 10);
  candles.forEach(([x, z, y], i) => {
    const colour = SPRINKLE[i % 4], up = f => pop(clamp(f.open * 2.6 - (y > 1 ? 1.1 : .5) - i * .04));
    const spiral = Array.from({ length: 30 }, (_, k) => [Math.cos(k * .8) * .031, k / 29 * .34, Math.sin(k * .8) * .031]);
    add([[shape.tube([[0, 0, 0], [0, .36, 0]], .032, 10), '#ffffff'], [shape.tube(spiral, .011, 5), colour],
      [shape.tube([[0, .36, 0], [0, .42, 0]], .006, 4), '#3b2a26']], f => { const k = up(f); return k ? at(x, FLOOR + y + .02, z, 0, 0, 0, k) : null; }, { gloss: .3 });
    const lit = f => {
      const k = pop(clamp(f.open * 3.4 - 2.2 - i * .06));
      return k * (f.calm ? 1 : 1 + Math.sin(f.time * 11 + i * 2) * .07);
    };
    // Flames blow out for a moment after a tap, then light again.
    const blown = f => f.burst < 2.4 ? clamp((f.burst - 1.4 - i * .06) * 3) : 1;
    add([[flame, '#ffb01f'], [flame, '#fff4b8', at(0, .005, .02, 0, 0, 0, .55)]], f => {
      const k = lit(f) * blown(f), lean = f.calm ? 0 : Math.sin(f.time * 7 + i) * .1;
      return k > .01 ? at(x, FLOOR + y + .46, z, 0, 0, lean, k, k * 1.1, k) : null;
    }, { gloss: 1 });
    add([[disc, '#ffd27a']], f => {
      const k = lit(f) * blown(f);
      return k > .01 ? at(x * 1.04, FLOOR + y + .52, z + .05, 0, 0, 0, .2 * k) : null;
    }, { kind: 2, gloss: .5 });
  });

  const flake = shape.grid((u, v) => [(u - .5) * .07, (v - .5) * .04, 0], 1, 1), bits = SPRINKLE.map(c => add([[flake, c]], null, { gloss: .2 }));
  for (let i = 0; i < (small ? 20 : 44); i++) {
    const x = rnd() * 2.9 - 1.45, start = rnd(), speed = .05 + rnd() * .05, z = rnd() * 1.6 - 1, a = rnd() * TAU;
    bits[i % 4](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8);
      return at(x + Math.sin(f.time + a) * .06, 1.5 - t * 2.9, z, f.time * 2 + a, a, f.time + a, clamp(f.open * 3 - 2) * edge);
    });
  }

  // Shut, it sits larger and in the middle of the frame.
  return f => { const w = 1 - ease(f.open * 1.6), k = 1 + w * 0.2; f.scale[0] *= k; f.scale[1] *= k; f.centre[1] += (0.1 + w * 0.62) * f.scale[1]; };
});
