// Small helpers for the 2D pictures. Everything is drawn in code, so a colour or a flower is easy to change.
export const f = n => String(Math.round(n * 10) / 10);
export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more && ' ' + more}/>`;
export const line = (d, stroke, width, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more && ' ' + more}/>`;
export const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${more && ' ' + more}/>`;
export const dot = (x, y, r, fill, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${more && ' ' + more}/>`;
export const put = (x, y, turn, size, inner, more = '') => `<g transform="translate(${f(x)} ${f(y)})${turn ? ` rotate(${f(turn)})` : ''}${size !== 1 ? ` scale(${Array.isArray(size) ? size.join(' ') : f(size * 10) / 10})` : ''}"${more && ' ' + more}>${inner}</g>`;
export const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const full = c => (c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c);
export const mix = (x, y, t, a = full(x), b = full(y)) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// ---- Plants. Each is drawn around 0,0 and points up. ----
export const leaf = (long, wide, colour, vein = mix(colour, '#ffffff', .28)) =>
  path(`M0 0C${f(-wide)} ${f(-long * .3)} ${f(-wide * .8)} ${f(-long * .75)} 0 ${f(-long)}C${f(wide * .8)} ${f(-long * .75)} ${f(wide)} ${f(-long * .3)} 0 0Z`, colour)
  + path(`M0 0C${f(wide)} ${f(-long * .3)} ${f(wide * .8)} ${f(-long * .75)} 0 ${f(-long)}Z`, mix(colour, '#000000', .1))
  + line(`M0 0V${f(-long * .86)}` + [.25, .42, .59].map(t => `M0 ${f(-long * t)}L${f(-wide * .5)} ${f(-long * (t + .14))}M0 ${f(-long * t)}L${f(wide * .5)} ${f(-long * (t + .14))}`).join(''), vein, f(Math.max(1, wide * .07)));

export const sprig = (long, pairs, colour, size = 14) => {
  let s = line(`M0 0Q${f(long * .06)} ${f(-long * .5)} 0 ${f(-long)}`, colour, 2.4);
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + .4), x = long * .12 * t * (1 - t), k = size * (1.15 - t * .5);
    for (const side of [-1, 1]) s += put(x, -long * t, side * 52, 1, path(`M0 0C${f(-k * .5)} ${f(-k * .5)} ${f(-k * .35)} ${f(-k * 1.3)} 0 ${f(-k * 1.6)}C${f(k * .35)} ${f(-k * 1.3)} ${f(k * .5)} ${f(-k * .5)} 0 0Z`, side < 0 ? colour : mix(colour, '#ffffff', .14)));
  }
  return s + put(0, -long, 0, 1, path(`M0 4C${f(-size * .4)} ${f(-size * .4)} ${f(-size * .3)} ${f(-size)} 0 ${f(-size * 1.3)}C${f(size * .3)} ${f(-size)} ${f(size * .4)} ${f(-size * .4)} 0 4Z`, colour));
};

export const berries = (long, colour, stem) => [[-26, .8], [0, 1], [24, .86], [-46, .6], [44, .64]]
  .map(([a, k]) => put(0, 0, a, 1, line(`M0 0V${f(-long * k)}`, stem, 2) + dot(0, -long * k, long * .1, colour) + dot(-long * .03, -long * k - long * .03, long * .03, mix(colour, '#ffffff', .6)))).join('');

// A full flower with rows of round petals.
export function rose(r, colour, heart = mix(colour, '#5a1408', .55)) {
  let s = '';
  for (const [k, n, tone, turn] of [[1, 8, .16, 0], [.8, 7, 0, 24], [.58, 6, -.14, 8], [.36, 5, -.3, 30]]) {
    const c = tone > 0 ? mix(colour, '#ffffff', tone) : mix(colour, heart, -tone * 1.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 360 + turn, w = r * k * (2.5 / n + .2);
      s += put(0, 0, a, 1, path(`M0 0C${f(-w)} ${f(-r * k * .35)} ${f(-w)} ${f(-r * k)} 0 ${f(-r * k)}C${f(w)} ${f(-r * k)} ${f(w)} ${f(-r * k * .35)} 0 0Z`, c, `stroke="${mix(c, heart, .32)}" stroke-width="${f(r * .025)}"`));
    }
  }
  return s + dot(0, 0, r * .13, heart) + [0, 72, 144, 216, 288].map(a => put(0, 0, a, 1, dot(0, -r * .17, r * .035, '#ffd98a'))).join('');
}
// Five plain petals: jasmine, araliya and small filler flowers.
export const star = (r, colour, core = '#f3b13c', petals = 5) => Array.from({ length: petals }, (_, i) =>
  put(0, 0, i * 360 / petals, 1, path(`M0 0C${f(-r * .5)} ${f(-r * .4)} ${f(-r * .42)} ${f(-r)} 0 ${f(-r)}C${f(r * .42)} ${f(-r)} ${f(r * .5)} ${f(-r * .4)} 0 0Z`, i % 2 ? mix(colour, '#b9a58c', .1) : colour))).join('') + dot(0, 0, r * .22, core);

export const heart = (r, colour) => path(`M0 ${f(r * .9)}C${f(-r * 1.5)} ${f(-r * .1)} ${f(-r * .9)} ${f(-r * 1.1)} 0 ${f(-r * .35)}C${f(r * .9)} ${f(-r * 1.1)} ${f(r * 1.5)} ${f(-r * .1)} 0 ${f(r * .9)}Z`, colour);

