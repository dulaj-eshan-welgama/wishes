"""Draws the New Year wishes: python3 art/new_year.py
public/art/<design>-scene.svg is the animated page's drawing (app/(card)/new-year.css moves it), <design>-en.svg the picture in the site's lists,
and components/new-year/digits.ts the big year."""
from lettering import *
from cards import O, limb, rays, elephant
import json, os, random, re
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../public/art/')
# A scene stands on y=420 and its middle is 0..660. Everything outside that is only seen on wide screens.
L, R = -1300, 1960
COLOURS = ['#ffc83d', '#ff6f86', '#5fd0d6', '#fff6ea', '#a893f5', '#8bd07a']


def cat(arms=True):
    """The party cat, sitting, middle of its base at 0,0."""
    c, d = '#f3a04c', '#d97d2c'
    b = f'<g class="a"><path d="M115-6q80-20 62-104-6-26-26-20-16 8-8 30 10 50-44 66" fill="{c}" {O}/></g>'
    if arms: b += f'<g class="arm"><path d="M-78-88q-60-20-66-84M78-88q60-20 66-84" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="round"/><path d="M-78-88q-60-20-66-84M78-88q60-20 66-84" fill="none" stroke="{c}" stroke-width="30" stroke-linecap="round"/></g>'
    b += f'<g {O}><path d="M-105 4q0-150 105-150T105 4Z" fill="{c}"/><path d="M-45 4q0-110 45-110T45 4Z" fill="#fff3e2" stroke="none"/>'
    b += f'<path d="M-113-230l-4-100q2-10 12-4l66 46M113-230l4-100q-2-10-12-4l-66 46" fill="{c}"/><path d="m-99-276-2-32 30 22ZM99-276l2-32-30 22Z" fill="#f9b7b7" stroke="none"/>'
    b += f'<path d="M0-308Q129-308 129-204 129-108 0-108-129-108-129-204-129-308 0-308Z" fill="{c}"/></g>'
    b += limb('M-27-292v28M0-298v38M27-292v28M-123-212h24M-121-186h22M123-212h-24M121-186h-22', d, 10)
    b += '<ellipse cy="-164" rx="52" ry="38" fill="#fff3e2"/>'
    b += f'<g fill="{INK}"><circle cx="-53" cy="-208" r="12"/><circle cx="53" cy="-208" r="12"/><circle cx="-49" cy="-213" r="4" fill="#fff"/><circle cx="57" cy="-213" r="4" fill="#fff"/><path d="M-11-186h22q-2 13-11 14-9-1-11-14Z" fill="#e8606f" stroke="{INK}" stroke-width="3"/></g>'
    b += limb('M0-172v10q-12 18-28 6M0-162q12 18 28 6', w=5)
    b += '<ellipse cx="-87" cy="-178" rx="15" ry="10" fill="#ff7b6b" opacity=".6"/><ellipse cx="87" cy="-178" rx="15" ry="10" fill="#ff7b6b" opacity=".6"/>'
    return b + hat(0, -296, .95, 8, '#7d6bd0', '#ffd45c')


def coconut():
    """The king coconut, standing, middle of its base at 0,0."""
    b = f'<g class="arm">{limb("M-107-146q-46-10-56-60M109-160q46-10 58-54", w=9)}</g>' + limb('M-40-10v30h-18M40-10v30h18', w=9)
    b += f'<g {O}><path d="M0-318Q137-318 137-156 137-6 0 0-137-6-137-156-137-318 0-318Z" fill="#f5923a"/><path d="M93-256q24 40 24 100-4 90-62 128 30-60 32-128 0-60 6-100Z" fill="#e07a24" stroke="none"/><path d="M-105-186q4-54 40-84" fill="none" stroke="#ffc07a" stroke-width="12"/><path d="M-75-300Q0-350 75-300 71-270 0-268-71-270-75-300Z" fill="#fff6e6"/><ellipse cy="-298" rx="54" ry="15" fill="#d8eef0"/></g>'
    b += limb('M29-296 57-394 101-406', INK, 17) + limb('M29-296 57-394 101-406', '#ef4d6a', 9) + hat(-49, -314, .86, -16, '#3aa7b8', '#fff3df')
    b += f'<g {O}><path d="M-89-194h78q2 50-38 50t-40-50ZM11-194h78q0 50-40 50t-38-50Z" fill="#2b2340"/><path d="M-11-188q11-8 22 0M-89-190l-40-8M89-190l40-8" fill="none"/></g>' + limb('M-75-182l14 20M25-182l14 20', '#8f86b5', 5)
    return b + f'<path d="M-29-116h58q-2 36-29 36t-29-36Z" fill="{INK}"/><path d="M-15-88q15-14 30 0-6 8-15 8t-15-8Z" fill="#f2606f"/><ellipse cx="-75" cy="-120" rx="17" ry="11" fill="#ff7258" opacity=".7"/><ellipse cx="75" cy="-120" rx="17" ry="11" fill="#ff7258" opacity=".7"/>'


