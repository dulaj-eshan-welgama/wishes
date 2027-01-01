from fonts import FONTS,load
import math,random,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import io,os,re
# Greetings are turned into outlines here, so a card needs no extra fonts. HarfBuzz joins Sinhala and Tamil letters correctly.
# Fonts for drawings only, not for the text of a card.
# Greetings in languages the font of a design cannot write: a handwritten, a round and a serif font for each.
WORLD={'hi':('kalam/Kalam-Bold.ttf','baloo2/Baloo2[wght].ttf@800','rozhaone/RozhaOne-Regular.ttf'),
'ml':('chilanka/Chilanka-Regular.ttf','baloochettan2/BalooChettan2[wght].ttf@800','notoserifmalayalam/NotoSerifMalayalam[wght].ttf@800'),
'bn':('galada/Galada-Regular.ttf','balooda2/BalooDa2[wght].ttf@800','notoserifbengali/NotoSerifBengali[wdth,wght].ttf@800'),
'ur':('notonastaliqurdu/NotoNastaliqUrdu[wght].ttf@700','baloobhaijaan2/BalooBhaijaan2[wght].ttf@800','gulzar/Gulzar-Regular.ttf'),
'ar':('lemonada/Lemonada[wght].ttf@700','baloobhaijaan2/BalooBhaijaan2[wght].ttf@800','arefruqaa/ArefRuqaa-Bold.ttf'),
'he':('playpensanshebrew/PlaypenSansHebrew[wght].ttf@800','secularone/SecularOne-Regular.ttf','suezone/SuezOne-Regular.ttf'),
'zh':('mashanzheng/MaShanZheng-Regular.ttf','zcoolkuaile/ZCOOLKuaiLe-Regular.ttf','zcoolxiaowei/ZCOOLXiaoWei-Regular.ttf'),
'ja':('yomogi/Yomogi-Regular.ttf','mochiypopone/MochiyPopOne-Regular.ttf','kaiseidecol/KaiseiDecol-Bold.ttf'),
'ko':('nanumpenscript/NanumPenScript-Regular.ttf','jua/Jua-Regular.ttf','gowunbatang/GowunBatang-Bold.ttf'),
'th':('sriracha/Sriracha-Regular.ttf','mitr/Mitr-SemiBold.ttf','trirong/Trirong-Bold.ttf'),
'ru':('lobster/Lobster-Regular.ttf','rubik/Rubik[wght].ttf@800','playfairdisplay/PlayfairDisplay[wght].ttf@800'),
'el':('mynerve/Mynerve-Regular.ttf','comfortaa/Comfortaa[wght].ttf@700','gfsdidot/GFSDidot-Regular.ttf'),
'*':('lobster/Lobster-Regular.ttf','baloo2/Baloo2[wght].ttf@800','playfairdisplay/PlayfairDisplay[wght].ttf@800')}
THICKEN={'Chilanka':.035,'Yomogi':.04,'Mynerve':.035,'GFSDidot':.035,'Comfortaa':.03,'ZCOOLXiaoWei':.02,'NanumPen':.03,'Gulzar':.015}
JOINED=('hi','ml','bn','ur','ar','th')    # writing that only moves as whole words
RTL=('ar','ur','he')
FROM={'TitanOne-Regular':FONTS['Titan One'][0],'Oswald':'oswald/Oswald[wght].ttf'}
_DESIGNS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lib/lettering.ts'),encoding='utf-8').read()
BOLD={'Si Gemunu':800,'Si Yaldevi':700,'Ta Baloo':800,'Ta Catamaran':800}  # greetings are larger than the text of a card, so they can be heavier
def style(design,lang,kind=1,words=''):
    """The font of a design from lib/lettering.ts, its weight, and how much its letters are thickened.
    kind: 0 handwritten, 1 round, 2 serif. It picks the font from WORLD when the design's own cannot write the words."""
    if lang not in('en','si','ta'):
        own=style(design,'en')
        if lang not in WORLD and all(c in ' ' or ord(c) in TTFont(load(FONTS[own[0]][0])).getBestCmap() for c in words):return own
        path,_,w=WORLD.get(lang,WORLD['*'])[kind].partition('@')
        return path,int(w or 0) or None,next((v for k,v in THICKEN.items() if k in path),0)
    row=re.search(rf"^  '?{design}'?: \{{(.*?)\}}",_DESIGNS,re.M)[1]
    name=re.search({'en':'font','si':'si','ta':'ta'}[lang]+r": (?:'([^']+)'|(\w+))",row);name=name[1] or re.search(name[2]+r" = '([^']+)'",_DESIGNS)[1]
    return name,BOLD.get(name) or FONTS[name][1] or None,{'Si Maname':.03,'Si Abhaya':.02,'Ta Kavivanar':.025,'Ta Meera':.03,'Graduate':.05}.get(name,0)
