"""Draws the 2D wish cards into public/art/<design>-<language>.svg: python3 art/cards.py
Needs: pip install uharfbuzz fonttools. Each card uses its own font from lib/lettering.ts, downloaded once from Google Fonts into art/.fonts/."""
from lettering import *
import sys,re,os
OUT=os.environ.get("OUT",os.path.join(os.path.dirname(os.path.abspath(__file__)),"../public/art/"))
T={'v':{'en':['Happy','Valentine’s','Day'],'si':['සුභ','ආදරවන්තයින්ගේ','දිනයක් වේවා'],'ta':['இனிய','காதலர் தின','வாழ்த்துகள்']},
'b':{'en':['Happy','Birthday'],'si':['සුභ','උපන්දිනයක්','වේවා'],'ta':['இனிய','பிறந்தநாள்','வாழ்த்துகள்']},
'g':{'en':['Congratulations'],'si':['සුභ පැතුම්'],'ta':['வாழ்த்துகள்']}}
from valentine_words import V
T['v'].update({l:w['day'].split('|') for l,w in V.items() if l not in T['v']})
KIND={'love-letter':0,'tea-for-two':1,'elephant-pair':1,'love-words':0}
pieces=lambda lang:'letters' if lang=='en' else 'words'
def block(o,lang,design,cx,cy,w,h,big=130,gap=1.0,wob=0,arc=0,lines=None,**kw):
    """Fits the greeting into a box: every line as wide as it may be, all of them inside the height."""
    if lang not in('en','si','ta'):return fit(lang,design,KIND[design],T[o][lang],cx,cy,w,h,big*1.05,wob=wob,**kw)
    fn,wt,fat=style(design,lang);L=lines or T[o][lang];f,u=font(fn,wt);sz=[]
    lh={'en':.98,'si':1.0,'ta':1.1}[lang]*gap*(1.12 if fn=='Si Yaldevi' else 1)
    for t in L:
        W=shape(f,t)[1]/u;sz.append(min(big*(1.0 if lang=='en' else 1.28 if fn=='Si Gemunu' else 1.0),w/W))
    k=min(1,h/sum(s*lh for s in sz));sz=[s*k for s in sz]
    tot=sum(s*lh for s in sz);y=cy-tot/2;P=[]
    for t,s in zip(L,sz):
        y+=s*lh;P+=text(t,fn,cx,y-s*lh*.24,s,wt,arc=arc,wob=wob)
    return let(P,fat=round(min(sz)*fat,1),move=pieces(lang),**kw)
def rect(c):return f'<path d="M0 0h800v500H0Z" fill="{c}"/>'
O=f'stroke="{INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
def limb(d,c=INK,w=6):return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def rays(c,cx,cy,k=16,op=.5):
    o=''
    for i in range(k):
        a,b=(i*2*math.pi/k),((i+.5)*2*math.pi/k);o+=f'M{cx} {cy}L{n(cx+900*math.cos(a))} {n(cy+900*math.sin(a))} {n(cx+900*math.cos(b))} {n(cy+900*math.sin(b))}Z'
    return f'<path d="{o}" fill="{c}" opacity="{op}"/>'

