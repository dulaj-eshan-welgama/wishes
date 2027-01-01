"""Draws the 15 Valentine cards into public/art/<design>-<language>.svg: python3 art/valentine_cards.py [design ...]
The greetings are in valentine_words.py. Needs: pip install uharfbuzz fonttools."""
from cards import *
from valentine_words import V
from collections import Counter
from multiprocessing import Pool

def say(l,design,what,cx,cy,w,h,big,kind,lines=None,**kw):
    return fit(l,design,kind,V[l][what].split('|'),cx,cy,w,h,big,**kw)
HEART='M0 38C-52 4-54-40-27-43-11-45-2-33 0-25 2-33 11-45 27-43 54-40 52 4 0 38Z'
HALF='M0 38V-25C2-33 11-45 27-43 54-40 52 4 0 38Z'
def at(x,y,s=1,r=0,body='',more=''):
    return f'<g transform="translate({n(x)} {n(y)})'+(f' rotate({n(r)})' if r else '')+(f' scale({s:.3g})' if s!=1 else '')+f'"{more}>{body}</g>'
def fold(x,y,s,c,d,r=0,sh='#000',o=.16,off=6):
    """A paper heart with a fold down the middle and a soft shadow. s: width."""
    k=s/100
    return at(x,y,k,r,f'<path transform="translate({n(off/k*.5)} {n(off/k)})" d="{HEART}" fill="{sh}" opacity="{o}"/><path d="{HEART}" fill="{c}"/><path d="{HALF}" fill="{d}"/>')
def dots(c,step,r,op=1,w=800,h=500):
    return f'<path d="'+''.join(f'M{x+(step/2 if j%2 else 0):g} {y:g}h0' for j,y in enumerate([step*.3+step*.6*q for q in range(int(h/step/.6)+1)]) for x in [step*.25+step*i for i in range(int(w/step)+1)])+f'" stroke="{c}" stroke-width="{r*2}" stroke-linecap="round" opacity="{op}"/>'
def scatter(c,step,s,op):
    """Small hearts in rows, for paper."""
    k=f'{s/100:.3g}';hs=''.join(f'<path transform="translate({n(x)} {n(y)}) scale({k})" d="{HEART}"/>' for x,y in((step/4,step*.4),(step*.75,step*1.2)))
    return f'<pattern id="paper" width="{step}" height="{n(step*1.6)}" patternUnits="userSpaceOnUse"><g fill="{c}">{hs}</g></pattern><path d="M0 0h800v500H0Z" fill="url(#paper)" opacity="{op}"/>'
def rose(x,y,s,c,d,hi,r=0,edge=None):
    """A rose seen from above. c: petals, d: shade between them, hi: the lit edge. s: width."""
    e=f' stroke="{edge}" stroke-width="5" stroke-linejoin="round"' if edge else ''
    b=f'<path d="M-4-50C20-58 46-40 46-16 60 4 46 34 24 38 8 56-24 52-34 36-58 28-58-4-44-18-44-40-22-54-4-50Z" fill="{c}"{e}/>'
    b+=f'<path d="M-40-14C-46 14-22 36 4 34M44-12C48 14 30 34 6 36M-26-36C-6-50 26-44 34-20" fill="none" stroke="{d}" stroke-width="5" stroke-linecap="round"/>'
    b+=f'<path d="M-26-10C-28-34 24-38 28-10 30 14 4 26-12 18-24 12-28 2-26-10Z" fill="{hi}"/><path d="M-17-10C-16-26 16-28 19-10 20 6 2 14-8 9-16 6-18-2-17-10Z" fill="{c}"/><path d="M-8-9C-6-18 10-17 11-8 11 1 1 4-3 0" fill="none" stroke="{d}" stroke-width="4.500" stroke-linecap="round"/>'
    return at(x,y,s/104,r,b)
def leafy(x,y,s,c,d,r=0,edge=None):
    e=f' stroke="{edge}" stroke-width="5" stroke-linejoin="round"' if edge else ''
    return at(x,y,s/100,r,f'<path d="M0 0C20-34 66-38 100-4 68 26 24 26 0 0Z" fill="{c}"{e}/><path d="M6 0Q48-10 84-4" fill="none" stroke="{d}" stroke-width="4" stroke-linecap="round"/>')
def swirl(x,y,s,c,r=0,flip=1,w=3.5):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({n(s*flip)} {s})"><path d="M0 0C30-4 62-16 62-42 62-62 34-62 34-44 34-30 54-30 60-44M0 0C-4-30-16-62-42-62-62-62-62-34-44-34-30-34-30-54-44-60" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/></g>'

# --- people ---
def hair_m(c,hi):return f'<path d="M-52-2C-62-62-28-80 6-76 46-76 60-44 52 0 48-16 44-26 36-34 14-26-16-28-34-40-42-28-48-16-52-2Z" fill="{c}" {O}/><path d="M-22-62Q2-70 24-60" fill="none" stroke="{hi}" stroke-width="5" stroke-linecap="round"/>'
def hair_w(c,hi):return f'<path d="M-53 6C-64-60-28-76 2-74 40-74 64-52 53 8 48-14 36-34 6-46-8-28-36-16-53 6Z" fill="{c}" {O}/><path d="M12-62Q34-56 42-38" fill="none" stroke="{hi}" stroke-width="5" stroke-linecap="round"/>'
def head(x,y,s,r,skin,hair,long=False,hi='#6b4350',eyes='happy',mouth='smile',extra='',back=''):
    b=back
    b+=f'<ellipse cx="-50" cy="6" rx="10" ry="13" fill="{skin}" {O}/><ellipse cx="50" cy="6" rx="10" ry="13" fill="{skin}" {O}/>' if not long else ''
    b+=f'<path d="M-50-8C-50-50-30-62 0-62S50-50 50-8C50 32 26 52 0 52S-50 32-50-8Z" fill="{skin}" {O}/>'
    e=''.join(f'<path d="M{q*21-9} 6q9-12 18 0"/>' for q in(-1,1)) if eyes=='happy' else ''.join(f'<path d="M{q*21-9} 1q9 10 18 0"/>' for q in(-1,1))
    b+=f'<g fill="none" stroke="{INK}" stroke-width="4.500" stroke-linecap="round">{e}'+('<path d="M-11 22q11 13 22 0"/>' if mouth=='smile' else '<path d="M-6 24q6 6 12 0"/>')+'</g>'
    b+=f'<ellipse cx="-33" cy="20" rx="10" ry="7" fill="#ff6f78" opacity=".55"/><ellipse cx="33" cy="20" rx="10" ry="7" fill="#ff6f78" opacity=".55"/>'
    b+=(hair_w if long else hair_m)(hair,hi)+extra
    return at(x,y,s,r,b)