_c={}
def font(name,w=None):
    """A font from the list in fonts.py, or by its address at Google Fonts. w: the weight, for fonts that hold several."""
    k=(name,w)
    if k not in _c:
        t=TTFont(load(FONTS[name][0] if name in FONTS else FROM.get(name,name)))
        if w:
            t=instantiateVariableFont(t,{'wght':w,**({'wdth':100} if any(a.axisTag=='wdth' for a in t['fvar'].axes) else {})})
        b=io.BytesIO();t.save(b);face=hb.Face(b.getvalue());_c[k]=(hb.Font(face),face.upem)
    return _c[k]
def n(v):
    s=f'{v:.1f}'.rstrip('0').rstrip('.');return '0' if s in('-0','') else s
class Pen:
    def __init__(s,m):s.m=m;s.o=[]
    def p(s,x,y):a,b,c,d,e,f=s.m;return n(a*x+c*y+e)+' '+n(b*x+d*y+f)
def outline(f,gid,m):
    P=Pen(m);fs=hb.DrawFuncs()
    fs.set_move_to_func(lambda x,y,c,*_:P.o.append('M'+P.p(x,y)));fs.set_line_to_func(lambda x,y,c,*_:P.o.append('L'+P.p(x,y)))
    fs.set_quadratic_to_func(lambda a,b,x,y,c,*_:P.o.append('Q'+P.p(a,b)+' '+P.p(x,y)))
    fs.set_cubic_to_func(lambda a,b,d,e,x,y,c,*_:P.o.append('C'+P.p(a,b)+' '+P.p(d,e)+' '+P.p(x,y)))
    fs.set_close_path_func(lambda c,*_:P.o.append('Z'))
    f.draw_glyph(gid,fs,None);return ''.join(P.o)
class Part(str):
    """The outline of one letter group. .d: when it starts to move, in seconds. .w: the word it belongs to."""
    def __new__(cls,s,w=0):p=str.__new__(cls,s);p.w=w;return p
def moving(parts,d,whole):
    """The same path cut into pieces that move by themselves: every letter, or every word in writing whose letters join."""
    groups=[];at=0
    for p in parts:
        if not p:continue
        if whole and groups and groups[-1][0].w==p.w:groups[-1].append(p)
        else:groups.append([p])
    step=min(.2 if whole else .07,1.2/max(1,len(groups)))
    return ''.join(f'<path class="t" style="--d:{round(i*step,2)}s" d="{"".join(g)}"{d(g)}/>' for i,g in enumerate(groups))
_word=[0]
def shape(f,t):
    b=hb.Buffer();b.add_str(t);b.guess_segment_properties();hb.shape(f,b)
    out=[];x=0;last=None
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        if i.cluster!=last:out.append([x,0,[]]);last=i.cluster
        out[-1][2].append((i.codepoint,x+p.x_offset-out[-1][0],p.y_offset));out[-1][1]+=p.x_advance;x+=p.x_advance
    return out,x
def text(t,fn,cx,y,size,w=None,maxw=None,arc=0,wob=0,anchor='m',track=0):
    """Outlined text centred on cx with its baseline at y. arc: radius, up when positive. Returns path data per letter group."""
    f,u=font(fn,w);cl,W=shape(f,t);W+=track*(len(cl)-1)*u/1000
    k=size/u
    if maxw and W*k>maxw:k=maxw/W
    res=[];_word[0]+=1
    for j,(x,adv,gl) in enumerate(cl):
        mid=x+j*track*u/1000+adv/2;d=(mid-W/2)*k if anchor=='m' else mid*k
        if arc:
            a=d/arc;px=cx+abs(arc)*math.sin(abs(d/arc))*(1 if d>0 else -1);py=y+arc*(1-math.cos(a));r=a
        else:px,py,r=cx+d,y,0
        if wob:r+=math.radians(wob*(1 if j%2 else -1));py+=wob*.7*(1 if j%2 else -1)
        c,s=math.cos(r),math.sin(r);ds=''
        for g,ox,oy in gl:
            lx,ly=(ox-adv/2)*k,-oy*k
            ds+=outline(f,g,(k*c,k*s,k*s,-k*c,px+lx*c-ly*s,py+lx*s+ly*c))
        if not ds:_word[0]+=1
        res.append(Part(ds,_word[0]))
    return res