def love_letter(l):
    b=rect('#fbc9cf')+'<circle cx="575" cy="270" r="205" fill="#fdd9dc"/><path d="M0 440q200-34 420-8t380-6v74H0Z" fill="#f4a9b4"/>'
    b+='<ellipse cx="575" cy="452" rx="130" ry="13" fill="#d9788b" opacity=".6"/>'
    b+=limb('M530 385v58h-20M620 385v58h20',w=8)
    b+=limb('M450 300q-40 0-46-46M700 300q34 22 44-12',w=8)
    b+=f'<g {O}><path d="M445 210 575 105 705 210v165q0 14-14 14H459q-14 0-14-14Z" fill="#c21d3c"/><path d="M482 60h186q8 0 8 8v210H474V68q0-8 8-8Z" fill="#fffaf4"/></g>'
    b+=heart(575,125,62,'#e23a55')+limb('M510 178h130M510 200h130','#eab9bd',6)
    b+=f'<g {O}><path d="M445 212 575 312 705 212v163q0 14-14 14H459q-14 0-14-14Z" fill="#ec4a63"/><path d="m450 384 96-88M700 384l-96-88" fill="none"/></g>'
    b+=face(575,342,1.15,mouth='open')
    b+=f'<g class="p">{heart(404,232,46,"#e23a55",-14,O)}</g>'
    for x,y,s,c,r in((750,92,34,'#ec4a63',16),(452,70,26,'#e23a55',-18),(728,200,20,'#c21d3c',10),(62,70,30,'#ec4a63',-16),(340,56,22,'#c21d3c',14),(48,392,24,'#e23a55',12),(372,404,28,'#ec4a63',-10)):b+=f'<g class="b{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    return b+block('v',l,'love-letter',205,232,330,290,118,fill='#b5122f',stroke='#fffaf4',sw=16)

def cup(x,y,c,flip=1,hi='#fff',m='smile'):
    g=f'<g transform="translate({x} {y}) scale({flip} 1)"><ellipse cy="96" rx="118" ry="17" fill="#fdf3e4" {O}/><path d="M78 8q52-10 46 28t-62 34" fill="none" stroke="{INK}" stroke-width="24"/><path d="M78 8q52-10 46 28t-62 34" fill="none" stroke="{c}" stroke-width="14"/><path d="M-88-28H88q2 116-58 118h-60Q-90 88-88-28Z" fill="{c}" {O}/><ellipse cy="-28" rx="88" ry="18" fill="#fdf3e4" {O}/><ellipse cy="-25" rx="72" ry="11" fill="#b4642c"/><path d="M-70 8q4 42 26 62" fill="none" stroke="{hi}" stroke-width="8" stroke-linecap="round" opacity=".55"/></g>'
    return g+face(x+4*flip,y+26,1.05,mouth=m,eyes='happy' if m!='smile' else 'dot')
def tea(l):
    b=rect('#1f7a78')+'<circle cx="570" cy="230" r="215" fill="#2a8c88"/><path d="M0 408h800v92H0Z" fill="#c98a50"/><path d="M0 408h800v12H0Z" fill="#e0a468"/>'+limb('M40 455h180M300 472h210M600 450h150','#b0733d',5)
    b+=f'<g class="s">'+limb('M570 236C440 160 440 64 508 60 548 58 568 92 570 108 572 92 592 58 632 60 700 64 700 160 570 236Z','#fdf3e4',11)+limb('M478 262q-14-18 0-34M662 262q14-18 0-34','#fdf3e4',9)+'</g>'
    b+=heart(570,136,64,'#f6788a')
    b+=cup(478,308,'#f0647a',-1)+cup(662,308,'#f7b940',1,m='open')
    for x,y,r in((400,424,-20),(742,432,24)):b+=f'<g transform="translate({x} {y}) rotate({r})" {O}><path d="M0 0Q-34-8-40-38-8-36 0 0Q8-36 40-38 34-8 0 0Z" fill="#7bbf63"/></g>'
    b+=confetti(['#2f9a95','#3ba6a0'],10,4,((330,0,800,500),(0,380,800,500),(20,60,390,370)))
    return b+block('v',l,'tea-for-two',186,212,290,290,112,fill='#fff3df',shadow='#0f4f52',off=(5,6))