// ---- People ----
const HAIR = '#2a1a17';
// A face looking at us, 120 wide. look moves the eyes and the nose a little to one side.
export function face({ skin, man = false, shut = false, look = 0, brow = HAIR, lips = man ? '#a34a3c' : '#b8243c', beard = '', smile = false }) {
  const dark = mix(skin, '#6b2a12', .34), L = look;
  let s = oval(-57, 6, 10, 15, dark) + oval(57, 6, 10, 15, dark);
  s += path('M-57 -30C-60 28 -44 60 -18 77C-8 83 8 83 18 77C44 60 60 28 57 -30C54 -88 -54 -88 -57 -30Z', skin);
  s += path('M57 -30C60 28 44 60 18 77C10 82 2 82 -4 81C26 66 40 34 38 -6C37 -34 30 -58 22 -72C46 -66 56 -50 57 -30Z', dark, 'opacity=".28"');
  if (beard) s += path(`M-57 -8C-57 40 -43 67 -18 84C-8 90 8 90 18 84C43 67 57 40 57 -8C52 12 46 26 34 31C22 35 10 33 ${L} 36C-10 33 -22 35 -34 31C-46 26 -52 12 -57 -8Z`, beard);
  s += oval(-34 + L, 31, 12, 8, '#e0533f', `opacity="${man ? .16 : .3}"`) + oval(34 + L, 31, 12, 8, '#e0533f', `opacity="${man ? .16 : .3}"`);
  for (const side of [-1, 1]) {
    const x = side * 24 + L, flick = side * 13;
    s += shut
      ? line(`M${x - 11} 6Q${x} 16 ${x + 11} 6`, brow, 3) + (man ? '' : line(`M${x + flick * .85} 6l${side * 5} 3M${x + flick * .55} 10l${side * 4} 5`, brow, 2.2))
      : oval(x, 8, 10.5, 9.5, '#fffaf4') + dot(x + L * .45, 8, 7.4, '#3a2116') + dot(x + L * .45, 8, 3.8, '#120907') + dot(x + L * .45 + 2.4, 5, 2.3, '#fff')
        + line(`M${x - 12} 4Q${x} -7 ${x + 12} 4`, brow, man ? 2.8 : 3.6) + (man ? '' : line(`M${x + flick * .9} 3l${side * 6} -5`, brow, 2.8));
    s += line(`M${x - 13 * side} ${man ? -13 : -14}Q${x + 2 * side} ${man ? -21 : -22} ${x + 14 * side} -12`, brow, man ? 5 : 3);
  }
  s += line(`M${L * 1.4 + 1} 12C${L * 1.6 + 6} 22 ${L * 1.6 + 6} 28 ${L * 1.4 - 3} 29`, dark, 2.6);
  s += smile
    ? path(`M${L - 17} 45Q${L} 50 ${L + 17} 45Q${L + 12} 63 ${L} 63Q${L - 12} 63 ${L - 17} 45Z`, '#7a1f22') + path(`M${L - 15} 46.500Q${L} 51 ${L + 15} 46.500Q${L + 13} 53 ${L} 54Q${L - 13} 53 ${L - 15} 46.500Z`, '#fff')
    : man ? line(`M${L - 14} 48Q${L} 57 ${L + 14} 48`, lips, 4.2)
      : path(`M${L - 17} 44Q${L - 7} 44 ${L} 47Q${L + 7} 44 ${L + 17} 44Q${L + 9} 61 ${L} 61Q${L - 9} 61 ${L - 17} 44Z`, lips) + path(`M${L - 13} 47Q${L} 51 ${L + 13} 47Q${L + 8} 54 ${L} 54Q${L - 8} 54 ${L - 13} 47Z`, '#fff');
  return s;
}
export const shortHair = (c = HAIR) => path('M-60 0C-74 -58 -56 -112 -4 -116C52 -122 78 -70 60 0C59 -20 56 -38 48 -50C30 -42 6 -46 -14 -62C-26 -50 -46 -46 -54 -28C-57 -18 -58 -8 -60 0Z', c)
  + line('M-34 -72C-22 -92 6 -104 30 -98M-20 -66C-4 -84 20 -90 44 -78M10 -58C24 -66 40 -66 50 -56', mix(c, '#ffffff', .16), 3);
// Hair parted in the middle and drawn back.
export const partedHair = (c = HAIR, part = 0) => path(`M${part} -86C-44 -92 -72 -56 -61 6C-55 -20 -40 -46 ${part} -64Z`, c) + path(`M${part} -86C44 -92 72 -56 61 6C55 -20 40 -46 ${part} -64Z`, c)
  + line(`M${part - 6} -78C-34 -74 -50 -54 -56 -28M${part + 6} -78C34 -74 50 -54 56 -28`, mix(c, '#ffffff', .16), 2.4);

// Shapes that repeat are written once and then reused, which keeps the files small.
export function shapes() {
  const made = new Map();
  const use = shape => { if (!made.has(shape)) made.set(shape, 's' + made.size); return `<use href="#${made.get(shape)}"/>`; };
  return { use, defs: () => [...made].map(([shape, id]) => `<g id="${id}">${shape}</g>`).join('') };
}

// top cuts empty space above the picture. side adds room on both sides.
export const svg = (w, h, body, defs = '', style = '', top = 0, side = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-side} ${top} ${w + side * 2} ${h - top}" width="${w + side * 2}" height="${h - top}">${style && `<style>${style}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>`}${defs && `<defs>${defs}</defs>`}${body}</svg>\n`;
