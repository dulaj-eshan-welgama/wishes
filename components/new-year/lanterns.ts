// The "Lantern sky" design: hundreds of paper lanterns that rise at every distance, over blurred lights far below.
// art/lanterns.py renders the lanterns. The one with the year is a picture in the page itself.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;

const shrink = (im: HTMLImageElement, wide: number) => {
  const c = document.createElement('canvas'); c.width = wide; c.height = Math.round(wide * 1.35);
  const p = c.getContext('2d')!; p.imageSmoothingQuality = 'high'; p.drawImage(im, 0, 0, c.width, c.height);
  return c;
};

export function lanternSky(still: boolean, ready: () => void) {
  const sizes: HTMLCanvasElement[][] = [];       // each lantern in three sizes, because small copies are quicker to draw
  [1, 2, 3, 4].forEach(i => { const im = new Image(); im.onload = () => { sizes[i - 1] = [200, 96, 40].map(wide => shrink(im, wide)); ready(); }; im.src = `/art/lantern-${i}.webp`; });
  let seed = 77;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // far: how many times farther than the nearest. The far ones are many, small and slow.
  const all = Array.from({ length: 420 }, (_, i) => {
    const far = i < 9 ? 1.5 + random() * 1.1 : 2.8 + 24 * random() ** .92;
    return { far, x: far < 2.8 ? (i % 2 ? random() * .2 : .8 + random() * .2) : random(), y: random(), face: i % 4, at: random() * TURN, tilt: (random() - .5) * .22, blink: .8 + random() * .2 };
  }).sort((a, b) => b.far - a.far);
  let air: HTMLCanvasElement | null = null, key = '', climbed = 0, before = 0;

  const paint = (w: number, h: number) => {
    const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
    const p = c.getContext('2d')!, g = p.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#03050f'); g.addColorStop(.45, '#0a1230'); g.addColorStop(.78, '#1b2148'); g.addColorStop(.93, '#4b2f3e'); g.addColorStop(1, '#2a1a22');
    p.fillStyle = g; p.fillRect(0, 0, w, h);
    const spot = (x: number, y: number, r: number, stops: [number, string][], flat = 1) => {
      p.save(); p.translate(x, y); p.scale(1, flat);
      const s = p.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([at, col]) => s.addColorStop(at, col));
      p.fillStyle = s; p.beginPath(); p.arc(0, 0, r, 0, TURN); p.fill(); p.restore();
    };
    p.globalCompositeOperation = 'lighter';
    spot(w * .5, h * 1.0, Math.max(w, h) * .75, [[0, 'rgba(255,150,60,.42)'], [.5, 'rgba(220,100,50,.13)'], [1, 'rgba(220,100,50,0)']], .42);
    for (let i = 0; i < 9; i++) spot(random() * w, h * (.55 + random() * .4), h * (.12 + random() * .16), [[0, 'rgba(120,120,190,.06)'], [1, 'rgba(120,120,190,0)']], .4);
    // The people's lights far below, out of focus: even discs with a slightly brighter edge.
    const unit = Math.min(w, h) / 390;
    for (let i = 0; i < Math.min(260, 90 * w / 390); i++) {
      const deep = random(), r = (2 + deep * deep * 11) * unit, a = .10 + random() * .34 * (1 - deep * .5), hue = ['255,176,84', '255,206,128', '255,138,60'][i % 3];
      spot(random() * w, h * (.93 + deep * .08) - random() * 14 * unit, r, [[0, `rgba(${hue},${a})`], [.8, `rgba(${hue},${a * 1.15})`], [.92, `rgba(${hue},${a * 1.3})`], [1, `rgba(${hue},0)`]]);
    }
    return c;
  };

  return (back: Pen | null, middle: Pen, w: number, h: number, clock: number, quality: number) => {
    if (back && key !== w + 'x' + h) { key = w + 'x' + h; seed = 91; air = paint(w, h); }
    back?.drawImage(air!, 0, 0, w, h);
    // They are let go together: fast at first, then slowly on and on.
    climbed += (clock - before) * (1 + 5 * Math.exp(-clock / 1.1)); before = clock;
    const near = Math.min(w * .62, h * .42), many = still ? 260 : Math.min(420, 230 + w / 6) * quality, floor = h * .97;
    // Lanterns are faint where the words are: beside the big one on a phone held sideways, under it everywhere else.
    const [cx, cy, rx, ry] = h <= 500 && w >= 560 ? [w * .62, h * .45, w * .36, h * .66] : [w / 2, h * .68, Math.min(w * .66, 430), h * .33];
    for (let i = all.length - 1 - Math.floor(many); i < all.length; i++) {
      const l = all[Math.max(0, i)], pen = l.far > 6 ? back : middle;
      if (!pen) continue;
      const size = near / l.far + 3, tall = size * 1.35, way = h + tall * 2.2;
      const road = l.far > 2.8 ? floor * (1.12 - .012 * l.far) : way;       // the far ones start from the ground far away
      const gone = (l.y ** .8 * road + climbed * h * .22 / (l.far * .55 + 1)) % road, y = (l.far > 2.8 ? floor - 6 * (28 - l.far) / 10 : h + tall) - gone;
      const x = l.x * (w + size) - size / 2 + Math.sin(clock * .35 + l.at) * size * .35 + Math.sin(climbed * .05 + l.at) * w * .012;
      pen.globalAlpha = Math.min(1, gone / (h * .05) + (l.far > 2.8 ? 0 : 1)) * (l.far > 6 ? 1 - Math.min(.4, l.far / 60) : 1) * (.93 + .07 * Math.sin(clock * 5 * l.blink + l.at));
      pen.globalAlpha *= .2 + .8 * Math.min(1, Math.max(0, (Math.hypot((x - cx) / rx, (y - cy) / ry) - .62) / .5));
      const face = sizes[l.face]?.[size > 60 ? 0 : size > 22 ? 1 : 2];
      if (face) {
        pen.save(); pen.translate(x, y); pen.rotate(l.tilt + Math.sin(clock * .5 + l.at) * .05); pen.drawImage(face, -size / 2, -tall / 2, size, tall); pen.restore();
      }
    }
    if (back) back.globalAlpha = 1;
    middle.globalAlpha = 1;
  };
}
