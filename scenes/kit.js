// Building blocks for the designs: puffy hearts, balloon letters, ribbons, bubbles and so on.
// A design makes a few parts, and gives each part a function that says where it is at any moment.
import { program, random, rgb, stage } from './stage';

const VERT = `
attribute vec3 aPos, aNor, aCol;
attribute vec3 aPat;              // pattern position x, y and pattern number
uniform vec2 uCentre, uScale;
uniform mat3 uRot;
uniform mat4 uM;
varying vec3 vN, vC, vP, vV;
void main(){
vec3 p = uRot * (uM * vec4(aPos, 1.)).xyz;
vN = uRot * (mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * aNor);
vC = aCol; vP = aPat; vV = vec3(-p.xy, 5.5 - p.z);
float w = 1. - p.z / 5.5;
gl_Position = vec4(p.xy * uScale + uCentre * w, -p.z * .3, w);
}`;
const FRAG = `
precision mediump float;
varying vec3 vN, vC, vP, vV;
uniform float uGloss, uKind;      // kind: 0 solid, 1 bubble, 2 soft shadow
void main(){
if (uKind > 1.5) {
  float a = smoothstep(1., 0., length(vP.xy)) * uGloss;
  gl_FragColor = vec4(vC * a, a); return;
}
vec3 v = normalize(vV), n = normalize(vN);
if (dot(n, v) < 0.) n = -n;
vec3 l = vec3(-.42, .7, .58);
float shine = max(dot(n, normalize(l + v)), 0.), edge = 1. - max(dot(n, v), 0.);
if (uKind > .5) {
  float a = .06 + .62 * edge * edge * edge + pow(shine, 70.) * .9;
  a += smoothstep(.93, .97, dot(n, normalize(vec3(.5, -.55, .6)))) * .3;
  a = min(a, 1.);
  gl_FragColor = vec4(mix(vC, vec3(1.), min(1., pow(shine, 40.) + .25)) * a, a); return;
}
vec3 c = vC;
if (vP.z > 3.5) {               // rose: petals in a spiral
  float r = length(vP.xy), t = fract(atan(vP.y, vP.x) / 6.2832 * 2. + r * 3.4);
  c *= mix(.62, 1.12, smoothstep(0., .75, t));
} else if (vP.z > 2.5) {        // stripes
  c = mix(c, vec3(1., .96, .95), smoothstep(-.12, .12, sin((vP.x * .8 + vP.y + vP.x * vP.x * .35) * 11.)));
} else if (vP.z > .5) {         // dots: white, or pink on pale balloons
  vec2 g = vP.xy * 5.2; g.x += step(1., mod(g.y, 2.)) * .5;
  float d = 1. - smoothstep(.2, .26, length(fract(g) - .5));
  c = mix(c, vP.z > 1.5 ? vec3(.93, .45, .58) : vec3(1., .95, .94), d);
}
float light = clamp(dot(n, l) * .58 + .5, 0., 1.);
c = mix(c * c * .5 + c * .16, c * 1.04, smoothstep(0., .85, light));
c += (pow(shine, 55.) * .75 + pow(shine, 9.) * .16) * uGloss;
c += edge * edge * edge * .32 * uGloss * (vC * .6 + .4);
gl_FragColor = vec4(c, 1.);
}`;

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const clamp = v => Math.max(0, Math.min(1, v));

// Position, turn (x, y, z) and size as one matrix.
const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
  const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), f = sin(rz);
  return [(c * e + d * b * f) * sx, a * f * sx, (c * b * f - d * e) * sx, 0,
    (d * b * e - c * f) * sy, a * e * sy, (d * f + c * b * e) * sy, 0,
    d * a * sz, -b * sz, c * a * sz, 0, x, y, z, 1];
};
const times = (a, b) => {
  const o = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o.push(a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]);
  return o;
};
const place = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);

