// What moves in the sky behind a New Year wish, on one canvas: fireworks, lanterns or confetti.
const COLOURS = ['#ffc83d', '#ff6f86', '#5fd0d6', '#fff6ea', '#a893f5', '#8bd07a'];
const pick = () => COLOURS[Math.floor(Math.random() * COLOURS.length)];
const between = (a: number, b: number) => a + Math.random() * (b - a);

type Dot = { x: number; y: number; vx: number; vy: number; life: number; age: number; colour: string; size: number };
type Rocket = { x: number; y: number; to: number; colour: string };
type Floater = { x: number; y: number; v: number; size: number; turn: number; colour: string };

// party is false while the countdown runs: a quiet sky. Returns a function that stops it.
export function startSky(canvas: HTMLCanvasElement, design: string, party: boolean) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, frame = 0, last = 0, next = 0, clock = 0;
  let dots: Dot[] = [], rockets: Rocket[] = [];
  const stars = design === 'midnight-clock' ? [] : Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * .6, r: between(.6, 1.7), at: between(0, 6) }));
  const count = design === 'sky-lanterns' ? (party ? 16 : 4) : design === 'midnight-clock' && party ? 50 : 0;
  // Lanterns start below the hills at midnight, so they are seen going up. Confetti starts above the page.
  const floaters: Floater[] = Array.from({ length: count }, (_, i) => design === 'sky-lanterns'
    ? { x: (i + between(.2, .8)) / count, y: party && !still ? between(.75, 1.7) : between(.08, .6), v: -between(.035, .06), size: between(13, 27), turn: between(0, 6), colour: '' }
    : { x: Math.random(), y: still ? Math.random() : between(-1.1, 0), v: between(.12, .24), size: between(7, 12), turn: between(0, 6), colour: COLOURS[i % COLOURS.length] });

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) draw(0);
  };
  const burst = (x: number, y: number, colour: string) => {
    const power = between(.75, 1.2) * Math.min(230, w * .42), second = pick(), n = 52;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, speed = power * (i % 2 ? 1 : .6) * between(.93, 1.07);
      dots.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, age: 0, life: between(1.3, 1.9), colour: i % 2 ? colour : second, size: i % 2 ? 2.6 : 2 });
    }
  };
  // Mostly beside the words on a wide screen, and near the top on a phone.
  const place = () => ({ x: w * (Math.random() < .5 ? between(.08, .3) : between(.7, .92)), y: h * between(.08, .42) });

  function lantern(f: Floater) {
    const s = f.size, x = f.x * w + Math.sin(clock * .5 + f.turn) * 12, y = f.y * h, g = c!.createRadialGradient(x, y, 0, x, y, s * 2.6);
    g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    c!.fillStyle = g; c!.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
    c!.beginPath(); c!.moveTo(x - s * .7, y - s); c!.quadraticCurveTo(x, y - s * 1.35, x + s * .7, y - s); c!.lineTo(x + s * .95, y + s * .7); c!.quadraticCurveTo(x, y + s, x - s * .95, y + s * .7); c!.closePath();
    c!.fillStyle = '#ff9d3c'; c!.fill(); c!.lineWidth = Math.max(1.5, s * .11); c!.strokeStyle = '#3b1c2c'; c!.lineJoin = 'round'; c!.stroke();
    c!.beginPath(); c!.moveTo(x - s * .28, y - s); c!.lineTo(x + s * .28, y - s); c!.lineTo(x + s * .38, y + s * .75); c!.lineTo(x - s * .38, y + s * .75); c!.closePath();
    c!.fillStyle = '#ffd98a'; c!.fill();
  }
  function draw(dt: number) {
    clock += dt;
    c!.clearRect(0, 0, w, h);
    c!.fillStyle = '#fff6ea';
    for (const s of stars) { c!.globalAlpha = .45 + .35 * Math.sin(clock * 1.4 + s.at); c!.beginPath(); c!.arc(s.x * w, s.y * h, s.r, 0, 7); c!.fill(); }
    c!.globalAlpha = 1;
    for (const f of floaters) {         // lanterns fade as they climb behind the words
      f.y += f.v * dt;
      if (design === 'sky-lanterns') { if (f.y < -.1) f.y = 1; c!.globalAlpha = Math.max(.3, Math.min(1, f.y * 1.5)); lantern(f); continue; }
      if (f.y > 1.03) { f.y = -.04; f.x = Math.random(); }
      c!.save(); c!.globalAlpha = .7; c!.translate(f.x * w + Math.sin(clock + f.turn) * 16, f.y * h); c!.rotate(f.turn + clock); c!.scale(1, Math.cos(clock * 3 + f.turn));
      c!.fillStyle = f.colour; c!.fillRect(-f.size / 2, -f.size * .3, f.size, f.size * .6); c!.restore();
    }
    c!.globalAlpha = 1;
    if (party && design !== 'midnight-clock' && !still) {
      next -= dt;
      if (next <= 0 && rockets.length < 3) { const p = place(); rockets.push({ x: p.x, y: h * .8, to: p.y, colour: pick() }); next = design === 'sky-lanterns' ? between(1.6, 2.8) : between(.35, .85); }
    }
    c!.lineCap = 'round';
    rockets = rockets.filter(r => {
      r.y -= h * .75 * dt;
      if (r.y <= r.to) { burst(r.x, r.y, r.colour); return false; }
      c!.strokeStyle = '#ffe9a8'; c!.lineWidth = 2.5; c!.beginPath(); c!.moveTo(r.x, r.y); c!.lineTo(r.x, r.y + 18); c!.stroke();
      return true;
    });
    dots = dots.filter(d => {
      d.age += dt;
      if (d.age >= d.life) return false;
      const slow = Math.exp(-1.9 * dt);
      d.vx *= slow; d.vy = d.vy * slow + 34 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      c!.globalAlpha = Math.min(1, (1 - d.age / d.life) * 1.6);
      c!.strokeStyle = d.colour; c!.lineWidth = d.size; c!.beginPath(); c!.moveTo(d.x, d.y); c!.lineTo(d.x - d.vx * .09, d.y - d.vy * .09); c!.stroke();
      return true;
    });
    c!.globalAlpha = 1;
  }
  // Someone who asked for less movement gets one picture of fireworks instead.
  const picture = () => {
    if (!still || !party || design === 'midnight-clock') return;
    for (const [x, y] of [[.16, .14], [.86, .2], [.12, .42], [.9, .46]]) burst(w * x, h * y, pick());
    for (let i = 0; i < 30; i++) dots.forEach(d => { d.vx *= .97; d.vy *= .97; d.x += d.vx / 60; d.y += d.vy / 60; });
  };
  const loop = (now: number) => {
    draw(Math.min(.05, (now - last) / 1000)); last = now;
    frame = requestAnimationFrame(loop);
  };
  size(); picture();
  if (still) draw(0);
  else frame = requestAnimationFrame(t => { last = t; loop(t); });
  addEventListener('resize', size);
  return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); };
}
