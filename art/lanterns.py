"""Renders the paper lanterns of the New Year design "Lantern sky" as real shapes lit from inside: python3 art/lanterns.py
Needs numpy, scipy and Pillow. Writes public/art/lantern-1..4.webp and lantern-year.webp (the one with the year on it)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from lettering import F, FROM, fetch

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../public/art/')
YEAR = '2027'


def noise(rng, h, w, cells, octaves=4):
    """Soft random folds; it repeats sideways, so there is no seam around the lantern."""
    out = np.zeros((h, w))
    for o in range(octaves):
        n = cells * 2 ** o
        g = rng.standard_normal((n + 3, n))
        g = np.concatenate([g, g[:, :3]], 1)
        yy, xx = np.mgrid[0:h, 0:w]
        out += map_coordinates(g, [yy / h * n + 1, xx / w * n], order=3, mode='nearest') / 2 ** o
    return out / out.std()


def lantern(seed, size, tall, wide_top, square, tilt, roll, year=False, S=2):
    rng = np.random.default_rng(seed)
    W, H = int(size * S), int(size * 1.35 * S)
    unit = H * .60 / tall                            # pixels for one unit
    v, u = np.mgrid[0:H, 0:W].astype(float)
    x = (u - W / 2) / unit; y = -(v - H * .5) / unit
    c, s = np.cos(roll), np.sin(roll); x, y = c * x - s * y, s * x + c * y
    # The camera looks up at the lantern. Its own upright axis is z, its middle is at 0.
    ct, st = np.cos(tilt), np.sin(tilt)
    fold = noise(rng, 512, 1024, 4, 5); fine = noise(rng, 512, 1024, 26, 3)
    def tex(a, phi, z): return map_coordinates(a, [np.clip((z / tall + .5) * 511, 0, 511), (phi / (2 * np.pi) % 1) * 1023], order=1, mode='nearest')
    def radius(z, phi):
        t = np.clip(z / tall + .5, 0, 1)
        r = .5 * (.86 + (wide_top - .86) * np.sin(np.minimum(t, .8) / .8 * np.pi / 2))
        r = r * (1 - np.clip((t - .72) / .28, 0, 1) ** 3.4) ** (1 / 2.6)
        return r * (1 + square * np.cos(4 * phi) * np.clip(t * 1.6, .15, 1))
    n, far = 170, 1.25; D = np.zeros(x.shape)
    hit = np.zeros(x.shape, int)                     # 1 paper from outside, 2 the inside seen through the opening
    P = np.zeros((3,) + x.shape); within = np.zeros(x.shape, bool); below = np.zeros(x.shape, bool); done = np.zeros(x.shape, bool)
    last_z = None
    for i in range(n):
        d = -far + 2 * far * i / n
        px, py, pz = x, d * ct - y * st, y * ct + d * st
        phi = np.arctan2(px, -py); rho = np.hypot(px, py)
        inside = (np.abs(pz) < tall / 2) & (rho < radius(pz, phi))
        enter = inside & ~within & (hit == 0)
        mouth = enter & (last_z is not None) & (last_z < -tall / 2 if last_z is not None else False)
        paper = enter & ~mouth
        hit[paper] = 1; hit[mouth] = 2
        leave = within & ~inside & (hit == 2) & ~done
        for k, q in enumerate((px, py, pz)): P[k][paper] = q[paper]; P[k][leave] = q[leave]
        D[paper] = d; done |= paper | leave
        within = inside; last_z = pz
    # Closer to the exact spot, so the year has clean edges.
    lo, hi = D - 2 * far / n, D.copy()
    for _ in range(9):
        mid = (lo + hi) / 2; pz = y * ct + mid * st; py = mid * ct - y * st
        inn = (np.abs(pz) < tall / 2) & (np.hypot(x, py) < radius(pz, np.arctan2(x, -py)))
        hi = np.where(inn, mid, hi); lo = np.where(inn, lo, mid)
    one = hit == 1
    P[1][one] = (hi * ct - y * st)[one]; P[2][one] = (y * ct + hi * st)[one]
    X, Y, Z = P; phi = np.arctan2(X, -Y)
    flame = -tall / 2 + .10
    d2 = X ** 2 + Y ** 2 + (Z - flame) ** 2
    t = np.clip(Z / tall + .5, 0, 1)
    light = .30 / (.16 + d2) * .62 + .30 * (1 - t) ** 1.4 + .27
    # How the paper stands to the camera, from its own shape, and its folds.
    dz = tex(fold, phi, Z + .012) - tex(fold, phi, Z - .012); dp = tex(fold, phi + .03, Z) - tex(fold, phi - .03, Z)
    face = np.clip(np.cos(phi) * ct, -1, 1)
    light = light * (1 - .22 * (1 - np.abs(face)) ** 1.6) * (1 + .16 * dz - .20 * dp + .022 * tex(fine, phi, Z))
    seam = np.zeros_like(light)
    for a in (-.62, .95, 2.5, -2.2): seam += np.exp(-((np.angle(np.exp(1j * (phi - a)))) / .012) ** 2)
    light *= 1 - .17 * np.clip(seam, 0, 1)
    rim = np.exp(-((Z + tall / 2) / .014) ** 2) * (hit == 1)
    light = np.where(hit == 2, light * 1.12 + .10, light) * (1 - .35 * rim)
    ink = np.zeros_like(light)
    if year:
        font = ImageFont.truetype(year, 330)
        im = Image.new('L', (1500, 600)); dr = ImageDraw.Draw(im); box = dr.textbbox((0, 0), YEAR, font=font)
        dr.text((750 - (box[0] + box[2]) / 2, 300 - (box[1] + box[3]) / 2), YEAR, font=font, fill=255)
        a = np.asarray(im, float) / 255
        wide = box[2] - box[0]; span = .92             # the year's width in units along the paper
        ink = map_coordinates(gaussian_filter(a, 1.6), [300 - (Z - .05) * wide / span, 750 + phi * .5 * wide / span], order=1, mode='constant') * (hit == 1)
        ink *= np.clip(.93 + .05 * tex(fine, phi, Z), 0, 1)
    k = np.clip(light, 0, 2.2)
    rgb = np.stack([np.clip(.60 + .52 * k, 0, 1.15), np.clip(.115 + .74 * k ** 1.05, 0, 1.12), np.clip(-.03 + .33 * k ** 2, 0, .95)], -1)
    # The paper is cooler and duller at the top, where less light reaches it.
    top = (np.clip((t - .45) / .55, 0, 1) ** 1.5)[..., None] * (hit == 1)[..., None]
    rgb = rgb * (1 - top * np.array([.16, .22, .02]))
    rgb = rgb * (1 - ink[..., None]) + ink[..., None] * np.array([.42, .075, .02]) * (.55 + .5 * k[..., None])
    alpha = (hit > 0).astype(float)
    # The flame, and the wire ring that holds it.
    fx, fy = 0, flame * ct
    f = np.exp(-(((x - fx) / .052) ** 2 + ((y - fy - .01) / (.085)) ** 2) ** .9)
    haze = np.exp(-(((x - fx) / .26) ** 2 + ((y - fy) / .20) ** 2))
    rgb = rgb + (haze * .42 * (hit > 0))[..., None] * np.array([.5, .62, .42]) + (f * (hit > 0))[..., None] * np.array([1, 1, .95]) * (1 if tilt > .3 else .75)
    rgb = np.clip(rgb, 0, 1) * alpha[..., None]
    small = lambda a: a.reshape(H // S, S, W // S, S).mean((1, 3))
    alpha = small(alpha); rgb = np.stack([small(rgb[..., i]) for i in range(3)], -1)
    # The light around it.
    h, w = alpha.shape
    glow = gaussian_filter(rgb.mean(-1), w * .035) * .55 + gaussian_filter(rgb.mean(-1), w * .10) * .5
    edge = np.minimum.reduce([np.arange(w)[None, :].repeat(h, 0), np.arange(w)[::-1][None, :].repeat(h, 0), np.arange(h)[:, None].repeat(w, 1), np.arange(h)[::-1][:, None].repeat(w, 1)]) / (w * .12)
    ga = np.clip(glow * .85 * np.clip(edge, 0, 1), 0, 1) * (1 - alpha)
    full = alpha + ga
    colour = (rgb + ga[..., None] * np.array([1, .56, .14])) / np.maximum(full, 1e-4)[..., None]
    out = np.dstack([np.clip(colour, 0, 1), np.clip(full, 0, 1)])
    return Image.fromarray((out * 255 + .5).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    import sys
    FROM["Kalam-Bold"] = "ofl/kalam/Kalam-Bold.ttf"; fetch("Kalam-Bold"); font = F + "Kalam-Bold.ttf"
    for i, a in enumerate(((3, 200, 1.35, 1.02, .035, .42, .05), (8, 200, 1.5, .98, .05, .16, -.10), (12, 200, 1.25, 1.06, .02, .62, .16), (21, 200, 1.42, 1.0, .06, .3, -.03)), 1):
        lantern(*a).save(f'{OUT}lantern-{i}.webp', quality=80)
    lantern(5, 620, 1.28, 1.12, .025, .27, .04, year=font).save(f'{OUT}lantern-year.webp', quality=82)
