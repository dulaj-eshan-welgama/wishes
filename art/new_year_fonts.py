"""Makes the fonts of the New Year designs Winter night, Japan and China: python3 art/new_year_fonts.py
It keeps only the letters the designs use, and also writes the shapes of the big numbers to components/new-year/numbers.ts.
Needs fonttools and brotli."""
import io, os, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
STORE, OUT = os.path.join(HERE, '.fonts'), os.path.join(HERE, '../app/fonts')
RAW = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
LATIN = [*range(0x20, 0x7f), *range(0xa0, 0x250), *range(0x1ea0, 0x1efa), *range(0x2010, 0x2027), 0x20ac, 0x2122]
CYRILLIC = [*range(0x400, 0x460), 0x490, 0x491, 0x2116]


def load(path):
    file = os.path.join(STORE, path.replace('/', '-').replace('[', '-').replace(']', ''))
    if not os.path.exists(file):
        os.makedirs(STORE, exist_ok=True)
        urllib.request.urlretrieve(RAW + path.replace('[', '%5B').replace(']', '%5D').replace(',', '%2C'), file)
    return file


def make(path, name, letters, weight=0, licence=''):
    font = TTFont(load(path), recalcTimestamp=False)
    if weight:
        instantiateVariableFont(font, {'wght': weight}, inplace=True)
    has = font.getBestCmap()
    missing = [chr(c) for c in letters if c not in has]
    options = subset.Options(); options.flavor = 'woff2'; options.layout_features = ['*']; options.hinting = False
    cut = subset.Subsetter(options); cut.populate(unicodes=[c for c in letters if c in has]); cut.subset(font)
    out = os.path.join(OUT, name + '.woff2'); subset.save_font(font, out, options)
    print(name, os.path.getsize(out) // 1024, 'KB, not in the font:', ''.join(c for c in missing if ord(c) > 0x2fff) or 'only rare accents')
    with open(load(path.split('/')[0] + '/OFL.txt'), encoding='utf8') as f, open(os.path.join(OUT, f'LICENSE-{licence or name}.txt'), 'w', encoding='utf8') as g:
        g.write(f.read())


if __name__ == '__main__':
    make('cormorantgaramond/CormorantGaramond-Italic[wght].ttf', 'cormorant-bold-italic', LATIN + CYRILLIC, 700, 'cormorant-garamond')
    make('yujisyuku/YujiSyuku-Regular.ttf', 'yuji-syuku-latin', [*range(0x20, 0x7f), *range(0xa1, 0x100), 0x2018, 0x2019, 0x201c, 0x201d, 0x2013, 0x2026], 0, 'yuji-syuku')
    make('yujisyuku/YujiSyuku-Regular.ttf', 'yuji-syuku-phrases', [ord(c) for c in 'あけましておめでとうございます謹賀新年快樂'], 0, 'yuji-syuku')
    make('forum/Forum-Regular.ttf', 'forum', LATIN + CYRILLIC)
    font = TTFont(load('notoserifjp/NotoSerifJP[wght].ttf')); instantiateVariableFont(font, {'wght': 900}, inplace=True)
    shapes, names, size = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm / 100
    rows = []
    for d in '0123456789':
        pen = SVGPathPen(shapes, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')); shapes[names[ord(d)]].draw(TransformPen(pen, (1 / size, 0, 0, -1 / size, 0, 0)))
        rows.append(f"  '{pen.getCommands()}'")
    wide = shapes[names[ord('0')]].width / size
    with open(os.path.join(HERE, '../components/new-year/numbers.ts'), 'w') as f:
        f.write('// Made by art/new_year_fonts.py from Noto Serif JP (SIL Open Font License): the digits 0 to 9, 100 units tall, standing on y = 0.\n'
                f'export const DIGIT_WIDTH = {wide:g};\nexport const numbers = [\n' + ',\n'.join(rows) + '\n];\n')