def tuk():
    """A tuk-tuk seen from the side with the cat driving. Its wheels touch y=0."""
    wheel = lambda x, k=1: f'<g transform="translate({x} {n(-24*k)}) scale({k})"><g class="wheel"><circle r="24" fill="#2b2340" {O}/><circle r="11" fill="#d8d3e6"/><path d="M-9 0H9M0-9V9" stroke="{INK}" stroke-width="3"/></g></g>'
    b = f'<path d="M150-74 420-112v92Z" fill="#ffe9a8" opacity=".28"/>' + wheel(118, .8)
    b += f'<g class="jig"><g {O}><path d="M-128-60V-176Q-128-204-98-204H36Q62-204 76-180L112-96V-40H-128Z" fill="#5c1020"/></g>'
    b += f'<path d="M-112-120v-52q0-18 18-18H-40v106h-72ZM-10-190H34q16 0 26 18l34 74v14H-10Z" fill="#ffe3a3"/>'
    b += f'<g transform="translate(26 -62) scale(.42)">{cat(False)}</g>'
    # The seat side, the low open floor and the narrow nose over the single front wheel.
    b += f'<g {O}><path d="M-136-116H-28Q-18-116-18-104V-44H52L70-104H100Q138-98 146-70L150-42Q140-54 118-54T90-30H-40Q-44-60-74-60T-108-30H-136Q-146-30-146-42V-104Q-146-116-136-116Z" fill="#d9213f"/><path d="M-146-88H-18M66-88H140" stroke="#ffc83d" stroke-width="7"/><path d="M-140-178Q-138-224-98-224H40Q78-224 98-178 60-190-20-190T-140-178Z" fill="#ffc83d"/><path d="M-22-190V-112M100-104 74-184" fill="none"/></g>'
    b += f'<circle cx="138" cy="-78" r="11" fill="#fff6cf" {O}/>' + limb('M66-96l20-24', w=7)
    b += ''.join(f'<g class="b{" d" if i%2 else ""}">{balloon(-150+i*34, -300+(i%2)*26, .5, c, h, limb(f"M{-150+i*34} {-268+(i%2)*26}L-116-220", "#e9dff5", 3))}</g>' for i, (c, h) in enumerate((('#5fd0d6', '#c3f0f2'), ('#ff6f86', '#ffc0c9'), ('#a893f5', '#d9cffb'))))
    return b + '</g>' + wheel(-74)


def palm(x, y, s, flip=1):
    leaf = ''.join(f'<path d="M0 0Q50-46 118-6 84-12 70-2 58-14 46-2 34-12 0 0Z" transform="rotate({r})"/>' for r in (-58, -22, 14, 48, 128, 162, 200, 236))
    return f'<g transform="translate({x} {y}) scale({s*flip} {s})"><path d="M-9 0Q14-110 4-214L16-216Q32-110 11 0Z" fill="#0c1730"/><g transform="translate(10 -214)" fill="#0f2a3a"><g class="a">{leaf}</g></g></g>'


