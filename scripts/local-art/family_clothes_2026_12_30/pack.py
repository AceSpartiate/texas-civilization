"""The picked paintings into the outfit sheets: each pose at the plain body's own scale, its neck marked where the plain one's is."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
import fin,t3
R='C:/Users/zachw/TexasData/study1-tree/public/assets/frontier-v1/atlases/'
NAMES={'work':'work-shirt','waistcoat':'waistcoat','coat':'frock-coat','buckskin':'buckskins','jacket':'short-jacket','apron':'apron','dress':'plain-dress','blouse':'blouse-and-skirt','shawl':'shawl'}
LOCO=['idle-s','idle-e','idle-n','idle-w','walk-e-1','walk-e-2','walk-e-3','walk-e-4','walk-s-1','walk-s-2','walk-n-1','walk-n-2']
two=lambda ps:[f'{p}-{i}' for p in ps for i in (1,2)]
SHEETS={'locomotion':LOCO,'work':two(['dig','hoe','chop','hammer','carry','trade','care','search']),
 'service':['aim','fire','load','ramrod']+two(['horse-e','passenger-e','passenger-s','passenger-n','wounded'])+['fall','still'],
 'saddle':[f'{p}-{d}-{i}' for d in 'esn' for p in ('saddle','saddle-wounded') for i in (1,2)],
 'mounted':[f'mounted-{d}-{p}' for d in 'esn' for p in ('aim','fire','load','ramrod')],
 'field':two(['camp-rest','camp-sleep','sow','harvest','surrender'])}
PICKS=json.load(open(fin.t2.H+'/picks.json')) if os.path.exists(fin.t2.H+'/picks.json') else {}
# Where the painter put the neck against where the plain body's is: taken from the painting, held to what the other outfits say of the same pose.
SOCK={}
if os.path.exists(fin.t2.H+'/sock.json'):
    by={}
    for (b,o,q),s in json.load(open(fin.t2.H+'/sock.json')): by.setdefault((b,q),{})[o]=s
    for (b,q),d in by.items():
        got=[v for v in d.values() if v and np.hypot(*v)<45]; mid=np.median(got,0) if got else np.zeros(2)
        for o,v in d.items(): SOCK[(b,o,q)]=np.array(v) if v and np.hypot(*(np.array(v)-mid))<9 else mid
def one_pose(b,o,q):
    g=fin.best(b,o,q,PICKS.get(f'{b}-{o}-{q}'))
    if not g: return None
    big,f,k,ox,oy=fin.orig(b,q); m,v,a,s=fin.code(g[3],big[...,3]>128,o=='buckskin')
    if q.startswith('harvest'):
        # the cut corn: dense dark leaves the reading takes for ink. It is given buckskin's straw colour, its own darks kept.
        dark=(a>128)&np.isin(m,(fin.INK,fin.NEU))&(v<.62); thick=nd.uniform_filter(dark.astype(float),23)>.8
        l,n=nd.label(nd.binary_dilation(thick,iterations=9)&dark)
        if n:
            z=nd.sum(np.ones_like(l),l,range(1,n+1)); corn=np.isin(l,[i for i,c in enumerate(z,1) if c>500]); m=np.where(corn,fin.BUCK,m); v=np.where(corn,np.clip(v*1.5+.22,0,1),v)
    pad=26 # room for a coat's skirt or a shawl past the plain outline, in the sheet's own pixels
    w,h=f['w']+2*pad,f['h']+2*pad; W,H=round(w*k),round(h*k); x0,y0=round(ox-pad*k),round(oy-pad*k)
    def win(A,fill=0):
        out=np.full((H,W),fill,A.dtype); ys,ye=max(0,y0),min(640,y0+H); xs,xe=max(0,x0),min(640,x0+W); out[ys-y0:ye-y0,xs-x0:xe-x0]=A[ys:ye,xs:xe]; return out
    im=Image.fromarray(fin.compose(win(m,fin.INK),win(v),win(a),(w,h))); dx,dy=SOCK.get((b,o,q),(0,0)); sx,sy=f['socket'][0]+pad+dx,f['socket'][1]+pad+dy
    A=np.array(im); A[A[...,3]<40]=0; l,n=nd.label(A[...,3]>40)
    if n>1:
        z=nd.sum(A[...,3]>40,l,range(1,n+1)); A[~np.isin(l,[i for i,s in enumerate(z,1) if s>25])]=0
    im=Image.fromarray(A); r=max(3.2,(f['socketPixels']/3.1416)**.5); ImageDraw.Draw(im).ellipse([sx-r,sy-r,sx+r,sy+r],fill=(0,255,255,255))
    return im.crop(im.getbbox())
def sheet(b,o,group):
    ps=SHEETS[group]; ims=[one_pose(b,o,q) for q in ps]
    if any(i is None for i in ims): return [q for q,i in zip(ps,ims) if i is None]
    cols=4 if len(ps)!=10 else 5; cw=max(i.width for i in ims)+24; ch=max(i.height for i in ims)+24
    W=Image.new('RGBA',(cols*cw,-(-len(ps)//cols)*ch))
    for n,i in enumerate(ims): W.paste(i,((n%cols)*cw+(cw-i.width)//2,(n//cols+1)*ch-12-i.height))
    W.save(f'{R}rig-dress-{NAMES[o]}-{group}.png',optimize=True); return []
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    want=sys.argv[1].split(',') if len(sys.argv)>1 else list(SHEETS); jobs=[(b,o,g) for b,D in (('adult-male',t3.M),('adult-female',t3.F)) for o in D for g in want]
    with ProcessPoolExecutor(8) as ex:
        for j,miss in zip(jobs,ex.map(sheet,*zip(*jobs))): print('missing' if miss else 'sheet',*j,miss or '')
    ADDED={'seen from behind (…-n)':t3.extra('adult-male','idle-n').strip(),'standing or walking side-on':t3.extra('adult-male','idle-e').strip(),'camp-sleep':t3.extra('adult-male','camp-sleep-1').strip(),
      'a woman mounted, seated or in the saddle':t3.extra('adult-female','mounted-e-aim').strip(),'a man sowing':t3.extra('adult-male','sow-1').strip(),'harvest':t3.extra('adult-female','harvest-1').strip()}
    seeds={f'rig-dress-{NAMES[o]}-{q}':(lambda g:g and g[2])(fin.best(b,o,q,PICKS.get(f'{b}-{o}-{q}'))) for b,D in (('adult-male',t3.M),('adult-female',t3.F)) for o in D for g in SHEETS for q in SHEETS[g]}
    json.dump({'made':'2026-12-30','size':[640,640],'keep':fin.t2.K,'outfits':{NAMES[o]:p for D in (t3.M,t3.F) for o,p in D.items()},'added':ADDED,'seeds':seeds},open('C:/Users/zachw/TexasData/study1-tree/scripts/local-art/records/family-clothes-2026-12-30.json','w',newline='\n'),indent=1)
