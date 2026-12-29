// A tied certificate on a stack of books. The ribbon falls away and the certificate unrolls.
import { kit } from './kit';

export default kit.scene({ fit: [2.9, 3.45], sway: .26, tilt: () => .16, seconds: 3.4 }, ({ add, shape, at, times, pop, ease, clamp, TAU }) => {
  const PAPER = '#fff6e0', INK = '#8b7a5c', GOLD = '#e9ae34', RED = '#b3203c', FLOOR = -1.25, T = shape.tube;
  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6), ball = shape.ball(12, 8);
  add([[disc, '#07140f']], () => at(0, FLOOR - .01, 0, Math.PI / 2, 0, 0, 1.45, .95), { kind: 2, gloss: .45 });

  // Books: a cover around a block of pages. [y, width, depth, height, colour, turn]
  const books = [];
  [[0, 1.75, 1.05, .24, '#8c1f38', .1], [.24, 1.6, .98, .2, '#e0a02c', -.13], [.44, 1.48, .92, .22, '#2b5f94', .06]].forEach(([y, w, d, h, c, turn]) => {
    const put = m => times(at(0, FLOOR + y, 0, 0, turn, 0), m);
    books.push([shape.box(w, .03, d), c, put(at(0, .015, 0))], [shape.box(w, .03, d), c, put(at(0, h - .015, 0))],
      [shape.box(.035, h, d), c, put(at(-w / 2, h / 2, 0))], [shape.box(w - .07, h - .06, d - .07), '#fbf1dc', put(at(0, h / 2, 0))],
      [shape.box(w, h - .004, .03), c, put(at(0, h / 2, d / 2 - .015))],
      [shape.box(.05, h - .002, .034), '#f7e3b0', put(at(-w / 2 + .22, h / 2, d / 2 - .015))], [shape.box(.05, h - .002, .034), '#f7e3b0', put(at(w / 2 - .22, h / 2, d / 2 - .015))]);
  });
  add(books, () => at(), { gloss: .25 });

  // The certificate hangs between two rolls. WIDE is the paper, H half its height once open.
  const WIDE = 1.86, H = .56, MID = .42, REST = FLOOR + .8;
  const openness = f => ease(f.open * 1.9 - .55);
  const middle = f => { const t = ease(f.open * 1.6 - .2); return at(0, REST + (MID - REST) * t + (f.calm ? 0 : Math.sin(f.time * 1.1) * .02 * t), .12 - .1 * t); };
  const sheet = [[shape.box(WIDE, 2 * H, .012), PAPER]];
  const line = (y, w, h, c = INK) => sheet.push([shape.box(w, h, .004), c, at(0, y, .009)]);
  for (const s of [1, -1]) { line(s * (H - .07), WIDE - .14, .014, GOLD); sheet.push([shape.box(.014, 2 * H - .14, .004), GOLD, at(s * (WIDE / 2 - .07), 0, .009)]); }
  line(.27, .92, .06, '#8c1f38'); line(.12, 1.3, .02); line(.045, 1.16, .02); line(-.03, 1.24, .02);
  sheet.push([shape.box(.4, .012, .004), INK, at(-.48, -.32, .009)]);
  // Gold seal with two ribbon tails
  sheet.push([shape.spin([[0, .03], [.12, .03], [.13, .012], [.13, 0]], 28, u => 1 + .06 * Math.cos(u * TAU * 14)), GOLD, at(.5, -.24, .01, Math.PI / 2)]);
  sheet.push([shape.box(.05, .2, .006), RED, at(.46, -.38, .012, 0, 0, -.2)], [shape.box(.05, .2, .006), RED, at(.54, -.38, .012, 0, 0, .2)]);
  add(sheet, f => { const k = openness(f); return k > .02 ? times(middle(f), at(0, 0, 0, 0, 0, 0, 1, k, 1)) : null; }, { gloss: .08 });

  // The paper still rolled up, thinner as it unrolls. Its ends show a spiral.
  const roll = [[T([[-WIDE / 2, 0, 0], [WIDE / 2, 0, 0]], .13, 18), PAPER]];
  for (const s of [1, -1]) {
    roll.push([T(Array.from({ length: 30 }, (_, i) => { const a = i / 29 * TAU * 2.2, r = .02 + i / 29 * .1; return [s * (WIDE / 2 + .125), Math.cos(a) * r, Math.sin(a) * r]; }), .007, 4), '#c9b48a']);
    roll.push([T(Array.from({ length: 20 }, (_, i) => [s * (WIDE / 2 - .06), Math.cos(i / 20 * TAU) * .127, Math.sin(i / 20 * TAU) * .127]), .008, 4, true), GOLD]);
  }
  for (const s of [1, -1]) add(roll, f => {
    const k = openness(f), r = 1 - .42 * k;
    return times(middle(f), at(0, s * (H * k + .02), .04, s * k * 5, 0, 0, 1, r, r));
  }, { gloss: .15 });

  // Ribbon and bow, which slip off first
  const bow = [[T(Array.from({ length: 24 }, (_, i) => [0, Math.cos(i / 24 * TAU) * .155, Math.sin(i / 24 * TAU) * .165]), .035, 8, true), RED], [ball, RED, at(0, .03, .22, 0, 0, 0, .075)]];
  for (const s of [1, -1]) {
    bow.push([shape.loop(.36, .4, .17), RED, at(0, .03, .2, 0, s < 0 ? Math.PI : 0, .25)]);
    bow.push([shape.grid((u, v) => [s * (.03 + v * .17) + (u - .5) * .11, -v * .38 - (v > .99 ? Math.abs(u - .5) * .1 - .05 : 0), Math.sin(v * 5) * .03], 6, 8), '#921730', at(0, .02, .2)]);
  }
  add(bow, f => {
    const t = ease(f.open * 3.2);
    return t < 1 ? times(at(0, REST, .12), at(0, -t * .5, t * .9, t * 1.4, 0, 0, 1 - t)) : null;
  }, { gloss: .6 });

  // A small cap lands on the certificate
  const cloth = '#1b2036', cap = [[shape.spin([[.44, -.4], [.46, -.2], [.42, 0], [0, 0]], 24), cloth], [shape.box(1.3, .05, 1.3), cloth, at(0, .02, 0)], [ball, GOLD, at(0, .06, 0, 0, 0, 0, .06, .035, .06)],
    [T([[0, .065, 0], [.3, .06, .3], [.64, .05, .64], [.67, -.1, .67], [.67, -.34, .67]], .018, 6), GOLD], [shape.spin([[.03, 0], [.05, -.06], [.075, -.32]], 10), GOLD, at(.67, -.32, .67)]];
  add(cap, f => {
    const t = clamp(f.open * 2.4 - 1.35), b = f.burst < 1 ? Math.sin(f.burst * Math.PI) * .4 : 0;
    return t ? times(middle(f), at(0, H + .3 + (1 - ease(t)) * 1 + b, .06, .22, .75 + (1 - ease(t)) * 3 + b * 5, 0, .52 * Math.min(1, t * 3))) : null;
  }, { gloss: .3 });

  const star = shape.grid((u, v) => { const a = u * TAU, r = v * (Math.round(u * 10) % 2 ? .42 : 1); return [Math.sin(a) * r, Math.cos(a) * r, (1 - v) * .3]; }, 10, 1), one = add([[star, GOLD]]);
  [[-1.12, .95, 0, .1], [1.14, .82, -.1, .085], [-.72, 1.25, -.2, .06], [.78, 1.28, -.1, .07], [-1.22, .1, .2, .06], [1.24, -.05, .1, .08], [-1, -.5, .4, .05], [1.05, -.62, .3, .05]].forEach(([x, y, z, s], i) =>
    one(f => at(x, y + (f.calm ? 0 : Math.sin(f.time + i * 2) * .04), z, 0, Math.sin(f.time * .8 + i) * .6, i, s * pop(f.open, .7 + i * .035))));

  // Shut, it sits larger and in the middle of the frame.
  return f => { const w = 1 - ease(f.open * 1.6), k = 1 + w * 0.12; f.scale[0] *= k; f.scale[1] *= k; f.centre[1] += (0.02 + w * 0.42) * f.scale[1]; };
});
