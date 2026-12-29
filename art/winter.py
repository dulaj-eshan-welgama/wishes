"""Paints the snowy evening of the New Year design "Winter night": python3 art/winter.py (needs numpy, scipy and Pillow)
Writes public/art/winter-tall.webp and winter-wide.webp. The stars that twinkle, the shooting star and the snowfall are in components/new-year/winter.ts."""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, zoom

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/art/')


def noise(rng, h, w, cy, cx, octaves=5, fade=.55):
    out = np.zeros((h, w))
    for o in range(octaves):
        a, b = max(2, int(cy * 2 ** o)), max(2, int(cx * 2 ** o))
        if a > h or b > w: break
        out += zoom(rng.standard_normal((a + 3, b + 3)), (h / a, w / b), order=3)[int(h / a):int(h / a) + h, int(w / b):int(w / b) + w][:h, :w] * fade ** o
    return out / out.std()


def mix(stops, t):
    at = [s[0] for s in stops]
    return np.stack([np.interp(t, at, [s[1][i] for s in stops]) for i in range(3)], -1)


def tree(tall, seed, warm=.5, near=1.0):
    """A spruce under snow, drawn branch by branch from the top down. The last light comes from the right."""
    S = 3; H = int(tall * S); W = int(H * .66); r = random.Random(seed)
    im = Image.new('RGBA', (W, H + int(.02 * H))); d = ImageDraw.Draw(im); cx = W / 2
    d.polygon([(cx - H * .003, H * .05), (cx + H * .003, H * .05), (cx + H * .016, H), (cx - H * .016, H)], fill=(24, 24, 38, 255))
    needles = [(9, 20, 38), (13, 30, 50), (20, 42, 62), (28, 54, 74)]
    def snow(side, up):
        """Blue in the shade, pale on top, a little rose where the light comes in."""
        a = min(1, max(0, .16 + .46 * up + .16 * side + r.uniform(-.2, .2)))
        c = [42 + 150 * a, 66 + 140 * a, 126 + 112 * a]; k = max(0, side) * warm * a * .55
        return (int(min(255, c[0] + 44 * k)), int(c[1] - 6 * k), int(c[2] - 48 * k), 255)
    tiers = 30
    for i in range(tiers):
        t = (i + .4) / tiers; y0 = H * (.03 + .90 * t ** .94); reach = W * .47 * (t ** .82) * r.uniform(.86, 1.08) + W * .012
        n = 5 + int(t * 9)
        order = sorted((math.sin(r.uniform(0, math.pi * 2) if j > 1 else (math.pi / 2 if j else -math.pi / 2)) for j in range(n)), key=lambda s: -abs(s))
        for s in order:                              # s: how far the branch points to the side; near 0 it points at us
            L = reach * (.28 + .72 * abs(s)) * r.uniform(.8, 1.08); droop = H * (.018 + .040 * t) * (1.5 - .6 * abs(s)); sx = 1 if s > 0 else -1
            m = max(6, int(L / (H * .0062))); pts = []
            for k in range(m + 1):
                u = k / m; pts.append((cx + sx * L * u, y0 + droop * (u ** 1.35) * 1.6 - droop * .55 * u ** 4 + (1 - abs(s)) * H * .016 * u))
            for k, (x, y) in enumerate(pts):         # needles hang from the branch
                u = k / m; size = H * (.0155 + .017 * t) * (1.08 - .62 * u)
                for _ in range(7):
                    a = r.uniform(.10, .90) * math.pi; l = size * r.uniform(.5, 1.15); c = needles[min(3, int(r.random() * 2.4 + (1.2 if sx > 0 else .2) * u))]
                    d.line([(x, y), (x + math.cos(a) * l * .8 + sx * l * .45, y + math.sin(a) * l)], fill=c + (255,), width=max(1, int(S * .8)))
            for k, (x, y) in enumerate(pts):         # snow lies on top in soft lumps
                u = k / m
                if math.sin(k * .9 + i * 2.1 + s * 5) + r.random() * 1.3 > .28:
                    b = H * (.0042 + .0046 * t) * (1.12 - .55 * u) * r.uniform(.6, 1.35); off = r.uniform(-.8, .25) * b
                    d.ellipse([x - b * 1.35, y + off - b * .55, x + b * 1.35, y + off + b * .75], fill=snow(sx * u, .05))
                    d.ellipse([x - b * 1.05, y + off - b * .75, x + b * 1.1, y + off + b * .25], fill=snow(sx * u, .95))
    d.line([(cx, 0), (cx, H * .07)], fill=(120, 146, 196, 255), width=int(S * 1.6))
    return im.resize((W // S, im.height // S), Image.LANCZOS)


def scene(w, h, name, trees, sun, land, seed=4):
    rng = np.random.default_rng(seed); r = random.Random(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float); hor = h * land; t = yy / hor; unit = min(w, h * .72)
    sky = mix(((0, (3, 9, 38)), (.35, (8, 26, 84)), (.62, (24, 58, 138)), (.80, (76, 92, 164)), (.90, (176, 124, 158)), (.97, (246, 168, 116)), (1.02, (255, 196, 128))), t)
    side = np.exp(-((xx - sun * w) / (unit * .75)) ** 2)[..., None]
    cold = mix(((0, (3, 9, 38)), (.35, (8, 25, 80)), (.62, (18, 48, 118)), (.85, (38, 64, 132)), (1.02, (78, 92, 150))), t)
    sky = cold + (sky - cold) * (.22 + .78 * side)
    # A band of far stars, with darker dust in it.
    a = (xx * .62 + (yy - h * .30) * .78 - w * .30) / unit; cloud = noise(rng, h, w, 7, 6, 7, .62); dust = noise(rng, h, w, 9, 9, 6, .6)
    band = np.exp(-(a / .15) ** 2) * np.clip(.42 + .40 * cloud, 0, 1.7) * np.clip(1 - .35 * np.clip(dust, 0, 2), .2, 1) * np.clip(1.25 - t * 1.25, 0, 1)
    sky += band[..., None] * np.array([34, 74, 150])
    speck = rng.random((h, w)); s = np.zeros((h, w))
    s[speck > 1 - .0022 - .009 * np.clip(band, 0, 1)] = 1; s *= rng.random((h, w)) ** 3 * np.clip(1.15 - t, 0, 1)
    sky += np.clip(s * 330 + gaussian_filter(s, .7) * 420, 0, 230)[..., None] * np.array([.86, .93, 1])
    # Long thin clouds that catch the last light.
    c = np.clip(noise(rng, h, w, 16, 3, 5, .55) - .35, 0, 2) * np.exp(-((t - .83) / .075) ** 2) * (.25 + .9 * side[..., 0])
    sky += (np.clip(c, 0, 1.2) * .55)[..., None] * (np.array([255, 142, 122]) - sky)
    d = np.hypot((xx - sun * w), (yy - hor * .985) * 1.25) / unit
    sky += np.exp(-(d / .34) ** 1.2)[..., None] * np.array([120, 62, 18]) + np.exp(-(d / .045) ** 1.1)[..., None] * np.array([190, 170, 120])
    img = sky
    # Hills, bluer and darker the nearer they are.
    for k, (base, high, cells, colour) in enumerate(((.965, .034, 3, (92, 88, 146)), (.985, .030, 5, (58, 68, 128)), (1.012, .034, 6, (34, 50, 104)))):
        ridge = hor * base - h * high * (noise(rng, 4, w, 2, cells * w / unit, 6, .48)[1] * .5 + .35)
        edge = np.clip(yy - ridge[None, :] + .5, 0, 1)[..., None]; lit = np.exp(-((xx - sun * w) / (unit * .42)) ** 2)[..., None] * (.42 - .12 * k)
        col = np.array(colour, float) * (1 - lit) + np.array([226, 142, 128]) * lit; fog = np.clip((yy - ridge[None, :]) / (h * .06), 0, 1)[..., None]
        img = img * (1 - edge) + (col * (1 - .22 * fog) + np.array([74, 90, 150]) * .22 * fog) * edge
    im = Image.fromarray(np.clip(img, 0, 255).astype('uint8'))
    # The dark edge of the forest, then the snow in soft banks, then the near trees standing on them.
    far = Image.new('RGBA', (w, h)); x = -20
    small = [tree(max(40, unit * .16), 60 + i, .3) for i in range(5)]
    while x < w + 20:
        k = r.choice(small); f = r.uniform(.55, 1.0); q = k.resize((max(1, int(k.width * f)), max(1, int(k.height * f)))); gap = abs(x / w - sun) * w / unit
        if gap > .10 or r.random() < .4: far.alpha_composite(q, (max(0, int(x)), int(hor * 1.035 - q.height)))
        x += unit * r.uniform(.018, .05)
    haze = np.asarray(far, float).copy(); haze[..., :3] = haze[..., :3] * .66 + np.array([44, 62, 118]) * .34
    im = Image.alpha_composite(im.convert('RGBA'), Image.fromarray(haze.astype('uint8'), 'RGBA'))
    grain = noise(rng, h, w, 90, 60, 3, .7); soft = noise(rng, h, w, 9, 3, 5, .5)
    banks = []
    for k, (base, high, f, ph) in enumerate(((1.035, .010, 1.7, .4), (1.075, .017, 1.15, 2.1), (1.14, .024, .8, 4.0), (1.235, .028, .62, .9))):
        u = xx[0] / unit; line = hor * base + h * high * (np.sin(u * f * 3.1 + ph) + .5 * np.sin(u * f * 6.7 + ph * 2.3))
        banks.append(line)
    def bank(im, k):
        line = banks[k]; a = np.asarray(im.convert('RGB'), float); deep = (yy - line[None, :]) / h; edge = np.clip(yy - line[None, :] + .5, 0, 1)[..., None]
        slope = -np.gradient(gaussian_filter(line, 3))[None, :] * 3.2
        glow = np.exp(-((xx - sun * w) / (unit * .55)) ** 2) * np.exp(-deep / .10)
        light = .40 + .30 * slope + .26 * np.exp(-deep / .018) - .75 * np.clip(deep, 0, .30) + .035 * soft + .016 * grain - .02 * k
        col = mix(((0, (18, 34, 84)), (.35, (62, 92, 160)), (.62, (136, 164, 218)), (1, (236, 240, 252))), np.clip(light, 0, 1))
        col += glow[..., None] * np.array([74, 26, -18]) * (.85 - .12 * k)
        return Image.fromarray(np.clip(a * (1 - edge) + col * edge, 0, 255).astype('uint8')).convert('RGBA')
    im = bank(im, 0)
    for k in range(1, 4):
        for tx, size, tk, sd in sorted((q for q in trees if q[2] == k), key=lambda q: q[1]):
            sp = tree(unit * size, sd, .8 if tx < sun else .25); foot = int(np.interp(tx * w, xx[0], banks[k - 1])) + int(h * .022)
            shade = Image.new('RGBA', (w, h)); ImageDraw.Draw(shade).ellipse([tx * w - sp.width * .75, foot - h * .012, tx * w + sp.width * .42, foot + h * .014], fill=(16, 30, 76, 150))
            im = Image.alpha_composite(im, shade.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(unit * .012)))
            layer = Image.new('RGBA', (w, h)); layer.paste(sp, (int(tx * w - sp.width / 2), foot - sp.height)); im = Image.alpha_composite(im, layer)
        im = bank(im, k)
    im.convert('RGB').save(f'{OUT}{name}.webp', quality=80)
    return im


if __name__ == '__main__':
    scene(900, 1500, 'winter-tall', ((.13, .62, 3, 11), (.36, .38, 2, 12), (.51, .26, 1, 13), (.90, .46, 3, 14), (.99, .56, 2, 15), (.73, .24, 1, 16), (.62, .19, 1, 17), (-.01, .46, 2, 18)), .78, .775)
    scene(1700, 1000, 'winter-wide', ((.05, .74, 3, 21), (.17, .48, 2, 22), (.25, .32, 1, 23), (.33, .24, 1, 24), (.93, .66, 3, 25), (.84, .42, 2, 26), (.77, .28, 1, 27), (1.0, .5, 2, 28), (.70, .20, 1, 29), (.43, .18, 1, 30)), .60, .775, 9)
