// Round party balloons on strings under a line of paper flags. One balloon waits; the rest float up.
import { kit } from './kit';

export default kit.scene({ fit: [2.9, 3], sway: .28 }, ({ add, shape, at, pop, ease, clamp, random, TAU }, { small }) => {
  const COLOURS = { red: '#ea3a4f', yellow: '#ffc02b', blue: '#2b8fd8', green: '#38b48a', white: '#fff6ea', orange: '#ff8340' };
  const KNOT = [0, -1.42, .1], float = (f, i) => f.calm ? 0 : Math.sin(f.time * 1.1 + i * 1.9) * .03;
  // A little narrower towards the knot, like a real balloon.
  const balloon = shape.grid((u, v) => {
    const a = v * Math.PI, y = Math.cos(a), r = Math.sin(a) * (1 - .16 * Math.max(0, -y) ** 1.5);
    return [r * Math.cos(u * TAU), y * 1.16 - (y < 0 ? .06 * y * y : 0), r * Math.sin(u * TAU)];
  }, 28, 18);
  const neck = shape.spin([[.02, .09], [.05, .02], [.11, -.05]], 10);

  // [x, y, z, size, lean, colour, pattern, order]
  [[-.02, .3, .32, .44, 0, 'red', 'plain', 0],
    [-.72, .28, -.05, .4, .2, 'yellow', 'plain', .2], [.74, .22, 0, .41, -.22, 'blue', 'dots', .3],
    [-.4, .86, -.35, .4, .1, 'blue', 'plain', .45], [.4, .9, -.32, .41, -.1, 'yellow', 'dots', .55],
    [-.98, .82, -.55, .34, .25, 'green', 'plain', .7], [1, .8, -.55, .35, -.25, 'orange', 'plain', .8],
    [-.38, -.28, .1, .31, .14, 'green', 'dots', .62], [.42, -.32, .12, .3, -.16, 'white', 'plain', .9]
  ].forEach(([x, y, z, s, lean, colour, pattern, order], i) => {
    const c = COLOURS[colour];
    add([[balloon, c, at(), pattern], [neck, c, at(0, -1.24, 0)]], f => {
      const k = order ? pop(f.open, order) : 1, wait = order ? 0 : 1 - ease(f.open), up = order ? (1 - Math.min(1, k)) * .7 : 0;
      return k ? at(x, y - wait * .25 - up + float(f, i), z, 0, 0, lean, s * k * (1 + wait * .5)) : null;
    }, { gloss: 1.1 });
    const from = [x + Math.sin(lean) * s * 1.28, y - Math.cos(lean) * s * 1.28, z];
    const line = Array.from({ length: 15 }, (_, k) => {
      const t = k / 14, bend = Math.sin(t * Math.PI) * .07 * (i % 2 ? 1 : -1);
      return [(from[0] - KNOT[0]) * (1 - t) + bend, (from[1] - KNOT[1]) * (1 - t), (from[2] - KNOT[2]) * (1 - t)];
    });
    add([[shape.tube(line, .008, 5), '#ffffff']], f => at(...KNOT, 0, 0, 0, order ? ease(f.open * 1.8 - order * .8) : 1), { gloss: .2 });
  });
  const bow = [];
  for (const s of [1, -1]) bow.push([shape.loop(.2, .2, .12), COLOURS.red, at(KNOT[0], KNOT[1] + .06, KNOT[2] + .05, 0, s < 0 ? Math.PI : 0, .3)]);
  add([...bow, [shape.ball(8, 6), COLOURS.red, at(KNOT[0], KNOT[1] + .06, KNOT[2] + .08, 0, 0, 0, .05)]], () => at());

  // Paper flags across the top, swinging a little
  const sag = x => 1.52 - .26 * (1 - (x / 1.5) ** 2), names = Object.values(COLOURS), flag = { p: [[-.12, 0, 0], [.12, 0, 0], [0, -.27, 0]], f: [[0, 2, 1]] };
  add([[shape.tube(Array.from({ length: 21 }, (_, i) => { const x = i / 10 * 1.5 - 1.5; return [x, sag(x), -.75]; }), .008, 5), '#ffffff']], f => at(0, (1 - ease(f.open * 2)) * .9, 0), { gloss: .1 });
  for (let i = 0; i < 10; i++) {
    const x = -1.35 + i * .3;
    add([[flag, names[i % 6]]], f => at(x, sag(x) + (1 - ease(f.open * 2)) * .9, -.74, f.calm ? .1 : Math.sin(f.time * 1.7 + i * .8) * .22, 0, x * .22, 1), { gloss: .1 });
  }

  const rnd = random(8), flake = shape.grid((u, v) => [(u - .5) * .075, (v - .5) * .042, 0], 1, 1), bits = names.map(c => add([[flake, c]], null, { gloss: .2 }));
  for (let i = 0; i < (small ? 20 : 46); i++) {
    const x = rnd() * 3 - 1.5, start = rnd(), speed = .05 + rnd() * .05, z = rnd() * 1.2 - .5, a = rnd() * TAU, dx = rnd() - .5, dy = rnd();
    bits[i % 6](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8), b = f.burst < 1.6 ? f.burst / 1.6 : 0;
      // A tap throws the confetti up from the middle.
      if (b) return at(dx * 2.8 * b, .2 + dy * 2.2 * b - 1.9 * b * b, .6, f.time * 5 + a, a, f.time * 4, 1.2 * Math.min(1, (1 - b) * 4));
      return at(x + Math.sin(f.time + a) * .06, 1.5 - t * 3, z, f.time * 2 + a, a, f.time + a, clamp(f.open * 3 - 1) * edge);
    });
  }
});
