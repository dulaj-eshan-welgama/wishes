// A white gift box. The lid lifts away and heart balloons, LOVE and bubbles rise out.
// The birthday box (birthday-gift.js) is the same box in other colours with round balloons and stars.
import { kit } from './kit';

export const giftBox = ({ ribbon: RIBBON, bow: [BOW, BOW2], shadow: SHADOW, party }) => kit.scene({ fit: [2.75, 3.5], sway: .16, tilt: () => .2, seconds: 3 }, ({ add, shape, at, times, pop, letter, bubbles, ease }) => {
  const RED = '#e0162f', TURN = .62, B = 1.12, H = .95, FLOOR = -1.42;
  const drop = f => (1 - ease(f.open * 1.6)) * .42;          // the closed box sits in the middle
  const turn = f => at(0, drop(f), 0, 0, TURN, 0);

  add([[shape.grid((u, v) => [u * 2 - 1, 0, v * 2 - 1], 6, 6), SHADOW]].map(([g, c]) => [{ p: g.p.map(([x, , z]) => [x, z, 0]), f: g.f }, c]),
    f => at(0, FLOOR - .01 + drop(f), 0, Math.PI / 2, 0, 0, 1.25), { kind: 2, gloss: .5 });

  const wall = shape.box(B, H, .04), mid = FLOOR + H / 2, side = [];
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), d = B / 2 - .02;
    side.push([wall, '#fff8f6', at(s * d, mid, c * d, 0, a)]);
    side.push([shape.box(.2, H, .012), RIBBON, at(s * (d + .026), mid, c * (d + .026), 0, a)]);
  }
  side.push([shape.box(B, .04, B), '#f3dfe0', at(0, FLOOR + .02, 0)]);
  add(side, turn, { gloss: .25 });

  const lid = [[shape.box(B + .1, .2, B + .1), '#fffaf8', at(0, .1, 0)],
    [shape.box(.2, .212, B + .115), RIBBON, at(0, .1, 0)], [shape.box(B + .115, .212, .2), RIBBON, at(0, .1, 0)]];
  for (let i = 0; i < 17; i++) {   // a full bow: three rings of loops
    const ring = i < 8 ? 0 : i < 14 ? 1 : 2, n = [8, 6, 3][ring], lift = [.3, .75, 1.2][ring];
    lid.push([shape.loop([.44, .4, .34][ring], .34, .19), i % 2 ? BOW : BOW2, times(at(0, .24, 0, 0, i / n * Math.PI * 2 + ring * .4, 0), at(0, 0, 0, 0, 0, lift))]);
  }
  add(lid, f => {
    const t = ease(f.open * 2.2), bob = f.calm ? 0 : Math.sin(f.time * 1.2) * .025 * t;
    return times(turn(f), at(.62 * t, FLOOR + H + t * 1.6 + bob, -.45 * t + Math.sin(t * Math.PI) * .2, .62 * t, 0, -.42 * t, 1 - .2 * t));
  }, { gloss: .5 });

  const rise = (x, y, z, s, lean, order, i) => f => {
    const t = pop(f.open, order, 1.1), bob = f.calm ? 0 : Math.sin(f.time * 1.1 + i * 2) * .025;
    return at(x * t, -.95 + (y + .95) * t + bob, z * t, 0, 0, lean, s * Math.min(1, t));
  };
  const string = (x, y) => shape.tube([[0, -.95, 0], [x, -1.6, 0], [0, y, 0]], .012, 5);
  if (party) return party({ add, shape, at, rise, string });
  const puffy = shape.heart(.5);
  add([[puffy, RED, at(), 'dots'], [string(.1, -2.4), '#ffdfe0']], rise(-.66, .82, -.25, .52, .16, .5, 0));
  add([[puffy, '#d9142e'], [string(-.1, -2.2), '#ffdfe0']], rise(.1, .5, .12, .5, -.1, .35, 1));
  add([[puffy, RED, at(), 'stripes']], rise(-.42, -.02, .1, .36, .2, .6, 2));
  [...'LOVE'].forEach((name, i) => add(letter(name, '#f0304a', .16), rise(-.45 + i * .31, -.3 + (i % 2) * .05, .3 - Math.abs(i - 1.5) * .12, .4, [.15, 0, -.05, -.15][i], .55 + i * .12, i + 3)));

  const tiny = add([[shape.heart(.4, 20, 8), '#c8102c']]);
  [[-1.12, .25, .2], [1.08, -.05, .1], [.75, -.2, .4], [-.95, -.15, .3]].forEach(([x, y, z], i) => tiny(rise(x, y, z, .085, .3 - i * .2, .7 + i * .08, i + 7)));
  bubbles([[-1.05, .55, .3, .09], [-.3, .3, .65, .11], [.5, .05, .6, .1], [1.05, .2, .2, .08], [-.15, 1.2, .1, .08], [.42, -.15, .7, .08]], .6);
});

export default giftBox({ ribbon: '#cf1330', bow: ['#d3152f', '#b80f28'], shadow: '#7a0c26' });