def elephant(c,d,ear,extra=''):
    return f'''<g {O}><path d="M-150 60q-26 6-30 40" fill="none"/><path d="M-150 150V20Q-146-62-50-62 30-62 40 30V150H-8V92Q-40 104-88 92v58Z" fill="{c}"/>
<path d="M30-128Q92-128 96-66 98-26 120-26 150-28 150-70 150-116 122-150" fill="none" stroke-width="42"/><path d="M30-128Q92-128 96-66 98-26 120-26 150-28 150-70 150-116 122-150" fill="none" stroke="{c}" stroke-width="32"/>
<path d="M-40-70Q-44-160 36-160 104-156 106-76 100-8 34-6-34-8-40-70Z" fill="{c}"/><path d="M-6-134Q-90-150-92-70-88 0-28-8 10-20 8-70 8-110-6-134Z" fill="{d}"/><path d="M-20-112Q-70-116-70-66-64-22-32-30-10-40-12-74Z" fill="{ear}" stroke="none"/>
<path d="M-140 138h34M-44 138H-4" stroke="none"/></g><g fill="#fffaf0"><path d="M-146 146q8-13 16 0ZM-126 146q8-13 16 0ZM-30 146q8-13 16 0ZM-6 146q8-13 16 0ZM14 146q8-13 16 0Z"/></g>
<circle cx="56" cy="-92" r="7" fill="{INK}"/><circle cx="58.500" cy="-94.500" r="2.300" fill="#fff"/><ellipse cx="50" cy="-62" rx="13" ry="8" fill="#ff8b9b" opacity=".8"/>{extra}'''
def elephants(l):
    b=rect('#bfe3ea')+'<circle cx="545" cy="215" r="190" fill="#d8f0f0"/><path d="M0 408Q180 366 380 402T800 388V500H0Z" fill="#8cc48a"/><path d="M0 446Q240 412 470 444T800 432V500H0Z" fill="#6fb074"/>'
    flower=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})" stroke="{INK}" stroke-width="3">'+''.join(f'<ellipse cy="-13" rx="8" ry="13" fill="#fffdf6" transform="rotate({a})"/>' for a in range(0,360,72))+'<circle r="6" fill="#f7b93a"/></g>'
    b+=f'<g transform="translate(430 326) scale(.76)">{elephant("#8fa3c4","#7c90b4","#f4a9b8",flower(20,-150,1.3))}</g><g transform="translate(660 326) scale(-.76 .76)">{elephant("#c3a2c9","#b08cb8","#f9c0c8")}</g>'
    b+=f'<g class="p">{heart(545,150,80,"#e23a55",0,O)}</g>'+heart(485,84,24,'#ef6b80',-14)+heart(606,76,28,'#ef6b80',14)
    for x,y,s in((60,428,1),(180,466,1.2),(330,440,.9),(570,470,1.1),(690,474,.9)):b+=flower(x,y,s)
    return b+block('v',l,'elephant-pair',160,190,270,280,96,fill='#b5122f',stroke='#fff',sw=14)

def love_words(l):
    b=rect('#b5122f')+rays('#a30d28',400,250,18,.8)
    R=random.Random(5)
    for x,y,s,c,r in((86,86,70,'#ef6b80',-18),(190,42,30,'#fff0e6',12),(708,84,84,'#ffb7c0',16),(610,40,28,'#ef6b80',-10),(70,300,36,'#ffb7c0',8),(100,420,82,'#ffb7c0',-12),(230,464,30,'#ef6b80',16),(736,280,34,'#ef6b80',-8),(700,424,72,'#ef6b80',14),(580,462,34,'#fff0e6',-14),(400,34,26,'#ffb7c0',0),(410,470,24,'#ffb7c0',10)):
        b+=f'<g class="p{" d" if s%4 else ""}">{heart(x,y,s,c,r)}</g>'
    return b+block('v',l,'love-words',400,262 if l=='en' else 250,560 if l=='en' else 460,400,170,gap=1.22 if l=='en' else 1.0,fill='#fff6ea',shadow='#7a0a20',off=(5,7))

