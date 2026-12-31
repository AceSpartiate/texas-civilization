import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import glob,json,colorsys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
import one,t2,t3
S=640
CODE=np.array([[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,.5,0],[1,0,1],[1,1,1]],float) # ink skin cloth blue fixed buckskin accent neutral
INK,SKIN,CLOTH,BLUE,FIXED,BUCK,ACC,NEU=range(8)
def solid(rgb):
    """Everything that is not the flat grey behind the figure."""
    f=rgb.astype(float); hi=f.max(2); lo=f.min(2); edge=np.concatenate([rgb[:6].reshape(-1,3),rgb[-6:].reshape(-1,3),rgb[:,:6].reshape(-1,3),rgb[:,-6:].reshape(-1,3)])
    bg=np.median(edge,0); like=(np.abs(f-bg).max(2)<30)&(hi-lo<34)
    lab,n=nd.label(like); out=np.zeros(like.shape,bool); rim=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    out|=np.isin(lab,list(rim)); return out,lab,n,like,bg
def code(rgb,orig_alpha,buck,head=False):
    out,lab,n,like,bg=solid(rgb)
    sizes=nd.sum(like,lab,range(1,n+1)) if n else []
    for i,s in enumerate(sizes,1):
        if s>120:
            m=lab==i
            if not out[m].any() and orig_alpha[m].mean()<.35: out|=m
    f=rgb.astype(float); hi=f.max(2); lo=f.min(2); sat=np.where(hi>0,(hi-lo)/np.maximum(hi,1),0)
    r,g,b=f[...,0],f[...,1],f[...,2]; d=np.maximum(hi-lo,1)
    h=np.where(hi==r,((g-b)/d)%6,np.where(hi==g,(b-r)/d+2,(r-g)/d+4))*60
    m=np.full(hi.shape,NEU); c=(sat>.32)&(hi>38)
    m[c]=SKIN; m[c&(h>=(14 if buck else 34))&(h<46)]=BUCK if buck else FIXED; m[c&(h>=46)&(h<72)]=FIXED; m[c&(h>=72)&(h<168)]=CLOTH
    sock=c&(h>=168)&(h<196)&(hi>150); m[c&(h>=168)&(h<270)]=BLUE; m[c&(h>=270)&(h<345)]=ACC; m[sock]=SKIN
    m[(hi<=38)|((sat<=.32)&(hi<75))]=INK
    # single specks of a colour take the colour round them
    for k in (SKIN,CLOTH,BLUE,FIXED,BUCK,ACC):
        l,q=nd.label(m==k); 
        if q:
            z=nd.sum(m==k,l,range(1,q+1)); small=np.isin(l,[i for i,s in enumerate(z,1) if s<26])
            if small.any(): m[small]=INK
    a=np.where(out,0,255).astype(float)
    # the outline's soft edge: grey mixed with ink is ink, thinner
    near=nd.binary_dilation(out,iterations=2)&~out; soft=near&(sat<.35); a[soft]=np.clip((bg.mean()-hi[soft])/bg.mean()*1.25,0,1)*255
    m[soft]=INK; v=hi/255; v[soft]=0
    big,q=nd.label(a>128)
    if q>1:
        z=nd.sum(a>128,big,range(1,q+1)); keep=np.isin(big,[i for i,s in enumerate(z,1) if s>60]); a[~nd.binary_dilation(keep,iterations=2)]=0
    return m,v,a,sock
def compose(m,v,a,size,box=None):
    """Down to the sheet's own scale, each colour kept pure."""
    w,h=size; lay=[]
    im=lambda x:np.array(Image.fromarray(x.astype(np.float32)).resize((w,h),Image.BOX))
    al=im(a); cov=[im(((m==k)&(a>0)).astype(float)) for k in range(8)]; lab=np.argmax(cov,0); val=im(v*(a>0))/np.maximum(im((a>0).astype(float)),1e-3)
    rgb=CODE[lab]*val[...,None]*255; ink=lab==INK; rgb[ink]=(val[ink]*90)[:,None]
    return np.dstack([np.clip(rgb,0,255),np.clip(al,0,255)]).round().astype(np.uint8)
def load(name,seed,raw='raw3'):
    g=glob.glob(f'{t2.H}/{raw}/{name}/{name}-s{seed}_*.png'); return np.array(Image.open(g[0]).convert('RGB')) if g else None
_orig={}
def orig(b,q):
    if (b,q) not in _orig:
        im,f=one.cut(f'rig-body-{b}-{q}'); k=min(540/im.width,560/im.height,2.2); w,h=round(im.width*k),round(im.height*k); ox,oy=(S-w)//2,(S-h)//2
        big=Image.new('RGBA',(S,S)); big.paste(im.resize((w,h),Image.LANCZOS),(ox,oy)); _orig[(b,q)]=(np.array(big),f,k,ox,oy)
    return _orig[(b,q)]
def score(b,o,q,rgb):
    big,f,k,ox,oy=orig(b,q); oa=big[...,3]>128; m,v,a,s=code(rgb,oa,o=='buckskin'); on=a>128
    osk=oa&(big[...,0]>150)&(big[...,1]<110)&(big[...,2]<110); sk=on&(m==SKIN)
    hands=(osk&nd.binary_dilation(sk,iterations=5)).sum()/max(1,osk.sum()); extra=(sk&~nd.binary_dilation(osk,iterations=9)).sum()/max(1,osk.sum())
    iou=(on&oa).sum()/max(1,(on|oa).sum()); cloth=on&(m!=INK)&(m!=SKIN); n=max(1,cloth.sum()); fr={x:(on&(m==y)).sum()/n for x,y in dict(g=CLOTH,b=BLUE,y=FIXED,o=BUCK,p=ACC,w=NEU).items()}
    bad=0
    sleep=q.startswith('camp-sleep'); back='-n' in q[-4:] or '-n-' in q
    male=b=='adult-male'
    if o!='buckskin' and fr['o']>.03: bad+=.3
    if o not in('jacket','shawl') and fr['p']>.02: bad+=.4
    if o in('jacket','shawl') and fr['p']<(.02 if o=='jacket' else .1): bad+=.5
    if not male and fr['b']>.04: bad+=.4
    if male and o!='buckskin' and fr['b']<.12: bad+=.5
    if o=='buckskin' and (fr['o']<.35 or fr['b']>.05 or fr['g']>.06): bad+=.6
    if o!='buckskin' and fr['g']<(.12 if o in('jacket','waistcoat') else .2): bad+=.5
    if o in('waistcoat','blouse') and fr['w']<.07: bad+=.5
    if o in('work','dress') and fr['w']>.25 and not sleep and 'harvest' not in q and 'sow' not in q: bad+=.4
    if o in('coat','jacket') and back and fr['w']>.1: bad+=.4
    if o=='apron' and fr['w']<.06: bad+=.4
    return hands*1.2+iou-extra*.6-bad,dict(hands=round(hands,2),iou=round(iou,2),extra=round(extra,2),bad=round(bad,1),**{k:round(x,2) for k,x in fr.items()})
SEEDS=[41,42,43,44,45,46,90]
def best(b,o,q,forced=None):
    got=[]
    for sd in SEEDS:
        for raw in ('raw3','raw4'):
            im=load(f'{b}-{o}-{q}',sd,raw)
            if im is not None: got.append((*score(b,o,q,im),sd,im))
    if forced: got=[g for g in got if g[2]==forced] or got
    return max(got,key=lambda g:g[0]) if got else None
