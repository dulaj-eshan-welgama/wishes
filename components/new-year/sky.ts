// The effects that fill the screen when a New Year wish opens, like the ones in Apple's Messages:
// glowing fireworks, lanterns, balloons with confetti, balloons that spell the greeting, or a sky of paper lanterns. Before midnight there are only stars and a few lanterns.
//
// Three canvases: back (stars, behind the drawing), middle (the effect, over the drawing and behind the words)
// and front (the first big balloons and confetti, which pass over the words once).
// Every glow is a small picture made once and stamped many times, which is quick even on cheap phones.
import { balloonOf, balloonShow, picture } from './balloons';
import { lanternSky } from './lanterns';
import { winterNight } from './winter';
import { japanGarden } from './japan';
import { chinaSky } from './china';
import { londonView, NIGHT_LIGHTS } from './london';
import { LIGHTS, lotusView } from './lotus';
import { MUTED, starrySky } from './starry';

const COLOURS = ['#ff3d6e', '#ffb52e', '#4fc3ff', '#8dff5a', '#b06bff', '#ff7a2e', '#ffffff'];
const PAPER = ['#ff3b30', '#ffc21f', '#3fc1ff', '#8b3dff', '#ff5c93', '#4b7bff', '#ff8a1f', '#ffffff', '#58d68d'];
const between = (a: number, b: number) => a + Math.random() * (b - a);
const from = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const TURN = Math.PI * 2;

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; glow: HTMLCanvasElement; tail: number; fall: number; drag: number; twinkle: boolean; streak?: string };
type Rocket = { x: number; y: number; to: number };
type Flash = { x: number; y: number; r: number; age: number; glow: HTMLCanvasElement };
type Paper = { x: number; y: number; v: number; size: number; turn: number; spin: number; colour: string; round: boolean; near: boolean; stays: boolean };
type Riser = { x: number; y: number; v: number; size: number; sway: number; picture: HTMLCanvasElement; near: boolean; stays: boolean };
type Pen = CanvasRenderingContext2D;

const clear = (colour: string) => colour + '00';

// A dot of light: white in the middle, its colour around it.
const glowOf = (colour: string, core = .16) => picture(64, 64, c => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(core, '#fff'); g.addColorStop(core + .14, colour); g.addColorStop(.5, colour + '55'); g.addColorStop(1, clear(colour));
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
});
const flashOf = (colour: string) => picture(128, 128, c => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, colour + 'aa'); g.addColorStop(.35, colour + '44'); g.addColorStop(1, clear(colour));
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});

// A paper lantern with the flame inside it, in a wide warm glow. 300 by 300.
const lanternPicture = () => picture(300, 300, c => {
  const halo = c.createRadialGradient(150, 160, 20, 150, 160, 150);
  halo.addColorStop(0, 'rgba(255,186,84,.75)'); halo.addColorStop(.5, 'rgba(255,150,60,.24)'); halo.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = halo; c.fillRect(0, 0, 300, 300);
  const g = c.createRadialGradient(150, 208, 6, 150, 170, 100);
  g.addColorStop(0, '#fffbe0'); g.addColorStop(.3, '#ffdf86'); g.addColorStop(.7, '#ff9d3c'); g.addColorStop(1, '#e8622a');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(112, 92); c.quadraticCurveTo(150, 72, 188, 92); c.quadraticCurveTo(206, 150, 196, 212); c.quadraticCurveTo(150, 232, 104, 212); c.quadraticCurveTo(94, 150, 112, 92); c.fill();
  c.strokeStyle = 'rgba(150,50,20,.4)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(134, 84); c.quadraticCurveTo(126, 150, 134, 221); c.moveTo(166, 84); c.quadraticCurveTo(174, 150, 166, 221); c.stroke();
  c.strokeStyle = '#8a3218'; c.lineWidth = 5; c.beginPath(); c.moveTo(104, 212); c.quadraticCurveTo(150, 232, 196, 212); c.stroke();
});

