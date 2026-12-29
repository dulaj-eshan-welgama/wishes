// The gift box in birthday colours: round balloons, stars and confetti rise out of it.
import { giftBox } from './gift-box';

export default giftBox({
  ribbon: '#1f86cf', bow: ['#2b98e4', '#1a72b5'], shadow: '#6b4a10',
  party({ add, shape, at, rise, string }) {
    const TAU = Math.PI * 2;
    const balloon = shape.grid((u, v) => { const a = v * Math.PI, y = Math.cos(a), r = Math.sin(a); return [r * Math.cos(u * TAU), y * 1.15, r * Math.sin(u * TAU)]; }, 24, 16);
    const star = shape.grid((u, v) => { const a = u * TAU, r = Math.sin(v * Math.PI) * (.5 + .5 * Math.abs(1 - (u * 5 % 1) * 2) ** 1.15); return [Math.sin(a) * r, Math.cos(a) * r, Math.cos(v * Math.PI) * .34]; }, 40, 10);
    [['#ef3f56', 'dots', -.68, .78, -.25, .44, .18, .5, [.1, -2.6]], ['#ffc02b', 'plain', .08, .92, -.2, .46, -.06, .3, [-.1, -3]], ['#35b288', 'plain', .7, .42, -.1, .4, -.22, .55, [.1, -2.8]], ['#ff7f45', 'stripes', -.35, .08, .15, .33, .16, .62, [-.05, -2.4]]]
      .forEach(([colour, pattern, x, y, z, s, lean, order, line], i) => add([[balloon, colour, at(), pattern], [string(line[0], line[1]), '#ffffff']], rise(x, y, z, s, lean, order, i)));
    [['#ffd23c', .22, -.02, .45, .25, -.2], ['#ef3f56', .92, 1.02, -.3, .15, .3], ['#ffd23c', -1.12, .28, .1, .16, .4], ['#2b98e4', -.32, 1.42, -.3, .13, .1], ['#2b98e4', .62, -.18, .5, .15, .5], ['#35b288', -.8, -.3, .4, .13, -.4], ['#ffd23c', 1.12, .02, .1, .13, 0]]
      .forEach(([colour, x, y, z, s, lean], i) => add([[star, colour]], rise(x, y, z, s, lean, .5 + i * .07, i + 5)));
    const flake = shape.grid((u, v) => [(u - .5) * .9, (v - .5) * .5, 0], 1, 1), bits = ['#ef3f56', '#ffc02b', '#35b288', '#2b98e4'].map(c => add([[flake, c]], null, { gloss: .2 }));
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = .35 + (i % 7) * .14;
      bits[i % 4](rise(Math.cos(a) * r, .45 + Math.sin(a) * r * .95, .35 - (i % 5) * .2, .075, a, .45 + (i % 9) * .06, i));
    }
  }
});
