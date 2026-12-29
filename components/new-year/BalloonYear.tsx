import { year } from '@/lib/new-year';
import { digits } from './digits';

// The big rounded year of the "Balloons" design, with a bunch of balloons tied to its last digit.
const paint: Record<string, [string, string][]> = {      // from the lit side to the edge
  gold: [['0', '#fff3cf'], ['.16', '#ecc878'], ['.45', '#c4923e'], ['.72', '#9a6a22'], ['.9', '#c79a4c'], ['1', '#a67a35']],
  white: [['0', '#ffffff'], ['.4', '#f6f5f5'], ['.75', '#dcdbdf'], ['1', '#c3c3ca']],
  pink: [['0', '#fff3f1'], ['.35', '#f8d3d1'], ['.75', '#eeb2b4'], ['1', '#d99299']]
};
// Middle of each balloon, its size, lean and colour. The later ones are in front.
const bunch: [number, number, number, number, string][] = [
  [0, -330, .92, 4, 'gold'], [-62, -372, 1, -14, 'white'], [66, -362, 1, 15, 'white'], [4, -446, 1.02, 2, 'gold'],
  [64, -262, 1, 26, 'white'], [-64, -266, 1.02, -26, 'gold'], [0, -312, 1.06, 0, 'pink']
];
const dots: [number, number, number, number][] = [      // x, y, size, colour
  [-22, -34, 3, 0], [10, -27, 2.6, 0], [34, -40, 3.4, 1], [60, -29, 3.6, 0], [88, -22, 2, 1], [118, -36, 4, 1], [150, -46, 2.6, 1], [168, -24, 3.8, 0], [206, -30, 2.8, 1], [232, -19, 2.4, 0], [252, -42, 3.4, 0], [286, -28, 3, 1],
  [330, -34, 2.4, 0], [416, -36, 3.2, 0], [446, -22, 2.6, 1], [462, 30, 3, 0], [-24, 46, 3, 1], [-26, 74, 2.2, 0], [30, 112, 2, 1], [104, 116, 3.4, 0], [140, 111, 2.6, 1], [262, 117, 3.4, 0], [282, 112, 2.6, 1], [372, 116, 2.2, 1], [430, 110, 3, 0]
];
const KNOT = -168;

const Balloon = ({ x, y, s, lean, tone }: { x: number; y: number; s: number; lean: number; tone: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${s})`}>
    <path d="M-5 68 0 58 5 68Q0 65-5 68Z" fill={paint[tone][3][1]} />
    <path d="M0 60C-24 50-49 20-49-12-49-42-27-62 0-62S49-42 49-12C49 20 24 50 0 60Z" fill={`url(#ny-${tone})`} />
    <ellipse cx="-19" cy="-32" rx="12" ry="17" transform="rotate(28 -19 -32)" fill="url(#ny-shine)" />
    {tone === 'gold' && <><ellipse cx="22" cy="-26" rx="8" ry="15" transform="rotate(-24 22 -26)" fill="url(#ny-shine)" opacity=".6" /><path d="M-30 26Q-8 50 14 40" fill="none" stroke="#ffe9b0" strokeWidth="5" strokeLinecap="round" opacity=".35" /></>}
    <path d="M38-34Q46-12 36 14" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".4" />
  </g>
);

export function BalloonYear() {
  const next = String(year);
  const digit = (d: string, i: number, cls = '') => (
    <g transform={`translate(${i * 112} 0)`} key={i + cls}><g className={'digit ' + cls} strokeLinejoin="round">
      {[34, 29, 24].map(s => <path key={s} d={digits[d]} transform="translate(0 6)" fill="#be6e7a" stroke="#be6e7a" strokeWidth={s} opacity=".1" />)}
      <path d={digits[d]} fill="#fff" stroke="#fff" strokeWidth="21" /><path d={digits[d]} fill="#aeb6c4" stroke="#aeb6c4" strokeWidth="13" />
      {d === '0' && <ellipse cx="50" cy="49" rx="15" ry="13" fill="#f9e1e0" stroke="#fff" strokeWidth="4" />}
    </g></g>
  );
  return (
    <svg className="ny-year" viewBox="-2 -8 440 114" role="img" aria-label={next}>
      <defs>
        {Object.entries(paint).map(([tone, stops]) => <radialGradient id={'ny-' + tone} key={tone} cx=".34" cy=".26" r=".82">{stops.map(([at, c]) => <stop key={at} offset={at} stopColor={c} />)}</radialGradient>)}
        <radialGradient id="ny-shine"><stop stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="ny-bunch" transform="translate(376 8)"><g className="ny-tied">
        <circle cx="6" cy="-300" r="206" fill="#fff4e9" />
        <g className="ny-sway">
          <g fill="none" stroke="#b08d5a" strokeWidth="1.5">
            {bunch.map(([x, y, s, lean], i) => { const a = lean * Math.PI / 180, r = 64 * s; return <path key={i} d={`M${(x - Math.sin(a) * r).toFixed(1)} ${(y + Math.cos(a) * r).toFixed(1)}Q${x * .35} ${KNOT - 14} ${(i - 3) * .5} ${KNOT}Q${(i - 3) * 1.6} ${KNOT * .5} ${(i - 3) * .9} 4`} />; })}
          </g>
          {bunch.map(([x, y, s, lean, tone], i) => <Balloon key={i} x={x} y={y} s={s} lean={lean} tone={tone} />)}
          <path d={`M0 ${KNOT}q-13-9-15 1t15-1q13-9 15 1t-15-1`} fill="none" stroke="#b08d5a" strokeWidth="2" />
        </g>
      </g></g>
      {dots.map(([x, y, r, c], i) => <circle key={i} cx={x} cy={y} r={r} fill={c ? '#adb6c5' : '#b9697a'} />)}
      {[...next].map((d, i) => (i < 3 ? digit(d, i) : [digit(String(year - 1)[3], 3, 'old'), digit(d, 3, 'new')]))}
    </svg>
  );
}