def coconut(l):
    b=rect('#ffd45c')+rays('#ffdf80',570,250,18,.9)+'<path d="M0 404Q220 380 430 400T800 392V500H0Z" fill="#f4e2b4"/><path d="M0 404Q220 380 430 400T800 392v20Q620 398 430 418T0 420Z" fill="#46b5c4"/>'
    b+='<ellipse cx="575" cy="448" rx="150" ry="16" fill="#d9bd80"/>'
    leaf=lambda x,y,r,s=1:f'<g transform="translate({x} {y}) rotate({r}) scale({s})" {O}><path d="M0 0Q70-60 170-20 150-10 158 4 136 0 136 16 112 8 108 24 84 10 74 24 40 12 0 0Z" fill="#4aa564"/><path d="M4 0Q70-26 140-8" fill="none" stroke-width="3"/></g>'
    b+=leaf(486,428,196,.7)+leaf(664,428,-14,.7)
    b+=limb('M468 300q-46 10-56-40M684 300q46 10 58-34',w=9)
    b+=f'<g {O}><path d="M575 128Q712 128 712 290 712 440 575 446 438 440 438 290 438 128 575 128Z" fill="#f5923a"/><path d="M668 190q24 40 24 100-4 90-62 128 30-60 32-128 0-60 6-100Z" fill="#e07a24" stroke="none"/><path d="M470 260q4-54 40-84" fill="none" stroke="#ffc07a" stroke-width="12"/><path d="M500 146Q575 96 650 146 646 176 575 178 504 176 500 146Z" fill="#fff6e6"/><ellipse cx="575" cy="148" rx="54" ry="15" fill="#d8eef0"/></g>'
    b+=limb('M604 150 632 52 676 40',INK,17)+limb('M604 150 632 52 676 40','#ef4d6a',9)
    b+=hat(526,132,.86,-16,'#3aa7b8','#fff3df')
    b+=f'<g {O}><path d="M486 252h78q2 50-38 50t-40-50ZM586 252h78q0 50-40 50t-38-50Z" fill="#2b2340"/><path d="M564 258q11-8 22 0M486 256l-40-8M664 256l40-8" fill="none"/></g>'+limb('M500 264l14 20M600 264l14 20','#8f86b5',5)
    b+=f'<path d="M546 330h58q-2 36-29 36t-29-36Z" fill="{INK}"/><path d="M560 358q15-14 30 0-6 8-15 8t-15-8Z" fill="#f2606f"/><ellipse cx="500" cy="326" rx="17" ry="11" fill="#ff7258" opacity=".7"/><ellipse cx="650" cy="326" rx="17" ry="11" fill="#ff7258" opacity=".7"/>'
    b+=confetti(['#ef4d6a','#3aa7b8','#fff','#f5923a'],20,9,((395,60,770,500),(0,330,800,500),(30,90,395,340)))
    return b+block('b',l,'king-coconut',206,222,340,260,120,wob=3,fill='#c4183a',stroke='#fff8ea',sw=16)

def cake(x,y,s=1):
    return f'<g transform="translate({x} {y}) scale({s})" {O}><ellipse cy="88" rx="150" ry="16" fill="#fff8ee"/><path d="M-118 0V78Q0 104 118 78V0Z" fill="#f7a8b8"/><path d="M-118 34Q0 60 118 34v18Q0 78-118 52Z" fill="#fff3e2" stroke="none"/><path d="M-118 0V78Q0 104 118 78V0Z" fill="none"/><path d="M-118-4Q0-34 118-4V20q-14 20-28 2-14 26-32 6-14 26-32 4-14 24-30 2-16 24-32-2-18 20-32-4-16 18-32-4-16 14-30-6Z" fill="#fffaf2"/>'+''.join(f'<path d="M{a-5}-66h10v50h-10Z" fill="{c}" stroke-width="4"/><path class="p" d="M{a}-96q14 18 0 28-14-10 0-28Z" fill="#ffb52e" stroke-width="4"/>' for a,c in((-62,'#46b5c4'),(0,'#ef4d6a'),(62,'#46b5c4')))+''.join(f'<circle cx="{a}" cy="{q}" r="9" fill="#d9213f" stroke-width="4"/>' for a,q in((-32,-20),(32,-20),(-94,-12),(94,-12)))+'</g>'