// Shapes are { p: points, f: triangles }.
const grid = (fn, A, B) => {
  const p = [], f = [];
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) p.push(fn(i / A, j / B));
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
    const a = j * (A + 1) + i, b = a + A + 1;
    f.push([a, b, a + 1], [a + 1, b, b + 1]);
  }
  return { p, f };
};
const heartLine = t => {
  const a = t * TAU;
  return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16 + .1];
};
// A random point on the heart's outline, or inside it, spread evenly.
const steps = Array.from({ length: 200 }, (_, i) => heartLine((i + .5) / 200)), lengths = [];
steps.forEach((p, i) => { const q = steps[(i + 1) % 200]; lengths.push((lengths[i - 1] || 0) + Math.hypot(q[0] - p[0], q[1] - p[1])); });
const onHeart = rnd => { const l = rnd() * lengths[199]; return steps[lengths.findIndex(v => v >= l)]; };
const inHeart = rnd => {
  for (;;) {
    const x = rnd() * 2 - 1, y = rnd() * 2 - 1, X = x * 1.13, Y = y * 1.13 + .1;
    if ((X * X + Y * Y - 1) ** 3 < X * X * Y ** 3) return [x, y];
  }
};
const shape = {
  grid, heartLine, onHeart, inHeart,
  ball: (A = 14, B = 9) => grid((u, v) => [sin(v * Math.PI) * cos(u * TAU), cos(v * Math.PI), sin(v * Math.PI) * sin(u * TAU)], A, B),
  heart: (depth = .5, A = 36, B = 12) => grid((u, v) => {
    const [x, y] = heartLine(u), r = Math.pow(sin(v * Math.PI), .8);
    return [x * r, y * r, cos(v * Math.PI) * depth];
  }, A, B),
  flatHeart: (A = 14) => {
    const p = [[0, 0, 0]], f = [];
    for (let i = 0; i <= A; i++) p.push([...heartLine(i / A), 0]);
    for (let i = 1; i <= A; i++) f.push([0, i, i + 1]);
    return { p, f };
  },
  // Spun around the y axis. profile is a list of [radius, y].
  spin: (profile, A = 18, wave = () => 1) => grid((u, v) => {
    const s = v * (profile.length - 1), i = Math.min(Math.floor(s), profile.length - 2), k = s - i;
    const r = profile[i][0] * (1 - k) + profile[i + 1][0] * k, y = profile[i][1] * (1 - k) + profile[i + 1][1] * k;
    const g = r * wave(u, v);
    return [g * cos(u * TAU), y, g * sin(u * TAU)];
  }, A, (profile.length - 1) * 2),
  box: (x, y, z) => {
    const p = [], f = [];
    for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const s of [-1, 1]) {
      const n = p.length;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const q = [0, 0, 0]; q[a] = i; q[b] = j; q[c] = s;
        p.push([q[0] * x / 2, q[1] * y / 2, q[2] * z / 2]);
      }
      f.push([n, n + 1, n + 2], [n, n + 2, n + 3]);
    }
    return { p, f, flat: true };
  },
  // A round tube along a path. radius can be a number or a function of 0..1.
  tube: (path, radius, sides = 10, closed = false) => {
    const R = typeof radius === 'function' ? radius : () => radius, n = path.length, rings = [];
    const dir = i => {
      const a = path[closed ? (i + n - 1) % n : Math.max(i - 1, 0)], b = path[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
      const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d) || 1;
      return d.map(v => v / l);
    };
    const ring = (c, d, r) => rings.push({ c, d, r });
    const cap = (i, sign, steps) => steps.forEach(a => {
      const d = dir(i), r = R(i / (n - 1));
      ring(path[i].map((v, k) => v + d[k] * sign * r * sin(a)), d, r * cos(a));
    });
    if (!closed) cap(0, -1, [1.57, 1.2, .8, .4]);
    path.forEach((c, i) => ring(c, dir(i), R(i / (n - 1))));
    if (closed) ring(path[0], dir(0), R(0)); else cap(n - 1, 1, [.4, .8, 1.2, 1.57]);
    const flatPath = path.every(q => Math.abs(q[2] - path[0][2]) < 1e-6);
    return grid((u, v) => {
      const { c, d, r } = rings[Math.round(v * (rings.length - 1))];
      const up = flatPath ? [0, 0, 1] : Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      let s = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]];
      const l = Math.hypot(...s) || 1; s = s.map(q => q / l);
      const t = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]];
      return c.map((q, k) => q + r * (cos(u * TAU) * s[k] + sin(u * TAU) * t[k]));
    }, sides, rings.length - 1);
  },
  // One loop of a bow, starting and ending at the middle and pointing right.
  loop: (length = 1, height = .5, width = .4) => grid((u, v) => {
    const a = u * TAU, r = (1 - cos(a)) / 2;
    return [length * r, sin(a) * height * (.35 + .65 * r) * .62, (v - .5) * width * (.35 + .65 * Math.sqrt(r))];
  }, 22, 3)
};

// Points along a line with its corners rounded.
const rounded = (pts, r = .16) => {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const mix = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r / l, .5); return p.map((v, j) => v + (q[j] - v) * k); };
    const s = mix(b, a), e = mix(b, c);
    for (let t = 0; t <= 1; t += .2) out.push(b.map((v, j) => s[j] * (1 - t) ** 2 + 2 * v * t * (1 - t) + e[j] * t * t));
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const LETTERS = {
  L: [[[-.25, .42, 0], [-.25, -.4, 0], [.28, -.4, 0]]],
  O: [Array.from({ length: 24 }, (_, i) => [.3 * cos(i / 24 * TAU), .4 * sin(i / 24 * TAU), 0])],
  V: [[[-.32, .42, 0], [0, -.4, 0], [.32, .42, 0]]],
  E: [[[.25, .4, 0], [-.23, .4, 0], [-.23, -.4, 0], [.25, -.4, 0]], [[-.2, 0, 0], [.17, 0, 0]]]
};

