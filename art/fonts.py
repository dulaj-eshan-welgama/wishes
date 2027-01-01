"""Makes the small font files of the wish cards: python3 art/fonts.py
Every design in lib/lettering.ts has a font of its own. This downloads each one, keeps the letters and the one weight the cards use,
and writes app/fonts/cards/<name>.woff2, app/card-fonts.css and the licences. Needs fonttools and brotli."""
import io, os, re, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = os.path.dirname(os.path.abspath(__file__))
STORE, OUT = os.path.join(HERE, '.fonts'), os.path.join(HERE, '../app/fonts/cards')
RAW = 'https://raw.githubusercontent.com/google/fonts/main/'
LATIN = 'U+20-7E,U+A0-17F,U+2010-2015,U+2018-201E,U+2022,U+2026,U+2032,U+20AC,U+2122'
SINHALA, TAMIL = 'U+0D80-0DFF,U+200C-200D,U+25CC', 'U+0B80-0BFF,U+200C-200D,U+25CC'
# name in the CSS: (file at Google Fonts, weight for fonts that hold several, size correction in %)
FONTS = {
    'Great Vibes': ('greatvibes/GreatVibes-Regular.ttf', 0, 118), 'Fredoka': ('fredoka/Fredoka[wdth,wght].ttf', 600, 96),
    'Parisienne': ('parisienne/Parisienne-Regular.ttf', 0, 112), 'Lobster Two': ('lobstertwo/LobsterTwo-BoldItalic.ttf', 0, 108),
    'Caveat': ('caveat/Caveat[wght].ttf', 700, 124), 'Cormorant': ('cormorantgaramond/CormorantGaramond-Italic[wght].ttf', 600, 116),
    'Lilita One': ('lilitaone/LilitaOne-Regular.ttf', 0, 100), 'Bubblegum Sans': ('bubblegumsans/BubblegumSans-Regular.ttf', 0, 110),
    'Boogaloo': ('boogaloo/Boogaloo-Regular.ttf', 0, 114), 'Alfa Slab One': ('alfaslabone/AlfaSlabOne-Regular.ttf', 0, 84),
    'Grenze Gotisch': ('grenzegotisch/GrenzeGotisch[wght].ttf', 600, 116), 'Gochi Hand': ('gochihand/GochiHand-Regular.ttf', 0, 114),
    'Cinzel': ('cinzel/Cinzel[wght].ttf', 600, 84), 'Yeseva One': ('yesevaone/YesevaOne-Regular.ttf', 0, 96),
    'Allura': ('allura/Allura-Regular.ttf', 0, 128), 'Kalam': ('kalam/Kalam-Bold.ttf', 0, 98),
    'Sniglet': ('sniglet/Sniglet-ExtraBold.ttf', 0, 92), 'Titan One': ('titanone/TitanOne-Regular.ttf', 0, 88),
    'Pacifico': ('pacifico/Pacifico-Regular.ttf', 0, 94), 'Grandstander': ('grandstander/Grandstander[wght].ttf', 800, 96),
    'Bangers': ('bangers/Bangers-Regular.ttf', 0, 112), 'Cherry Bomb One': ('cherrybombone/CherryBombOne-Regular.ttf', 0, 98),
    'Bowlby One': ('bowlbyone/BowlbyOne-Regular.ttf', 0, 78), 'Concert One': ('concertone/ConcertOne-Regular.ttf', 0, 102),
    'Abril Fatface': ('abrilfatface/AbrilFatface-Regular.ttf', 0, 98), 'Mali': ('mali/Mali-Bold.ttf', 0, 92),
    'Graduate': ('graduate/Graduate-Regular.ttf', 0, 88), 'Alex Brush': ('alexbrush/AlexBrush-Regular.ttf', 0, 128),
    'DM Serif Display': ('dmserifdisplay/DMSerifDisplay-Regular.ttf', 0, 100), 'Kaushan Script': ('kaushanscript/KaushanScript-Regular.ttf', 0, 102),
    'Berkshire Swash': ('berkshireswash/BerkshireSwash-Regular.ttf', 0, 98),
    # The 2D Valentine cards of art/valentine_cards.py
    'Itim': ('itim/Itim-Regular.ttf', 0, 104), 'Playball': ('playball/Playball-Regular.ttf', 0, 110),
    'Fuzzy Bubbles': ('fuzzybubbles/FuzzyBubbles-Bold.ttf', 0, 92), 'Rozha One': ('rozhaone/RozhaOne-Regular.ttf', 0, 104),
    'Salsa': ('salsa/Salsa-Regular.ttf', 0, 104), 'Courgette': ('courgette/Courgette-Regular.ttf', 0, 98),
    'Amatic SC': ('amaticsc/AmaticSC-Bold.ttf', 0, 142), 'Dancing Script': ('dancingscript/DancingScript[wght].ttf', 700, 116),
    'Limelight': ('limelight/Limelight-Regular.ttf', 0, 94), 'Oleo Script': ('oleoscript/OleoScript-Bold.ttf', 0, 108),
    'Chango': ('chango/Chango-Regular.ttf', 0, 74), 'Sofia': ('sofia/Sofia-Regular.ttf', 0, 108),
    'Shrikhand': ('shrikhand/Shrikhand-Regular.ttf', 0, 92), 'Patrick Hand': ('patrickhand/PatrickHand-Regular.ttf', 0, 108),
    'Leckerli One': ('leckerlione/LeckerliOne-Regular.ttf', 0, 98),
    # Few fonts hold Sinhala or Tamil, so several designs share one of these.
    'Si Serif': ('notoserifsinhala/NotoSerifSinhala[wdth,wght].ttf', 600, 92, SINHALA), 'Si Abhaya': ('abhayalibre/AbhayaLibre-Bold.ttf', 0, 112, SINHALA),
    'Si Gemunu': ('gemunulibre/GemunuLibre[wght].ttf', 600, 116, SINHALA), 'Si Yaldevi': ('yaldevi/Yaldevi[wght].ttf', 600, 100, SINHALA),
    'Si Maname': ('maname/Maname-Regular.ttf', 0, 104, SINHALA),
    'Ta Serif': ('notoseriftamil/NotoSerifTamil[wdth,wght].ttf', 600, 90, TAMIL), 'Ta Baloo': ('baloothambi2/BalooThambi2[wght].ttf', 700, 98, TAMIL),
    'Ta Kavivanar': ('kavivanar/Kavivanar-Regular.ttf', 0, 100, TAMIL), 'Ta Catamaran': ('catamaran/Catamaran[wght].ttf', 700, 98, TAMIL),
    'Ta Mukta': ('muktamalar/MuktaMalar-Bold.ttf', 0, 98, TAMIL), 'Ta Meera': ('meerainimai/MeeraInimai-Regular.ttf', 0, 96, TAMIL),
    'Ta Arima': ('arima/Arima[wght].ttf', 700, 98, TAMIL),
}