def cat(l):
    b=rect('#b9e2cf')+'<circle cx="575" cy="240" r="205" fill="#cdeedd"/><path d="M0 418h800v82H0Z" fill="#f2b77f"/><path d="M0 418h800v11H0Z" fill="#f8cb9b"/>'
    c,d='#f3a04c','#d97d2c'
    b+=f'<g class="a"><path d="M690 420q80-20 62-104-6-26-26-20-16 8-8 30 10 50-44 66" fill="{c}" {O}/></g>'
    b+=f'<g {O}><path d="M470 430q0-150 105-150t105 150Z" fill="{c}"/><path d="M530 430q0-110 45-110t45 110Z" fill="#fff3e2" stroke="none"/><path d="M462 196 458 96q2-10 12-4l66 46M688 196l4-100q-2-10-12-4l-66 46" fill="{c}"/><path d="m476 150-2-32 30 22ZM674 150l2-32-30 22Z" fill="#f9b7b7" stroke="none"/><path d="M575 118Q704 118 704 222 704 318 575 318 446 318 446 222 446 118 575 118Z" fill="{c}"/></g>'
    b+=limb('M548 134v28M575 128v38M602 134v28M452 214h24M454 240h22M698 214h-24M696 240h-22',d,10)
    b+='<ellipse cx="575" cy="262" rx="52" ry="38" fill="#fff3e2"/>'
    b+=f'<g fill="{INK}"><circle cx="522" cy="218" r="12"/><circle cx="628" cy="218" r="12"/><circle cx="526" cy="213" r="4" fill="#fff"/><circle cx="632" cy="213" r="4" fill="#fff"/><path d="M564 240h22q-2 13-11 14-9-1-11-14Z" fill="#e8606f" stroke="{INK}" stroke-width="3"/></g>'+limb('M575 254v10q-12 18-28 6M575 264q12 18 28 6',w=5)+limb('M508 254l-46-8M508 266l-44 6M642 254l46-8M642 266l44 6',w=3)
    b+='<ellipse cx="488" cy="248" rx="15" ry="10" fill="#ff7b6b" opacity=".6"/><ellipse cx="662" cy="248" rx="15" ry="10" fill="#ff7b6b" opacity=".6"/>'
    b+=hat(575,130,.95,8,'#7d6bd0','#ffd45c')
    b+=cake(575,396,.86)+f'<g {O} fill="{c}"><ellipse cx="468" cy="414" rx="30" ry="19"/><ellipse cx="682" cy="414" rx="30" ry="19"/></g>'
    b+=confetti(['#ef4d6a','#7d6bd0','#ffc83d','#fff'],24,12,((420,30,740,500),(0,400,800,500),(26,100,410,360)))
    return b+block('b',l,'party-cat',216,230,340,280,136,fill='#5a3fae',stroke='#fffaf2',sw=16)

def cupcake(x,y,s,c,ice,m,e,cls=''):
    return f'<g class="a{cls}"><g transform="translate({x} {y}) scale({s})"><g {O}><path d="M-62 0H62L46 96q-46 14-92 0Z" fill="{c}"/><path d="M-34 8l8 88M0 8v92M34 8l-8 88" stroke="{INK}" stroke-width="3" opacity=".25"/><path d="M-76 0q-14-36 22-42-6-36 28-38 2-32 26-36 24 4 26 36 34 2 28 38 36 6 22 42-14 20-32 4-20 20-44 2-24 18-44-2-18 16-32-4Z" fill="{ice}"/><circle cy="-120" r="15" fill="#d9213f"/><path d="M4-134q4-16 18-20" fill="none"/></g><path d="M-50-22l10 8M-24-60l10-6M34-62l8 10M52-18l-10 4M-4-88l12 2" stroke="#fff" stroke-width="7" stroke-linecap="round"/>{face(0,-22,1,eyes=e,mouth=m)}</g></g>'
