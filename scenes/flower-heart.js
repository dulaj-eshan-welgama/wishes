// A heart of araliya flowers. There are no model files to download:
// every petal is computed on the device from the few numbers below.
import { program, random, rgb, stage } from './stage';

const VERT = `
attribute vec3 aPetal;            // u across, v along, petal number
attribute vec3 aPos, aNor;        // where the flower sits on the heart
attribute vec4 aRnd;              // spin, size, opening delay, spare
uniform vec2 uCentre, uScale;
uniform vec4 uFall;               // where loose petals may fall: left, right, top, bottom
uniform mat3 uRot;
uniform float uBloom, uTime, uBurst, uSize;
uniform mediump float uMode;
varying vec3 vN;
varying vec4 vC;                  // u, v, openness, facing
varying float vD;

vec3 petal(float u, float v, float k, float b){
float th0 = .97, c = mix(-1.1, 1.12, b);  // closed petals curl in, open ones curl out
if (abs(c) < .02) c = .02;
float th = th0 - c * v;
float r = .03 + (sin(th0) - sin(th)) / c;
float h = (cos(th) - cos(th0)) / c;
float s = pow(max(sin(3.1416 * pow(max(v, .0001), 1.25)), 0.), .62);
float x = u * s * mix(.05, .47, b);
h += (u * u * .13 - u * .13) * s * b;
float a = k * 1.25664 + (1. - b) * (v * 1.5 + u * .9 * s);
vec3 p = vec3(r, h, x);
return vec3(cos(a) * p.x - sin(a) * p.z, p.y, sin(a) * p.x + cos(a) * p.z);
}
mat3 basis(vec3 n, float spin){
vec3 t = normalize(cross(abs(n.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.), n));
vec3 b = cross(n, t);
float c = cos(spin), s = sin(spin);
return mat3(t * c + b * s, n, b * c - t * s);
}
void main(){
float u = aPetal.x, v = aPetal.y;
vec3 p, n;
float b = 1., facing = 1., depth;
if (uMode < .5) {               // flowers on the heart
  float t = clamp(uBloom * 1.7 - aRnd.z * .7, 0., 1.);
  b = t * t * (3. - 2. * t);
  float pop = b + sin(b * 3.1416) * .16;
  vec3 q = petal(u, v, aPetal.z, b);
  vec3 du = petal(u + .04, v, aPetal.z, b) - q, dv = petal(u, v + .04, aPetal.z, b) - q;
  // Closed buds lie flat along the heart, pointing up. They stand as they open.
  vec3 along = vec3(-aPos.x * .5, 1.1, 0.) - aNor * dot(aNor, vec3(-aPos.x * .5, 1.1, 0.));
  vec3 axis = normalize(mix(aNor, normalize(along + aNor * .12) , (1. - b) * .86));
  mat3 m = basis(axis, aRnd.x + (1. - b) * 1.4);
  facing = (uRot * aNor).z;
  // Flowers on the far side shrink away, so none peek out as shadows around the edge.
  p = aPos + m * q * uSize * aRnd.y * mix(1.95, 1., pop) * smoothstep(-.5, -.12, facing);
  n = m * cross(du, dv);
  p = uRot * p; n = uRot * n;
  // Neighbouring flowers would cut through each other and leave torn edges. Squeezing each one flat,
  // for the depth test only, makes the nearer flower lie whole on top of the one behind it.
  vec3 middle = uRot * aPos;
  depth = middle.z + (p.z - middle.z) * .015;
} else if (uMode < 1.5) {       // loose petals: slow fall, or a burst from the heart
  vec3 q = petal(u, v, 0., 1.) - vec3(.45, .2, 0.);
  vec3 du = petal(u + .04, v, 0., 1.) - petal(u, v, 0., 1.), dv = petal(u, v + .04, 0., 1.) - petal(u, v, 0., 1.);
  float w = uTime * (.5 + aRnd.y * .6) + aRnd.x * 6.;
  mat3 m = basis(normalize(vec3(sin(w), cos(w * .7), sin(w * .6 + 2.))), w * .5);
  q = m * q * uSize * .8; n = m * cross(du, dv);
  vec3 o;
  if (aRnd.w > .5) {            // burst
    float t = uBurst;
    o = aPos * .8 + (aNor + vec3(0., .5, .3)) * t * (1. + aRnd.y) - vec3(0., 1.5, 0.) * t * t;
    q *= smoothstep(0., .1, t) * (1. - smoothstep(1.3, 1.9, t));
  } else {
    float t = fract(uTime * (.035 + aRnd.y * .03) + aRnd.z);
    vec2 e = vec2(mix(uFall.x, uFall.y, aRnd.x / 6.2832) + sin(uTime * .5 + aRnd.x * 9.) * .06, mix(uFall.z, uFall.w, t));
    o = vec3((e - uCentre) / uScale, -1.5 + aRnd.y * 1.2);
    q *= smoothstep(.1, .8, uBloom) * (1. - smoothstep(.82, 1., t));
  }
  p = o + q; depth = p.z;
} else {                        // solid heart behind the flowers
  p = uRot * aPos; n = uRot * aNor; b = 0.; facing = n.z; depth = p.z - .05;
}
vN = n; vC = vec4(u, v, b, facing); vD = p.z;
float w = 1. - p.z / 5.5;
gl_Position = vec4(p.xy * uScale + uCentre * w, -depth * .3 * w, w);
}`;

