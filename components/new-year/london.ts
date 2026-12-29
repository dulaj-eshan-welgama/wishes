// The "London" design: the clock tower at midnight and the big wheel, with fireworks behind them.
// art/london.py renders the tower and the wheel. The city around them is drawn here, as wide as the screen.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
export const NIGHT_LIGHTS = ['#4a63ff', '#7a5cff', '#ff9a4a', '#5fa8ff', '#ffc27a', '#ffffff'];

export function londonView(ready: () => void) {
  const im = new Image();
  im.onload = () => { key = ''; ready(); };
  im.src = '/art/london-tower.webp';
  let key = '', land: HTMLCanvasElement | null = null;

  const paint = (w: number, h: number, dpr: number) => {
    let seed = 53;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const c = document.createElement('canvas'); c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
    const p = c.getContext('2d')!; p.scale(dpr, dpr);
    // On a wide screen the tower stands on the right and is as tall as the screen allows. On a phone it fills the lower part.
    const wide = w >= h, tall = wide ? h * .93 : Math.min(h * .60, w * 1.52), k = tall / 1300, foot = h + tall * (wide ? .06 : .0);
    const left = wide ? w * .73 - 460 * k : w * .5 - 520 * k, unit = tall / 420, ground = foot - tall * .17;
    const glow = (x: number, y: number, r: number, colour: string, flat = 1) => {
      p.save(); p.translate(x, y); p.scale(1, flat); const g = p.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, colour); g.addColorStop(1, colour.replace(/[\d.]+\)$/, '0)')); p.fillStyle = g; p.fillRect(-r, -r, r * 2, r * 2); p.restore();
    };
    const blocks = (base: number, low: number, high: number, colour: string, lit: number, thin: number) => {
      for (let x = -30 * unit; x < w + 30 * unit;) {
        const wideness = (10 + random() * 26) * unit * thin, top = base - (low + random() ** 2 * (high - low)) * unit;
        p.fillStyle = colour; p.fillRect(x, top, wideness + 1, h - top + 2);
        if (random() < .25) p.fillRect(x + wideness * .45, top - 9 * unit * random(), 1.2 * unit, 10 * unit);
        for (let a = x + 2 * unit; a < x + wideness - 3 * unit; a += 3.6 * unit) for (let b = top + 3 * unit; b < base + 20 * unit; b += 4.6 * unit) {
          if (random() < lit) { p.globalAlpha = .25 + random() * .6; p.fillStyle = ['#ffd9a0', '#ffc070', '#cfe0ff'][Math.floor(random() * 2.4)]; p.fillRect(a, b, 1.7 * unit, 2.2 * unit); p.globalAlpha = 1; }
        }
        x += wideness + (random() < .2 ? random() * 8 * unit : 0);
      }
    };
    glow(w / 2, ground, Math.max(w * .8, tall), 'rgba(70,74,190,.34)', .5); glow(left + 345 * k, ground, tall * .6, 'rgba(255,170,90,.20)', .6);
    blocks(ground, 14, 66, '#0b1030', .16, 1);
    if (im.naturalWidth) p.drawImage(im, left, foot - tall, 1000 * k, tall);
    // The long palace by the tower: a floodlit wall with small spires, seen low on its left.
    const wall = ground - 4 * unit, end = left + 215 * k;
    const stone = p.createLinearGradient(0, wall - 20 * unit, 0, wall + 46 * unit); stone.addColorStop(0, '#a06f38'); stone.addColorStop(.5, '#6a441f'); stone.addColorStop(1, '#1c1420');
    for (let x = end; x > -20 * unit; x -= 9 * unit) {
      p.fillStyle = stone; p.fillRect(x - 9 * unit, wall - 14 * unit, 9.2 * unit, h - wall + 20 * unit);
      p.fillStyle = '#bd8a4c'; p.beginPath(); p.moveTo(x - 1.5 * unit, wall - 14 * unit); p.lineTo(x, wall - 27 * unit); p.lineTo(x + 1.5 * unit, wall - 14 * unit); p.fill();
      p.fillStyle = 'rgba(30,18,16,.55)'; for (const dx of [-7.2, -4.4]) for (const dy of [-10, 2, 14]) p.fillRect(x + dx * unit, wall + dy * unit, 1.5 * unit, 8 * unit);
      p.fillStyle = 'rgba(255,214,140,.6)'; if (random() < .4) p.fillRect(x - 7.2 * unit, wall + (random() < .5 ? 2 : 14) * unit, 1.5 * unit, 7 * unit);
      p.fillStyle = 'rgba(255,200,120,.35)'; p.fillRect(x - 9 * unit, wall - 14 * unit, 9.2 * unit, .8 * unit); p.fillStyle = 'rgba(20,12,20,.4)'; p.fillRect(x - .8 * unit, wall - 14 * unit, 1.6 * unit, 70 * unit);
    }
    // Trees and the dark street in front, where the button stands.
    for (let x = -10; x < w + 20 * unit; x += 5 * unit) { p.fillStyle = random() < .5 ? '#060817' : '#080b1e'; p.beginPath(); p.arc(x, ground + (24 + random() * 12) * unit, (9 + random() * 10) * unit, 0, TURN); p.fill(); }
    const street = p.createLinearGradient(0, ground + 14 * unit, 0, ground + 44 * unit); street.addColorStop(0, 'rgba(5,7,20,0)'); street.addColorStop(1, '#050714');
    p.fillStyle = street; p.fillRect(0, ground + 14 * unit, w, h);
    p.globalCompositeOperation = 'lighter';
    for (let x = random() * 20; x < w; x += (12 + random() * 26) * unit) { const y = ground + (20 + random() * 14) * unit; glow(x, y, 9 * unit, 'rgba(255,190,110,.55)'); glow(x, y, 2.2 * unit, 'rgba(255,240,214,.95)'); }
    return c;
  };
  return {
    sky(p: Pen, w: number, h: number) {
      const g = p.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#02030c'); g.addColorStop(.5, '#070b28'); g.addColorStop(1, '#141a4c');
      p.fillStyle = g; p.fillRect(0, 0, w, h);
    },
    land(p: Pen, w: number, h: number, dpr: number) {
      const now = `${w} ${h} ${dpr}`;
      if (now !== key) { key = now; land = paint(w, h, dpr); }
      p.drawImage(land!, 0, 0, w, h);
    }
  };
}
