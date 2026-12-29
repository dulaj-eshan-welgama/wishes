"""Renders the clock tower and the big wheel of the New Year design "London": python3 art/london.py
The stone is a relief lit by floodlights from below. Needs numpy, scipy and Pillow. Writes public/art/london-tower.webp (see-through sky)."""
import math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.abspath(__file__))
U = 36                                               # pixels for a metre on the flat faces
W, H = 1000, 1300                                    # the picture
rng = np.random.default_rng(12)


class Face:
    """One flat side: how far each spot stands out, its colour, and its own light. y counts metres up from the bottom."""
    def __init__(s, wide, tall, stone=(.80, .66, .46)):
        s.w, s.h = wide, tall; s.px = (int(tall * U), int(wide * U))
        s.up = Image.new('F', s.px[::-1], .5); s.col = Image.new('RGB', s.px[::-1], tuple(int(c * 255) for c in stone)); s.lit = Image.new('RGB', s.px[::-1])
        s.a, s.b, s.c = (ImageDraw.Draw(i) for i in (s.up, s.col, s.lit))
    def xy(s, *p): return [(x * U, (s.h - y) * U) for x, y in p]
    def box(s, x0, y0, x1, y1, up=None, col=None, lit=None): s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], up, col, lit)
    def poly(s, pts, up=None, col=None, lit=None):
        q = s.xy(*pts)
        if up is not None: s.a.polygon(q, fill=up)
        if col: s.b.polygon(q, fill=col)
        if lit: s.c.polygon(q, fill=lit)
    def disc(s, x, y, r, up=None, col=None, lit=None):
        s.poly([(x + r * math.cos(i / 90 * math.pi), y + r * math.sin(i / 90 * math.pi)) for i in range(180)], up, col, lit)
    def arch(s, x, y, w, h, **k):
        """A pointed opening: x is its middle, y its foot."""
        top = [(x + w / 2 * math.cos(t) ** 1.0 * (1 if t <= math.pi / 2 else 1), y + h - w * .8 + w * .8 * math.sin(t) ** .8) for t in np.linspace(0, math.pi, 21)]
        s.poly([(x - w / 2, y), (x + w / 2, y)] + top, **k)
    def shade(s, flood, warm=(1.0, .72, .38)):
        """flood: how strong the floodlight is at each height."""
        up = gaussian_filter(np.asarray(s.up, float), .8); h, w = up.shape
        gy, gx = np.gradient(up * U * .30)
        n = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
        # Light from below, and a little from the left. Hollows get less of it.
        lamp = np.clip((gy * -.62 * -1 + gx * -.28 * -1 + .42) * n, .03, 1.6)
        hollow = np.clip(1 + (up - gaussian_filter(up, U * .35)) * 1.5, .25, 1.35)
        ym = (np.arange(h)[::-1] / U)[:, None]
        grain = gaussian_filter(rng.standard_normal((h, w)), 1.6) * .22 + gaussian_filter(rng.standard_normal((h, w)), 14) * 1.3
        light = lamp * hollow * flood(ym) * (1 + grain * .28)
        rgb = np.asarray(s.col, float) / 255 * light[..., None] * np.array(warm) * 1.75
        return rgb + (np.asarray(s.lit, float) / 255) ** 1.5 * 1.25


GOLD, DARK, IRON = (240, 178, 74), (46, 38, 34), (70, 78, 92)


def shaft():
    """The four storeys below the clock: tall ribs, narrow windows, rows of small arches."""
    f = Face(12, 52)
    for i in range(8): f.box(1.55 + i * 1.27 - .10, 0, 1.55 + i * 1.27 + .10, 52, up=.86)
    for level in range(6):
        y = level * 8.9 - 3
        for i in range(7):
            x = 1.55 + (i + .5) * 1.27
            f.arch(x, y + 1.7, .80, 6.0, up=.34)
            if i in (1, 3, 5): f.arch(x, y + 2.0, .42, 5.2, up=.02, col=DARK)
            else: f.box(x - .04, y + 1.7, x + .04, y + 7.4, up=.6)
            f.box(x - .4, y + 4.4, x + .4, y + 4.62, up=.7)
        f.box(1.2, y + 8.05, 10.8, y + 8.35, up=1.05); f.box(1.2, y + 8.85, 10.8, y + 9.1, up=1.0); f.box(1.2, y + .55, 10.8, y + .8, up=.95)
        for i in range(14): f.disc(1.55 + (i + .5) * .635, y + 8.6 - .02, .19, up=.15); f.arch(1.55 + (i + .5) * .635, y + .85, .44, .72, up=.12)
    for x in (0, 10.75):
        f.box(x, 0, x + 1.25, 52, up=1.15); f.box(x + .28, 0, x + .97, 52, up=1.4)
        for y in np.arange(.4, 52, 2.95): f.box(x - .05, y, x + 1.3, y + .24, up=1.75); f.arch(x + .62, y + .5, .38, 1.9, up=1.05)
    return f