const FRAG = `
precision mediump float;
varying vec3 vN; varying vec4 vC; varying float vD;
uniform vec3 uPetalC, uCore, uBlush, uShade, uInner;
uniform mediump float uMode;
void main(){
vec3 n = normalize(vN);
float back = step(n.z, 0.);
if (back > .5) n = -n;
float light = dot(n, vec3(.36, .72, .59)) * .5 + .5;
if (uMode > 1.5) { gl_FragColor = vec4(mix(uInner, uShade, .6) * (.6 + .5 * light), 1.); return; }
float edge = smoothstep(-.1, 1., vC.x) * smoothstep(.35, 1., vC.y);
vec3 c = mix(uCore, uPetalC, smoothstep(.12, .46, vC.y + abs(vC.x) * .06));
c = mix(c, uBlush, clamp(edge * .75 + back * .45 + (1. - vC.z) * .55, 0., 1.));
float ao = mix(.62, 1., smoothstep(0., .5, vC.y));
float lit = smoothstep(.18, .92, light) * ao;
c *= mix(uShade * 1.05, vec3(1.), lit);
c = mix(c, uShade * .75, (1. - smoothstep(-.35, .5, vC.w)) * .6);
gl_FragColor = vec4(c, 1.);
}`;

// The heart is the surface where this is zero.
const heart = (x, y, z) => {
  const a = x * x + y * y + 2.25 * z * z - 1;
  return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y;
};
function onHeart(d) {
  let far = 1.6;
  while (far > .1 && heart(d[0] * far, d[1] * far, d[2] * far) > 0) far -= .03;
  let near = far, out = far + .03;
  for (let i = 0; i < 12; i++) {
    const m = (near + out) / 2;
    if (heart(d[0] * m, d[1] * m, d[2] * m) > 0) out = m; else near = m;
  }
  const p = d.map(v => v * near), e = .01;
  const g = [0, 1, 2].map(i => {
    const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e;
    return heart(...a) - heart(...b);
  });
  const l = Math.hypot(...g) || 1;
  return { p, n: g.map(v => v / l) };
}

function placeFlowers(gap) {
  const rnd = random(14), spots = [], N = 2600;
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    spots.push({ ...onHeart([Math.cos(a) * r, y, Math.sin(a) * r]), key: rnd() });
  }
  spots.sort((a, b) => a.key - b.key);
  const kept = [];
  for (const s of spots) {
    if (kept.every(k => Math.hypot(k.p[0] - s.p[0], k.p[1] - s.p[1], k.p[2] - s.p[2]) > gap)) kept.push(s);
  }
  const data = [];
  for (const { p, n } of kept) {
    const delay = Math.min(1, Math.hypot(p[0], p[1] + .95, p[2] - .3) / 2.3);
    data.push(...p.map((v, i) => v * .95 - n[i] * .02), ...n, rnd() * 6.283, .88 + rnd() * .26, delay, 0);
  }
  return new Float32Array(data);
}