def ink(f,t):
    """How far the drawn letters reach above and below the line, in font units."""
    top=bot=0
    for _,_,gl in shape(f,t)[0]:
        for g,_,oy in gl:
            e=f.get_glyph_extents(g)
            if e and e.height:top=max(top,oy+e.y_bearing);bot=min(bot,oy+e.y_bearing+e.height)
    return top,bot
def fit(l,design,kind,lines,cx,cy,w,h,big,gap=.14,wob=0,even=1.7,**kw):
    """Fits the lines of a greeting into a box in any language. Lines are spaced by the ink of their letters, so no mark touches the next line.
    even: how many times larger the largest line may be than the smallest."""
    fn,wt,fat=style(design,l,kind,''.join(lines));f,u=font(fn,wt);rows=[]
    for t in lines:
        top,bot=ink(f,t);tall=(top-bot)/u;W=shape(f,t)[1]/u
        rows.append([t,min(w/W,big*(1 if l in('en','si','ta') else min(1.15,.95/tall))),top/u,bot/u])
    least=min(r[1] for r in rows)
    for r in rows:r[1]=min(r[1],least*even)
    tot=lambda:sum(r[1]*(r[2]-r[3]) for r in rows)+sum(gap*min(a[1],b[1]) for a,b in zip(rows,rows[1:]))
    k=min(1,h/tot())
    for r in rows:r[1]*=k
    y=cy-tot()/2;P=[];last=None
    for r in rows:
        if last:y+=gap*min(last,r[1])
        y+=r[1]*r[2];row=text(r[0],fn,cx,y,r[1],wt,wob=0 if l in JOINED else wob);y-=r[1]*r[3];last=r[1]
        P+=row[::-1] if l in RTL else row
    return let(P,fat=round(min(r[1] for r in rows)*fat,1),move='words' if l in JOINED or l in('si','ta') else 'letters',**kw)
def let(parts,fill,stroke=None,sw=0,shadow=None,off=(5,6),colours=None,fat=0,move=None):
    """Draws the letters: shadow, edge, fill. move: 'letters' or 'words' makes the pieces of a greeting that components/CardPicture.tsx moves."""
    if move:return lively(parts,fill,stroke,sw,shadow,off,colours,fat,move=='words')
    d=''.join(parts);o=''
    if shadow:o+=f'<path d="{d}" transform="translate({off[0]} {off[1]})" fill="{shadow}" stroke="{shadow}" stroke-width="{sw or fat}" stroke-linejoin="round"/>'
    if stroke:o+=f'<path d="{d}" fill="{stroke}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'
    fa=lambda c:f' stroke="{c}" stroke-width="{fat}" stroke-linejoin="round"' if fat else ''
    if colours:
        by={}
        k=0
        for p in parts:
            if p:by.setdefault(colours[k%len(colours)],[]).append(p);k+=1
        return o+''.join(f'<path d="{"".join(v)}" fill="{c}"{fa(c)}/>' for c,v in by.items())
    return o+f'<path d="{d}" fill="{fill}"{fa(fill)}/>'
def lively(parts,fill,stroke,sw,shadow,off,colours,fat,whole):
    line=lambda c,w:f' stroke="{c}" stroke-width="{w}" stroke-linejoin="round"' if w else ''
    no=lambda g:'';o=''
    if shadow:o+=f'<g transform="translate({off[0]} {off[1]})" fill="{shadow}"{line(shadow,sw or fat)}>{moving(parts,no,whole)}</g>'
    if stroke:o+=f'<g fill="{stroke}"{line(stroke,sw)}>{moving(parts,no,whole)}</g>'
    if not colours:return o+f'<g fill="{fill}"{line(fill,fat)}>{moving(parts,no,whole)}</g>'
    seen=[]
    def next_colour(g):
        c=colours[len(seen)%len(colours)];seen.append(c);return f' fill="{c}"{line(c,fat)}'
    return o+moving(parts,next_colour,whole)
INK='#3b1c2c'
def heart(x,y,s,c,r=0,extra=''):
    return f'<path transform="translate({n(x)} {n(y)}) rotate({r}) scale({n(s/100) if s>=50 else round(s/100,3)})" d="M0 38C-52 4-54-40-27-43-11-45-2-33 0-25 2-33 11-45 27-43 54-40 52 4 0 38Z" fill="{c}" {extra}/>'
