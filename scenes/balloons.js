// A bunch of heart balloons with the word LOVE. One heart waits; the rest inflate when it opens.
import { kit } from './kit';

export default kit.scene({ fit: [2.75, 2.95], sway: .3 }, ({ add, shape, at, pop, letter, bubbles, ease }) => {
  const RED = '#e0162f', PINK = '#ffb6c4', KNOT = [.08, -1.42, .1];
  const float = (f, i) => f.calm ? 0 : Math.sin(f.time * 1.1 + i * 1.9) * .025;
  const string = (from, i, order) => {
    const line = Array.from({ length: 15 }, (_, k) => {
      const t = k / 14, bend = Math.sin(t * Math.PI) * .07 * (i % 2 ? 1 : -1);
      return [(from[0] - KNOT[0]) * (1 - t) + bend, (from[1] - KNOT[1]) * (1 - t), (from[2] - KNOT[2]) * (1 - t)];
    });
    add([[shape.tube(line, .007, 5), '#ffe3e3']], f => at(...KNOT, 0, 0, 0, ease(f.open * 1.8 - order * .8)), { gloss: .2 });
  };
  const puffy = shape.heart(.52), knot = shape.spin([[.01, .1], [.1, -.04]], 8);

  // [x, y, z, size, lean, colour, pattern, order]
  [[-.68, .2, -.3, .6, .2, RED, 'dots', .35],
    [.36, .98, -.5, .52, -.12, RED, 'stripes', .6],
    [.14, .42, -.5, .5, .05, '#c80f2b', 'plain', 0],
    [.86, -.1, -.25, .46, -.25, RED, 'dots', .5]].forEach(([x, y, z, s, lean, colour, pattern, order], i) => {
    add([[puffy, colour, at(), pattern], [knot, colour, at(0, -.98, 0)]], f => {
      const k = order ? pop(f.open, order) : 1, wait = order ? 0 : 1 - ease(f.open);
      return at(x * (1 - wait), y + float(f, i) - wait * .4, z + wait * .5, 0, 0, lean, s * k * (1 + wait * .85));
    });
    string([x + Math.sin(lean) * s, y - s * .98, z], i, order);
  });

  [['L', -.72, .62, .42, .14], ['O', -.22, 1, .2, .06], ['V', .1, .08, .55, -.04], ['E', .76, .62, .4, -.12]].forEach(([name, x, y, z, lean], i) => {
    add(letter(name, PINK), f => at(x, y + float(f, i + 4), z, 0, 0, lean, .76 * pop(f.open, .25 + i * .16)));
    string([x, y - .4, z], i + 4, .3 + i * .12);
  });

  bubbles([[-.95, -.12, .6, .15], [-.2, .42, .8, .09], [.25, 1.12, .55, .13], [.62, .05, .75, .13], [1.12, 1, .3, .11], [-.4, -.42, .6, .11], [-1.15, .95, 0, .08]]);
});
