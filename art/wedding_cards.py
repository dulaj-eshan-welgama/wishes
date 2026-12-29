"""Draws the 2D wedding wish cards into public/art/<design>-<language>.svg: python3 art/wedding_cards.py
The couples are the cut-out pictures in public/images/. Run npm run art first if you changed art/draw.mjs."""
from lettering import *
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('OUT', os.path.join(HERE, '../public/art/'))
FROM.update({'Sacramento-Regular': 'ofl/sacramento/Sacramento-Regular.ttf', 'AbhayaLibre-Bold': 'ofl/abhayalibre/AbhayaLibre-Bold.ttf',
             'NotoSerifTamil': 'ofl/notoseriftamil/NotoSerifTamil%5Bwdth%2Cwght%5D.ttf'})
WORDS = {'en': ['Happy', 'wedding day'], 'si': ['සුභ', 'මංගලම්'], 'ta': ['இனிய', 'திருமண', 'வாழ்த்துகள்']}
# Font, weight, and how far apart the lines are.
SCRIPT = {'en': ('Sacramento-Regular', None, .92), 'si': ('Maname-Regular', None, 1.02), 'ta': ('Kavivanar-Regular', None, 1.25)}
BRUSH = {'en': ('Pacifico-Regular', None, 1.3), 'si': ('Maname-Regular', None, 1.02), 'ta': ('Kavivanar-Regular', None, 1.25)}
CLASSIC = {'en': ('AbhayaLibre-Bold', None, .86), 'si': ('AbhayaLibre-Bold', None, .98), 'ta': ('NotoSerifTamil', 700, 1.25)}


def greeting(lang, fonts, cx, cy, w, h, colour, big=130, fat=0):
    """The greeting, every line the same size, inside a box of w by h around (cx, cy)."""
    name, weight, gap = fonts[lang]
    f, unit = font(name, weight)
    lines = ['Happy', 'wedding', 'day'] if lang == 'en' and fonts is not SCRIPT else WORDS[lang]
    size = min(big, w / max(shape(f, t)[1] / unit for t in lines), h / (len(lines) * gap))
    y = cy - size * gap * (len(lines) - 1) / 2 + size * (.25 if lang == 'en' else .2)
    parts = []
    for i, t in enumerate(lines):
        parts += text(t, name, cx, y + i * size * gap, size, weight)
    return let(parts, colour, fat=round(size * fat, 1))


def picture(name, x, y, width, flip=False):
    """One of the cut-out pictures, with its own names for the shapes it reuses."""
    s = open(os.path.join(HERE, f'../public/images/{name}.svg'), encoding='utf-8').read()
    left, top, w, h = map(float, re.search(r'viewBox="([^"]+)"', s)[1].split())
    key = re.sub('[^a-z]', '', name)
    body = re.sub(r'(id="|href="#|url\(#)', lambda m: m[1] + key, s[s.index('>') + 1:s.rindex('</svg>')])
    k = width / w
    return f'<g transform="translate({n(x)} {n(y)}) scale({round(-k if flip else k, 4)} {round(k, 4)}) translate({n(-left - (w if flip else 0))} {n(-top)})">{body}</g>'


def base(colour, glow, x):
    return f'<defs><radialGradient id="glow" cx="{x}" cy=".45" r=".6"><stop stop-color="{glow}"/><stop offset="1" stop-color="{colour}"/></radialGradient></defs><path d="M0 0h800v500H0Z" fill="url(#glow)"/>'


def flower_arch(l):
    return base('#f8ecdd', '#fff7ec', .7) + picture('flower-arch-edge', 0, 0, 116.1) + picture('flower-arch', 380, 82, 418) \
        + greeting(l, SCRIPT, 254, 236, 268, 300, '#1f5552', 124 if l == 'en' else 92, .022 if l == 'en' else 0)


def orange_bouquet(l):
    return base('#f3ead9', '#fffaf0', .7) + picture('orange-bouquet', 288, 102, 520) \
        + greeting(l, CLASSIC, 164, 200, 260, 270, '#8a3d12', 92) + picture('orange-bouquet-line', 54, 356, 220)


def just_married(l):
    return base('#54203a', '#6e3150', .7) + picture('just-married', 330, 48, 460) \
        + greeting(l, BRUSH, 176, 200, 290, 270, '#fbe9d2', 80) + picture('just-married-line', 66, 372, 220)


def kandyan_couple(l):
    return base('#e6cfa6', '#f3e3c3', .3) + picture('kandyan-couple', -8, 82, 470) \
        + picture('kandyan-couple-line', 480, 66, 270) + greeting(l, CLASSIC, 615, 248, 300, 230, '#7d1626', 96) + picture('kandyan-couple-line', 480, 372, 270)


for name, draw in {'flower-arch': flower_arch, 'orange-bouquet': orange_bouquet, 'just-married': just_married, 'kandyan-couple': kandyan_couple}.items():
    for lang in WORDS:
        with open(f'{OUT}/{name}-{lang}.svg', 'w', encoding='utf-8') as out:
            out.write(svg(draw(lang)))
