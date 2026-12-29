// The red dragon of the "China" design, in flat colours. Everything is measured in units; china.ts chooses how large a unit is.
// To stay smooth on slow devices each frame only fills a few plain shapes and copies the head, which is painted once.
type Pen = CanvasRenderingContext2D;
type Point = [number, number];
const RED = '#c53239', CREAM = '#ffe3ce', ORANGE = '#e89562', BRIGHT = '#fe9331', NIGHT = '#1b172d';

// A smooth line through the points, as x, y and half the thickness.
function curve(points: [number, number, number][], n: number) {
  const out: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n * (points.length - 1), k = Math.min(points.length - 2, Math.floor(t)), f = t - k, at = (j: number) => points[Math.max(0, Math.min(points.length - 1, j))];
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    out.push([0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f ** 3)) as [number, number, number]);
  }
  return out;
}
const FRONT = curve([[395, -190, 36], [335, -110, 37], [262, -38, 37], [218, 14, 38], [186, 58, 39], [184, 96, 37], [206, 122, 32], [240, 131, 25], [262, 133, 18]], 48);
const REAR = curve([[330, -120, 34], [352, -40, 38], [376, 24, 39], [408, 74, 38], [456, 108, 37], [515, 114, 36], [580, 96, 35], [650, 56, 34]], 40);

