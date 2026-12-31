import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,numpy as np,fin,t3
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
P=json.load(open('picks.json'))
def one(a):
    b,o,q=a; g=fin.best(b,o,q,P.get(f'{b}-{o}-{q}')); big,f,k,ox,oy=fin.orig(b,q); m,v,al,s=fin.code(g[3],big[...,3]>128,o=='buckskin')
    l,n=nd.label(s)
    if not n: return a,None
    z=nd.sum(s,l,range(1,n+1)); i=1+int(np.argmax(z))
    if z[i-1]<60: return a,None
    y,x=nd.center_of_mass(l==i); return a,(round((x-ox)/k-f['socket'][0],1),round((y-oy)/k-f['socket'][1],1))
if __name__=='__main__':
    A=[(b,o,s[len(f'rig-body-{b}-'):]) for s in fin.one.FR for b,D in (('adult-male',t3.M),('adult-female',t3.F)) if s.startswith(f'rig-body-{b}-') and 'covered' not in s for o in D]
    with ProcessPoolExecutor(8) as ex: R=list(ex.map(one,A,chunksize=8))
    json.dump(R,open('sock.json','w')); print('no mark',sum(r[1] is None for r in R),'of',len(R))
    d=[(a,s) for a,s in R if s and np.hypot(*s)>5]; print('moved >5',len(d))
    by={}
    for a,s in d: by.setdefault((a[0][6:],a[2]),[]).append(f'{a[1]}{s}')
    for k,v in sorted(by.items()): print(k[0],k[1],' '.join(v))