def cupcakes(l):
    b=rect('#fdd0dc')+'<path d="M0 392h800v108H0Z" fill="#f48fa9"/><path d="M0 392h800v12H0Z" fill="#fbb3c6"/>'
    b+=''.join(f'<circle cx="{40+80*i+(40 if j%2 else 0)}" cy="{30+70*j}" r="7" fill="#fbdfe7"/>' for i in range(10) for j in range(5))
    flag=['#46b5c4','#ffc83d','#fffaf2','#7d6bd0']
    b+=limb('M-10 24Q400 120 810 24',w=4)
    for i in range(13):
        t=(i+.5)/13;x=-10+820*t;y=24+2*t*(1-t)*96
        b+=f'<path d="M{n(x-22)} {n(y-1)}h44L{n(x)} {n(y+42)}Z" fill="{flag[i%4]}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
    b+='<g fill="#d96a88" opacity=".6"><ellipse cx="186" cy="442" rx="84" ry="11"/><ellipse cx="400" cy="462" rx="96" ry="12"/><ellipse cx="614" cy="442" rx="84" ry="11"/></g>'
    b+=cupcake(186,352,.88,'#46b5c4','#fff3df','smile','happy')+cupcake(614,352,.88,'#7d6bd0','#ffe08a','open','happy',' d')+cupcake(400,358,1.0,'#ffc83d','#f0647a','open','dot')
    return b+one('b',l,'cupcakes',400,176,610,84,'#b5122f','#fffaf2')
def one(o,l,design,cx,y,w,big,fill,stroke,sw=14,arc=0,**k):
    """The whole greeting on one line."""
    fn,wt,fat=style(design,l);s=big*(1 if l=='en' else {'Si Gemunu':1.3,'Si Yaldevi':1.05,'Si Maname':1.0,'Si Abhaya':1.15}.get(fn,.78))
    return let(text(' '.join(T[o][l]),fn,cx,y,s,wt,maxw=w,arc=arc),fill,stroke,sw,fat=round(s*fat,1),move=pieces(l),**k)

def birthday_words(l):
    C=['#ffc83d','#ff6f86','#5fd0d6','#fff6ea','#a893f5','#8bd07a']
    b=rect('#141f47')+confetti(C,58,21,((90,95,710,405),))
    b+=''.join(f'<g class="b{k}">{balloon(x,y,s,c,h,limb(f"M{x} {y+60*s}q-14 40 4 80t-6 70","#8e97c4",3))}</g>' for x,y,s,c,h,k in((62,120,.8,'#ff6f86','#ffc0c9',''),(742,130,.85,'#ffc83d','#ffeab0',' d'),(724,330,.6,'#5fd0d6','#c3f0f2','')))
    return b+block('b',l,'birthday-words',400,250,540,320,168,wob=4,lines=['සුභ උපන්දිනයක්','වේවා'] if l=='si' else None,fill='',colours=C,shadow='#070d28',off=(6,8))

def book(x,y,w,h,c,d,r=0):
    return f'<g transform="translate({x} {y}) rotate({r})" {O}><path d="M{-w/2} {-h/2}H{w/2-8}q-16 {h/2} 0 {h}H{-w/2}q-20-{h/2} 0-{h}Z" fill="{c}"/><path d="M{w/2-60} {-h/2+9}H{w/2-12}q-8 {h/2-9} 0 {h-18}H{w/2-60}Z" fill="#fff8ea" stroke-width="4"/><path d="M{w/2-56} {-6}h40M{w/2-56} 6h40" stroke="#d9c9ae" stroke-width="3"/><path d="M{-w/2+26} {-h/2+3}v{h-6}M{-w/2+44} {-h/2+3}v{h-6}" stroke="{d}" stroke-width="8"/></g>'