def load(path):
    """The font at this address, kept in art/.fonts/ after the first time."""
    file = os.path.join(STORE, path.split('/')[1].replace('[', '-').replace(']', ''))
    if not os.path.exists(file):
        os.makedirs(STORE, exist_ok=True)
        urllib.request.urlretrieve(RAW + 'ofl/' + path.replace('[', '%5B').replace(']', '%5D').replace(',', '%2C'), file)
    return file


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    faces, notes, licence = [], [], ''
    for name, (path, weight, size, *letters) in FONTS.items():
        letters = letters[0] if letters else LATIN
        font = TTFont(load(path), recalcTimestamp=False)
        if weight:
            axes = {a.axisTag for a in font['fvar'].axes}
            instantiateVariableFont(font, {'wght': weight, **({'wdth': 100} if 'wdth' in axes else {})}, inplace=True)
        options = subset.Options(flavor='woff2', layout_features=['*'] if len(letters) < 60 else ['kern', 'liga', 'calt', 'clig', 'ccmp', 'locl', 'mark', 'mkmk'], hinting=False)
        cut = subset.Subsetter(options)
        cut.populate(unicodes=subset.parse_unicodes(letters.replace('U+', '')))
        cut.subset(font)
        slug = name.lower().replace(' ', '-')
        subset.save_font(font, f'{OUT}/{slug}.woff2', options)
        print(f"{os.path.getsize(f'{OUT}/{slug}.woff2') / 1024:5.1f} KB  {name}")
        faces.append(f'@font-face{{font-family:"{name}";src:url(./fonts/cards/{slug}.woff2) format("woff2");font-display:swap;size-adjust:{size}%;unicode-range:{letters}}}')
        text = urllib.request.urlopen(RAW + f"ofl/{path.split('/')[0]}/OFL.txt").read().decode('utf-8', 'replace').replace('\r', '')
        head, rest = re.split(r'(?=This Font Software is licensed)', text, maxsplit=1)
        notes.append(f'{name}: {head.strip()}')
        licence = licence or rest
    with open(os.path.join(HERE, '../app/card-fonts.css'), 'w') as out:
        out.write('/* Made by art/fonts.py. Each design of a wish has its own font (lib/lettering.ts). A card downloads only the one it uses. */\n' + '\n'.join(faces) + '\n')
    with open(f'{OUT}/LICENSES.txt', 'w') as out:
        out.write('The fonts in this folder are shortened copies of the ones below.\n\n' + '\n\n'.join(notes) + '\n\n' + licence)
