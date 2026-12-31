// Puts the beach together and runs it. Layers from back to front: sky, water, lights in the sky, ground, DJ, people, and the lantern a visitor is holding.
// Still layers are painted once. Only the water, the lights, the DJ and a held lantern are drawn in every frame.
import { midnight, shift } from '@/lib/festival';
import { DJ, drawDJ, drawLasers } from './dj';
import { drawDrones, makeShow, type Show } from './drones';
import { makeFireworks, type Fireworks } from './fireworks';
import { FX, HORIZON, SHORE, TAU, clamp, emitters, mix, paintCrowd, paintGround, paintSky, randomizer, sheet, shoreAt, smooth, stageX, type Light } from './paint';
import type { Sound } from './sound';

const CROWD = 560, WATER = SHORE + 34 - HORIZON;
type Lantern = { art: number; x: number; size: number; born: number; life: number; sway: number; phase: number; own?: boolean; let?: number };
export type Scene = ReturnType<typeof makeScene>;

export function makeScene(root: HTMLElement, sound: Sound, tell: { pan(p: number): void }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, r = randomizer(Date.now() & 0xfffff);
  const offset = shift(), clock = () => (Date.now() + offset - midnight()) / 1000;      // seconds from midnight, negative before it
  let V = 0, W = 0, scale = 1, dpr = 1, quality = 1, pan = 0, goal = 0, speed = 0, grabbed = false, frame = 0, stopped = false, last = 0, slow = 0, seen = 0;
  let show: Show, sparks: Fireworks;
  const add = (name: string) => { const el = document.createElement('canvas'); el.className = name; root.append(el); return el; };
  const skies = { sunset: add('fill'), dusk: add('fill'), night: add('fill') }, water = add('fill'), lights = add('fill');
  const grounds = [add('wide'), add('wide')], dj = add('wide'), crowds: HTMLCanvasElement[][] = [];
  for (let row = 0; row < 3; row++) crowds.push([0, 1, 2].map(() => add('wide')));           // evening, night, midnight party
  const front = add('fill');
  const wc = water.getContext('2d')!, lc = lights.getContext('2d')!, dc = dj.getContext('2d')!, fc = front.getContext('2d')!;

  // Lantern pictures, and the same shapes before the flame is lit.
  const art: HTMLCanvasElement[] = [], unlit: HTMLCanvasElement[] = [];
  for (const n of [1, 2, 3, 4]) {
    const img = new Image(); img.src = `/art/lantern-${n}.webp`;
    img.decode().then(() => {
      const k = 300 / img.height, a = sheet(img.width * k, 300); a.getContext('2d')!.drawImage(img, 0, 0, a.width, 300);
      const b = sheet(a.width, 300), g = b.getContext('2d')!; g.filter = 'saturate(.35) brightness(.55)'; g.drawImage(a, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70,50,60,.45)'; g.fillRect(0, 0, a.width, 300);
      art.push(a); unlit.push(b);
    }, () => {});
  }
  const glow = (() => { const el = sheet(128, 128), g = el.getContext('2d')!, q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,190,90,.8)'); q.addColorStop(.3, 'rgba(255,150,50,.28)'); q.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return el; })();
  const sun = (() => { const el = sheet(512, 512), g = el.getContext('2d')!, q = g.createRadialGradient(256, 256, 0, 256, 256, 256); q.addColorStop(0, '#fff6d2'); q.addColorStop(.17, '#ffe7a0'); q.addColorStop(.2, 'rgba(255,190,100,.62)'); q.addColorStop(.42, 'rgba(255,140,80,.22)'); q.addColorStop(1, 'rgba(255,110,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); return el; })();

  let flying: Lantern[] = [], own: Lantern[] = [], puffs: { x: number; y: number; at: number; color: string }[] = [];
  const release = (t: number, spread: boolean): Lantern => {
    const life = 26 + r() * 26, near = r();
    return { art: Math.floor(r() * 4), x: r() * 1.2 - .1, size: 12 + near * near * near * 62, born: t - (spread ? r() * life : 0), life, sway: 6 + r() * 16, phase: r() * TAU };
  };

  function setSize(el: HTMLCanvasElement, w: number, h: number, k: number, top = 0, left = 0) {
    const wide = Math.round(w * scale * k), high = Math.round(h * scale * k);
    if (el.width !== wide || el.height !== high) { el.width = wide; el.height = high; }
    el.style.cssText = `width:${w * scale}px;height:${h * scale}px;top:${top * scale}px;left:${left * scale}px;opacity:${el.style.opacity || 1};visibility:${el.style.visibility || 'visible'}`;
  }
  const soft = () => dpr * (quality > .8 ? 1 : quality > .5 ? .75 : .6);
  function sizeLive() {
    const k = Math.min(1.5, soft());
    setSize(water, V, WATER, Math.min(1, k), HORIZON); setSize(lights, V, FX, k); setSize(front, V, 1000, k); setSize(dj, DJ.w, DJ.h, k, 822 + DJ.top, stageX(W) + DJ.left);
  }
  function layout() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    const keep = W ? pan / Math.max(1, W - V) : -1;
    scale = h / 1000; V = w / scale; W = Math.max(1240, V + (V > 760 ? 180 : 0)); dpr = Math.min(devicePixelRatio || 1, 2, 1500 / h, 2400 / w);
    for (const [light, el] of Object.entries(skies)) { setSize(el, V, 1000, Math.max(.8, dpr * .8)); paintSky(el, V, light as Light); }
    grounds.forEach((el, i) => { setSize(el, W, 1000, dpr); paintGround(el, W, i === 1); });
    crowds.forEach((set, row) => set.forEach((el, i) => { setSize(el, W, 1000 - CROWD, dpr, CROWD); paintCrowd(el, W, row, i === 2, i > 0, CROWD); }));
    sizeLive();
    show = makeShow(V); sparks = makeFireworks(V, (what, x, size) => { if (what === 'boom') { sound.boom(x, size); } });
    goal = pan = keep < 0 ? (W - V) * (V > 760 ? .5 : clock() > -40 ? .47 : .16) : keep * (W - V);
    const t = clock(), n = V > 760 ? 46 : 26; flying = Array.from({ length: n }, () => release(t, true));
  }

  // How far the evening has gone. The sun stays low until the last ten minutes, then sinks. Night falls at midnight.
  const evening = (t: number) => ({ dusk: smooth((t + 420) / 330), night: smooth((t + .2) / 3.2), sunk: smooth((t + 600) / 480) });

  function place(l: Lantern, t: number) {
    if (l.own) {
      const held = l.let === undefined, u = held ? 0 : clamp((t - l.let!) / l.life), k = u < 1 ? 1 - Math.pow(1 - u, 1.7) : 1, rise = smooth(u * 14) * k;
      const size = mix(l.size, 17, Math.pow(rise, .62)), y = mix(745, 26, rise) + (held ? Math.sin(t * 2.2 + l.phase) * 3 : 0);
      return { x: l.x * V + Math.sin(t * .5 + l.phase) * l.sway * smooth(u * 5) + rise * 46 * Math.sin(l.phase), y, size, alpha: clamp((1 - u) * 5) };
    }
    const u = (t - l.born) / l.life, k = Math.pow(u, .9), far = l.size / 74, start = HORIZON - 6 + far * 60;
    const span = V * 1.2, raw = l.x * V * 1.2 - pan * far * .35, x = ((raw % span) + span) % span - V * .1;
    return { x: x + Math.sin(t * .35 + l.phase) * l.sway + u * 30, y: mix(start, -10, k), size: l.size * mix(1, .5, k), alpha: Math.min(smooth(u * 9), smooth((1 - u) * 5)) };
  }
  function drawLantern(c: CanvasRenderingContext2D, l: Lantern, t: number, night: number) {
    const a = art[l.art % 4]; if (!a) return;
    const { x, y, size, alpha } = place(l, t), w = size * a.width / 300, lit = l.own ? smooth((t - l.born - .5) / 1.3) : 1, flicker = .9 + .1 * Math.sin(t * 9 + l.phase * 7);
    if (alpha <= .01) return;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * .8 + l.phase) * .06);
    if (lit > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha * lit * flicker * mix(.35, .75, night); const g = size * 2.6; c.drawImage(glow, -g / 2, -g / 2 + size * .15, g, g); }
    c.globalCompositeOperation = 'source-over';
    if (lit < 1) { c.globalAlpha = alpha; c.drawImage(unlit[l.art % 4], -w / 2, -size / 2, w, size); }
    if (lit > 0) { c.globalAlpha = alpha * lit; c.drawImage(a, -w / 2, -size / 2, w, size); }
    c.restore(); c.globalAlpha = 1;
  }

  function drawLights(c: CanvasRenderingContext2D, t: number) {
    const e = evening(t), over = t >= 3600;
    if (e.sunk < 1) {
      c.save(); c.beginPath(); c.rect(0, 0, V, HORIZON); c.clip(); c.globalAlpha = 1; const y = mix(HORIZON - 74, HORIZON + 70, e.sunk); c.globalAlpha = 1 - e.sunk * .4;
      c.drawImage(sun, V * (V > 760 ? .32 : .62) - 240, y - 240, 480, 480); c.restore(); c.globalAlpha = 1;
    }
    if (sparks.flash > .03 && !calm) {
      c.globalCompositeOperation = 'lighter'; const q = 620, g = c.createRadialGradient(sparks.flashX, sparks.flashY, 0, sparks.flashX, sparks.flashY, q);
      g.addColorStop(0, `rgba(${sparks.flashColor},${.2 * sparks.flash})`); g.addColorStop(1, `rgba(${sparks.flashColor},0)`); c.fillStyle = g; c.fillRect(0, 0, V, HORIZON);
    }
    for (const p of puffs) {
      const u = (t - p.at) / 9; if (u < 0 || u > 1) continue; const q = 90 + u * 130; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p.x + u * 60, p.y + u * 24, 0, p.x + u * 60, p.y + u * 24, q);
      const a = .12 * smooth(u * 6) * (1 - u); g.addColorStop(0, `rgba(${p.color},${a})`); g.addColorStop(1, `rgba(${p.color},0)`); c.fillStyle = g; c.fillRect(p.x + u * 60 - q, p.y + u * 24 - q, q * 2, q * 2);
    }
    sparks.draw(c, t, quality);
    for (const l of flying) drawLantern(c, l, t, e.night);
    for (const l of own) if (inSky(l, t)) drawLantern(c, l, t, e.night);
    drawDrones(c, show, t, V);
    if (!over) drawLasers(c, emitters.map(x => stageX(W) + x - pan), 456, calm ? t * .4 : t, mix(.5, .95, e.night), quality);
  }
  const inSky = (l: Lantern, t: number) => { const p = place(l, t); return p.y + p.size / 2 < HORIZON + 10; };

  function drawWater(t: number) {
    const k = water.width / V, e = evening(t);
    wc.setTransform(k, 0, 0, k, 0, 0); wc.clearRect(0, 0, V, WATER);
    // The sky mirrored in thin strips that slide from side to side, more so near the beach.
    const L = lights.width / V, strips = quality > .7 ? 34 : 20;
    wc.globalCompositeOperation = 'lighter';
    for (let i = 0; i < strips; i++) {
      const a = i / strips, b = (i + 1) / strips, y0 = a * a * WATER, y1 = b * b * WATER, s0 = HORIZON - a * a * 560 - 2, s1 = HORIZON - b * b * 560 - 2;
      const move = (Math.sin(t * 1.5 + i * 1.9) * 5 + Math.sin(t * .9 + i * .8) * 4) * (.25 + a * 1.9);
      wc.globalAlpha = (.62 + .2 * Math.sin(i * 2.4 + t * 1.8)) * (1 - a * .45);
      wc.drawImage(lights, 0, Math.max(0, s1 * L), lights.width, Math.max(1, (s0 - s1) * L), move, y0, V, y1 - y0 + .5);
    }
    // Small bright waves.
    wc.fillStyle = e.night > .5 ? '#9fb4ea' : '#ffd9a0'; const n = Math.round(V / (quality > .7 ? 11 : 22));
    for (let i = 0; i < n; i++) {
      const d = ((i * 37) % 100) / 100, y = d * d * (WATER - 34) + 2, x = ((i * 173.3 + t * (4 + d * 10)) % (V + 80)) - 40, s = Math.sin(t * (1 + (i % 5) * .3) + i * 4);
      if (s > .1) { wc.globalAlpha = s * mix(.34, .16, e.night); wc.fillRect(x, y, 5 + d * 30, .8 + d * 1.3); }
    }
    // Foam that comes up the sand and goes back.
    wc.globalCompositeOperation = 'source-over'; wc.lineCap = 'round'; wc.strokeStyle = e.night > .5 ? '#a9b8e0' : '#ffe9dc';
    for (let w = 0; w < 3; w++) {
      const u = (t / 7 + w / 3) % 1, lift = mix(-30, 1, smooth(u * 1.25)); wc.globalAlpha = Math.sin(Math.min(1, u * 1.05) * Math.PI) * mix(.6, .34, e.night); wc.lineWidth = 1.2 + u * 2.4; wc.beginPath();
      for (let x = -10; x <= V + 14; x += 14) wc.lineTo(x, shoreAt(x + pan) - HORIZON + lift + Math.sin(x / 26 + w * 2 + t * .5) * 2.4);
      wc.stroke();
    }
    wc.globalAlpha = 1;
  }

  const opacity = (el: HTMLElement, v: number) => { el.style.opacity = String(Math.round(v * 200) / 200); el.style.visibility = v < .004 ? 'hidden' : 'visible'; };
  const crowdMove = (row: number, t: number) => { const party = t >= 0 && t < 3600; return calm ? [0, 0] : party ? [0, -Math.abs(Math.sin(t * 6.4 + row * 1.1)) * (5 + row * 2.4)] : [Math.sin(t * 1.4 + row * 2) * 1.6, Math.sin(t * 3.2 + row) * 1]; };
  let holding = false, tick = 0, wasPuff = 0, led = false;

  function draw(now: number) {
    if (stopped) return;
    frame = requestAnimationFrame(draw);
    const gap = Math.min(100, now - last); last = now; tick++;
    if (!V) return;
    // On a slow device the picture gets less sharp instead of jerky.
    if (seen++ > 30 && gap < 100) { slow = slow * .96 + gap * .04; if (slow > 27 && quality > .5) { quality -= .25; slow = 16; seen = 0; sizeLive(); } }
    const t = clock(), e = evening(t);
    if (t > -36 && t < -34 && !led && !grabbed) { led = true; speed = 0; goal = (W - V) * .47; }      // the clearest view of the drones
    if (!grabbed) { goal = clamp(goal + speed * gap, 0, W - V); speed *= Math.pow(.994, gap); }
    pan += (goal - pan) * (1 - Math.pow(.988, gap));
    const shiftX = `translateX(${-pan * scale}px)`;
    grounds.forEach(el => { el.style.transform = shiftX; }); dj.style.transform = shiftX;
    opacity(skies.dusk, e.dusk); opacity(skies.night, e.night); opacity(grounds[1], Math.max(e.dusk * .55, e.night)); opacity(skies.sunset, e.dusk >= 1 ? 0 : 1);
    const wild = smooth(t / .7) * (1 - smooth((t - 3600) / 3)), shade = Math.max(e.dusk * .7, e.night);
    crowds.forEach((set, row) => { const [mx, my] = crowdMove(row, t); set.forEach((el, i) => { el.style.transform = `translate(${(-pan + mx) * scale}px,${my * scale}px)`; }); opacity(set[0], shade >= 1 ? 0 : 1); opacity(set[1], shade * (1 - wild)); opacity(set[2], wild); });
    if (e.night >= 1) opacity(skies.dusk, 0);

    show.step(t); sparks.step(t, (V > 760 ? 1 : .72) * (quality > .7 ? 1 : .7));
    if (sparks.flash > .7 && t - wasPuff > .5) { wasPuff = t; puffs.push({ x: sparks.flashX, y: sparks.flashY, at: t, color: sparks.flashColor }); if (puffs.length > (quality > .7 ? 10 : 4)) puffs.shift(); }
    // A lantern that has gone out of sight high up makes room for a new one from the beach.
    flying.forEach((l, i) => { if (t - l.born > l.life || t < l.born - 60) flying[i] = release(t, false); });
    own.forEach(l => { if (l.let === undefined && t - l.born > 7) l.let = t; });
    own = own.filter(l => l.let === undefined || t - l.let < l.life);

    const L = lights.width / V; lc.setTransform(L, 0, 0, L, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, V, FX);
    drawLights(lc, t);
    if (quality > .7 || tick % 2) drawWater(t);
    const sx = stageX(W); if (sx + DJ.left < pan + V && sx + DJ.left + DJ.w > pan && (quality > .7 || tick % 2)) { const k = dj.width / DJ.w; dc.setTransform(k, 0, 0, k, -DJ.left * k, -DJ.top * k); dc.clearRect(DJ.left, DJ.top, DJ.w, DJ.h); drawDJ(dc, t < 3600 ? t + 1e5 : 1e5, e.night * .4 + .6); }
    const near = own.filter(l => !inSky(l, t));
    if (near.length || holding) { const k = front.width / V; fc.setTransform(k, 0, 0, k, 0, 0); fc.clearRect(0, 0, V, 1000); near.forEach(l => drawNear(fc, l, t, e.night)); holding = near.length > 0; }
    if (tick % 12 === 0) { const mid = pan + V / 2; sound.place(clamp(1 - Math.abs(sx - mid) / (W * .72)), t); tell.pan(W > V ? pan / (W - V) : .5); }
  }
  // Warm light on the sand under a lantern that is still close.
  function drawNear(c: CanvasRenderingContext2D, l: Lantern, t: number, night: number) {
    const p = place(l, t), lit = smooth((t - l.born - .5) / 1.3), k = clamp((p.y - 560) / 180) * lit;
    if (k > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * .5; c.drawImage(glow, p.x - 190, 930, 380, 90); c.globalAlpha = 1; }
    drawLantern(c, l, t, night);
  }

  // Walking along the beach.
  let px = 0, py = 0, pt = 0;
  const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button,a,[data-still]')) return; grabbed = true; px = e.clientX; py = e.clientY; pt = e.timeStamp; speed = 0; };
  const move = (e: PointerEvent) => { if (!grabbed) return; const d = (px - e.clientX) / scale, dt = Math.max(1, e.timeStamp - pt); goal = clamp(goal + d, 0, W - V); speed = speed * .6 + clamp(d / dt, -3, 3) * .4; px = e.clientX; py = e.clientY; pt = e.timeStamp; };
  const up = () => { grabbed = false; };
  const host = root.parentElement!;
  host.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) goal = clamp(goal + e.deltaX / scale, 0, W - V); };
  host.addEventListener('wheel', wheel, { passive: true });
  let wait = 0; const resize = () => { clearTimeout(wait); wait = window.setTimeout(layout, 180); }; addEventListener('resize', resize);

  document.fonts?.load('700 21px Jakarta').catch(() => {});
  layout(); frame = requestAnimationFrame(draw);

  return {
    clock,
    walk(to: number) { speed = 0; goal = clamp(to) * (W - V); },
    step(by: number) { speed = 0; goal = clamp(goal + by, 0, W - V); },
    lantern() {
      const t = clock(); own.forEach(l => { if (l.let === undefined) l.let = t; }); if (own.length > 11) own.shift();
      own.push({ own: true, art: Math.floor(r() * 4), x: .5 + (r() - .5) * (V > 760 ? .16 : .3), size: 230, born: t, life: 24, sway: 16, phase: r() * TAU });
    },
    letGo() { const t = clock(); own.forEach(l => { if (l.let === undefined) l.let = Math.max(t, l.born + 1.5); }); },
    // Draws what is inside a rectangle of the screen (CSS pixels) as a sharp picture.
    photo(box: { left: number; top: number; width: number; height: number }, wide: number) {
      const el = sheet(wide, wide * box.height / box.width), c = el.getContext('2d')!, k = wide / box.width, t = clock(), base = () => c.setTransform(k, 0, 0, k, -box.left * k, -box.top * k);
      const put = (from: HTMLCanvasElement, x: number, y: number) => { const o = +(from.style.opacity || 1); if (o < .004 || from.style.visibility === 'hidden') return; base(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = o; c.drawImage(from, x * scale + from.offsetLeft, y * scale + from.offsetTop, from.offsetWidth, from.offsetHeight); c.globalAlpha = 1; };
      c.imageSmoothingQuality = 'high';
      put(skies.sunset, 0, 0); put(skies.dusk, 0, 0); put(skies.night, 0, 0); put(water, 0, 0);
      base(); c.scale(scale, scale); drawLights(c, t);
      put(grounds[0], -pan, 0); put(grounds[1], -pan, 0); put(dj, -pan, 0);
      crowds.forEach((set, row) => { const [mx, my] = crowdMove(row, t); set.forEach(e => put(e, -pan + mx, my)); });
      put(front, 0, 0); base();
      return el;
    },
    pause(yes: boolean) { cancelAnimationFrame(frame); if (!yes && !stopped) { last = performance.now(); frame = requestAnimationFrame(draw); } },
    stop() {
      stopped = true; cancelAnimationFrame(frame); clearTimeout(wait);
      host.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); host.removeEventListener('wheel', wheel); removeEventListener('resize', resize); root.replaceChildren();
    }
  };
}