const PATTERN = { plain: 0, dots: 1, pinkDots: 2, stripes: 3, rose: 4 };

export const kit = {
  shape, at, times, place, clamp, TAU,
  ease: t => { t = clamp(t); return t * t * (3 - 2 * t); },
  // Grows from nothing to full size with a small overshoot. order 0..1 says how late it starts.
  pop(open, order = 0, spread = .6) {
    const t = clamp(open * (1 + spread) - order * spread) - 1;
    return Math.max(0, 1 + 2.4 * t * t * t + 1.4 * t * t);
  },

  // make(kit, { small }) returns a function(f) called for every frame after the parts are added.
  scene: (look, make) => (canvas, slot, theme, onFail) => stage(canvas, slot, theme, onFail, look, (gl, env) => {
    const U = program(gl, VERT, FRAG, ['aPos', 'aNor', 'aCol', 'aPat'], ['uCentre', 'uScale', 'uRot', 'uM', 'uGloss', 'uKind']);
    const parts = [];

    // pieces: [shape, colour, place, pattern]. where(f) returns a matrix, or null to hide the part.
    const add = (pieces, where, { gloss = 1, kind = 0 } = {}) => {
      const data = [], idx = [];
      for (const [geo, colour, m = at(), pattern = 'plain'] of pieces) {
        const col = rgb(colour), pts = geo.p.map(p => place(m, p)), base = data.length / 12;
        const sum = {}, key = i => geo.flat ? i : pts[i].map(v => Math.round(v * 2e3)).join();
        for (const [a, b, c] of geo.f) {
          const [p, q, r] = [pts[a], pts[b], pts[c]], d = q.map((v, i) => v - p[i]), e = r.map((v, i) => v - p[i]);
          const n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
          for (const i of [a, b, c]) { const s = sum[key(i)] || (sum[key(i)] = [0, 0, 0]); n.forEach((v, k) => { s[k] += v; }); }
          idx.push(base + a, base + b, base + c);
        }
        pts.forEach((p, i) => {
          const n = sum[key(i)] || [0, 0, 1], l = Math.hypot(...n) || 1;
          data.push(...p, n[0] / l, n[1] / l, n[2] / l, ...col, geo.p[i][0], geo.p[i][1], PATTERN[pattern]);
        });
      }
      if (data.length / 12 > 65535) throw new Error('part too large');
      const v = gl.createBuffer(), i = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      const mesh = { v, i, n: idx.length, gloss, kind };
      const again = w => { parts.push({ mesh, where: w }); return again; };   // the same shape in another place
      return where ? again(where) : again;
    };

    const letter = (name, colour, r = .15) => LETTERS[name].map(line =>
      [shape.tube(name === 'O' ? line : rounded(line), r, 12, name === 'O'), colour]);

    // Bubbles that drift up. spots: [x, y, z, size]
    const bubbles = (spots, order = .5) => {
      const one = add([[shape.ball(20, 14), '#ffb3d0']], null, { kind: 1 });
      spots.forEach(([x, y, z, s], i) => one(f => at(x + sin(f.time * .6 + i * 2) * .04, y + sin(f.time * .9 + i * 1.7) * .06, z, 0, 0, 0, s * kit.pop(f.open, order + i / spots.length * (1 - order)))));
    };

    const before = make({ ...kit, add, letter, bubbles, random: random }, env);
    parts.sort((a, b) => (a.mesh.kind === 1) - (b.mesh.kind === 1));

    return {
      draw(f) {
        if (before) before(f);
        gl.uniform2f(U.uScale, ...f.scale); gl.uniform2f(U.uCentre, ...f.centre);
        gl.uniformMatrix3fv(U.uRot, false, f.rot);
        let bound;
        for (const { mesh, where } of parts) {
          const m = where(f);
          if (!m || (!m[0] && !m[1] && !m[2]) || (!m[4] && !m[5] && !m[6])) continue;
          if (bound !== mesh) {
            bound = mesh;
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.v);
            for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12); }
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.i);
            gl.uniform1f(U.uGloss, mesh.gloss); gl.uniform1f(U.uKind, mesh.kind);
            if (mesh.kind) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
            gl.depthMask(!mesh.kind);
          }
          gl.uniformMatrix4fv(U.uM, false, m);
          gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
        }
        gl.depthMask(true);
      }
    };
  })
};