def scroll(x,y,r,s=1):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" {O}><path d="M-62-18H62V18H-62Z" fill="#fff6df"/><ellipse cx="62" rx="8" ry="18" fill="#f0dfb6"/><path d="M-10-19h20v38h-20Z" fill="#d9213f"/><path d="M-6 16l-14 34 14-6 6 12 6-12 14 6-14-34Z" fill="#d9213f"/></g>'
def books(l):
    b=rect('#f9d77e')+'<circle cx="400" cy="300" r="205" fill="#fce3a0"/><path d="M0 432h800v68H0Z" fill="#c67a48"/><path d="M0 432h800v11H0Z" fill="#dc9562"/>'
    b+=limb('M276 312q-52 0-60-52M524 312q50-6 56-60',w=9)
    b+=book(404,404,320,56,'#2f8f8b','#1f6f6d')+book(394,346,276,60,'#e2574c','#b83a35',-1)
    b+=f'<g {O}><path d="M286 206H512q-16 55 0 110H286q-22-55 0-110Z" fill="#4a72c4"/><path d="M306 209v104" stroke="#365aa6" stroke-width="8"/></g>'+face(408,256,1.45,mouth='open')
    b+=cap(400,182,1.15,-5)+f'<g class="a">{scroll(590,222,-38,.9)}</g>'
    b+=f'<g {O}><path d="M108 366h66l-8 66h-50Z" fill="#7d6bd0"/><path d="M126 366 116 296l12-18 12 18-4 70M150 366l6-84 14-14 8 18-14 80" fill="#ffc83d"/></g>'
    b+=f'<g {O}><path d="M640 432q-14-60 14-76 26-12 34 6 10-18 36-4 26 18 8 74-14 14-46 4-34 10-46-4Z" fill="#e23a45"/><path d="M688 360q0-22 12-30" fill="none"/><path d="M698 336q22-18 36-4-14 16-36 4Z" fill="#6fb35f"/></g>'
    b+=confetti(['#e2574c','#2f8f8b','#fff','#7d6bd0'],20,6,((170,120,640,500),(0,270,800,500),(60,10,740,135)))
    return b+one('g',l,'book-stack',400,102,640,92,'#22335c','#fffaf0',16)

def pencil(l):
    b=rect('#8fd0c0')+'<path d="M0 418Q200 396 420 414T800 404V500H0Z" fill="#5fae9c"/><circle cx="400" cy="300" r="185" fill="#a6ddcf"/><g transform="translate(-64 92) scale(.8)">'
    b+='<ellipse cx="580" cy="458" rx="110" ry="13" fill="#3f8c7c"/>'+limb('M556 400v52h-20M606 400v52h20',w=9)
    b+=limb('M522 292q-50-6-66-62',w=9)+limb('M640 292q40 6 52 42',w=9)
    b+=f'<g {O}><path d="M520 176h122v196H520Z" fill="#ffc83d"/><path d="M560 178v192M602 178v192" stroke="#e0a11e" stroke-width="6"/><path d="M520 370h122l-46 58q-15 14-30 0Z" fill="#fbe2bd"/><path d="M562 412h38l-6 16q-13 12-26 0Z" fill="{INK}"/><path d="M516 134h130v44H516Z" fill="#d5dbe6"/><path d="M516 148h130M516 163h130" stroke="#9aa5ba" stroke-width="4"/><path d="M522 134q0-40 59-40t59 40Z" fill="#f48fa9"/></g>'
    b+=face(581,262,1.3,mouth='open')+cap(581,104,1.02,7,'#7a1f3a')+f'<g class="a">{scroll(446,206,-52,.85)}</g>'
    b+=f'<g transform="translate(700 362) rotate(8)" {O}><path d="M-34-26h68v56h-68Z" fill="#fff8ea"/><path d="M-20-10h40M-20 4h40M-20 17h24" stroke="#b8c4d6" stroke-width="5"/></g>'+star(716,340,15,'#ffc83d',10)
    b+='</g>'
    for x,y,r,c,q in((120,190,18,'#ffc83d',0),(200,300,14,'#fff8ea',14),(90,360,16,'#fff8ea',20),(690,180,18,'#fff8ea',8),(610,270,14,'#ffc83d',30),(716,340,20,'#ffc83d',12)):b+=f'<g class="p{" d" if r%4 else ""}">{star(x,y,r,c,q)}</g>'
    return b+one('g',l,'proud-pencil',400,108 if l=='en' else 100,660,112,'#7a1f3a','#fffaf0',16)

