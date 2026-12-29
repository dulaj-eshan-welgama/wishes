// A small owl in a graduation cap, holding its certificate. It opens its eyes and spreads its wings.
import { kit } from './kit';

export default kit.scene({ fit: [3.15, 3.1], sway: .3, tilt: () => .08, seconds: 2.6 }, ({ add, shape, at, times, pop, ease, clamp, TAU }) => {
  const BROWN = '#9a6238', DARK = '#6f4224', CREAM = '#ffeccb', BEAK = '#f5a623', CLOTH = '#1b2036', GOLD = '#f2b632', FLOOR = -1.2;
  const ball = shape.ball(24, 16), little = shape.ball(12, 8), T = shape.tube;
  const disc = shape.grid((u, v) => [u * 2 - 1, v * 2 - 1, 0], 6, 6);
  add([[disc, '#07140f']], () => at(0, FLOOR - .02, 0, Math.PI / 2, 0, 0, 1.05, .8), { kind: 2, gloss: .45 });

  const bob = f => (f.calm ? 0 : Math.sin(f.time * 1.8) * .015) + (f.burst < .9 ? Math.abs(Math.sin(f.burst / .9 * TAU)) * .16 : 0);
  const body = f => at(0, -.38 + bob(f), 0, 0, 0, f.calm ? 0 : Math.sin(f.time * .9) * .025);

  const trunk = [[ball, BROWN, at(0, 0, 0, 0, 0, 0, .7, .78, .6)], [ball, CREAM, at(0, -.08, .14, 0, 0, 0, .52, .62, .5)]];
  // Rows of chest feathers
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r % 2; i++) {
    const x = (i - (4 - r % 2) / 2) * .17, y = .14 - r * .15, z = .14 + .5 * Math.sqrt(Math.max(0, 1 - (x / .52) ** 2 - ((y + .08) / .62) ** 2));
    trunk.push([T([[x - .04, y + .02, z], [x, y - .03, z + .015], [x + .04, y + .02, z]], .011, 5), '#d79a5e']);
  }
  for (const s of [1, -1]) for (const k of [-1, 0, 1]) trunk.push([little, BEAK, at(s * .24 + k * .075, -.76, .3, .2, 0, 0, .05, .05, .12)]);
  add(trunk, body, { gloss: .18 });

  const head = [[ball, BROWN, at(0, 0, 0, 0, 0, 0, .66, .54, .56)], [shape.spin([[.07, .03], [.055, -.05], [.005, -.17]], 12), BEAK, at(0, -.07, .57, -.25)]];
  for (const s of [1, -1]) {
    head.push([ball, CREAM, at(s * .245, .02, .27, 0, s * .28, 0, .3, .31, .285)]);
    head.push([shape.spin([[.15, 0], [.1, .14], [.005, .3]], 12), DARK, at(s * .5, .24, .05, 0, 0, -s * .75)]);
  }
  add(head, f => times(body(f), at(0, .86, .04, 0, 0, f.calm ? 0 : Math.sin(f.time * .7) * .06)), { gloss: .18 });
  const onHead = (f, m) => times(times(body(f), at(0, .86, .04, 0, 0, f.calm ? 0 : Math.sin(f.time * .7) * .06)), m);

  // Eyes: closed lines first, then round and open, with a blink now and then
  const eye = [[ball, '#ffffff', at(0, 0, 0, 0, 0, 0, .165, .165, .06)], [ball, GOLD, at(0, 0, .035, 0, 0, 0, .125, .125, .045)], [ball, '#1c1210', at(0, 0, .06, 0, 0, 0, .082, .082, .034)], [little, '#ffffff', at(-.03, .035, .09, 0, 0, 0, .024)]];
  const shut = [[T([[-.11, .02, 0], [-.05, -.035, .012], [.05, -.035, .012], [.11, .02, 0]], .014, 6), '#3b2213']];
  const wide = f => { const wink = f.calm ? 1 : clamp(Math.abs((f.time % 3.6) - 1.8) * 14); return ease(f.open * 3) * wink; };
  for (const s of [1, -1]) {
    add(eye, f => { const k = wide(f); return k > .12 ? onHead(f, at(s * .24, .03, .5, 0, s * .2, 0, 1, k, 1)) : null; }, { gloss: .9 });
    add(shut, f => wide(f) > .12 ? null : onHead(f, at(s * .24, .01, .54, 0, s * .2, 0)), { gloss: .1 });
  }

  // Wings: three layers of feathers, hinged at the shoulder
  const wing = [[ball, DARK, at(0, -.32, 0, 0, 0, 0, .17, .42, .3)]];
  for (let i = 0; i < 4; i++) wing.push([ball, i % 2 ? BROWN : '#82502c', at(.03, -.44 - i * .045, .19 - i * .13, 0, 0, 0, .13, .32, .1)]);
  for (const s of [1, -1]) add(wing, f => {
    const t = ease(f.open * 1.7), flap = f.calm ? 0 : Math.sin(f.time * 9) * .22 * Math.max(0, Math.sin(clamp(f.open) * Math.PI)) + (f.burst < .9 ? Math.sin(f.burst * 22) * .3 : 0) + Math.sin(f.time * 1.8) * .04;
    return times(body(f), at(s * .6, .36, .02, 0, s < 0 ? Math.PI : 0, s * 0 + .16 + (1.35 + flap) * t));
  }, { gloss: .18 });

  // Cap
  const cap = [[shape.spin([[.5, -.2], [.5, -.06], [.46, .04], [0, .06]], 30), CLOTH], [shape.box(1.24, .05, 1.24), CLOTH, at(0, .08, 0)], [little, GOLD, at(0, .12, 0, 0, 0, 0, .06, .035, .06)]];
  for (const [x, z, w, d] of [[0, .612, 1.24, .02], [0, -.612, 1.24, .02], [.612, 0, .02, 1.24], [-.612, 0, .02, 1.24]]) cap.push([shape.box(w, .055, d), '#33406b', at(x, .081, z)]);
  cap.push([T([[0, .125, 0], [.3, .12, .3], [.61, .11, .61], [.64, -.05, .64], [.64, -.28, .64]], .016, 6), GOLD], [shape.spin([[.03, 0], [.045, -.06], [.075, -.28]], 12), GOLD, at(.64, -.26, .64)]);
  add(cap, f => { const t = clamp(f.open * 1.8), up = Math.sin(t * Math.PI) * .45; return onHead(f, at(0, .43 + up, -.02, .1, .72 + up * .6, -.06 + up * .3, .86)); }, { gloss: .3 });

  // Certificate, held in front once the wings are open
  const roll = [[T([[-.42, 0, 0], [.42, 0, 0]], .085, 14), '#fff6e0'], [T(Array.from({ length: 16 }, (_, i) => [0, Math.cos(i / 16 * TAU) * .092, Math.sin(i / 16 * TAU) * .092]), .022, 6, true), '#b3203c'], [little, '#b3203c', at(0, .01, .11, 0, 0, 0, .04)]];
  for (const s of [1, -1]) roll.push([shape.loop(.16, .2, .09), '#b3203c', at(0, .01, .1, 0, s < 0 ? Math.PI : 0, .3)]);
  for (const s of [1, -1]) roll.push([T(Array.from({ length: 20 }, (_, i) => { const a = i / 19 * TAU * 1.8, r = .012 + i / 19 * .06; return [s * .505, Math.cos(a) * r, Math.sin(a) * r]; }), .005, 4), '#c9b48a']);
  add(roll, f => times(body(f), at(0, -.6, .62, .1, 0, .12)), { gloss: .2 });

  const star = shape.grid((u, v) => { const a = u * TAU, r = v * (Math.round(u * 10) % 2 ? .42 : 1); return [Math.sin(a) * r, Math.cos(a) * r, (1 - v) * .3]; }, 10, 1), one = add([[star, GOLD]]);
  for (let i = 0; i < 11; i++) {
    const a = -.35 + i / 10 * (Math.PI + .7), r = 1.24 + (i % 2) * .16;
    one(f => at(Math.cos(a) * r, .1 + Math.sin(a) * r * .95 + (f.calm ? 0 : Math.sin(f.time + i * 2) * .04), -.3, 0, Math.sin(f.time * .8 + i) * .6, i, (.055 + (i % 3) * .022) * pop(f.open, .3 + i * .06)));
  }

  // Shut, it sits larger and in the middle of the frame.
  return f => { const w = 1 - ease(f.open * 1.6), k = 1 + w * 0.14; f.scale[0] *= k; f.scale[1] *= k; f.centre[1] += (0.0 + w * -0.02) * f.scale[1]; };
});