function petalMesh(petals, across, along) {
  const v = [], idx = [];
  for (let k = 0; k < petals; k++) {
    const base = v.length / 3;
    for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) v.push(i / across * 2 - 1, j / along, k);
    for (let j = 0; j < along; j++) for (let i = 0; i < across; i++) {
      const a = base + j * (across + 1) + i, b = a + across + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

function innerMesh() {
  const v = [], idx = [], A = 28, B = 18;
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const t = Math.PI * j / B, a = 2 * Math.PI * i / A;
    const { p, n } = onHeart([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]);
    v.push(...p.map(x => x * .93), ...n);
  }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) {
    const a = j * (A + 1) + i, b = a + A + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

export default (canvas, slot, theme, onFail) => stage(canvas, slot, theme, onFail, { beat: .028 }, (gl, { small, calm }) => {
  const inst = gl.getExtension('ANGLE_instanced_arrays');
  if (!inst) throw new Error('no instancing');
  const U = program(gl, VERT, FRAG, ['aPetal', 'aPos', 'aNor', 'aRnd'],
    ['uCentre', 'uScale', 'uFall', 'uRot', 'uBloom', 'uTime', 'uMode', 'uBurst', 'uSize', 'uPetalC', 'uCore', 'uBlush', 'uShade', 'uInner']);

  const buffer = (data, target = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b;
  };
  const mesh = m => ({ v: buffer(m.v), i: buffer(m.idx, gl.ELEMENT_ARRAY_BUFFER), n: m.idx.length });

  const gap = small ? .235 : .2;
  const flowerData = placeFlowers(gap);
  const flowers = { data: buffer(flowerData), n: flowerData.length / 10 };
  const flower = mesh(small ? petalMesh(5, 3, 6) : petalMesh(5, 4, 9));
  const single = mesh(petalMesh(1, 4, 5));
  const inner = mesh(innerMesh());

  const rnd = random(7), looseData = [], FALL = small ? 10 : 18, BURST = small ? 16 : 28;
  for (let i = 0; i < FALL + BURST; i++) {
    const a = rnd() * 6.283, y = rnd() * 2 - 1, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r];
    looseData.push(...d, ...d, rnd() * 6.283, rnd(), rnd(), i < FALL ? 0 : 1);
  }
  const loose = buffer(new Float32Array(looseData));

  const colours = t => {
    for (const [u, c] of [['uPetalC', t.petal], ['uCore', t.core], ['uBlush', t.blush], ['uShade', t.shade], ['uInner', t.inner]]) gl.uniform3fv(U[u], rgb(c));
  };

  const perInstance = first => {
    [[1, 3, 0], [2, 3, 12], [3, 4, 24]].forEach(([loc, size, at]) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, first * 40 + at);
      inst.vertexAttribDivisorANGLE(loc, 1);
    });
  };
  const drawMany = (m, data, first, count, mode) => {
    gl.uniform1f(U.uMode, mode);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    perInstance(first);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    inst.drawElementsInstancedANGLE(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, count);
  };
  const drawInner = () => {
    gl.uniform1f(U.uMode, 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, inner.v);
    gl.disableVertexAttribArray(3); gl.vertexAttrib4f(3, 0, 1, 0, 0);
    // Attribute 0 must stay an array that is not per-instance, or some drivers slow down.
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    [[1, 0], [2, 12]].forEach(([loc, at]) => {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, at);
      inst.vertexAttribDivisorANGLE(loc, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, inner.i);
    gl.drawElements(gl.TRIANGLES, inner.n, gl.UNSIGNED_SHORT, 0);
  };

  return {
    colours,
    draw(f) {
      gl.uniform2f(U.uScale, ...f.scale);
      gl.uniform2f(U.uCentre, f.centre[0], f.centre[1] - .08 * f.scale[1]);
      gl.uniform4f(U.uFall, ...f.area);
      gl.uniformMatrix3fv(U.uRot, false, f.rot);
      gl.uniform1f(U.uBloom, f.open); gl.uniform1f(U.uTime, f.time); gl.uniform1f(U.uBurst, f.burst);
      gl.uniform1f(U.uSize, gap * 1.27);
      drawInner();
      drawMany(flower, flowers.data, 0, flowers.n, 0);
      if (!calm && f.open > 0) drawMany(single, loose, 0, FALL, 1);
      if (!calm && f.burst < 1.9) drawMany(single, loose, FALL, BURST, 1);
    }
  };
});