def dial():
    f = Face(13.2, 11.6)
    f.box(0, 0, 13.2, 11.6, up=.8); f.box(1.3, .9, 11.9, 11.0, up=.45, col=(214, 160, 84))
    for x in (0, 12.0): f.box(x, 0, x + 1.2, 11.6, up=1.3); [f.arch(x + .6, y, .5, 1.9, up=.8) for y in np.arange(.4, 10, 2.4)]
    f.box(0, 0, 13.2, .55, up=1.7, col=GOLD); f.box(0, 11.05, 13.2, 11.6, up=1.7, col=GOLD)
    for i in range(22): f.arch(.6 + i * .57, .62, .34, .55, up=.1); f.disc(.6 + i * .57, 11.3, .13, up=1.0, col=DARK)
    cx, cy = 6.6, 6.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            for r, u in ((1.02, 1.0), (.74, .5), (.42, 1.1), (.18, .4)): f.disc(cx + sx * 3.95, cy + sy * 3.95, r, up=u, col=GOLD)
    f.box(cx - 5.1, cy - 5.1, cx + 5.1, cy - 4.85, up=1.2, col=GOLD); f.box(cx - 5.1, cy + 4.85, cx + 5.1, cy + 5.1, up=1.2, col=GOLD)
    for x in (cx - 5.1, cx + 4.85): f.box(x, cy - 5.1, x + .25, cy + 5.1, up=1.2, col=GOLD)
    f.disc(cx, cy, 4.35, up=1.35, col=GOLD); f.disc(cx, cy, 4.05, up=.9, col=(60, 48, 30)); f.disc(cx, cy, 3.9, up=1.0, col=GOLD)
    glass, ink = (255, 240, 200), (0, 0, 0)
    f.disc(cx, cy, 3.72, up=.6, col=ink, lit=glass)
    def ring(r0, r1, colour): f.disc(cx, cy, r1, lit=colour); f.disc(cx, cy, r0, lit=glass)
    dark = (38, 28, 20)
    ring(3.42, 3.60, dark); ring(2.96, 3.04, dark); ring(1.95, 2.05, dark)
    def bar(a, r0, r1, w0, w1, colour):
        s, c = math.sin(a), math.cos(a)
        f.poly([(cx + s * r0 - c * w0, cy + c * r0 + s * w0), (cx + s * r0 + c * w0, cy + c * r0 - s * w0), (cx + s * r1 + c * w1, cy + c * r1 - s * w1), (cx + s * r1 - c * w1, cy + c * r1 + s * w1)], lit=colour)
    for i in range(60): bar(i * math.pi / 30, 3.04, 3.42, .035, .035, dark)
    strokes = {1: 1, 2: 2, 3: 3, 4: 4, 5: 2, 6: 3, 7: 4, 8: 5, 9: 3, 10: 2, 11: 3, 12: 4}
    for hour, k in strokes.items():
        for j in range(k): bar(hour * math.pi / 6 + (j - (k - 1) / 2) * .055, 2.12, 2.90, .036, .05, dark)
    for i in range(24): bar(i * math.pi / 12, .5, 1.95, .018, .022, (120, 96, 62))
    for i in range(12): f.disc(cx + 1.25 * math.sin(i * math.pi / 6 + .13), cy + 1.25 * math.cos(i * math.pi / 6 + .13), .30, lit=(150, 124, 84)); f.disc(cx + 1.25 * math.sin(i * math.pi / 6 + .13), cy + 1.25 * math.cos(i * math.pi / 6 + .13), .25, lit=glass)
    # Midnight: both hands point up.
    bar(math.pi, 0, .9, .10, .16, (8, 8, 14)); bar(0, 0, 3.32, .15, .05, (8, 8, 14)); bar(0, 0, 2.0, .26, .16, (8, 8, 14)); f.disc(cx, cy, .34, lit=(8, 8, 14))
    return f


