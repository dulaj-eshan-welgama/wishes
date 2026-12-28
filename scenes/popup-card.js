// A paper card lying on a table. A heart tree and a bridge with a couple are folded
// flat inside, attached to the pages, and rise as the pages open.
import { kit } from './kit';

export default kit.scene({ fit: [3.1, 2.7], sway: .26, tilt: open => .34 + (1 - open) * .62, seconds: 3.6 }, ({ add, shape, at, times, place, ease, random, clamp }, { small }) => {
  const Y = -.82, WIDE = 1.32, DEEP = 1.7, PAPER = '#fff4ef', rnd = random(9);
  const fold = f => ease(f.open), angle = f => .03 + fold(f) * (Math.PI - .03), shift = f => -(1 - fold(f)) * WIDE / 2;
  const lift = f => (1 - fold(f)) * .75;
  const base = f => at(shift(f), Y + lift(f), 0);
  const flat = shape.flatHeart(), page = shape.box(WIDE, .02, DEEP);

  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6);
  add([[disc, '#5a0a24']], f => at(0, Y + lift(f) - .05, 0, Math.PI / 2, 0, 0, 1.05 + .5 * fold(f), 1.2), { kind: 2, gloss: .45 });

  // Hearts printed on the pages
  const printed = side => Array.from({ length: 9 }, (_, i) => [flat, i % 3 ? '#ffc3c4' : '#f79aa2', at(side * (.18 + rnd() * .9), .013, (rnd() - .5) * 1.4, -Math.PI / 2, 0, rnd() * 6, .035 + rnd() * .03)]);
  add([[page, PAPER, at(WIDE / 2, 0, 0)], ...printed(1)], base, { gloss: .05 });
  add([[page, PAPER, at(-WIDE / 2, 0, 0)], ...printed(-1),
    [shape.box(WIDE, .012, DEEP), '#d3152f', at(-WIDE / 2, -.017, 0)],
    [shape.heart(.12, 36, 6), '#ffe9e4', at(-WIDE / 2, -.03, 0, Math.PI / 2, 0, Math.PI, .4, .4, .15)],
    [shape.heart(.12, 36, 6), '#f0485e', at(-WIDE / 2, -.042, 0, Math.PI / 2, 0, Math.PI, .27, .27, .2)]],
  f => times(base(f), at(0, .012 + .02 * (1 - fold(f)), 0, 0, 0, angle(f) - Math.PI)), { gloss: .08 });

  // The pop-up. Pieces are described as they stand in the open card: x across the fold, y up, z along the fold.
  // Each piece is glued to the page on its side. As the pages close, "up" leans over to stay halfway
  // between them, so everything folds flat inside the card and rises again as the card opens.
  const popup = (pieces, look) => {
    for (const side of [-1, 1]) {
      const mine = [];
      for (const [geo, colour, m = at(), cut] of pieces) {
        const p = geo.p.map(q => place(m, q));
        if (cut) p.forEach(q => { q[0] = side * Math.max(0, q[0] * side); q[1] = Math.max(0, q[1]); });     // crosses the fold: keep this half
        else if ((m[12] < 0 ? -1 : 1) !== side) continue;
        mine.push([{ ...geo, p }, colour]);
      }
      if (mine.length) add(mine, f => {
        if (f.open < .01) return null;
        const a = angle(f), k = .56 + .44 * Math.sin(a / 2) ** 2;                     // a little smaller while folded, to fit inside
        const leaf = side > 0 ? [1, 0] : [-Math.cos(a), -Math.sin(a)];
        return times(base(f), [leaf[0] * k, leaf[1] * k, 0, 0, Math.cos(a / 2) * k, Math.sin(a / 2) * k, 0, 0, 0, 0, 1, 0, 0, .014, 0, 1]);
      }, look);
    }
  };

  const REDS = ['#e0203c', '#c4102c', '#f2546d', '#ff8c9d', '#a80d26'], tree = [], hanging = [];
  const bark = '#54261d', T = shape.tube;
  tree.push([T([[0, 0, 0], [.02, .3, 0], [-.01, .62, 0]], t => .075 - t * .035, 8), bark, at(), true]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; tree.push([T([[0, .3, 0], [Math.cos(a) * .16, .55, Math.sin(a) * .16], [Math.cos(a) * .34, .92, Math.sin(a) * .34]], t => .034 - t * .022, 6), bark, at(), true]); }
  const sheets = [0, .55, -.55, 0, 1.57], each = small ? 55 : 100;
  for (let s = 0; s < sheets.length; s++) for (let i = 0; i < each; i++) {
    const turn = sheets[s], [hx, hy] = shape.inHeart(rnd), k = .72, side = rnd() - .5;
    tree.push([flat, REDS[(i * 7 + s) % 5], times(at(0, 1.08, 0, 0, turn, 0), at(hx * k, hy * k, side * .09, side * .7, side * .9, (rnd() - .5) * .9, .055 + rnd() * .035))]);
  }
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * 6.283 + .2, r = .3 + (i % 3) * .1, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .3 + (i % 4) * .07;
    hanging.push([T([[0, .82 - y, 0], [0, 0, 0]], .004, 4), '#b0162e', at(x, y, z)], [flat, REDS[i % 3], at(x, y - .03, z, 0, a, 0, .05)]);
  }
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * 6.283, r = .26 + (i % 2) * .07, h = .15 + (i * 7 % 5) * .025;
    tree.push([{ p: [[-.055, 0, 0], [.055, 0, 0], [.015, h, 0]], f: [[0, 1, 2]] }, i % 3 ? '#2f8f55' : '#47a868', at(Math.cos(a) * r, 0, Math.sin(a) * r, 0, Math.PI / 2 - a, 0)]);
  }
  popup([...tree, ...hanging].map(([g, c, m = at(), cut]) => [g, c, times(at(0, 0, -.1), m), cut]), { gloss: .06 });

  // Bridge with two people
  const arch = t => [t * .42, .06 + (1 - t * t) * .13], bridge = [], WHITE = '#f58f9c';
  bridge.push([shape.grid((u, v) => { const [x, y] = arch(u * 2 - 1); return [x, y, (v - .5) * .26]; }, 14, 1), WHITE]);
  for (const z of [-.13, .13]) {
    const rail = h => Array.from({ length: 13 }, (_, i) => { const [x, y] = arch(i / 6 - 1); return [x, y + h, z]; });
    bridge.push([T(rail(.15), .011, 6), WHITE], [T(rail(.0), .015, 6), WHITE]);
    for (let i = 0; i <= 8; i++) { const [x, y] = arch(i / 4 - 1); bridge.push([T([[x, i % 8 ? y : 0, z], [x, y + .16, z]], .01, 5), WHITE]); }
    for (const s of [-1, 1]) bridge.push([shape.heart(.3, 20, 6), '#d3152f', at(s * .45, .07, z + .03, 0, 0, 0, .075)]);
  }
  const ink = '#4a1a1f', ball = shape.ball(12, 8), Y0 = .19;
  bridge.push([ball, ink, at(-.035, Y0 + .4, 0, 0, 0, 0, .042)], [ball, ink, at(.04, Y0 + .37, 0, 0, 0, 0, .04)], [ball, ink, at(.062, Y0 + .36, 0, 0, 0, .2, .035, .065, .03)],
    [shape.spin([[.02, Y0 + .36], [.055, Y0 + .32], [.045, Y0 + .18], [.04, Y0]], 10), ink, at(-.045, 0, 0)],
    [shape.spin([[.018, Y0 + .33], [.042, Y0 + .29], [.032, Y0 + .2], [.085, Y0]], 12), ink, at(.055, 0, 0)],
    [T([[-.07, Y0 + .3, .04], [0, Y0 + .24, .06], [.07, Y0 + .27, .04]], .014, 6), ink]);
  popup(bridge.map(([g, c, m = at()]) => [g, c, times(at(.84, 0, .52, 0, 0, 0, .95), m)]).map(([g, c, m]) => [{ ...g, p: g.p.map(q => place(m, q)) }, c, at(.0001), false]), { gloss: .08 });

  const bit = add([[flat, '#f2546d']], null, { gloss: .1 });   // paper hearts drifting from the tree
  for (let i = 0; i < 9; i++) {
    const a = i * 2.1, start = i / 9;
    bit(f => {
      const t = (start + f.time * .07) % 1, edge = clamp(Math.min(t, 1 - t) * 7) * clamp(f.open * 4 - 3);
      return at(Math.cos(a) * (.4 + t * .55), Y + 1.3 - t * 1.25, -.1 + Math.sin(a) * .5, f.time + i, a, f.time * .7, .045 * edge);
    });
  }
});