def flower5(x,y,s,c='#fffdf6',m='#f7b93a',edge=INK):
    return at(x,y,s,0,f'<g stroke="{edge}" stroke-width="3">'+''.join(f'<ellipse cy="-13" rx="8" ry="13" fill="{c}" transform="rotate({a})"/>' for a in range(0,360,72))+f'<circle r="6" fill="{m}"/></g>')

def warm_hug(l):
    b=rect('#f9cfd2')+scatter('#f3b3ba',58,15,.75)
    b+=at(560,268,4.3,0,f'<path d="{HEART}" fill="#e0546c"/><path d="{HEART}" fill="none" stroke="#fff3ee" stroke-width="1.200" stroke-dasharray="3 2.400" transform="scale(.93)"/>')
    b+=f'<clipPath id="h"><path transform="translate(560 268) scale(4.3)" d="{HEART}"/></clipPath>'
    him,her='#b9774b','#d99a6c'
    b+=f'<g clip-path="url(#h)"><g {O}>'
    # her long hair, behind everything
    b+='<path d="M566 190C560 110 690 108 690 196 694 250 708 300 690 336 650 350 596 330 580 300Z" fill="#3a2029"/>'
    b+='<path d="M424 470C416 360 430 306 500 296H560C600 306 606 360 604 470Z" fill="#2f7f86"/>'
    b+='<path d="M560 470C556 380 566 316 606 304H648C694 316 700 380 704 470Z" fill="#ffc35a"/></g></g>'
    b+=f'<g {O}><path d="M484 266h48v36q-24 20-48 0Z" fill="#a4663c"/><path d="M606 276h40v32q-20 18-40 0Z" fill="#c98a5d"/></g>'
    b+=head(622,236,1.08,-13,her,'#3a2029',True,extra=flower5(-38,-44,1.15)+flower5(-58,-24,.8))
    b+=head(510,222,1.12,11,him,'#2b1a20')
    # his arm around her, her arm around him
    b+=f'<g clip-path="url(#h)"><path d="M446 334C470 400 560 410 652 366" fill="none" stroke="{INK}" stroke-width="54" stroke-linecap="round"/><path d="M446 334C470 400 560 410 652 366" fill="none" stroke="#3b939a" stroke-width="44" stroke-linecap="round"/></g>'
    b+=f'<g {O}><path d="M640 342q32-16 44 2 8 14-6 26-20 14-34 8Z" fill="{him}"/><path d="M664 350l14-4M668 362l12-4" fill="none" stroke-width="3"/></g>'
    for x,y,s,c,k in((40,64,38,'#e0546c',0),(104,112,30,'#f48a98',1),(172,60,44,'#fff3ee',2),(238,104,30,'#e0546c',0),(304,52,36,'#f48a98',1),(372,92,26,'#e0546c',2),(742,70,36,'#f48a98',1),(776,132,28,'#e0546c',0)):
        b+=f'<g class="a{" d" if k%2 else ""}" style="transform-origin:50% 0">'+limb(f'M{x}-8V{y-s*.24:.0f}M{x} {y-s*.5:.0f}q-15-13-15-2t15 2q15-13 15-2t-15 2','#d76a7c',2.5)+heart(x,y,s,c)+(heart(x,y-s*.02,s*.5,'#fff3ee' if c!='#fff3ee' else '#e0546c') if k else '')+'</g>'
    return b+say(l,'warm-hug','day',186,306,300,300,112,0,fill='#a8193a',stroke='#fff6f2',sw=13)

def paper_hearts(l):
    b='<defs><radialGradient id="g" cx=".4" cy=".35" r=".9"><stop stop-color="#cf2340"/><stop offset="1" stop-color="#8f0d28"/></radialGradient></defs><path d="M0 0h800v500H0Z" fill="url(#g)"/>'
    b+=limb('M-10 88Q200 60 420 96T810 70M-10 300Q260 270 500 312T810 290M-10 430Q200 400 420 440T810 420','#fff',1).replace('fill="none"','fill="none" opacity=".06"')
    b+=fold(678,330,250,'#d9354f','#b81f3b',16,'#3d0210',.32,14)+fold(700,118,92,'#f2798a','#e0576c',18,'#3d0210',.3,9)
    b+=f'<g transform="translate(538 236) rotate(-10) scale(3.5)"><path transform="translate(3 5)" d="{HEART}" fill="#3d0210" opacity=".34"/><path d="{HEART}" fill="#fffaf5"/><path d="{HEART}" fill="none" stroke="#e9c9c5" stroke-width=".8" stroke-dasharray="2.200 1.800" transform="scale(.9)"/></g>'
    b+=f'<clipPath id="w"><path transform="translate(538 236) rotate(-10) scale(3.3)" d="{HEART}"/></clipPath><g clip-path="url(#w)"><g {O}><path d="M456 380q-6-84 46-84t52 84Z" fill="#3f6fb0"/><path d="M542 380q-4-80 40-80t48 80Z" fill="#f2798a"/><path d="M490 298l12 14 12-14" fill="#fff"/></g></g>'
    b+=head(502,246,.92,6,'#c98a5e','#2b1a20')+head(584,252,.86,-8,'#e0a87c','#5a2d22',True,hi='#8d5140',back=f'<path d="M-50-20C-76 20-70 62-58 76-40 74-40 50-38 30M50-20C76 20 70 62 58 76 40 74 40 50 38 30" fill="#5a2d22" {O}/>',extra=at(38,-52,.34,20,f'<path d="M0 0C-20-40-60-40-58 0-60 40-20 40 0 0 20-40 60-40 58 0 60 40 20 40 0 0Z" fill="#e23a55" stroke="{INK}" stroke-width="12"/>'))
    b+=f'<g class="p">{heart(546,148,40,"#e23a55")}</g>'
    for x,y,s,r in((414,66,30,-14),(60,78,34,-18),(346,440,40,14),(70,430,24,10),(440,410,22,-12)):b+=f'<g class="b{" d" if s%4 else ""}">{fold(x,y,s,"#f2798a","#e0576c",r,"#3d0210",.3,5)}</g>'
    return b+say(l,'paper-hearts','day',202,246,320,290,120,2,fill='#fff6ee',shadow='#6d0a20',off=(3,5))