def belfry():
    f = Face(12.6, 6.4)
    f.box(0, 0, 12.6, 6.4, up=.8)
    for i in range(7):
        x = 1.5 + (i + .5) * 1.372
        f.arch(x, .7, 1.02, 4.4, up=.1, col=DARK, lit=(255, 226, 150)); f.box(x - .05, .7, x + .05, 4.4, up=.5, col=(120, 90, 50), lit=(60, 40, 14))
        for y in (1.5, 2.3, 3.1): f.box(x - .5, y, x + .5, y + .10, lit=(150, 110, 50))
    for x in (0, 11.4): f.box(x, 0, x + 1.2, 6.4, up=1.5)
    f.box(0, 0, 12.6, .5, up=1.6, col=GOLD); f.box(0, 5.5, 12.6, 6.4, up=1.7, col=GOLD)
    for i in range(20): f.arch(.5 + i * .61, 5.62, .36, .6, up=.9, col=DARK)
    return f


def roof(tall, rows, lit=False):
    """Iron tiles with little dormer windows. It gets narrower when it is put in place."""
    f = Face(12, tall, (.30, .34, .42))
    for y in np.arange(0, tall, .42):
        f.box(0, y, 12, y + .10, up=.9)
        for i in range(30): f.box(i * .4 + (.2 if int(y / .42) % 2 else 0), y, i * .4 + .05 + (.2 if int(y / .42) % 2 else 0), y + .42, up=.25)
    for x in (0, 11.5): f.box(x, 0, x + .5, tall, up=1.5, col=GOLD)
    for y, n in rows:
        for i in range(n):
            x = 12 * (i + .5) / n
            f.poly([(x - .62, y), (x + .62, y), (x + .62, y + 1.0), (x, y + 2.1), (x - .62, y + 1.0)], up=1.6, col=GOLD); f.arch(x, y + .12, .7, 1.15, up=.2, col=DARK, lit=(120, 84, 30))
    f.box(0, 0, 12, .35, up=1.6, col=GOLD); f.box(0, tall - .3, 12, tall, up=1.6, col=GOLD)
    return f


def lantern_stage():
    f = Face(6, 4)
    f.box(0, 0, 6, 4, up=.7, col=GOLD)
    for i in range(6): f.arch(.5 + i, .5, .74, 2.8, up=.1, col=DARK, lit=(255, 214, 130))
    f.box(0, 0, 6, .4, up=1.6, col=GOLD); f.box(0, 3.4, 6, 4, up=1.6, col=GOLD)
    return f


# The camera stands low and to the left of the near corner.
K, CX, BASE, FAR, TURN = 14.6, 345, 1452, 300, math.radians(27)
def see(x, z, y):
    """x along the front side, z along the other, y up. The near corner is x=6.6, z=-6.6 of a tower around 0,0."""
    a = x * math.cos(TURN) + z * math.sin(TURN); d = z * math.cos(TURN) - x * math.sin(TURN)
    s = K * FAR / (FAR + d + 7)
    return CX + a * s, BASE - y * s


S = 2
canvas = np.zeros((H * S, W * S, 4))