type Spine = { x: number; y: number; r: number; nx: number; ny: number }[];
// Waves run along the body, from the far end to the head.
const spine = (line: [number, number, number][], clock: number, high: number): Spine => {
  const moved = line.map(([x, y, r], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, wave = Math.sin(i * .26 - clock * 2) * high;
    return { x: x - (b[1] - a[1]) / l * wave, y: y + (b[0] - a[0]) / l * wave, r, nx: 0, ny: 0 };
  });
  moved.forEach((p, i) => { const a = moved[Math.max(0, i - 1)], b = moved[Math.min(moved.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.nx = -(b.y - a.y) / l; p.ny = (b.x - a.x) / l; });
  return moved;
};
// The part of the body between two lines, given as shares of its half thickness: -1 is the back, 1 the belly.
const ribbon = (p: Pen, s: Spine, from: number, to: number, colour: string) => {
  p.fillStyle = colour; p.beginPath();
  s.forEach((q, i) => { const x = q.x + q.nx * q.r * from, y = q.y + q.ny * q.r * from; if (i) p.lineTo(x, y); else p.moveTo(x, y); });
  for (let i = s.length - 1; i >= 0; i--) { const q = s[i]; p.lineTo(q.x + q.nx * q.r * to, q.y + q.ny * q.r * to); }
  p.fill();
};
const spikes = (p: Pen, s: Spine, first: number, last: number) => {
  p.fillStyle = ORANGE; p.beginPath();
  for (let i = first; i + 2 <= last; i += 2) {
    const a = s[i], b = s[i + 2], out = (q: Spine[0], k: number): Point => [q.x - q.nx * q.r * k, q.y - q.ny * q.r * k], [x, y] = out(a, .8), [u, v] = out(b, .8), [m, n] = out(b, 1.12), [e, f] = out(a, 1.12), tip = out(a, 1.55);
    p.moveTo(x, y); p.lineTo(e, f); p.lineTo(tip[0] - (b.x - a.x) * .3, tip[1] - (b.y - a.y) * .3); p.quadraticCurveTo((m + e) / 2 - a.nx * 5, (n + f) / 2 - a.ny * 5, m, n); p.lineTo(u, v);
  }
  p.fill();
};
// An arm, a paw and four curved claws.
const leg = (p: Pen, x: number, y: number, bend: Point, paw: Point, swing: number, claws: number[]) => {
  p.save(); p.translate(x, y); p.rotate(swing); p.strokeStyle = p.fillStyle = RED; p.lineCap = p.lineJoin = 'round';
  p.lineWidth = 19; p.beginPath(); p.moveTo(0, 0); p.quadraticCurveTo(bend[0] * .6, bend[1] * .4, bend[0], bend[1]); p.stroke();
  p.lineWidth = 13; p.beginPath(); p.moveTo(bend[0], bend[1]); p.lineTo(paw[0], paw[1]); p.stroke();
  p.beginPath(); p.arc(paw[0], paw[1], 9, 0, 7); p.fill();
  for (const a of claws) {
    p.save(); p.translate(paw[0], paw[1]); p.rotate(a); p.beginPath(); p.moveTo(2, -6); p.bezierCurveTo(12, -9, 22, -8, 27, 4); p.bezierCurveTo(20, -1, 13, 0, 8, 5); p.closePath(); p.fill(); p.restore();
  }
  p.restore();
};

const shape = (p: Pen, colour: string, path: string) => { p.fillStyle = colour; p.fill(new Path2D(path)); };
// Drawn four times larger than the units. The neck joins at 640, 520.
function paintHead(p: Pen) {
  for (const f of ['M835 478C760 440 676 468 604 506L556 531C606 560 652 590 724 592L835 565Z', 'M768 578C702 584 664 618 614 636C678 664 744 642 806 612Z', 'M856 598C794 640 750 676 672 692C756 714 824 692 876 640Z', 'M918 616C872 660 832 712 766 740C850 752 906 702 920 652Z']) shape(p, ORANGE, f);
  shape(p, CREAM, 'M832 484C762 468 712 490 664 515C698 528 722 544 737 560L710 567L748 591L720 624L786 604L796 662L836 626L858 678L896 608L836 536Z');
  shape(p, RED, 'M764 314C800 340 872 334 928 370L884 384C830 388 778 366 764 314Z');
  shape(p, ORANGE, 'M798 387C830 354 884 356 934 373C902 380 872 394 846 414Z');
  shape(p, BRIGHT, 'M818 500C822 446 888 440 908 486L960 520L1080 590C1078 640 1024 656 1008 626C978 676 904 676 892 612C826 626 766 560 818 500Z');
  shape(p, RED, 'M648 310C702 322 742 348 772 378C802 402 840 408 872 384C908 358 990 354 1042 430C1076 430 1096 406 1122 402C1168 400 1172 472 1130 476C1112 476 1102 466 1096 462C1062 506 1000 520 936 514C890 506 884 470 846 462C800 452 760 462 700 474L636 462C692 442 724 420 716 394C706 360 682 334 648 310Z');
  shape(p, ORANGE, 'M643 430C676 432 700 424 724 408L757 451C712 454 668 452 643 430Z');
  shape(p, CREAM, 'M871 536C870 506 904 504 932 511C1000 520 1062 502 1096 462C1112 476 1166 480 1160 430C1150 400 1112 400 1080 418C1104 374 1190 370 1189 446C1186 482 1172 502 1158 524L1112 572C1146 574 1142 616 1106 613C1040 600 962 602 914 582C886 572 871 556 871 536Z');
  shape(p, NIGHT, 'M897 536C902 514 932 536 986 535C1040 531 1076 510 1092 490L1172 502L1162 540L1112 574C1040 580 950 576 914 561C900 553 895 546 897 536Z');
  shape(p, CREAM, 'M1066 508L1094 524L1100 486L1122 522L1128 480L1152 524L1190 448L1100 460ZM1002 578L1020 550L1036 572L1052 546L1064 572L1080 540L1090 570L1106 534L1114 580Z');
  shape(p, BRIGHT, 'M922 368C950 402 1042 368 1040 446C1036 502 960 502 918 476C904 466 894 448 870 440L916 428L886 396L938 406Z');
  p.fillStyle = CREAM; p.beginPath(); p.arc(978, 443, 27, 0, 7); p.fill(); p.fillStyle = NIGHT; p.beginPath(); p.arc(983, 441, 20, 0, 7); p.fill(); p.fillStyle = CREAM; p.beginPath(); p.arc(990, 434, 6, 0, 7); p.fill();
}

// unit: pixels of the canvas for each unit. The returned function draws the dragon; come goes from 0, above the screen, to 1, in its place.
export function redDragon(unit: number) {
  const c = document.createElement('canvas'), k = unit / 4; c.width = Math.ceil(700 * k); c.height = Math.ceil(480 * k);
  const h = c.getContext('2d')!; h.scale(k, k); h.translate(-530, -290); paintHead(h);
  return (p: Pen, clock: number, come: number) => {
    const away = 1 - come;
    p.save(); p.translate(away * 60, away * -230);
    const rear = spine(REAR, clock + 2, 4); spikes(p, rear, 14, 39); ribbon(p, rear, -1, 1, RED); ribbon(p, rear, .74, 1, CREAM);
    p.restore();
    p.save(); p.translate(away * 150, away * -260);
    const s = spine(FRONT, clock, 4.5), i = s[23], j = s[31];
    leg(p, i.x + i.nx * i.r * .6, i.y + i.ny * i.r * .6, [-38, 2], [-50, 36], Math.sin(clock * 2) * .10, [-2.75, 2.95, 2.35, 1.75]);
    leg(p, j.x + j.nx * j.r * .5, j.y + j.ny * j.r * .5, [-8, 26], [-7, 46], Math.sin(clock * 2 + 1.4) * .12, [-3.0, 2.75, 2.1, 1.35]);
    spikes(p, s, 16, 38); ribbon(p, s, -1, 1, RED); ribbon(p, s, .54, 1, CREAM);
    const e = s[42];
    p.translate(e.x - 6, e.y); p.rotate(Math.sin(clock * 1.4) * .045 + away * .5); p.drawImage(c, -27.5, -57.5, c.width / unit, c.height / unit);
    p.restore();
  };
}