def face(x,y,s=1,c=INK,cheek='#ff7f92',eyes='dot',mouth='smile'):
    e=lambda q:(f'<circle cx="{q*22}" r="5.5"/><circle cx="{q*22+2}" cy="-2" r="1.8" fill="#fff"/>' if eyes=='dot' else f'<path d="M{q*22-8} 2q8-11 16 0" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round"/>')
    m='<path d="M-9 9q9 11 18 0" fill="none" stroke="%s" stroke-width="4" stroke-linecap="round"/>'%c if mouth=='smile' else '<path d="M-11 8h22q-1 15-11 15t-11-15Z"/><path d="M-6 19q6-6 12 0-3 4-6 4t-6-4Z" fill="#f2606f"/>'
    return f'<g transform="translate({n(x)} {n(y)}) scale({s})" fill="{c}"><ellipse cx="-37" cy="12" rx="9" ry="6" fill="{cheek}" opacity=".75"/><ellipse cx="37" cy="12" rx="9" ry="6" fill="{cheek}" opacity=".75"/>{e(-1)}{e(1)}{m}</g>'
def star(x,y,r,c,rot=0):
    p=' '.join(f'{n(x+(r if i%2==0 else r*.48)*math.sin(math.radians(rot+i*36)))},{n(y-(r if i%2==0 else r*.48)*math.cos(math.radians(rot+i*36)))}' for i in range(10))
    return f'<polygon points="{p}" fill="{c}" stroke="{c}" stroke-width="{n(r*.25)}" stroke-linejoin="round"/>'
def confetti(cs,N,seed,avoid=(),w=800,h=500,lo=0):
    R=random.Random(seed);o='';pts=[]
    t=0
    while len(pts)<N and t<4000:
        t+=1;x,y=R.uniform(15,w-15),R.uniform(15+lo,h-15)
        if any(a<x<c and b<y<d for a,b,c,d in avoid) or any(math.hypot(x-p,y-q)<48 for p,q in pts):continue
        pts.append((x,y));c=R.choice(cs);k=R.random();r=R.randint(0,180)
        if k<.35:o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.randint(4,7)}" fill="{c}"/>'
        elif k<.7:o+=f'<rect x="-4" y="-9" width="8" height="18" rx="2" fill="{c}" transform="translate({x:.0f} {y:.0f})rotate({r})"/>'
        else:o+=f'<path d="M-12 0q6-10 12 0t12 0" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round" transform="translate({x:.0f} {y:.0f})rotate({r})"/>'
    return o
def balloon(x,y,s,c,hi,string='',cls=''):
    return f'<g{cls}>{string}<g transform="translate({x} {y}) scale({s})"><path d="M0 62-8 74H8Z" fill="{c}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><ellipse rx="48" ry="60" fill="{c}" stroke="{INK}" stroke-width="4"/><path d="M-28-18q4-22 20-28" fill="none" stroke="{hi}" stroke-width="8" stroke-linecap="round"/></g></g>'
def hat(x,y,s=1,r=0,a='#ffc83d',b='#ef4d6a'):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M-34 0 0-82 34 0Q0 14-34 0Z" fill="{a}"/><path d="m-24-24 38-24 8 20-50 24ZM-10-58l10-24 9 22Z" fill="{b}" stroke="none"/><path d="M-34 0 0-82 34 0Q0 14-34 0Z" fill="none"/><circle cy="-84" r="11" fill="{b}"/></g>'
def cap(x,y,s=1,r=0,c='#22335c',t='#f5b83a'):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M-46-6v34q46 24 92 0V-6Z" fill="{c}"/><path d="M0-48 96-12 0 24-96-12Z" fill="{c}"/><path d="M0-48 96-12 0 24-96-12Z" fill="#fff" opacity=".12" stroke="none"/><path d="M0-12 70 2v40" fill="none" stroke="{t}" stroke-width="5" stroke-linecap="round"/><path d="M62 40h16l4 28H58Z" fill="{t}"/><circle cy="-12" r="6" fill="{t}"/></g>'
CSS='<style>.a,.b,.s,.p{transform-box:fill-box;transform-origin:50% 100%;animation:sway 3.2s ease-in-out infinite alternate}.b{animation-name:float;animation-duration:2.8s}.s{animation-name:steam;transform-origin:50% 50%}.p{animation-name:pulse;animation-duration:1.4s;transform-origin:50% 50%}.d{animation-delay:-1.3s}@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}@keyframes float{from{transform:translateY(5px)}to{transform:translateY(-9px)}}@keyframes steam{from{opacity:.65;transform:translateY(4px)}to{opacity:1;transform:translateY(-4px)}}@keyframes pulse{from{transform:scale(.94)}to{transform:scale(1.07)}}@media(prefers-reduced-motion:reduce){.a,.b,.s,.p{animation:none}}</style>'
def svg(body):return f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">{CSS}{body}</svg>'
