// The "Winter night" design: a golden shooting star crosses the sky and leaves glitter behind it, and snow falls over the hills.
// art/winter.py paints the picture behind it.
type Pen = CanvasRenderingContext2D;
const TURN = Math.PI * 2;
type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; at: number };

export function winterNight(still: boolean) {
  let seed = 19;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 46 }, (_, i) => ({ x: random(), y: random() ** 1.3 * .56, r: i % 9 ? .6 + random() * .9 : 1.5 + random(), at: random() * TURN, cross: i % 9 === 0 }));
  // near: 0 is far off and tiny, 1 is close to us, large and soft.
  const flakes = Array.from({ length: 190 }, () => { const near = random() ** 2.6; return { x: random(), y: random(), near, sway: random() * TURN, speed: .035 + near * .10 + random() * .015 }; });
  let bits: Bit[] = [], last = 0;
  const flake = document.createElement('canvas'); flake.width = flake.height = 48;
  const f = flake.getContext('2d')!, soft = f.createRadialGradient(24, 24, 0, 24, 24, 24);
  soft.addColorStop(0, '#fff'); soft.addColorStop(.35, 'rgba(255,255,255,.85)'); soft.addColorStop(1, 'rgba(226,236,255,0)'); f.fillStyle = soft; f.fillRect(0, 0, 48, 48);
  const gold = document.createElement('canvas'); gold.width = gold.height = 128;
  const g = gold.getContext('2d')!, halo = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  halo.addColorStop(0, '#fffdf2'); halo.addColorStop(.10, '#fff3c8'); halo.addColorStop(.24, 'rgba(255,196,96,.62)'); halo.addColorStop(.55, 'rgba(255,158,60,.16)'); halo.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = halo; g.fillRect(0, 0, 128, 128);

  const ray = (p: Pen, x: number, y: number, r: number, wide: number, alpha: number, colour: string) => {
    p.fillStyle = colour; p.globalAlpha = alpha;
    for (const [dx, dy, k] of [[1, 0, 1], [0, 1, 1], [.7, .7, .45], [.7, -.7, .45]]) {
      const a = dx * r * k, b = dy * r * k, c = -dy * wide, d = dx * wide;
      p.beginPath(); p.moveTo(x - a, y - b); p.lineTo(x + c, y + d); p.lineTo(x + a, y + b); p.lineTo(x - c, y - d); p.fill();
    }
  };
  // The path of the star: a low arch from the left edge to the upper right.
  const way = (u: number, w: number, h: number): [number, number] => {
    const top = h * (w > h ? .10 : .115), x = -.06 * w + u * w * .92;
    return [x, top + h * .115 * (2.1 * (u - .52)) ** 2 * (u < .52 ? 1.35 : .9)];
  };

  return (back: Pen, middle: Pen, front: Pen, w: number, h: number, clock: number) => {
    back.clearRect(0, 0, w, h); middle.clearRect(0, 0, w, h); front.clearRect(0, 0, w, h);
    const dt = Math.min(.05, Math.max(0, clock - last)); last = clock;
    const unit = Math.min(w, h) / 390;
    for (const s of stars) {
      const a = .35 + .65 * Math.max(0, Math.sin(clock * 1.3 + s.at));
      back.globalAlpha = a; back.fillStyle = '#eaf2ff'; back.beginPath(); back.arc(s.x * w, s.y * h, s.r, 0, TURN); back.fill();
      if (s.cross) ray(back, s.x * w, s.y * h, s.r * 5 * a, .7, a * .8, '#dbe8ff');
    }
    // It flies for two seconds, waits at the end of its path as a bright star, and flies again after a while.
    const turn = still ? 6 : clock < .35 ? -1 : (clock - .35) % 13, u = still ? 1 : Math.min(1, turn / 2.1), e = 1 - (1 - Math.max(0, u)) ** 1.6, leave = still ? 0 : Math.max(0, Math.min(1, (turn - 11.6) / 1.2));
    middle.globalCompositeOperation = 'lighter';
    if (turn >= 0) {
      const fade = (1 - leave) * (.45 + .55 * Math.exp(-Math.max(0, turn - 2.2) / 4));
      for (let i = 0; i < 90; i++) {                 // the tail: thin far away, wide near the star
        const t = i / 90, [x, y] = way(e * t, w, h), [q, r] = way(e * (t + 1 / 90), w, h);
        middle.strokeStyle = t > .7 ? '#ffe9b8' : '#e9b565'; middle.lineCap = 'butt';
        middle.globalAlpha = fade * t ** 2.2 * .20; middle.lineWidth = (1 + 11 * t * t) * unit; middle.beginPath(); middle.moveTo(x, y); middle.lineTo(q, r); middle.stroke();
        middle.globalAlpha = fade * t ** 1.8 * .85; middle.lineWidth = (.4 + 2.6 * t * t) * unit; middle.beginPath(); middle.moveTo(x, y); middle.lineTo(q, r); middle.stroke();
      }
      const [x, y] = way(e, w, h), beat = (1 - leave) * (1 + .10 * Math.sin(clock * 5));
      const big = (u < 1 ? 58 : 50) * unit * beat;
      middle.globalAlpha = 1 - leave; middle.drawImage(gold, x - big, y - big, big * 2, big * 2);
      ray(middle, x, y, 46 * unit * beat, 1.7 * unit, .9 * (1 - leave), '#fff1c4');
      if (!still && u < 1) for (let n = 0; n < 5; n++) bits.push({ x: x + (Math.random() - .5) * 8 * unit, y: y + (Math.random() - .5) * 10 * unit, vx: (Math.random() - .7) * 26 * unit, vy: (Math.random() - .35) * 24 * unit, age: 0, life: 2 + Math.random() * 4.5, size: (.7 + Math.random() ** 3 * 2.6) * unit, at: Math.random() * TURN });
      if (still && !bits.length) for (let n = 0; n < 90; n++) { const [a, b] = way(random(), w, h); bits.push({ x: a, y: b + (random() - .3) * 22 * unit, vx: 0, vy: 0, age: 0, life: 9, size: (.7 + random() ** 3 * 2.6) * unit, at: 1 }); }
    }
    bits = bits.filter(b => {
      b.age += dt; if (b.age > b.life) return false;
      const drag = Math.exp(-1.4 * dt); b.vx *= drag; b.vy = b.vy * drag + 3.2 * dt * unit; b.x += b.vx * dt; b.y += b.vy * dt;
      const a = Math.min(1, (b.life - b.age) / 1.6) * (.45 + .55 * Math.sin(clock * 6 + b.at));
      if (a <= 0) return true;
      middle.globalAlpha = a; middle.drawImage(gold, b.x - b.size * 3, b.y - b.size * 3, b.size * 6, b.size * 6);
      if (b.size > 1.6 * unit) ray(middle, b.x, b.y, b.size * 4.4, .5 * unit, a, '#ffe6a8');
      return true;
    });
    middle.globalCompositeOperation = 'source-over';
    for (const s of flakes) {
      const y = ((s.y + clock * s.speed) % 1.08) * h - h * .04, x = ((s.x + Math.sin(clock * .5 + s.sway) * .018 + clock * .006 * (1 + s.near)) % 1.04) * w - w * .02;
      const r = (1 + s.near * 5.2) * Math.max(.9, unit), pen = s.near > .55 ? front : middle;
      pen.globalAlpha = s.near > .55 ? .5 : .55 + .4 * s.near; pen.drawImage(flake, x - r, y - r, r * 2, r * 2);
    }
    back.globalAlpha = middle.globalAlpha = front.globalAlpha = 1;
  };
}