def city():
    rnd = random.Random(27)
    far = x = ''
    x = L
    far = f'M{L} 336'
    while x < R:
        w = rnd.randint(34, 78); far += f'V{336-rnd.randint(50,150)}h{w}'; x += w
    b = f'<path d="{far}V336Z" fill="#1d3466"/>'
    b += f'<g class="tower"><path d="M318 336 324 150h12l6 186Z" fill="#5fa88f"/><path d="M296 336q26-10 28-70h12q2 60 28 70Z" fill="#4c8f7a"/><path d="M302 150Q288 104 316 88q14-10 28 0 28 16 14 62-28 14-56 0Z" fill="#d6457f"/><g fill="#f07fa8"><path d="M330 84q18 34 0 72-18-38 0-72Z"/><path d="M300 104q22 14 22 48-22-8-22-48ZM360 104q-22 14-22 48 22-8 22-48Z"/></g><path d="M328 88V34h4v54Z" fill="#cfd8ea"/><circle class="p" cx="330" cy="34" r="5" fill="#ff5a6e"/></g>'
    # Nearer buildings, with lit windows in three groups that blink in turn.
    x, near, lit = L, '', ['', '', '']
    while x < R:
        w = rnd.choice((52, 64, 76, 90)); h = rnd.randint(46, 128)
        if 230 < x + w / 2 < 430: h = rnd.randint(24, 44)
        near += f'M{x} 346V{346-h}h{w}V346Z'
        for wx in range(x + 10, x + w - 14, 16):
            for wy in range(346 - h + 12, 330, 18):
                if rnd.random() < .42: lit[rnd.randrange(3)] += f'M{wx} {wy}h7v9h-7Z'
        x += w + rnd.choice((0, 4, 10))
    b += f'<path d="{near}" fill="#0f1f42"/>' + ''.join(f'<path class="lit l{i}" d="{d}" fill="#ffd877"/>' for i, d in enumerate(lit))
    b += f'<path d="M{L} 344H{R}V390H{L}Z" fill="#17305f"/>' + ''.join(f'<path class="lit l{i}" d="{"".join(f"M{rnd.randint(L,R)} {rnd.randint(352,380)}h{rnd.randint(14,46)}" for _ in range(46))}" stroke="{c}" stroke-width="3" stroke-linecap="round" opacity=".6"/>' for i, c in enumerate(('#ffc83d', '#ff8fa6', '#7fd6e0')))
    b += palm(24, 392, .92) + palm(642, 392, .8, -1) + ''.join(palm(px, 392, ps, f) for px, ps, f in ((-330, .8, 1), (-620, 1, -1), (-1000, .85, 1), (960, .95, 1), (1290, .8, -1), (1640, 1, 1)))
    b += f'<path d="M{L} 386H{R}V760H{L}Z" fill="#2a2147"/><path d="M{L} 386H{R}v8H{L}Z" fill="#51407c"/><path d="M{L} 440H{R}" stroke="#6d5a9c" stroke-width="5" stroke-dasharray="36 28"/>'
    return b + f'<g class="drive"><g transform="translate(330 420) scale(.62)">{tuk()}</g></g>'


def lantern(x, y, s, cls=''):
    return f'<g transform="translate({x} {y}) scale({s})"><g class="{cls}"><circle r="70" fill="#ffc46b" opacity=".22"/><g stroke="{INK}" stroke-width="5" stroke-linejoin="round"><path d="M-30-44Q0-58 30-44L40 26Q0 42-40 26Z" fill="#ff9d3c"/><path d="M-13-50Q0-54 13-50L17 33Q0 37-17 33Z" fill="#ffd071" stroke="none"/><path d="M-40 26Q0 42 40 26" fill="none"/></g><circle cy="34" r="6" fill="#fff3c4"/></g></g>'


def lanterns():
    rnd = random.Random(4)
    hill = lambda y, h, w, at, c: f'<path d="M{L} {y}' + ''.join(f'L{x} {n(y - h * math.sin((x - at) / w) - h * .4 * math.sin((x + 90) / w * 2.3))}' for x in range(L, R + 1, 20)) + f'V760H{L}Z" fill="{c}"/>'
    b = hill(262, 40, 210, 60, '#6a3a6d') + hill(318, 22, 260, 500, '#4c2a59') + hill(384, 14, 330, -100, '#33204a')
    b += '<g class="lit l0" fill="#ffd877"><path d="M-60 300h9v11h-9ZM-40 304h9v11h-9ZM706 300h9v11h-9ZM728 304h9v11h-9ZM-420 306h9v11h-9ZM1130 300h9v11h-9Z"/></g>'
    b += f'<g transform="translate(200 306) scale(.72)">{elephant("#8fa3c4","#7c90b4","#f4a9b8",hat(26,-154,.8,-8,"#ffc83d","#ef4d6a"))}</g><g transform="translate(494 336) scale(-.5 .5)">{elephant("#c3a2c9","#b08cb8","#f9c0c8",hat(26,-154,.9,8,"#5fd0d6","#fff6ea"))}</g>'
    b += lantern(292, 134, .86, 'held') + lantern(430, 228, .6, 'held two')
    b += f'<path d="M{L} 470Q-600 420-100 452T760 446 {R} 430V760H{L}Z" fill="#241637"/>'
    for i in range(46):
        x = rnd.randint(L, R); y = rnd.randint(446, 462)
        b += f'<path d="M{x} {y+12}q-4-14-12-20M{x} {y+12}q0-16 4-26M{x} {y+12}q6-12 14-16" fill="none" stroke="#241637" stroke-width="5" stroke-linecap="round"/>'
    return b


