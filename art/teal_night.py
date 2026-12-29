"""Paints the watercolour night behind the New Year design "Golden mosque": python3 art/teal_night.py (needs numpy, scipy and Pillow)"""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import zoom

rng = np.random.default_rng(27)
H, W = 1000, 800


def clouds(cells, octaves, fade=.55):
    out = np.zeros((H, W))
    for o in range(octaves):
        n = cells * 2 ** o
        out += zoom(rng.standard_normal((n + 2, n + 2)), (H / (n + 2), W / (n + 2)), order=3)[:H, :W] * fade ** o
    return out / out.std()


y, x = np.mgrid[0:H, 0:W]; y = y / H; x = x / W
a, b, c = clouds(3, 6), clouds(4, 6, .62), clouds(40, 3, .7)
# Paint gathers in pools with soft edges, and is lighter in the middle of the paper.
pool = 1 / (1 + np.exp(-(a * .8 + .35 * b) * 2.2))
middle = np.exp(-(((x - .5) / .46) ** 2 + ((y - .56) / .40) ** 2))
wash = np.clip(middle * (.55 + .5 * pool) + .07 * b, 0, 1)[..., None]
deep, teal = np.array([3, 10, 40.]), np.array([3, 104, 112.])
rgb = deep + (teal - deep) * wash + (pool[..., None] - .5) * np.array([2, 12, 22.]) + c[..., None] * 1.3
Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/art/teal-night.webp'), quality=62)