// party is false once New Year is over. With hold, everything is made ready and drawn once, and nothing moves until begin():
// the card then slides out of its envelope as one still picture, and no work is left for the moment it fills the screen.
export function startSky(canvases: HTMLCanvasElement[], design: string, party: boolean, hold: boolean, greeting = '', lang = 'en') {
  const pens = canvases.map(c => c.getContext('2d'));
  if (pens.some(p => !p)) return { begin() {}, stop() {} };
  const [back, middle, front] = pens as Pen[];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clockDesign = design === 'midnight-clock', lanternDesign = design === 'sky-lanterns', starry = design === 'starry-night', lotus = design === 'lotus-tower', letters = design === 'rose-balloons', paperSky = design === 'lantern-sky', drawing = design === 'gold-mosque', london = design === 'london-midnight';
  const world = design === 'winter-night' ? winterNight(still) : design === 'japan' ? japanGarden(still) : design === 'china' ? chinaSky(still) : null;     // these draw everything themselves
  const soft = starry || lotus || london;            // lights that open in their own colour, without a white flash
  const colours = starry ? MUTED : lotus ? LIGHTS : london ? NIGHT_LIGHTS : COLOURS;
  const fires = party && !clockDesign && !letters && !paperSky && !drawing && !world;
  let going = !hold;
  let w = 0, h = 0, frame = 0, last = 0, clock = 0, next = 0, shots = 0, frontUsed = false;
  let quality = soft ? .7 : 1, slow = 0;               // goes down when the phone cannot keep up
  // On a slow device the back canvas, where things move slowly, is drawn in every second frame only.
  let late = 0, halves = false, rest = false;
  let sparks: Spark[] = [], rockets: Rocket[] = [], flashes: Flash[] = [], papers: Paper[] = [], risers: Riser[] = [];
  const glows = fires ? colours.map(c => glowOf(c, soft ? .05 : .16)) : [], lights = fires ? colours.map(flashOf) : [];
  const white = colours.length - 1;
  let night: ReturnType<typeof starrySky> | null = null, view: ReturnType<typeof lotusView> | null = null;
  const show = letters && party ? balloonShow(greeting, lang, still) : null;
  const city = london ? londonView(() => { if (still || !going) draw(0); }) : null;
  const many = paperSky ? lanternSky(still, () => { if (still || !going) draw(0); }) : null;
  const stars = clockDesign || soft || letters || paperSky || world ? [] : Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random() * .7, r: between(.6, 1.7), at: between(0, 6) }));

  const size = () => {
    // Glows are soft, so the middle canvas can be coarser than the screen.
    w = canvases[0].clientWidth; h = canvases[0].clientHeight;     // the front one may be hidden
    canvases.forEach((canvas, i) => {
      const dpr = Math.min(devicePixelRatio || 1, paperSky || (i && design === 'china') || (i === 1 && fires && !lotus && !london) ? 1.5 : 2);
      if (canvas.width === Math.floor(w * dpr) && canvas.height === Math.floor(h * dpr)) return;     // setting a size wipes the picture
      canvas.width = w * dpr; canvas.height = h * dpr;
      pens[i]!.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    if (starry) night = starrySky(w, h, Math.min(devicePixelRatio || 1, 2));
    if (lotus) view = lotusView(w, h, Math.min(devicePixelRatio || 1, 2));
    if (still || !going) draw(0);
  };

  function burst(x: number, y: number, kind = Math.random()) {
    const i = Math.floor(Math.random() * white), j = Math.floor(Math.random() * white);
    const far = lanternDesign ? .6 : starry ? .8 : 1, power = between(.8, 1.25) * Math.min(420, Math.max(w * .62, h * .3)) * far;
    flashes.push({ x, y, r: power * .8, age: 0, glow: lights[i] });
    const add = (speed: number, a: number, o: Partial<Spark>) => sparks.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, age: 0, life: between(1.2, 2), size: between(6, 13) * far, glow: glows[i], tail: 0, fall: 46, drag: 1.7, twinkle: false, ...o
    });
    if (london) {                           // a ball of short bright streaks, as a camera sees it, often with a second colour inside
      const inner = Math.random() < .6 ? j : i, n = Math.round(250 * quality);
      for (let k = 0; k < n; k++) {
        const deep = Math.sqrt(1 - between(-1, 1) ** 2), out = k % 4 > 0;
        add(power * 1.12 * (out ? .35 + .65 * deep : .5 * Math.sqrt(Math.random())) * between(.9, 1.08), Math.random() * TURN, { streak: colours[out ? i : inner], life: between(1.3, 2.3), fall: 34, drag: 1.5, size: between(1.3, 2.3) });
      }
    } else if (kind < .4) {                        // a ball of coloured lights, as if seen from outside
      for (let n = Math.round(170 * quality); n--;) {
        const depth = Math.sqrt(1 - between(-1, 1) ** 2) * (n % 4 ? 1 : Math.random());
        add(power * depth * between(.92, 1.08), Math.random() * TURN, { glow: glows[n % 3 ? i : j] });
      }
    } else if (kind < .75) {                // streaks that bend down, around a bright heart
      const n = Math.round(46 * quality), streak = glows[shots % 3 ? j : white];
      for (let k = 0; k < n; k++) add(power * between(1, 1.15), k / n * TURN + between(-.03, .03), { glow: streak, tail: 5, size: between(7, 11) * far, fall: 95, life: between(1.5, 2.1) });
      for (let k = Math.round(90 * quality); k--;) add(power * Math.sqrt(Math.random()) * .62, Math.random() * TURN, { size: between(6, 13) * far, life: between(.8, 1.3), glow: glows[k % 2 ? i : white] });
    } else {                                // two rings with glitter that lingers
      const n = Math.round(44 * quality);
      for (let k = 0; k < n; k++) { add(power, k / n * TURN, { tail: 3 }); if (k % 2) add(power * .58, k / n * TURN, { glow: glows[j] }); }
      for (let k = Math.round(70 * quality); k--;) add(power * Math.sqrt(Math.random()) * 1.05, Math.random() * TURN, { size: between(4, 8) * far, life: between(1.8, 2.9), twinkle: true, glow: glows[j], fall: 30 });
    }
  }
  // One shot in each part of the screen in turn, so they come from everywhere.
  const spots = [[.5, .3], [.18, .2], [.82, .26], [.24, .56], [.78, .6], [.5, .12], [.12, .38], [.9, .44], [.5, .68]];
  const place = () => { const [x, y] = spots[shots++ % spots.length]; return { x: w * (x + between(-.08, .08)), y: h * (y + between(-.06, .06)) * (lanternDesign ? .7 : lotus ? .78 : london ? .82 : 1) }; };

  // One glow. By the lake it is drawn a second time, fainter, in the water.
  const stamp = (glow: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) => {
    middle.globalAlpha = alpha; middle.drawImage(glow, x - r, y - r, r * 2, r * 2);
    if (!view || rest) return;
    const low = view.mirror(y), tall = r * view.flat;
    if (low < h + r && y < view.horizon) { back.globalAlpha = alpha * .55; back.drawImage(glow, x - r + Math.sin(low * .5 + clock * 3) * 1.6, low - tall, r * 2, tall * 2); }
  };
  function fireworks(dt: number) {
    if (view) { back.save(); back.beginPath(); back.rect(0, view.horizon, w, h); back.clip(); back.globalCompositeOperation = 'lighter'; }
    next -= dt;
    if (next <= 0 && !still && sparks.length < (london ? 1300 : 850) * quality) {
      const p = place();
      if (shots <= 2) burst(p.x, p.y, shots === 1 ? .5 : .1);     // the first two open at once, at midnight itself
      else rockets.push({ x: p.x, y: view ? view.horizon : h * .92, to: p.y });
      // A big opening, then steady, then calmer to spare the battery. Never more than three flashes a second.
      next = lanternDesign ? between(1.4, 2.4) : clock < 6 ? between(.36, .5) : clock < 40 ? between(.55, 1) : between(1, 1.9);
    }
    middle.globalCompositeOperation = 'lighter';
    flashes = flashes.filter(f => {
      f.age += dt;
      if (f.age > .7) return false;
      stamp(f.glow, f.x, f.y, f.r, (1 - f.age / .7) ** 2 * (soft ? .45 : 1));
      return true;
    });
    middle.globalAlpha = 1;
    rockets = rockets.filter(r => {
      r.y -= h * 1.15 * dt;
      if (r.y <= r.to) { burst(r.x, r.y, lotus ? between(.25, .8) : undefined); return false; }
      for (let k = 0; k < 5; k++) { middle.globalAlpha = 1 - k * .19; middle.drawImage(glows[white], r.x - 5 + k * .8, r.y + k * 8 - 5, 10 - k * 1.6, 10 - k * 1.6); }
      return true;
    });
    sparks = sparks.filter(s => {
      s.age += dt;
      if (s.age >= s.life) return false;
      const drag = Math.exp(-s.drag * dt);
      s.vx *= drag; s.vy = s.vy * drag + s.fall * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const left = 1 - s.age / s.life, bright = s.twinkle ? (Math.random() < .5 ? .15 : 1) : 1;
      const r = s.size * (soft ? .5 + left * .4 : s.age < .25 ? 1.5 : .55 + left * .6);
      let alpha = Math.min(1, left * 1.9) * bright * (soft ? Math.min(lotus || london ? 1 : .85, .1 + s.age * 2.5) : 1);     // quieter, so the thin letters stay readable
      if (s.streak) {
        const long = .055 + 5 / (Math.hypot(s.vx, s.vy) + 8);
        middle.globalAlpha = Math.min(1, left * 1.7) * (Math.random() < .12 ? .4 : 1); middle.strokeStyle = s.streak; middle.lineWidth = s.size * (.6 + left * .5); middle.lineCap = 'round';
        middle.beginPath(); middle.moveTo(s.x, s.y); middle.lineTo(s.x - s.vx * long, s.y - s.vy * long); middle.stroke();
        return true;
      }
      stamp(s.age < .22 && !soft ? glows[white] : s.glow, s.x, s.y, r, alpha);
      for (let k = 1; k <= s.tail; k++) {
        const b = r * (1 - k / (s.tail + 2)) * .75, past = k * .035;
        alpha *= .72;
        stamp(s.glow, s.x - s.vx * past, s.y - s.vy * past, b, alpha);
      }
      return true;
    });
    middle.globalCompositeOperation = 'source-over'; middle.globalAlpha = 1;
    if (view) back.restore();
  }

  function fillParty() {
    const wide = Math.min(1.8, Math.max(1, w / 500)), many = Math.round(360 * wide);
    papers = Array.from({ length: many }, (_, i) => ({
      x: Math.random(), y: still ? Math.random() : -between(.02, 1.5), v: between(.16, .34), size: between(7, 15), turn: between(0, TURN), spin: between(-3, 3),
      colour: from(PAPER), round: i % 4 === 0, near: !still && i % 7 === 0, stays: i % 5 === 1
    }));
    const kinds = [['#ffd0a0', '#ff7a1a', '#d84a00'], ['#ffe9a0', '#ffb300', '#d98200'], ['#dcff9e', '#86c81e', '#4f8a08'], ['#a9dcff', '#1f8fe0', '#0b57a6'], ['#ffb3cd', '#ff3d78', '#c00f4a'], ['#dcc2ff', '#8a49e8', '#5a1fb0']]
      .map(([a, b, c]) => balloonOf(a, b, c));
    const unit = Math.min(w, h * .8);
    risers = still ? [[.1, .3, .1], [.9, .22, .12], [.14, .62, .07]].map(([x, y, s], i) => ({ x, y, v: 0, size: unit * s, sway: 0, picture: kinds[i], near: false, stays: true }))
      : Array.from({ length: Math.round(13 * wide) }, (_, i) => ({
        // The first two are huge and pass over the words. The small ones keep coming, at the sides.
        x: i === 0 ? .66 : i === 1 ? .2 : i % 2 ? between(.02, .24) : between(.76, .98), y: i === 0 ? 1.1 : i === 1 ? 1.75 : 1.05 + between(0, 1.3), v: i < 2 ? .42 : between(.13, .24),
        size: unit * (i === 0 ? .42 : i === 1 ? .27 : between(.06, .13)), sway: between(0, TURN), picture: kinds[i % kinds.length], near: i < 2, stays: i > 5
      }));
  }
  function fillLanterns() {
    const one = lanternPicture(), n = party ? 20 : 4, unit = Math.min(w, h * .7);
    risers = Array.from({ length: n }, (_, i) => ({
      x: (i * 7 % n + between(.2, .8)) / n, y: !party || still ? between(.08, .6) : between(.8, 2), v: between(.035, .06) * (party ? 2 : 1), sway: between(0, TURN), picture: one,
      size: unit * (party && i % 5 === 0 ? between(.2, .3) : between(.07, .13)), near: false, stays: true
    })).sort((a, b) => a.size - b.size);     // the nearest are drawn last
  }

  function rise(dt: number) {
    risers = risers.filter(r => {
      r.y -= r.v * dt;
      const tall = r.size * (lanternDesign ? 2 : 4.4) / h;
      if (r.y < -tall) { if (!r.stays) return false; r.y = 1.08; }
      const pen = r.near ? front : middle, x = r.x * w + Math.sin(clock * .8 + r.sway) * r.size * .16, y = r.y * h;
      if (r.near) frontUsed = true;
      if (lanternDesign) {                   // fainter while they pass behind the words
        pen.globalAlpha = party ? Math.max(.34, Math.min(1, (r.y - .35) * 2.6)) : .9;
        pen.drawImage(r.picture, x - r.size, y - r.size, r.size * 2, r.size * 2);
      } else {
        pen.save(); pen.translate(x, y); pen.rotate(Math.sin(clock * .9 + r.sway) * .05);
        pen.drawImage(r.picture, -r.size * 1.15, 0, r.size * 2.3, r.size * 4.3); pen.restore();
      }
      pen.globalAlpha = 1;
      return true;
    });
  }
  function fallPaper(dt: number) {
    papers = papers.filter(p => {
      p.y += p.v * dt;
      if (p.y > 1.04) { if (!p.stays) return false; p.y = -.04; p.x = Math.random(); p.near = false; }
      if (p.y < -.05) return true;
      const pen = p.near ? front : middle, a = p.turn + clock * p.spin, flip = Math.cos(clock * 4 + p.turn) || .01, cos = Math.cos(a), sin = Math.sin(a);
      if (p.near) frontUsed = true;
      const x = p.x * w + Math.sin(clock * 1.3 + p.turn) * 18, y = p.y * h, r = p.size / 2, q = r * .62 * flip;
      pen.fillStyle = p.colour; pen.beginPath();
      if (p.round) pen.ellipse(x, y, r * .8, Math.abs(r * .8 * flip), a, 0, TURN);
      else { pen.moveTo(x - r * cos + q * sin, y - r * sin - q * cos); pen.lineTo(x + r * cos + q * sin, y + r * sin - q * cos); pen.lineTo(x + r * cos - q * sin, y + r * sin + q * cos); pen.lineTo(x - r * cos - q * sin, y - r * sin + q * cos); }
      pen.fill();
      return true;
    });
  }

  function draw(dt: number) {
    clock += dt;
    if (world) { if (w && h) world(back, middle, front, w, h, clock); return; }     // it clears what it needs to
    rest = halves && !rest && dt > 0;
    if (!rest && !show) back.clearRect(0, 0, w, h);     // the balloons paint their back once
    middle.clearRect(0, 0, w, h);
    if (frontUsed) { front.clearRect(0, 0, w, h); frontUsed = false; }
    if (!rest) { night?.(back, clock); view?.behind(back, clock); }
    back.fillStyle = '#fff6ea';
    for (const s of stars) { back.globalAlpha = .45 + .35 * Math.sin(clock * 1.4 + s.at); back.beginPath(); back.arc(s.x * w, s.y * h, s.r, 0, 7); back.fill(); }
    back.globalAlpha = 1;
    if (view) { middle.save(); middle.beginPath(); middle.rect(0, 0, w, view.horizon); middle.clip(); }
    if (fires && going) fireworks(dt);
    many?.(rest ? null : back, middle, w, h, clock, quality);
    if (show) frontUsed = show(back, middle, front, w, h, clock);
    if (city) { city.sky(back, w, h); city.land(middle, w, h, middle.canvas.width / Math.max(1, w)); }
    if (view) { view.land(middle, clock); middle.restore(); if (!rest) view.water(back, clock); }
    rise(dt); fallPaper(dt);
  }
  const loop = (now: number) => {
    const took = now - last; last = now;
    // Several slow frames in a row: draw fewer lights from the next firework on.
    slow = took > 30 && took < 400 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 14 && quality > .4) { quality -= .2; slow = 0; }
    late = took > 20 && took < 400 ? late + 1 : Math.max(0, late - 1);
    if (late > 9) halves = true;
    draw(Math.min(.05, took / 1000));
    frame = requestAnimationFrame(loop);
  };

  size();
  if (party && clockDesign) fillParty();
  if (lanternDesign) fillLanterns();
  if (!going) draw(0);
  const start = () => { frame = requestAnimationFrame(t => { last = t; loop(t); }); };
  if (still) {                               // for someone who asked for less movement: one picture, no flashes
    if (fires) { for (const [x, y, k] of [[.18, .16, .1], [.84, .22, .9], [.16, .62, .5]]) burst(w * x, h * y, k); flashes = []; }
    for (const s of sparks) { s.x += s.vx * .4; s.y += s.vy * .4; s.age = .4; s.twinkle = false; }
    draw(0);
  } else if (going) start();
  addEventListener('resize', size);
  return {
    begin() { if (!going) { going = true; if (!still) start(); } },
    stop() { cancelAnimationFrame(frame); removeEventListener('resize', size); pens.forEach(p => p!.clearRect(0, 0, w, h)); }
  };
}
