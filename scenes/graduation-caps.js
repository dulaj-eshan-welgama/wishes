// A graduation cap. When it opens, a crowd of caps is thrown into the air behind it.
import { kit } from './kit';

export default kit.scene({ fit: [2.9, 3.15], sway: .34, tilt: () => .3, seconds: 3 }, ({ add, shape, at, times, pop, ease, clamp, random, TAU }, { small }) => {
  const CLOTH = '#1b2036', TRIM = '#2a3152', GOLD = '#f2b632', DEEP = '#d1901a', rnd = random(12);
  const T = shape.tube, ball = shape.ball(12, 8);

  // The part that sits on the head, and the square board
  const cap = (cloth, trim, fine) => [
    [shape.spin([[.44, -.42], [.47, -.4], [.46, -.2], [.42, -.02], [0, 0]], fine ? 36 : 14), cloth],
    [T(Array.from({ length: fine ? 32 : 12 }, (_, i) => { const a = i / (fine ? 32 : 12) * TAU; return [Math.cos(a) * .47, -.4, Math.sin(a) * .47]; }), .022, 6, true), trim],
    [shape.box(1.36, .045, 1.36), cloth, at(0, .02, 0)],
    [ball, GOLD, at(0, .055, 0, 0, 0, 0, .06, .035, .06)]];
  const main = cap(CLOTH, GOLD, true);
  for (const [x, z, w, d] of [[0, .672, 1.36, .02], [0, -.672, 1.36, .02], [.672, 0, .02, 1.36], [-.672, 0, .02, 1.36]]) main.push([shape.box(w, .05, d), TRIM, at(x, .021, z)]);
  main.push([T([[0, .065, 0], [.3, .06, .3], [.62, .055, .62], [.69, .03, .69]], .014, 6), GOLD]);

  // The hero cap waits, then hops up and settles.
  const hero = f => {
    const t = clamp(f.open * 1.5), hop = Math.sin(t * Math.PI) * .5, bob = f.calm ? 0 : Math.sin(f.time * 1.2) * .03;
    const b = f.burst < 1.2 ? f.burst / 1.2 : 0;                  // a tap throws it again
    return at(0, -.22 - .22 * ease(t) + hop + bob + Math.sin(b * Math.PI) * .7, .25, .12, .5 + ease(t) * TAU + ease(b) * TAU, -.1, 1.02 - .1 * ease(t));
  };
  add(main, hero, { gloss: .3 });

  // Tassel, hanging from the corner of the board
  const tassel = [[ball, DEEP, at(0, -.3, 0, 0, 0, 0, .05)], [T([[0, 0, 0], [0, -.3, 0]], .014, 6), GOLD], [T([[-.045, -.36, 0], [.045, -.36, 0]], .02, 6), DEEP]];
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = .03 + (i % 2) * .018; tassel.push([T([[Math.cos(a) * r, -.31, Math.sin(a) * r], [Math.cos(a) * r * 1.35, -.66 - (i % 3) * .012, Math.sin(a) * r * 1.35]], .013, 5), i % 3 ? GOLD : DEEP]); }
  add(tassel, f => {
    const swing = f.calm ? 0 : Math.sin(f.time * 2) * .13 + Math.sin(clamp(f.open * 1.5) * Math.PI * 4) * .35 * (1 - f.open);
    return times(hero(f), at(.69, .03, .69, swing, 0, .1 + swing));
  }, { gloss: .35 });

  // The other caps
  const crowd = [[CLOTH, GOLD], ['#7c1f35', GOLD], ['#1f4f86', '#ffffff']].map(([c, t]) => add(cap(c, t, false), null, { gloss: .3 }));
  [[-.95, .55, -.6, .34], [.92, .7, -.55, .36], [-.42, 1.08, -.8, .3], [.38, 1.18, -.9, .27], [-1.14, -.14, -.5, .26], [1.16, .02, -.6, .27], [0, .74, -1.1, .25], [-.76, 1.28, -1.1, .22], [.8, 1.3, -1.2, .22]].forEach(([x, y, z, s], i) => {
    const spin = i % 2 ? 1 : -1;
    crowd[i % 3](f => {
      const t = clamp(f.open * 1.7 - i * .06), k = ease(t);
      if (!t) return null;
      const bob = f.calm ? 0 : Math.sin(f.time * .9 + i * 2) * .06;
      return at(x * k, -1.3 + (y + 1.3) * k + Math.sin(t * Math.PI) * .35 + bob, z, .45 + Math.sin(i * 3) * .5 + (1 - k) * 3, i * 1.3 + (f.calm ? 0 : f.time * .25 * spin), spin * .45 + (1 - k) * 2, s * Math.min(1, t * 3));
    });
  });

  // Stars and paper falling
  const star = shape.grid((u, v) => { const a = u * TAU, r = v * (Math.round(u * 10) % 2 ? .42 : 1); return [Math.sin(a) * r, Math.cos(a) * r, (1 - v) * .25]; }, 10, 1);
  const flake = shape.grid((u, v) => [(u - .5) * .075, (v - .5) * .04, 0], 1, 1);
  const bits = [add([[star, GOLD, at(0, 0, 0, 0, 0, 0, .045)]]), add([[flake, '#ffffff']], null, { gloss: .1 }), add([[flake, GOLD]]), add([[flake, '#e0566c']], null, { gloss: .2 })];
  for (let i = 0; i < (small ? 22 : 48); i++) {
    const x = rnd() * 2.9 - 1.45, start = rnd(), speed = .05 + rnd() * .05, z = rnd() * 1.4 - .9, a = rnd() * TAU;
    bits[i % 4](f => {
      const t = (start + f.time * speed) % 1, edge = Math.min(1, t * 8, (1 - t) * 8);
      return at(x + Math.sin(f.time + a) * .06, 1.5 - t * 3, z, f.time * 1.6 + a, a, f.time + a, clamp(f.open * 3 - 1.4) * edge);
    });
  }

  // Shut, it sits larger and in the middle of the frame.
  return f => { const w = 1 - ease(f.open * 1.6), k = 1 + w * 0.1; f.scale[0] *= k; f.scale[1] *= k; f.centre[1] += (0.06 + w * 0.1) * f.scale[1]; };
});