def clock():
    b = f'<path d="M{L} 372H{R}V760H{L}Z" fill="#7b1230"/><path d="M{L} 372H{R}v10H{L}Z" fill="#e2607a"/>'
    b += ''.join(f'<g class="b{" d" if i%2 else ""}">{balloon(x, y, s, c, h, limb(f"M{x} {n(y+60*s)}q-14 60 4 120t-4 {n(372-y-60*s-120)}", "#f3b9c4", 3))}</g>' for i, (x, y, s, c, h) in enumerate((
        (20, 90, .7, '#5fd0d6', '#c3f0f2'), (642, 70, .74, '#ffc83d', '#ffeab0'), (-70, 150, .6, '#ffc83d', '#ffeab0'), (736, 150, .6, '#a893f5', '#d9cffb'), (-260, 110, .8, '#ff8f7a', '#ffc9bd'), (900, 110, .8, '#5fd0d6', '#c3f0f2'), (-480, 150, .7, '#a893f5', '#d9cffb'), (1130, 150, .7, '#ffc83d', '#ffeab0'))))
    b += f'<g transform="translate(112 420) scale(.56)">{cat()}</g><g transform="translate(552 416) scale(.52)">{coconut()}</g>'
    b += '<ellipse cx="330" cy="424" rx="120" ry="12" fill="#5c0c22"/><g class="a">' + limb('M284 372v44h-24M376 372v44h24', w=10)
    b += f'<g class="arm">{limb("M208 262q-34-6-40-44M452 262q34-6 40-44", w=10)}</g>'
    b += f'<g {O}><circle cx="330" cy="256" r="130" fill="#ffc83d"/><circle cx="330" cy="256" r="106" fill="#fffaf0"/></g>'
    b += ''.join(f'<circle cx="{n(330+92*math.sin(i*math.pi/6))}" cy="{n(256-92*math.cos(i*math.pi/6))}" r="{8 if i%3==0 else 4}" fill="{"#d9213f" if i%3==0 else INK}"/>' for i in range(12))
    b += face(330, 296, 1.35, mouth='open')
    b += f'<g transform="translate(330 256)"><g><path d="M0 8V-46" stroke="{INK}" stroke-width="13" stroke-linecap="round"/></g><g><path d="M0 10V-74" stroke="#d9213f" stroke-width="9" stroke-linecap="round"/></g><circle r="11" fill="{INK}"/></g>'
    return b + hat(330, 132, 1.05, 0, '#5fd0d6', '#fff6ea') + '</g>'


# The sky behind each scene in the site's lists: top, bottom.
SKY = {'city-fireworks': ('#0f1d36', '#3b4f94'), 'sky-lanterns': ('#2c1b4d', '#e0785a'), 'midnight-clock': ('#8f1431', '#c8264a')}
SCENES = {'city-fireworks': city, 'sky-lanterns': lanterns, 'midnight-clock': clock}


def burst(x, y, r, c, c2):
    return f'<g class="p">' + ''.join(limb(f'M{n(x+r*.35*math.cos(a))} {n(y+r*.35*math.sin(a))}L{n(x+r*math.cos(a))} {n(y+r*math.sin(a))}', c if i % 2 else c2, 5) for i, a in enumerate(k * math.pi / 8 for k in range(16))) + '</g>'


def year(cx, cy, size, stroke=16):
    P = text('2027', 'TitanOne-Regular', cx, cy, size, wob=4)
    return let(P, '', stroke=INK, sw=stroke, colours=COLOURS)


