// A half circle of carved petals, after the moonstones at the steps of old Sri Lankan temples.
const n = (v: number) => v.toFixed(1);
const at = (r: number, a: number) => [100 - r * Math.cos(a), 100 - r * Math.sin(a)];

function ring(inner: number, outer: number, count: number) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = Math.PI * i / count, b = Math.PI * (i + 1) / count, mid = (a + b) / 2, r = inner + (outer - inner) * .6;
    const [x1, y1] = at(inner, a), [x2, y2] = at(inner, b), [tx, ty] = at(outer, mid), [c1, e1] = at(r, a), [c2, e2] = at(r, b);
    d += `M${n(x1)} ${n(y1)}Q${n(c1)} ${n(e1)} ${n(tx)} ${n(ty)}Q${n(c2)} ${n(e2)} ${n(x2)} ${n(y2)}`;
  }
  return d;
}
const arc = (r: number) => `M${100 - r} 100A${r} ${r} 0 0 1 ${100 + r} 100`;

export function Moonstone() {
  return (
    <svg className="moonstone" viewBox="0 0 200 101" fill="none" stroke="currentColor" strokeWidth=".7" aria-hidden="true">
      <path d={ring(82, 99, 26)} />
      <path d={[80, 76, 56, 53, 26].map(arc).join('')} />
      <path d={arc(66)} strokeWidth="4.5" strokeLinecap="round" strokeDasharray=".01 9.42" />
      <path d={ring(28, 51, 11)} />
      <path d={ring(33, 45, 11)} />
      <path d={ring(8, 24, 7)} />
      <path d={arc(7)} fill="currentColor" stroke="none" />
    </svg>
  );
}
