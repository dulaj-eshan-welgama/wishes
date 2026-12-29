// Shared by every 3D design: starts WebGL, keeps the design inside its slot on the page,
// handles turning it with a finger, and lowers the detail when a phone struggles.
export const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

// The same numbers every time, so every device draws the same picture.
export const random = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const program = (gl, vert, frag, attributes, uniforms) => {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  attributes.forEach((name, i) => gl.bindAttribLocation(prog, i, name));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const U = {};
  uniforms.forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  return U;
};

// look: { fit: [width, height], sway, tilt(open), beat, seconds }
// build(gl, { small, calm }) returns { draw(f), colours(theme) }
export const stage = (canvas, slot, theme, onFail, look, build) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const net = navigator.connection || {};
  const small = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2 || !!net.saveData;
  const { fit = [2.75, 2.85], sway = .42, tilt = () => .08, beat = 0, seconds = 2.6 } = look;
  const fail = why => { console.warn('3D scene did not start:', why); onFail(); return { open() {}, close() {}, colours() {}, stop() {} }; };

  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return fail('no WebGL');
  let view;
  try { view = build(gl, { small, calm }); } catch (e) { return fail(e.message); }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  let ratio = Math.min(devicePixelRatio || 1, small ? 1.25 : 2);
  let open = 0, target = 0, time = 0, burst = 9, last = 0, frame = 0, dead = false;
  let yaw = 0, pitch = 0, vYaw = 0, drag = null, slow = 0, counted = 0;
  let cx = 0, cy = 0, size = 0;

  const draw = now => {
    frame = 0;
    if (dead) return;
    const gapMs = last ? now - last : 16, dt = Math.min(gapMs, 60) / 1000;
    last = now; time += dt; burst += dt;
    open = calm ? target : open + Math.sign(target - open) * Math.min(Math.abs(target - open), dt / (target ? seconds : .7));

    // If the phone struggles, draw fewer pixels.
    if (gapMs < 400) {
      slow += gapMs;
      if (++counted === 40) {
        if (slow / 40 > 27 && ratio > .7) ratio = Math.max(.7, ratio * .78);
        slow = counted = 0;
      }
    }

    const W = innerWidth, H = innerHeight, w = Math.round(W * ratio), h = Math.round(H * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const box = slot.getBoundingClientRect();
    if (box.bottom < 0 || box.top > H) return;      // scrolled away: the canvas is clear, and a scroll wakes it
    const tx = (box.left + box.width / 2) / W * 2 - 1, ty = 1 - (box.top + box.height / 2) / H * 2;
    const wanted = Math.min(box.width / fit[0], box.height / fit[1]);
    const ease = size && !calm && !drag ? 1 - Math.exp(-dt * 7) : 1;
    cx += (tx - cx) * ease; cy += (ty - cy) * ease; size += (wanted - size) * ease;

    if (!drag) { yaw += vYaw * dt; vYaw *= Math.exp(-dt * 2.2); pitch *= Math.exp(-dt * 1.5); }
    const a = yaw + (calm ? sway * .6 : Math.sin(time * .55) * sway), p = pitch + tilt(open);
    const c = Math.cos(a), s = Math.sin(a), pc = Math.cos(p), ps = Math.sin(p);
    // Two quick beats, then a rest.
    const at = time * 1.05 % 1;
    const pulse = calm ? 0 : (Math.exp(-90 * (at - .1) ** 2) + .6 * Math.exp(-90 * (at - .34) ** 2)) * beat * open;
    const k = size * (1 + pulse);
    view.draw({
      open, time, burst, calm, k, W, H,
      scale: [k * 2 / W, k * 2 / H], centre: [cx, cy],
      rot: [c, ps * s, -pc * s, 0, pc, ps, s, -ps * c, pc * c],
      area: [box.left / W * 2 - 1, box.right / W * 2 - 1, 1.2, 1 - box.bottom / H * 2]
    });
    if (!document.hidden && !calm) frame = requestAnimationFrame(draw);
  };
  const wake = () => { if (!frame && !dead) { last = 0; frame = requestAnimationFrame(draw); } };

  const ended = new AbortController(), { signal } = ended;    // removes every listener when the scene stops
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }, { signal });
  addEventListener('resize', wake, { signal });
  const sizes = new ResizeObserver(wake);
  sizes.observe(slot);
  addEventListener('scroll', wake, { passive: true, signal });
  canvas.addEventListener('webglcontextlost', () => { if (!dead) { dead = true; onFail(); } });

  slot.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, moved: 0, t: e.timeStamp };
    slot.setPointerCapture(e.pointerId);
  }, { signal });
  slot.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(e.timeStamp - drag.t, 8) / 1000;
    yaw += dx * .009; pitch = Math.max(-.6, Math.min(.6, pitch + dy * .006));
    vYaw = Math.max(-6, Math.min(6, dx * .009 / dt));
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy), t: e.timeStamp };
    wake();
  }, { signal });
  const release = e => {
    if (drag && drag.moved < 8 && e.type === 'pointerup' && target) burst = 0;
    drag = null;
  };
  slot.addEventListener('pointerup', release, { signal });
  slot.addEventListener('pointercancel', release, { signal });

  const colours = t => { if (view.colours) view.colours(t); wake(); };
  colours(theme);
  return {
    open() { target = 1; wake(); },
    close() { target = 0; wake(); },
    colours,
    stop() {
      dead = true; cancelAnimationFrame(frame);
      ended.abort(); sizes.disconnect();
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    }
  };
};