def starry():
    """The first design, after Julach's picture: black, small stars, quiet fireworks at the edges, silver capitals."""
    r = random.Random(2027)
    b = '<defs><linearGradient id="s" x2="1" y2="1"><stop stop-color="#f2f2f5"/><stop offset=".45" stop-color="#b4b5bd"/><stop offset=".7" stop-color="#ececf0"/><stop offset="1" stop-color="#a9aab3"/></linearGradient></defs><path d="M0 0h800v500H0Z"/>'
    for w, a in ((1.3, .55), (2, .75), (3, .8)):
        d = ''
        for _ in range({1.3: 420, 2: 170, 3: 34}[w]):
            x, y = r.random() * 800, r.random() * 500
            if r.random() < math.hypot((x - 400) / 330, (y - 250) / 260): d += f'M{x:.0f} {y:.0f}h0'
        b += f'<path d="{d}" stroke="#e9ebf2" stroke-width="{w}" stroke-linecap="round" opacity="{a}"/>'
    for x, y, R, c, tip, k in ((110, 24, 150, '#b8506c', '#f3b6c4', 56), (690, 96, 92, '#d98a45', '#ffd9a6', 44), (6, 300, 96, '#6f93d6', '#dbe8ff', 40), (796, 330, 112, '#8279c4', '#dcd8ff', 48), (170, 424, 84, '#b04a63', '#ffc3cd', 40), (600, 482, 104, '#3f9a70', '#c4f5da', 46)):
        lines = dots = ''
        for i in range(k):
            a, e = i / k * 2 * math.pi + r.uniform(-.06, .06), r.uniform(.72, 1) if i % 3 else r.uniform(.4, .7)
            lines += f'M{x + R * .2 * math.cos(a):.0f} {y + R * .2 * math.sin(a):.0f}L{x + R * e * math.cos(a):.0f} {y + R * e * math.sin(a) + R * .08 * e:.0f}'
            dots += f'M{x + R * (e + .03) * math.cos(a):.0f} {y + R * (e + .03) * math.sin(a) + R * .08 * e:.0f}h0'
        b += f'<g fill="none" stroke-linecap="round"><path d="{lines}" stroke="{c}" stroke-width="1.6" opacity=".8"/><path d="{dots}" stroke="{c}" stroke-width="7" opacity=".35"/><path d="{dots}" stroke="{tip}" stroke-width="3"/></g>'
    for t, y, size, track in (('WISHING YOU A', 158, 52, 150), ('HAPPY NEW YEAR!', 232, 52, 150), ('2027', 366, 112, 130)):
        b += let(text(t, 'Oswald', 400, y, size, 300, track=track), 'url(#s)')
    return svg(b)


def glitter():
    """The grains seen through the silver letters of the starry night."""
    from PIL import Image
    r = random.Random(7)
    g = Image.new('L', (192, 192))
    g.putdata([r.choice((255, 255, 236, 214, 205, 196, 170, 128)) for _ in range(192 * 192)])
    g.resize((192, 192)).save(os.path.join(HERE, '../public/images/glitter.webp'), quality=38)


def picture(key):
    a, z = SKY[key]
    b = f'<defs><linearGradient id="k" x2="0" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{z}"/></linearGradient></defs><path d="M0 0h800v500H0Z" fill="url(#k)"/>'
    if key == 'city-fireworks': b += burst(130, 110, 74, '#ffc83d', '#ff6f86') + burst(672, 96, 66, '#5fd0d6', '#fff6ea') + burst(600, 210, 40, '#a893f5', '#ffc83d')
    if key == 'sky-lanterns': b += ''.join(f'<g class="b{" d" if i%2 else ""}">{lantern(x, y, s)}</g>' for i, (x, y, s) in enumerate(((90, 90, .7), (700, 70, .8), (640, 200, .5), (130, 210, .45), (176, 60, .36), (740, 230, .36))))
    if key == 'midnight-clock': b += confetti(COLOURS, 40, 8, ((230, 10, 570, 160), (0, 300, 800, 500)))
    k = .74 if key != 'midnight-clock' else .7
    b += f'<g transform="translate({n(400-330*k)} {n(486-(414 if key=='sky-lanterns' else 420)*k)}) scale({k})">{SCENES[key]()}</g>'
    return svg(b + year(400, 128, 128 if key != 'midnight-clock' else 118))


if __name__ == '__main__':
    for key, draw in SCENES.items():
        scene = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 420" preserveAspectRatio="xMidYMax meet" overflow="visible">{draw()}</svg>'
        open(f'{OUT}{key}-scene.svg', 'w').write(scene.replace('\n', ''))
        open(f'{OUT}{key}-en.svg', 'w').write(picture(key).replace('\n', ''))
    open(f'{OUT}starry-night-en.svg', 'w').write(starry().replace('\n', ''))
    glitter()
    digits = {}
    for d in '20267':
        digits[d] = text(d, 'TitanOne-Regular', 50, 92, 120)[0]
    os.makedirs(os.path.join(HERE, '../components/new-year'), exist_ok=True)
    open(os.path.join(HERE, '../components/new-year/digits.ts'), 'w').write('// Drawn by art/new_year.py. Each digit is 100 wide and 100 high.\nexport const digits: Record<string, string> = ' + json.dumps(digits, indent=2) + ';\n')
