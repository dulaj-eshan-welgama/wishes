// Two people walk towards each other and share a bouquet, inside a heart made of dots.
import { kit } from './kit';

export default kit.scene({ fit: [2.7, 2.75], sway: .22, tilt: () => .06, seconds: 2.8 }, ({ add, shape, at, times, pop, ease, random, clamp }, { small }) => {
  const SKIN = '#d99a73', SKIN2 = '#c98a63', HAIR = '#2b1512', DRESS = '#e2263f', SUIT = '#3a2b3f', GROUND = -1.2;
  const ball = shape.ball(18, 12), T = shape.tube;
  const arc = (x, y, z, w, h) => Array.from({ length: 7 }, (_, i) => { const t = i / 3 - 1; return [x + t * w, y + (1 - t * t) * h, z - t * t * .012]; });

  const face = (y, skin, r) => [[ball, skin, at(0, y, 0, 0, 0, 0, r, r * 1.02, r * .95)],
    [ball, skin, at(0, y - .035, r * .95, 0, 0, 0, .028, .024, .028)],
    [ball, '#ef7f78', at(-.125, y - .065, r * .76, 0, -.55, 0, .042, .03, .012)], [ball, '#ef7f78', at(.125, y - .065, r * .76, 0, .55, 0, .042, .03, .012)],
    [T(arc(0, y - .085, r * .9, .055, -.035), .0085, 6), '#8c2433']];

  // Her
  const her = [...face(.36, SKIN, .235),
    [T(arc(-.085, .385, .222, .036, .028), .009, 6), HAIR], [T(arc(.085, .385, .222, .036, .028), .009, 6), HAIR],
    [ball, HAIR, at(0, .43, -.065, 0, 0, 0, .262, .25, .24)],
    [ball, HAIR, at(-.1, .54, .1, .5, 0, .55, .16, .075, .12)], [ball, HAIR, at(.12, .54, .09, .5, 0, -.6, .14, .07, .12)],
    [shape.spin([[.055, .2], [.055, .08]], 10), SKIN],
    [shape.spin([[.05, .13], [.13, .09], [.15, -.02], [.115, -.2], [.12, -.24]], 18), DRESS, at(0, 0, 0, 0, 0, 0, 1, 1, .8)],
    [shape.spin([[.115, -.2], [.2, -.32], [.31, -.52], [.4, -.74]], 48, (u, v) => 1 + .07 * v * Math.sin(u * 8 * Math.PI * 2)), DRESS, at(), 'plain'],
    [T([[-.14, .06, 0], [-.19, -.08, .13], [-.08, -.06, .33]], .036, 8), SKIN], [T([[.14, .06, 0], [.19, -.08, .13], [.08, -.06, .33]], .036, 8), SKIN],
    [ball, DRESS, at(-.145, .055, .01, 0, 0, 0, .062)], [ball, DRESS, at(.145, .055, .01, 0, 0, 0, .062)]];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.02 + i / 8 * .96), x = Math.cos(a) * .2, z = Math.sin(a) * .17 - .03;
    const lock = Array.from({ length: 12 }, (_, k) => { const t = k / 11; return [x * (1 + t * .35) + Math.sin(t * 9 + i) * .03 * t, .47 - t * (.62 + (i % 3) * .07), z * (1 + t * .3) + Math.cos(t * 8 + i) * .025 * t]; });
    her.push([T(lock, t => .072 * (1 - t * .75), 7), i % 3 ? HAIR : '#3a1d17']);
  }
  for (const s of [-1, 1]) her.push([T([[s * .075, -.6, 0], [s * .07, GROUND + .06, 0]], .036, 8), SKIN], [ball, '#b80f28', at(s * .07, GROUND + .035, .04, 0, 0, 0, .046, .036, .095)]);

  // Him
  const him = [...face(.52, SKIN2, .225),
    [ball, '#26130f', at(-.082, .545, .197, 0, 0, 0, .019, .026, .012)], [ball, '#26130f', at(.082, .545, .197, 0, 0, 0, .019, .026, .012)],
    [T(arc(-.085, .605, .19, .042, .012), .011, 6), HAIR], [T(arc(.085, .605, .19, .042, .012), .011, 6), HAIR],
    [ball, SKIN2, at(-.222, .51, 0, 0, 0, 0, .03, .048, .03)], [ball, SKIN2, at(.222, .51, 0, 0, 0, 0, .03, .048, .03)],
    [ball, HAIR, at(0, .6, -.05, 0, 0, 0, .238, .215, .222)],
    [ball, HAIR, at(-.03, .745, .1, .35, 0, .2, .19, .075, .11)], [ball, HAIR, at(.1, .77, .09, .3, 0, .45, .13, .065, .1)], [ball, HAIR, at(-.14, .7, .1, .4, 0, .8, .09, .055, .08)],
    [shape.spin([[.06, .36], [.06, .22]], 10), SKIN2],
    [shape.spin([[.06, .28], [.17, .24], [.2, .12], [.17, -.1], [.185, -.4]], 20), SUIT, at(0, 0, 0, 0, 0, 0, 1, 1, .72)],
    [ball, '#fff6f2', at(0, .16, .072, -.12, 0, 0, .07, .13, .08)], [ball, '#c8102c', at(0, .13, .125, -.1, 0, 0, .02, .09, .03)],
    [T([[-.19, .19, 0], [-.24, .02, .12], [-.09, -.03, .31]], .05, 8), SUIT], [T([[.19, .19, 0], [.24, .02, .12], [.09, -.03, .31]], .05, 8), SUIT],
    [ball, SKIN2, at(-.07, -.03, .34, 0, 0, 0, .042)], [ball, SKIN2, at(.07, -.03, .34, 0, 0, 0, .042)]];
  for (const s of [-1, 1]) him.push([T([[s * .085, -.38, 0], [s * .08, GROUND + .07, 0]], t => .082 - t * .022, 10), '#33263a'], [ball, '#1f1214', at(s * .08, GROUND + .04, .05, 0, 0, 0, .06, .042, .115)]);

  const walk = (side, f) => {
    const t = ease(f.open * 1.5), hop = f.calm ? 0 : Math.abs(Math.sin(t * Math.PI * 3)) * .05 * (t < 1 ? 1 : 0), breathe = f.calm ? 0 : Math.sin(f.time * 1.6 + side) * .012;
    return at(side * (.85 - .5 * t), hop, 0, 0, side * (-.3 - .5 * t), breathe * 1.5);
  };
  add(her, f => walk(-1, f), { gloss: .22 });
  add(him, f => walk(1, f), { gloss: .22 });

  // Bouquet: in the middle once they meet
  const roses = [], rnd = random(3), stem = '#3f7a3c';
  [[0, .02, .13], [.12, 0, .07], [-.12, 0, .07], [.07, .1, .05], [-.07, .1, .05], [0, .13, -.02], [.13, .06, -.04], [-.13, .06, -.04], [.06, -.06, .13], [-.07, -.06, .13]].forEach(([x, y, z], i) =>
    roses.push([ball, ['#d3142f', '#ff8fa3', '#fff0ea', '#e8304a'][i % 4], times(at(x, y + .06, z, -.35, x * 3, 0, .083), at()), 'rose']));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; roses.push([ball, stem, at(Math.cos(a) * .17, -.02, Math.sin(a) * .12 + .02, .3, -a, .5, .08, .02, .04)]); }
  roses.push([shape.spin([[.15, 0], [.03, -.24], [.07, -.34]], 14), '#fff1ee', at(0, 0, .02)]);
  add(roses, f => { const t = ease(f.open * 1.5); return times(walk(1, f), at(0, .06, .38 - .06 * t, .1, 0, 0, .95 + .12 * t)); }, { gloss: .25 });

  // Heart of dots behind them
  const dots = [[], []], dot = shape.ball(6, 4);
  for (let i = 0; i < (small ? 200 : 380); i++) {
    const [x, y] = shape.onHeart(rnd), k = 1.27 * (1.02 - Math.pow(rnd(), 2.2) * .4), s = .008 + Math.pow(rnd(), 3) * .035;
    dots[i % 2].push([dot, ['#ffe9e6', '#b3123a', '#ffb3bb'][i % 3], at(x * k, y * k - .02, -.55 + rnd() * .1, 0, 0, 0, s, s, s * .5)]);
  }
  dots.forEach((d, i) => add(d, f => { const t = .55 + .45 * pop(f.open, i * .4); return at(0, 0, 0, 0, 0, (1 - Math.min(1, t)) * (i ? 1 : -1), t * (1 + (f.calm ? 0 : Math.sin(f.time * 1.3 + i) * .012))); }, { gloss: .15 }));

  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6), shadow = add([[disc, '#5a0a24']], null, { kind: 2, gloss: .5 });
  for (const side of [-1, 1]) shadow(f => at(walk(side, f)[12], GROUND - .01, 0, Math.PI / 2, 0, 0, side < 0 ? .45 : .34));

  const heart = add([[shape.heart(.45, 22, 8), '#d3142f']]), rose = add([[ball, '#ee4560', at(0, 0, 0, 0, 0, 0, .09), 'rose'], [ball, stem, at(.09, -.07, 0, 0, 0, -.5, .06, .015, .03)]], null, { gloss: .3 });
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, x = Math.cos(a) * (1.02 + (i % 3) * .12), start = i / 12, s = .04 + (i % 4) * .014;
    (i % 5 === 4 ? rose : heart)(f => {
      const t = (start + f.time * .045) % 1, edge = clamp(Math.min(t, 1 - t) * 8);
      return at(x + Math.sin(f.time * .7 + i) * .05, -1.3 + t * 2.6, .2 - (i % 3) * .3, 0, f.time * .8 + i, Math.sin(i) * .4, (i % 5 === 4 ? 1 : s) * edge * f.open);
    });
  }
});