def graduate(l):
    sk,hr,gn='#c98a5e','#2c1a1c','#273c78'
    b=rect('#f6b7a4')+rays('#f9c8b8',400,320,18,.9)
    b+=cap(120,160,.6,-22,'#7a1f3a')+cap(690,150,.62,20,'#2f8f8b')
    b+=f'<g {O}><path d="M300 250Q286 150 400 146 514 150 500 250 520 330 508 380H292Q280 330 300 250Z" fill="{hr}"/>'
    b+=f'<path d="M514 392 588 262l40 20-62 150Z" fill="{gn}"/><path d="M286 392 232 500h90Z" fill="{gn}"/>'
    b+=f'<path d="M250 500Q256 372 352 356h96q96 16 102 144Z" fill="{gn}"/><path d="M366 356 400 440 434 356Z" fill="#fffaf2"/><path d="M340 358 392 500h-40L306 372ZM460 358 408 500h40l46-128Z" fill="#f5b83a"/>'
    b+=f'<path d="M372 318h56v42q-28 26-56 0Z" fill="#b87849"/><ellipse cx="320" cy="262" rx="14" ry="19" fill="{sk}"/><ellipse cx="480" cy="262" rx="14" ry="19" fill="{sk}"/><path d="M322 236Q322 172 400 172T478 236Q478 300 446 326 400 354 354 326 322 300 322 236Z" fill="{sk}"/><path d="M318 250Q316 170 400 168 484 170 482 250 460 232 448 198 400 226 342 214 338 238 318 250Z" fill="{hr}" stroke="none"/>'
    b+=f'<path d="M592 270q-14-34 10-44 26-6 38 20l-10 38Z" fill="{sk}"/></g>'
    b+=f'<g fill="{INK}"><circle cx="366" cy="262" r="8.500"/><circle cx="434" cy="262" r="8.500"/><circle cx="369" cy="258" r="2.800" fill="#fff"/><circle cx="437" cy="258" r="2.800" fill="#fff"/></g>'+limb('M352 240q12-9 26-3M448 240q-12-9-26-3',hr,6)+limb('M396 278q4 5 9 0',"#8f5530",4)
    b+=f'<path d="M376 292h48q-2 26-24 26t-24-26Z" fill="#fff" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="346" cy="288" rx="14" ry="9" fill="#ec6f5e" opacity=".7"/><ellipse cx="454" cy="288" rx="14" ry="9" fill="#ec6f5e" opacity=".7"/>'
    b+=f'<g class="a">{scroll(622,222,-28,1)}</g>'+cap(400,176,1.12,0,gn)
    b+=confetti(['#fff','#f5b83a','#2f8f8b','#b5122f'],26,15,((210,120,700,500),(40,10,760,130),(60,120,190,220),(620,100,770,220)))
    return b+one('g',l,'proud-graduate',400,88 if l=='ta' else 98,660,88,'#7a1f3a','#fffaf2',14)

def graduation_words(l):
    C=['#f5b83a','#fff6ea','#ff8f7a','#7fd3c4']
    b=rect('#1c4a40')+rays('#205347',400,520,20,1)+confetti(C,40,33,((40,150,760,365),(60,20,740,150)))
    b+=f'<g class="b">{cap(180,96,.72,-16,"#22335c")}</g><g class="b d">{cap(400,78,.85,4,"#7a1f3a")}</g><g class="b">{cap(624,96,.72,18,"#22335c")}</g>'
    b+=scroll(270,430,-10,.9)+scroll(540,432,12,.9)+star(405,432,30,'#f5b83a')
    return b+one('g',l,'graduation-words',400,300,700,150,'',None,0,colours=C,shadow='#0b2922',off=(6,8))
D={'love-letter':love_letter,'tea-for-two':tea,'elephant-pair':elephants,'love-words':love_words,'king-coconut':coconut,'party-cat':cat,'cupcakes':cupcakes,'birthday-words':birthday_words,'book-stack':books,'proud-pencil':pencil,'proud-graduate':graduate,'graduation-words':graduation_words}
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k,f in D.items():
        for l in V if k in KIND else('en','si','ta'):open(f'{OUT}{k}-{l}.svg','w').write(re.sub(r'\n','',svg(f(l))))