def put(rgb, corners, dim=1.0, tint=(1, 1, 1)):
    """Lays a flat picture on four corners: bottom left, bottom right, top right, top left."""
    h, w = rgb.shape[:2]
    dst = [(x * S, y * S) for x, y in corners]
    xs = [p[0] for p in dst]; ys = [p[1] for p in dst]
    x0, x1, y0, y1 = max(0, int(min(xs)) - 1), min(W * S, int(max(xs)) + 2), max(0, int(min(ys)) - 1), min(H * S, int(max(ys)) + 2)
    if x0 >= x1 or y0 >= y1: return
    yy, xx = np.mgrid[y0:y1, x0:x1] + .5
    # Where each spot of the screen is on the face, across and up. Even all the way up, also on the pointed roofs.
    p0, p1, p2, p3 = (np.array(p)[:, None, None] for p in dst); at = np.stack([xx, yy]); u = np.full(xx.shape, .5); v = np.full(xx.shape, .5)
    for _ in range(12):
        off = (1 - v) * ((1 - u) * p0 + u * p1) + v * ((1 - u) * p3 + u * p2) - at
        du = (1 - v) * (p1 - p0) + v * (p2 - p3); dv = (1 - u) * (p3 - p0) + u * (p2 - p1)
        det = du[0] * dv[1] - du[1] * dv[0]; det = np.where(np.abs(det) < 1e-6, 1e-6, det)
        u = np.clip(u - (off[0] * dv[1] - off[1] * dv[0]) / det, -3, 4); v = np.clip(v - (du[0] * off[1] - du[1] * off[0]) / det, -.5, 1.5)
    u, v = u * w, (1 - v) * h
    blur = max(.01, h / max(1, max(ys) - min(ys)) * .42)
    soft = np.stack([gaussian_filter(rgb[..., i], blur) for i in range(3)], -1)
    inside = (u >= 0) & (u <= w) & (v >= 0) & (v <= h)
    part = canvas[y0:y1, x0:x1]
    for i in range(3): part[..., i][inside] = map_coordinates(soft[..., i], [v[inside] - .5, u[inside] - .5], order=1, mode='nearest') * dim * tint[i]
    part[..., 3][inside] = 1


def ring_quads(tex, y0, y1, half0, half1=None, side=.42, tint=(.86, .92, 1.1)):
    """The two sides that can be seen of a square stage."""
    b = half0 if half1 is None else half1
    put(tex, [see(-half0, -half0, y0), see(half0, -half0, y0), see(b, -b, y1), see(-b, -b, y1)])
    put(tex, [see(half0, -half0, y0), see(half0, half0, y0), see(b, b, y1), see(b, -b, y1)], side, tint)


def wheel():
    """The big wheel, turned a little away, in blue light."""
    im = Image.new('RGB', (W * S, H * S)); d = ImageDraw.Draw(im)
    cx, cy, R, flat = 722 * S, 930 * S, 262 * S, .74
    at = lambda a, r, off=0: (cx + math.cos(a) * r * flat + off, cy + math.sin(a) * r)
    n = 64
    for i in range(n):                               # cables
        a = i / n * 2 * math.pi
        d.line([at(a, R * .93), (cx + (7 if i % 2 else -7) * S, cy)], fill=(20, 40, 104), width=1)
    for r, off, w, c in ((1, -5 * S, 3 * S, (70, 130, 255)), (1, 5 * S, 3 * S, (90, 150, 255)), (.93, 0, 2 * S, (60, 96, 240))):
        pts = [at(i / 360 * 2 * math.pi, R * r, off) for i in range(361)]; d.line(pts, fill=c, width=w, joint='curve')
    for i in range(128):                             # the lattice of the rim
        a, b = i / 128 * 2 * math.pi, (i + 1) / 128 * 2 * math.pi
        d.line([at(a, R, -5 * S if i % 2 else 5 * S), at(b, R * .93)], fill=(64, 108, 236), width=S); d.line([at(a, R * .93), at(b, R, 5 * S if i % 2 else -5 * S)], fill=(50, 84, 214), width=S)
    core = np.asarray(im, float) / 255
    caps = Image.new('RGB', im.size); c = ImageDraw.Draw(caps)
    for i in range(32):
        x, y = at((i + .5) / 32 * 2 * math.pi, R * 1.045); r = 6.4 * S
        c.ellipse([x - r * .8, y - r, x + r * .8, y + r], fill=(176, 206, 255)); c.ellipse([x - r * .5, y - r * .2, x + r * .5, y + r * .8], fill=(214, 228, 255))
    # Its two legs and the hub.
    for x in (-86, 74): c.line([(cx, cy), (cx + x * S, cy + 420 * S)], fill=(64, 78, 138), width=5 * S)
    c.ellipse([cx - 13 * S, cy - 13 * S, cx + 13 * S, cy + 13 * S], fill=(140, 170, 255))
    core = np.maximum(core, np.asarray(caps, float) / 255)
    glow = sum(np.stack([gaussian_filter(core[..., k], s * S) for k in range(3)], -1) * g for s, g in ((4, 1.0), (14, 1.5), (46, 2.0)))
    light = core * .95 + glow * np.array([.42, .6, 1.0])
    alpha = np.clip(light.max(-1), 0, 1)
    canvas[..., :3] = light; canvas[..., 3] = alpha


