import math,random,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import io,os,urllib.request
# Greetings are turned into outlines here, so a card needs no extra fonts. HarfBuzz joins Sinhala and Tamil letters correctly.
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.fonts/')
FROM={'Chewy-Regular':'apache/chewy/Chewy-Regular.ttf','TitanOne-Regular':'ofl/titanone/TitanOne-Regular.ttf','Pacifico-Regular':'ofl/pacifico/Pacifico-Regular.ttf','Maname-Regular':'ofl/maname/Maname-Regular.ttf','Kavivanar-Regular':'ofl/kavivanar/Kavivanar-Regular.ttf',
'GemunuLibre':'ofl/gemunulibre/GemunuLibre%5Bwght%5D.ttf','Oswald':'ofl/oswald/Oswald%5Bwght%5D.ttf','Yaldevi':'ofl/yaldevi/Yaldevi%5Bwght%5D.ttf','BalooThambi2':'ofl/baloothambi2/BalooThambi2%5Bwght%5D.ttf','Grandstander':'ofl/grandstander/Grandstander%5Bwght%5D.ttf'}
def fetch(name):
    if not os.path.exists(F+name+'.ttf'):
        os.makedirs(F,exist_ok=True);urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/'+FROM[name],F+name+'.ttf')
_c={}
def font(name,w=None):
    k=(name,w)
    if k not in _c:
        fetch(name);t=TTFont(F+name+'.ttf')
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
    res=[]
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
        res.append(ds)
    return res
def let(parts,fill,stroke=None,sw=0,shadow=None,off=(5,6),colours=None,fat=0):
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
