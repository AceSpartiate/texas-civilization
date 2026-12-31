"""The four poses the painter could not get right, put together by hand from its own good parts (written into raw4 as seed 90)."""
import glob,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def get(n,s):
    g=glob.glob(f'raw4/{n}/*-s{s}_*.png') or glob.glob(f'raw3/{n}/*-s{s}_*.png'); return np.array(Image.open(g[0]).convert('RGB')).astype(int)
def put(n,a):
    os.makedirs(f'raw4/{n}',exist_ok=True); Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'raw4/{n}/{n}-s90_00001_.png')
K=640/250
def hsv(a):
    hi=a.max(2);lo=a.min(2);return hi,lo
def grey(a): hi,lo=hsv(a); return (hi-lo<34)&(np.abs(a-np.median(a[:6].reshape(-1,3),0)).max(2)<30)
# the waistcoat aiming: legs from the same rider in a work shirt
b=get('adult-male-waistcoat-mounted-n-aim',41); w=get('adult-male-work-mounted-n-aim',41); y=int(108*K); b[y:]=w[y:]; put('adult-male-waistcoat-mounted-n-aim',b)
# the waistcoat ramming: the raised arm of the work shirt, its sleeves white, the waistcoat's own back laid between them
w=get('adult-male-work-mounted-n-ramrod',42); v=get('adult-male-waistcoat-mounted-n-ramrod',42)
r,g,bl=w[...,0],w[...,1],w[...,2]; green=(g>90)&(g>r*1.5)&(g>bl*1.5); o=w.copy(); o[green]=np.dstack([g,g,g])[green]
r,g,bl=v[...,0],v[...,1],v[...,2]; gv=(g>90)&(g>r*1.5)&(g>bl*1.5); lab,n=nd.label(gv); z=nd.sum(gv,lab,range(1,n+1)); torso=nd.binary_fill_holes(nd.binary_dilation(np.isin(lab,[i for i,s in enumerate(z,1) if s>400]),iterations=4))
hv=v.max(2); lv=v.min(2); torso&=((g>90)&(g>r*1.5))|(hv<110)
def shift(m,dx,dy): return np.roll(np.roll(m,dy,0),dx,1)
yy,xx=np.nonzero(torso); print('torso',xx.min()/K,xx.max()/K,yy.min()/K,yy.max()/K)
dx=0; best=None
gy=(w[...,1]>90)&(w[...,1]>w[...,0]*1.5)&(w[...,1]>w[...,2]*1.5); ys,xs=np.nonzero(gy); print('work shirt',xs.min()/K,xs.max()/K,ys.min()/K,ys.max()/K)
yel=(o[...,0]>150)&(o[...,1]>120)&(o[...,2]<90); 
dy=int(ys.max()-yy.max()); t=shift(torso,0,dy); o[t]=shift(v,0,dy)[t]
# what is left of the suspenders over the sleeves is sleeve
ry,rx=np.nonzero(yel&(np.indices(yel.shape)[0]<yy.max()+dy-6)); keep=~t[ry,rx]; o[ry[keep],rx[keep]]=[235,235,235]
put('adult-male-waistcoat-mounted-n-ramrod',o)
# the shawl aiming and firing: the shawl of the rider loading, laid over the dress, the arm that holds the gun in front of it
s=get('adult-female-shawl-mounted-n-load',41); r,g,bl=s[...,0],s[...,1],s[...,2]; mag=(r>110)&(bl>90)&(g<90); lab,n=nd.label(nd.binary_dilation(mag,iterations=3)); z=nd.sum(mag,lab,range(1,n+1)); sh=nd.binary_fill_holes(lab==1+int(np.argmax(z)))
sh&=mag|(s.max(2)<120)
for q in ('aim','fire'):
    d=get(f'adult-female-dress-mounted-n-{q}',41); r,g,bl=d[...,0],d[...,1],d[...,2]
    sx,sy=int(3*K),int(-41*K); m=shift(sh,sx,sy); p=shift(s,sx,sy)
    front=np.zeros(m.shape,bool); front[int(50*K):int(112*K),:int(96*K)]=True; front&=~((g>90)&(g>r*1.5)&(g>bl*1.5))&~grey(d)
    # only the gun, the hand and the forearm: skin, wood, steel and the ink round them
    solid=((r>150)&(bl<90))|((d.max(2)-d.min(2)<30)&(d.max(2)>60)&(np.indices(m.shape)[0]<int(72*K))); front&=nd.binary_dilation(solid,iterations=5)
    o=d.copy(); use=m&~front; o[use]=p[use]; put(f'adult-female-shawl-mounted-n-{q}',o)
# the shawl of a hurt woman going down: the dress's own painting, the shawl of a try whose legs were wrong
d=get('adult-female-dress-fall',42); s=get('adult-female-shawl-fall',44); K2=640/230
r,g,bl=s[...,0],s[...,1],s[...,2]; mag=(r>110)&(bl>90)&(g<90); lab,n=nd.label(nd.binary_dilation(mag,iterations=3)); z=nd.sum(mag,lab,range(1,n+1)); sh=nd.binary_fill_holes(lab==1+int(np.argmax(z)))
sh&=mag|(s.max(2)<120); sx,sy=int(-14*K2),int(4*K2); m=shift(sh,sx,sy); p=shift(s,sx,sy)
sk=lambda a:(a[...,0]>150)&(a[...,1]<80)&(a[...,2]<80)
hand=nd.binary_dilation(sk(d)&(np.indices(m.shape)[1]>int(80*K2))&(np.indices(m.shape)[0]>int(78*K2)),iterations=4)&(sk(d)|(d.max(2)<90)); use=m&~hand; o=d.copy(); o[use]=p[use]; put('adult-female-shawl-fall',o)