wheel()
behind = canvas.copy()
canvas[:] = 0
flood = lambda lo, hi: (lambda y: lo + (hi - lo) * np.clip(y / 52, 0, 1) ** 1.6)
ring_quads(shaft().shade(lambda y: .40 + .62 * np.clip((y - 8) / 44, 0, 1) ** 1.7 + .10 * np.sin(y * .7)), 0, 52, 6)
ring_quads(dial().shade(lambda y: 1.05 - .018 * y), 51.4, 63, 6.6, side=.62)
ring_quads(belfry().shade(lambda y: 1.05 + 0 * y), 63, 69.4, 6.3, side=.62)
for x, z in ((-6.3, -6.3), (6.3, 6.3), (6.3, -6.3)):  # small spires on the corners
    t = Face(1.4, 5); t.box(0, 0, 1.4, 5, up=1, col=GOLD); t.box(.3, 0, .5, 5, up=1.5); t.box(.9, 0, 1.1, 5, up=.4); q = t.shade(lambda y: .85 - .08 * y)
    a, b = see(x, z, 69.2), see(x, z, 74.6); put(q, [(a[0] - 10, a[1]), (a[0] + 10, a[1]), (b[0] + .8, b[1]), (b[0] - .8, b[1])])
ring_quads(roof(9.5, ((.7, 5), (4.2, 3))).shade(lambda y: 1.0 - .055 * y), 69.4, 78.4, 5.9, 2.9, side=.5)
ring_quads(lantern_stage().shade(lambda y: 1.05 + 0 * y), 78.4, 82.2, 2.9, side=.66)
ring_quads(roof(12, ((.5, 3),)).shade(lambda y: .95 - .035 * y), 82.2, 94, 2.9, .22, side=.5)
mast = Face(1, 6); mast.box(0, 0, 1, 6, up=1, col=GOLD); a, b = see(0, 0, 93.6), see(0, 0, 98.6)
put(mast.shade(lambda y: .9 + 0 * y), [(a[0] - 2.4, a[1]), (a[0] + 2.4, a[1]), (b[0] + .7, b[1]), (b[0] - .7, b[1])])
o = see(0, 0, 96); yy, xx = np.mgrid[0:H * S, 0:W * S]
ball = np.hypot(xx - o[0] * S, yy - o[1] * S) < 5 * S; canvas[ball] = [.95, .68, .28, 1]

# Light spills from the clocks and the bell room.
tower = canvas.copy(); bright = np.clip(tower[..., :3] - .82, 0, 1) * tower[..., 3:]
spill = sum(np.stack([gaussian_filter(bright[..., k], s * S) for k in range(3)], -1) * g for s, g in ((3, .5), (12, .9), (40, 1.3)))
a = tower[..., 3:]
rgb = tower[..., :3] * a + behind[..., :3] * (1 - a) + spill * np.array([1, .84, .56])
alpha = np.clip(np.maximum(a[..., 0] + behind[..., 3] * (1 - a[..., 0]), spill.max(-1)), 0, 1)
rgb = 1 - np.exp(-np.clip(rgb, 0, None) * 1.35)       # like film: bright parts do not burn out
rgb = rgb * a + np.clip(tower[..., :3] * 0 + (behind[..., :3] + spill), 0, 1) * (1 - a)
out = np.dstack([np.clip(rgb / np.where(a > .5, 1, np.maximum(alpha[..., None], 1e-3)), 0, 1), alpha])
pre = out.copy(); pre[..., :3] *= out[..., 3:]
pre = pre.reshape(H, S, W, S, 4).mean((1, 3)); pre[..., :3] /= np.maximum(pre[..., 3:], 1e-3)
Image.fromarray((np.clip(pre, 0, 1) * 255 + .5).astype('uint8'), 'RGBA').save(os.path.join(HERE, '../public/art/london-tower.webp'), quality=80)