def buddy(x,y,s,c,cheek,eyes,mouth,arms,legs=True,d='#000',edge=INK):
    """A heart with a face. arms: two paths. s: width in units of 100."""
    b=''
    if legs:b+=limb(f'M-16 26V58h-9M16 26V58h9',edge,3)
    b+=f'<path d="{HEART}" fill="{c}" stroke="{edge}" stroke-width="2.800" stroke-linejoin="round"/><path d="M-37-20C-36-30-30-34-22-34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
    b+=face(0,-8,.52,edge,cheek,eyes,mouth)
    return at(x,y,s,0,b+''.join(limb(a,edge,3) for a in arms))
def two_hearts(l):
    b=rect('#fde0e1')+'<circle cx="224" cy="262" r="196" fill="#fbcdd1"/>'
    b+='<path d="M0 436Q220 410 430 434T800 424V500H0Z" fill="#f6b0b9"/><ellipse cx="226" cy="448" rx="170" ry="12" fill="#dd8594" opacity=".6"/>'
    b+=buddy(186,262,3.05,'#cf2745','#ff8a98','happy','smile',('M-40 4Q-58 18-44 34',))
    b+=limb('M290 250Q400 250 398 322',INK,9)+limb('M398 322q2 14-12 14',INK,9)
    b+=buddy(318,338,1.85,'#f78da0','#ff5f7c','happy','open',('M40 2Q58-8 56-28','M-38 6Q-50 18-62 12'))
    for x,y,s,c,r in((366,140,38,'#cf2745',12),(408,196,24,'#f78da0',-10),(46,112,30,'#f78da0',-16),(34,214,22,'#cf2745',12),(292,92,24,'#f78da0',-8)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    for x,y,r,f in((748,52,0,-1),(456,52,0,1)):b+=swirl(x,y,.62,'#e58a99',r+(135 if f==1 else -135),f,4.5)
    for x,y,f in((456,404,1),(748,404,-1)):b+=swirl(x,y,.62,'#e58a99',45*f,f,4.5)
    return b+say(l,'two-hearts','all',602,232,310,230,92,1,fill='#b01735',stroke='#fff',sw=14)

def rose_envelope(l):
    b=rect('#a50f2c')+rays('#b3173a',568,330,20,.55)
    b+='<ellipse cx="568" cy="462" rx="190" ry="14" fill="#6f0719" opacity=".55"/>'
    b+=f'<g {O}><path d="M398 262 568 132 738 262V440q0 12-12 12H410q-12 0-12-12Z" fill="#e8c8b6"/></g>'
    stems=''.join(limb(f'M568 400Q{(x+568)/2+8:.0f} {y+90} {x} {y}','#3f7d55',7) for x,y in((470,190),(520,118),(576,86),(632,126),(676,196)))
    b+='<g class="a d">'+stems
    for x,y,s,r in((486,246,66,200),(648,250,66,-20),(540,166,58,-160),(602,160,58,-30),(576,206,64,-80),(448,222,52,-150),(700,226,50,-40)):b+=leafy(x,y,s,'#5b9c6b','#35694a',r,INK)
    for x,y,s,c,d,h in((520,126,72,'#f6a3ae','#d4677c','#fbc4ca'),(634,130,74,'#fff1e8','#e0b6a6','#fffaf5'),(576,80,80,'#e23a55','#a3132f','#f0657a'),(470,194,80,'#fff1e8','#e0b6a6','#fffaf5'),(680,200,78,'#f6a3ae','#d4677c','#fbc4ca'),(574,186,98,'#e23a55','#a3132f','#f0657a')):b+=rose(x,y,s,c,d,h,x%40-20,INK)
    b+='</g>'
    b+=f'<g {O}><path d="M398 262 568 372 738 262V440q0 12-12 12H410q-12 0-12-12Z" fill="#fff3e6"/><path d="m402 446 128-100M734 446 606 346" fill="none" stroke="#d9b5a2"/></g>'
    b+=f'<g class="p"><g {O}><circle cx="568" cy="376" r="30" fill="#c8213f"/></g>{heart(568,377,32,"#ffd9d4")}</g>'
    for x,y,s,c,r in((406,92,34,'#f6a3ae',-16),(446,48,22,'#fff1e8',10),(742,92,36,'#f6a3ae',14),(716,44,22,'#fff1e8',-10),(770,330,24,'#f6a3ae',12),(364,388,26,'#f6a3ae',-10)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    for x,y,r,f in((44,66,0,1),(330,66,0,-1),(44,434,0,1),(330,434,0,-1)):b+=swirl(x,y,.5,'#e88a95',(135 if y<200 else 45)*f,f,4.5)
    return b+say(l,'rose-envelope','mine',188,250,290,230,104,2,fill='#fff1e4',shadow='#6f0719',off=(4,5))

def gift(x,y,s=1):
    return at(x,y,s,0,f'<g {O}><path d="M-52-18H52V50H-52Z" fill="#ffd35c"/><path d="M-60-38H60V-14H-60Z" fill="#ffe08a"/><path d="M-11-38h22V50h-22Z" fill="#e23a55"/><path d="M0-40C-12-74-52-74-44-50-38-38-14-38 0-40 14-38 38-38 44-50 52-74 12-74 0-40Z" fill="#e23a55"/></g>')
def heart_bouquet(l):
    b=rect('#fff0d9')+scatter('#ffe2bb',66,14,1)+'<path d="M0 430Q210 404 420 426T800 416V500H0Z" fill="#ffc9a8"/>'
    b+='<ellipse cx="160" cy="446" rx="110" ry="10" fill="#e79c7e" opacity=".7"/><ellipse cx="672" cy="446" rx="96" ry="10" fill="#e79c7e" opacity=".7"/>'
    b+=buddy(150,304,2.35,'#e23a55','#ff95a0','dot','open',('M-38 2Q-58 10-50 28',))
    b+='<g class="a">'+''.join(limb(f'M262 330Q{262+(x-262)*.3:.0f} 280 {x} {y}','#3f7d55',6) for x,y in((228,204),(268,182),(308,212)))
    b+=leafy(262,262,44,'#5b9c6b','#35694a',-150,INK)+leafy(268,262,44,'#5b9c6b','#35694a',-30,INK)
    for x,y,s,c,d,h in((226,204,60,'#ffb13d','#d17a10','#ffcf80'),(310,212,58,'#f48a98','#cf5a70','#fbb8c0'),(268,172,66,'#c8213f','#860f28','#e6546b')):b+=rose(x,y,s,c,d,h,0,INK)
    b+=f'<g {O}><path d="M222 268 262 372 304 268Q262 290 222 268Z" fill="#ffd3d3"/><path d="M240 300q22 12 46 0" fill="none" stroke="#e23a55"/></g></g>'
    b+=limb('M236 306Q262 318 268 300',INK,7)
    b+=buddy(672,330,2.0,'#f78da0','#ff5f7c','happy','smile',(),d='')
    b+=gift(672,398,.86)+limb('M600 340Q586 388 626 398M744 340Q758 388 718 398',INK,6)
    for x,y,s,c,r in((52,120,30,'#f78da0',-14),(110,70,22,'#e23a55',10),(742,150,32,'#e23a55',14),(764,250,20,'#ffb13d',8),(390,420,26,'#e23a55',-8),(470,440,20,'#f78da0',12)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    return b+say(l,'heart-bouquet','day',458,186,216,260,100,1,fill='#b5122f',stroke='#fffaf4',sw=13)

def sweet_kiss(l):
    b='<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#3b2266"/><stop offset=".6" stop-color="#a8467f"/><stop offset="1" stop-color="#f58a7c"/></linearGradient></defs><path d="M0 0h800v500H0Z" fill="url(#s)"/>'
    b+='<circle cx="566" cy="208" r="176" fill="#ffdfae" opacity=".16"/><circle cx="566" cy="208" r="148" fill="#ffe9c4"/><circle cx="500" cy="140" r="17" fill="#f8d8a4"/><circle cx="648" cy="262" r="22" fill="#f8d8a4"/><circle cx="640" cy="122" r="11" fill="#f8d8a4"/>'
    R=random.Random(4);b+='<path d="'+''.join(f'M{x} {y}h0' for x,y in((R.randint(10,790),R.randint(8,290)) for _ in range(70)) if x>390 or y<90)+'" stroke="#fff3dc" stroke-width="3.500" stroke-linecap="round" opacity=".8"/>'
    b+='<path d="M0 424Q130 380 280 418T560 410 800 400V500H0Z" fill="#5a2358"/>'
    him,her='#a9683f','#d4966a'
    P='M-34-58C-10-76 30-70 40-40 42-30 43-22 42-14 48-8 56 2 58 8 56 13 50 13 47 14 50 18 51 23 47 26 50 30 48 35 44 37 44 48 36 54 22 54 8 54 0 50-6 46L-6 84H-48L-46 10Z'
    b+=f'<g {O}>'
    b+='<path d="M644 196C706 190 722 236 712 290 708 330 726 366 704 400 668 402 640 380 642 330Z" fill="#2c1722"/></g>'
    b+=at(498,238,1.14,12,f'<path d="{P}" fill="{him}" {O}/><path d="M-36 24C-62-2-62-72-6-80 30-84 48-62 42-38 26-46 10-46 0-40-2-26-8-14-16-12-16 2-22 20-36 24Z" fill="#241419" {O}/><path d="M-20 4q-12-4-12 8t12 10" fill="{him}" {O}/>'+limb('M20-8q8 8 17 2',INK,4)+limb('M18-24q10-8 20-2',INK,4)+'<ellipse cx="26" cy="18" rx="10" ry="7" fill="#ff6f78" opacity=".55"/>')
    b+=f'<g transform="translate(626 250) rotate(-8) scale(-1.06 1.06)"><path d="{P}" fill="{her}" {O}/><path d="M-44 60C-70 20-66-70-8-80 30-86 50-60 42-38 24-44 4-36-4-14-10 8-22 30-26 58Z" fill="#2c1722" {O}/>'+limb('M18-6q9 9 19 2M20 0l-5 5M26 3l-3 6',INK,4)+f'<ellipse cx="26" cy="18" rx="10" ry="7" fill="#ff5f6e" opacity=".6"/>{flower5(-22,-34,1.2)}{flower5(-38,-14,.9)}</g>'
    b+=f'<g {O}><path d="M402 500C398 400 418 330 484 318 540 322 566 370 568 500Z" fill="#274a78"/><path d="M566 500C560 410 576 348 636 340 700 340 716 420 722 500Z" fill="#e8506a"/></g>'
    # his hand on her back
    b+=f'<path d="M470 384C520 440 600 450 668 420" fill="none" stroke="{INK}" stroke-width="50" stroke-linecap="round"/><path d="M470 384C520 440 600 450 668 420" fill="none" stroke="#33598c" stroke-width="40" stroke-linecap="round"/><path d="M660 396q34-12 42 6 4 18-14 26-18 8-30 4Z" fill="{him}" {O}/>'
    for x,y,s,c,r,k in((566,100,54,'#e23a55',0,0),(618,66,30,'#ff8fa0',14,1),(522,58,24,'#ff8fa0',-14,0)):b+=f'<g class="b{" d" if k else ""}">{heart(x,y,s,c,r)}</g>'
    return b+say(l,'sweet-kiss','love',200,232,310,250,136,0,fill='#fff1dc',shadow='#3a1a50',off=(4,6))

def hearts_on_a_line(l):
    b=rect('#fbd9d9')+'<path d="M0 0h800v300Q400 380 0 300Z" fill="#fde5e4"/>'
    f=lambda x:92+70*(1-((x-400)/430)**2)
    d='M-10 '+n(f(-10))+''.join(f'L{x} {n(f(x))}' for x in range(10,811,20))
    b+=limb(d,'#b98a62',5)+f'<path d="{d}" fill="none" stroke="#e6c39a" stroke-width="2.500" stroke-dasharray="5 6"/>'
    for i,(x,s,c,e,r) in enumerate(((70,104,'#e8334a','#bf1c36',10),(190,82,'#f48a98','#dd6579',-8),(302,112,'#c8213f','#9a0f2b',6),(420,78,'#ffb9a8','#f29482',-6),(528,110,'#e8334a','#bf1c36',-9),(640,84,'#f48a98','#dd6579',8),(742,98,'#c8213f','#9a0f2b',-8))):
        y=f(x);b+=f'<g class="a{" d" if i%2 else ""}" style="transform-origin:50% 0">{fold(x,y+s*.42,s,c,e,r,"#8a3040",.18,9)}'+at(x,y+2,1,r*.5,'<path d="M-6-20h12v42h-12Z" fill="#e9bd88" stroke="#9c6a3c" stroke-width="2.500" stroke-linejoin="round"/><path d="M-6 0h12M0-20v42" stroke="#9c6a3c" stroke-width="2"/>')+'</g>'
    for q in(-1,1):b+=at(400+q*175,452,1,0 if q>0 else 180,limb('M-90 0H-22M22 0H82','#c8213f',3)+f'<path d="M78-9 96 0 78 9ZM-94-10l12 10-12 10M-84-10l12 10-12 10M-74-10l12 10-12 10" fill="none" stroke="#c8213f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>')+heart(400+q*175,453,30,'#c8213f')
    return b+say(l,'hearts-on-a-line','always',400,336,640,160,128,0,gap=.16,fill='#a8152f')

def flying_hearts(l):
    b=rect('#f6b9a0')+'<g opacity=".35"><circle cx="120" cy="90" r="150" fill="#f9cdb6"/><circle cx="690" cy="400" r="190" fill="#f2a78d"/><circle cx="560" cy="60" r="130" fill="#f9cdb6"/></g>'
    wash=lambda x,y,s,c,d,r:at(x,y,s/100,r,f'<path d="{HEART}" fill="{c}" opacity=".88"/><path d="{HALF}" fill="{d}" opacity=".45"/><path d="M-36-22C-34-34-22-38-14-32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/><path d="{HEART}" fill="none" stroke="{d}" stroke-width="1.500" opacity=".55"/>')
    b+='<path d="M90 300 250 168 410 300V458q0 12-12 12H102q-12 0-12-12Z" fill="#dccbc4"/><path d="M104 304 250 186 396 304 250 420Z" fill="#c9b6b2"/>'
    big=((150,262,118,'#ee6a6e','#c33a4c',-14),(352,258,122,'#b04a7c','#7c2556',14),(250,220,128,'#f0788e','#cc4468',0),(196,312,96,'#f4894e','#cf5a28',-10),(306,316,100,'#e64a6a','#b01f45',10),(252,330,92,'#f3a0b4','#d9688a',4))
    for h in big:b+=wash(*h)
    b+='<path d="M90 300 250 414 410 300V458q0 12-12 12H102q-12 0-12-12Z" fill="#fff8f2"/><path d="m94 466 124-74M406 466 282 392" fill="none" stroke="#e2cfc6" stroke-width="3"/><path d="M90 300 250 414 410 300" fill="none" stroke="#ead9d0" stroke-width="4" stroke-linejoin="round"/>'
    vine=lambda q:at(250,0,1,0,f'<g transform="scale({q} 1)">'+limb('M12 436Q70 424 136 360','#d98a98',2.5)+''.join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="4.500" fill="{c}" transform="rotate({r} {x} {y})"/>' for x,y,r,c in((34,442,20,'#e7a0ac'),(52,420,-60,'#e7a0ac'),(70,428,10,'#d9788b'),(88,398,-70,'#e7a0ac'),(106,402,0,'#e7a0ac'),(118,370,-80,'#d9788b')))+''.join(f'<circle cx="{x}" cy="{y}" r="5.500" fill="#cf4b68"/>' for x,y in((62,404),(100,420),(138,354)))+'</g>')
    b+=vine(1)+vine(-1)+flower5(250,440,.95,'#ee8a9c','#ffd98a','#cf4b68')
    for i,h in enumerate(((118,150,62,'#f0788e','#cc4468',-18),(196,110,82,'#d8405e','#9f1c3c',-8),(300,98,74,'#f4894e','#cf5a28',10),(388,146,66,'#c678b6','#97478a',16),(62,86,40,'#c678b6','#97478a',-20),(250,38,46,'#f3a0b4','#d9688a',6),(150,44,34,'#e64a6a','#b01f45',-12),(352,42,38,'#e64a6a','#b01f45',14),(440,82,30,'#f4894e','#cf5a28',18),(40,200,30,'#e64a6a','#b01f45',-12),(446,214,32,'#f3a0b4','#d9688a',12))):b+=f'<g class="b{" d" if i%2 else ""}">{wash(*h)}</g>'
    return b+say(l,'flying-hearts','day',616,250,320,300,128,0,fill='#8f1a45',stroke='#fbe0d2',sw=10)

def golden_heart(l):
    b='<defs><radialGradient id="p" cx=".3" cy=".5" r=".8"><stop stop-color="#6a1840"/><stop offset="1" stop-color="#2d0a24"/></radialGradient><linearGradient id="au" x2="1" y2="1"><stop stop-color="#fbe6a8"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#f8dd94"/></linearGradient></defs><path d="M0 0h800v500H0Z" fill="url(#p)"/>'
    b+='<path d="M22 22H778V478H22Z" fill="none" stroke="url(#au)" stroke-width="2.500"/><path d="M32 32H768V468H32Z" fill="none" stroke="url(#au)" stroke-width="1" opacity=".7"/>'
    # cut like a stone: an outer ring of points, an inner ring and a centre
    out=[(0,-25),(13,-40),(27,-43),(41,-36),(44,-20),(36,0),(20,20),(0,38),(-20,20),(-36,0),(-44,-20),(-41,-36),(-27,-43),(-13,-40)]
    inn=[(0,-12),(15,-24),(27,-22),(25,-6),(12,10),(0,20),(-12,10),(-25,-6),(-27,-22),(-15,-24)]
    C=['#f7c96a','#e9853e','#d94a3f','#f2a04a','#ffe3a0','#c8324a','#ef6a4a','#a8204a','#f4b455','#dd5b45']
    tri=[];near=lambda p:min(range(len(inn)),key=lambda i:math.dist(p,inn[i]))
    for i in range(len(out)):
        a,c=out[i],out[(i+1)%len(out)];j,k=near(a),near(c);tri.append((a,c,inn[j]))
        while j!=k:
            tri.append((c,inn[j],inn[(j+1)%len(inn)]));j=(j+1)%len(inn)
    m=(0,0)
    for i in range(len(inn)):tri.append((inn[i],inn[(i+1)%len(inn)],m))
    g=''
    for i,t in enumerate(tri):g+='<path d="M'+'L'.join(f'{a} {c}' for a,c in t)+f'Z" fill="{C[(i*7+i//3)%len(C)]}"/>'
    lines='<path d="'+''.join('M'+'L'.join(f'{a} {c}' for a,c in t)+'Z' for t in tri)+'" fill="none" stroke="url(#au)" stroke-width=".7" stroke-linejoin="round"/>'
    b+=f'<g class="p" style="animation-duration:3s"><g transform="translate(240 262) scale(3.9)"><g stroke="#00000000">{g}</g>{lines}<path d="M'+'L'.join(f'{a} {c}' for a,c in out)+'Z" fill="none" stroke="#fbe6a8" stroke-width="1.500" stroke-linejoin="round"/></g></g>'
    sp=lambda x,y,r:f'<path d="M{x} {y-r}Q{x} {y} {x+r} {y} {x} {y} {x} {y+r} {x} {y} {x-r} {y} {x} {y} {x} {y-r}Z" fill="#fff3cf"/>'
    b+=''.join(f'<g class="s{" d" if i%2 else ""}">{sp(*q)}</g>' for i,q in enumerate(((120,110,16),(380,120,22),(404,330,13),(92,330,18),(300,420,12),(240,76,11),(742,84,16),(470,428,12),(716,424,15))))
    b+='<path d="M506 372H574M634 372H702" fill="none" stroke="#e9b85a" stroke-width="2.500" stroke-linecap="round"/>'+heart(604,374,26,'#e9b85a')
    return b+say(l,'golden-heart','love',604,216,296,200,112,2,fill='#f6d587',shadow='#1c0516',off=(3,4))

def pink_drinks(l):
    b=rect('#d5303f')+scatter('#de4352',60,13,1)+'<path d="M0 424h800v76H0Z" fill="#a81a30"/><path d="M0 424h800v9H0Z" fill="#c02a3e"/>'
    b+='<ellipse cx="478" cy="452" rx="74" ry="11" fill="#7c0d22" opacity=".6"/><ellipse cx="672" cy="452" rx="74" ry="11" fill="#7c0d22" opacity=".6"/>'
    berry=lambda x,y,s,r:at(x,y,s,r,f'<path d="M0 34C-26 20-34-6-22-18-10-26 10-26 22-18 34-6 26 20 0 34Z" fill="#e8213f" {O}/><path d="M-12-4v5M0 2v5M12-4v5M-6 14v5M7 14v5" stroke="#ffd98a" stroke-width="4" stroke-linecap="round"/><path d="M0-16-22-26-8-28 0-40 8-28 22-26Z" fill="#5fae5a" {O}/>')
    def glass(x,r,c,c2,seed,straw):
        g=limb(f'M10 20 {34*straw}-178 {70*straw}-196',INK,20)+limb(f'M10 20 {34*straw}-178 {70*straw}-196','#fff6ee',11)+f'<path d="M10 20 {34*straw}-178" fill="none" stroke="#f48a98" stroke-width="11" stroke-dasharray="12 14"/>'
        g+=f'<path d="M-58-110H58L44 110Q0 124-44 110Z" fill="#fff" opacity=".28"/><path d="M-54-62H54L44 110Q0 124-44 110Z" fill="{c}"/><ellipse cy="-62" rx="54" ry="11" fill="{c2}"/>'
        g+=f'<path d="M-30-34l30-8 8 28-30 8ZM6 4l28-6 6 26-28 6Z" fill="#fff" opacity=".45"/>'
        R=random.Random(seed);g+=''.join(heart(R.randint(-34,32),y,R.choice((13,17,20)),'#fff',R.randint(-20,20),'opacity=".75"') for y in range(-30,100,19))
        g+=f'<path d="M-58-110H58L44 110Q0 124-44 110Z" fill="none" {O}/><path d="M-42-90-34 70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
        return at(x,330,1,r,g)
    b+='<g class="a">'+glass(478,7,'#f8899b','#fbb3bf',3,-1)+at(536,214,1,20,berry(0,0,.95,10))+'</g>'
    b+='<g class="a d">'+glass(672,-7,'#ffab7a','#ffd0ae',8,1)+berry(614,212,.95,-14)+'</g>'
    b+=f'<g class="p">{heart(575,120,64,"#fff1e8")}</g>'+heart(524,70,26,'#ffb3bd',-14)+heart(626,66,30,'#ffb3bd',14)
    b+=berry(60,452,.72,-20)+berry(118,462,.62,24)+berry(348,458,.68,12)
    for x,y,s,r in((48,60,28,-14),(340,56,24,12),(46,352,20,10),(376,352,24,-10),(770,130,26,12)):b+=f'<g class="b">{heart(x,y,s,"#ffb3bd",r)}</g>'
    return b+say(l,'pink-drinks','mine',204,212,300,240,108,0,fill='#fff4ea',shadow='#8a1228',off=(4,6))

def happy_hearts(l):
    b=rect('#fffaf3');C=('#e23a55','#ff9db0','#4fb8c6','#ffb13d','#9a7be0','#f36f45','#c8213f','#7cc48c');R=random.Random(11);i=0
    for j in range(6):
        for k in range(9):
            x=k*100+(0 if j%2 else 50)-10;y=j*92+22;c=C[(k*3+j*5)%8];s=R.choice((1.0,1.08,.94));r=R.randint(-12,12)
            if 190<x<610 and 130<y<370:continue
            q=(j*3+k)%5;e='happy' if q in(1,3) else 'dot';m='open' if q in(0,3) else 'smile'
            glass=q==2
            body=f'<path d="{HEART}" fill="{c}" stroke="{INK}" stroke-width="3.500" stroke-linejoin="round"/>'+face(0,-10,.56,INK,'#ff7f92' if c not in('#e23a55','#ff9db0','#f36f45') else '#ffd0d0',e,m)
            if glass:body+=f'<path d="M-24-18h21q1 14-10 14t-11-14ZM3-18h21q0 14-11 14T3-18Z" fill="{INK}"/><path d="M-3-16q3-3 6 0" fill="none" stroke="{INK}" stroke-width="3"/><path d="M-19-14l4 6M8-14l4 6" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>'
            b+=f'<g class="{"b" if (j+k)%2 else "b d"}">{at(x,y,s,r,body)}</g>'
    b+=f'<rect x="164" y="118" width="472" height="264" rx="56" fill="#3b1c2c" opacity=".16" transform="translate(0 8)"/><rect x="164" y="118" width="472" height="264" rx="56" fill="#fff" {O}/><rect x="178" y="132" width="444" height="236" rx="44" fill="none" stroke="#ff9db0" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>'
    return b+say(l,'happy-hearts','day',400,250,390,196,92,1,even=1.5,fill='',colours=['#e23a55','#f36f45','#3a9aa8','#8a66d6','#c8213f'])

def flower_wreath(l):
    b=rect('#123f42')+dots('#1a5154',46,3)
    b+='<ellipse cx="400" cy="250" rx="272" ry="172" fill="#0d3336"/>'
    put=lambda a,q=1:(400+318*q*math.cos(math.radians(a)),250+196*q*math.sin(math.radians(a)))
    R=random.Random(7);o=''
    for a in range(0,360,9):
        x,y=put(a,R.uniform(.9,1.02));o+=leafy(x,y,R.randint(46,66),R.choice(('#5f9f78','#7fb58a','#3f7f66')),'#2f6350',a+R.choice((-64,58,110,-120)))
    b+=o
    for a in range(4,364,15):
        x,y=put(a,R.choice((.84,1.1)));b+=limb(f'M{n(put(a)[0])} {n(put(a)[1])}L{n(x)} {n(y)}','#7fb58a',2.5)+f'<circle cx="{n(x)}" cy="{n(y)}" r="{R.choice((5,6,8))}" fill="{R.choice(("#ffcf80","#ff8f7c","#fff1e0"))}"/>'
    K=(('#f2737c','#b93b52','#ff9a9c'),('#fff0e2','#dcb39c','#fffaf4'),('#f9b3a5','#d9806f','#fdd2c6'),('#d43a55','#8f1733','#ee6478'))
    for i,(a,s) in enumerate(((0,92),(22,62),(42,84),(64,58),(84,74),(108,60),(130,90),(154,60),(178,88),(202,60),(224,82),(246,60),(268,76),(292,58),(314,90),(338,60))):
        x,y=put(a);b+=f'<g class="p{" d" if i%2 else ""}" style="animation-duration:4s">{rose(x,y,s,*K[(i*3+i//4)%4],r=a)}</g>'
        if i%2:x,y=put(a+11,1.09);b+=flower5(x,y,.95,'#fffaf0','#ffbf4d','#d9b9a0')
    return b+say(l,'flower-wreath','day',400,252,384,212,124,0,fill='#ffe9d6',shadow='#062022',off=(3,5))

def sweet_machine(l):
    b=rect('#a9dce8')+'<circle cx="566" cy="238" r="214" fill="#c4e9f0"/><path d="M0 428h800v72H0Z" fill="#f6a9b6"/><path d="M0 428h800v10H0Z" fill="#fbc8d0"/><ellipse cx="566" cy="462" rx="120" ry="13" fill="#d77a8c" opacity=".7"/>'
    b+=f'<g {O}><path d="M500 306H632L658 452H474Z" fill="#e23a55"/><path d="M632 306 658 452H620L604 306Z" fill="#bf1c3a" stroke="none"/><path d="M500 306H632L658 452H474Z" fill="none"/><path d="M464 448H668q8 0 8 8v12H456v-12q0-8 8-8Z" fill="#c8213f"/></g>'
    b+=f'<circle cx="566" cy="198" r="128" fill="#eefafc" {O}/>'
    R=random.Random(5);pts=[];C=('#e23a55','#ff9db0','#fff','#ffb13d','#c8213f','#9a7be0','#f78da0');t=0
    while len(pts)<60 and t<30000:
        t+=1;x,y=R.uniform(-112,112),R.uniform(-34,112)
        if math.hypot(x,y)>106 or any(math.hypot(x-p,y-q)<22.5 for p,q in pts):continue
        pts.append((x,y))
    pts.sort(key=lambda p:p[1])
    for i,(x,y) in enumerate(pts):b+=heart(566+x,198+y,31,C[i%7],R.randint(-40,40),f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"')
    b+='<path d="M474 158Q490 108 538 92" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".95"/>'
    b+=f'<g {O}><path d="M492 74Q566 34 640 74L632 96Q566 70 500 96Z" fill="#e23a55"/><circle cx="566" cy="46" r="13" fill="#ffd35c"/><path d="M486 300H646q8 0 8 8v10q0 8-8 8H486q-8 0-8-8v-10q0-8 8-8Z" fill="#c8213f"/><circle cx="566" cy="360" r="25" fill="#ffe9c4"/></g>'
    b+=f'<g class="a" style="transform-origin:50% 50%"><path d="M548 342l36 36" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M548 342l36 36" stroke="#d99b26" stroke-width="6" stroke-linecap="round"/></g>'
    b+=f'<path d="M538 404h56v34q0 8-8 8h-40q-8 0-8-8Z" fill="#6d0a20" {O}/>'+heart(566,432,36,'#ff9db0',0,f'stroke="{INK}" stroke-width="7"')
    for x,y,s,c,r in((694,456,42,'#e23a55',12),(736,470,32,'#ffb13d',-16),(432,466,34,'#9a7be0',14),(392,458,26,'#e23a55',-10)):b+=heart(x,y,s,c,r,f'stroke="{INK}" stroke-width="{n(400/s)}" stroke-linejoin="round"')
    for x,y,s,c,r in((52,70,32,'#e23a55',-14),(360,72,26,'#fff',12),(60,386,26,'#fff',10),(330,392,28,'#e23a55',-10),(742,74,34,'#fff',12),(762,250,24,'#e23a55',-8)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    return b+say(l,'sweet-machine','day',200,232,320,270,112,1,wob=2,fill='#c8213f',stroke='#fff',sw=15)

def heart_jar(l):
    b=rect('#ffcf70')+rays('#ffd98a',226,270,18,.9)+'<path d="M0 430h800v70H0Z" fill="#d98a4c"/><path d="M0 430h800v10H0Z" fill="#eaa868"/><ellipse cx="226" cy="458" rx="140" ry="13" fill="#a8602e" opacity=".55"/>'
    J='M142 128H310V150C360 166 374 192 374 228V416q0 42-42 42H120q-42 0-42-42V228C78 192 92 166 142 150Z'
    b+=f'<path d="{J}" fill="#f2fbfb" opacity=".82"/><clipPath id="j"><path d="{J}"/></clipPath><g clip-path="url(#j)">'
    R=random.Random(3);pts=[];t=0;C=('#e23a55','#f78da0','#c8213f','#ff7a5c','#fff','#ffb3bd','#6fbcc8')
    while t<20000:
        t+=1;x,y=R.uniform(98,354),R.uniform(232,440)
        if any(math.hypot(x-p,(y-q)*1.05)<37 for p,q in pts):continue
        pts.append((x,y))
    for i,(x,y) in enumerate(sorted(pts,key=lambda p:p[1])):b+=heart(x,y,52,C[i%7],R.randint(-30,30),f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"')
    b+='</g>'+f'<path d="{J}" fill="none" {O}/><path d="M100 236V392" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".9"/><path d="M352 226v60" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
    b+=f'<g {O}><path d="M138 84H314q8 0 8 8v36q0 8-8 8H138q-8 0-8-8V92q0-8 8-8Z" fill="#e8b25a"/><path d="M130 110H322" stroke-width="3"/><path d="M134 150Q226 172 318 150" fill="none" stroke="#c8213f" stroke-width="9"/></g>'
    b+=f'<g class="a" style="transform-origin:0 0">'+at(300,154,1,14,f'<path d="M0 0 14 20" stroke="#c8213f" stroke-width="4"/><path d="M14 16 52 28V92H-22V28Z" fill="#fff6e4" {O}/><circle cx="14" cy="28" r="5" fill="{INK}"/>{heart(15,62,40,"#e23a55")}')+'</g>'
    for x,y,s,c,r in((190,40,34,'#e23a55',-14),(262,48,28,'#fff',12),(232,-2+18,20,'#f78da0',0),(430,70,30,'#e23a55',-12),(742,64,34,'#e23a55',14),(438,392,28,'#fff',-10),(752,386,26,'#c8213f',10),(600,52,20,'#fff',8)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    b+=heart(470,462,44,'#e23a55',-12,f'stroke="{INK}" stroke-width="9"')+heart(516,470,32,'#f78da0',14,f'stroke="{INK}" stroke-width="12"')
    return b+say(l,'heart-jar','all',594,226,320,260,108,1,fill='#a8152f',stroke='#fffaf0',sw=13)

def cherry_heart(l):
    b=rect('#16305c');R=random.Random(9)
    def cherry(x,y,s,r,c='#e23a4a'):
        return at(x,y,s,r,f'<path d="M-20 22Q-12-16 12-38M22 26Q24-10 12-38" fill="none" stroke="#7fb58a" stroke-width="4.500" stroke-linecap="round"/><path d="M12-38C26-58 50-54 60-40 44-26 24-26 12-38Z" fill="#5f9f78"/><circle cx="-20" cy="34" r="17" fill="{c}"/><circle cx="23" cy="38" r="17" fill="#c41f38"/><path d="M-29 28q3-7 9-8M14 32q3-7 9-8" fill="none" stroke="#ffc2c2" stroke-width="4" stroke-linecap="round"/>')
    for j in range(5):
        for k in range(8):
            x=k*116+(0 if j%2 else 58)-6;y=j*112+24
            b+=cherry(x,y,.82,R.randint(-26,26))+(at(x+58,y+6,1,0,f'<path d="M-5 0h10M0-5v10" stroke="#f6c9b8" stroke-width="3" stroke-linecap="round"/>') if (j+k)%2 else heart(x+58,y+8,17,'#f78da0',R.randint(-20,20)))
    b+=f'<g transform="translate(400 262) scale(5.1)"><path transform="translate(0 2.400)" d="{HEART}" fill="#0a1a38" opacity=".55"/><path d="{HEART}" fill="#f9a3ad"/><path d="{HEART}" fill="none" stroke="#fff1ea" stroke-width="1" stroke-dasharray="0 2.600" stroke-linecap="round" transform="scale(.94)"/></g>'
    return b+say(l,'cherry-heart','all',400,222,330,200,92,0,fill='#16305c')
N={'warm-hug':warm_hug,'two-hearts':two_hearts,'rose-envelope':rose_envelope,'paper-hearts':paper_hearts,'sweet-kiss':sweet_kiss,'flower-wreath':flower_wreath,'heart-jar':heart_jar,'pink-drinks':pink_drinks,'heart-bouquet':heart_bouquet,'flying-hearts':flying_hearts,'golden-heart':golden_heart,'hearts-on-a-line':hearts_on_a_line,'sweet-machine':sweet_machine,'cherry-heart':cherry_heart,'happy-hearts':happy_hearts}
def once(s):
    """Shapes that come back are written once and used again, which makes the files about half as large."""
    ids={}
    for d,c in Counter(re.findall(r' d="([^"]{60,})"',s)).items():
        if (c-1)*len(d)>45*c:ids[d]=f'u{len(ids)}'
    def use(m):
        d=re.search(r' d="([^"]*)"',m[0])
        return m[0].replace('<path','<use').replace(d[0],f' href="#{ids[d[1]]}"') if d and d[1] in ids else m[0]
    i=s.index('</style>')+8;body=s[i:];safe=re.split(r'(<clipPath.*?</clipPath>)',body)
    return s[:i]+'<defs>'+''.join(f'<path id="{v}" d="{k}"/>' for k,v in ids.items())+'</defs>'+''.join(p if p.startswith('<clipPath') else re.sub(r'<path[^>]*/>',use,p) for p in safe)
def make(job):
    k,l=job;s=once(re.sub(r'\n','',svg(N[k](l))));s=re.sub(r'(\.\d)0+(?=\D)',r'\1',s);open(f'{OUT}{k}-{l}.svg','w',encoding='utf8').write(s)
if __name__=='__main__':
    names=sys.argv[1:] or list(N);langs=os.environ.get('LANGS','').split() or list(V)
    for k in names:
        for d in {style(k,l,q)[0] for l in langs for q in(0,1,2)}:load(FONTS[d][0] if d in FONTS else d)
    with Pool() as p:p.map(make,[(k,l) for k in names for l in langs],chunksize=4)
