"""Repaint the weak poses. Lying ones are turned upright for the painter (it adds a second pair of legs to a body on the ground) and turned back by turn.py."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,t2,t3
from PIL import Image
H=t2.H; TURN={('adult-male','still'):90,('adult-female','still'):-90,**{(b,f'wounded-{n}'):-70 for b in('adult-male','adult-female') for n in(1,2)},('adult-male','fall'):-0,('adult-female','fall'):0}
MORE=" Exactly the same two legs as in the picture, bent as they are, and no others: nothing is added below or beside the body, and the empty grey stays empty."
SEE={('adult-female','shawl'):'care-1 carry-2 search-1 trade-2 hammer-2 fire fall horse-e-1 load saddle-n-1 saddle-n-2'.split(),('adult-female','blouse'):'carry-2 fire'.split(),('adult-female','dress'):'fire ramrod load chop-1'.split(),('adult-male','waistcoat'):'hoe-1 load fall'.split(),('adult-male','work'):'fall load'.split(),('adult-male','coat'):'fall load passenger-n-2'.split(),('adult-male','jacket'):'fall walk-e-4'.split(),('adult-male','buckskin'):['walk-n-1']}
straight=[];turned=[]
for b,D in(('adult-male',t3.M),('adult-female',t3.F)):
    for o,p in D.items():
        for q in ('still','wounded-1','wounded-2'):
            t=TURN[(b,q)]; f=f'{H}/in/turn-{b}-{q}.png'
            im=Image.open(f'{H}/in/{b}-{q}.png').convert('RGB'); bg=im.getpixel((2,2)); im.rotate(t,Image.BICUBIC,fillcolor=bg).save(f)
            turned.append(dict(name=f'{b}-{o}-{q}',model='klein4b',prompt=t2.K+p+MORE,refs=[f],width=640,height=640,seeds=[43,44,45]))
        for q in SEE.get((b,o),[]): straight.append(dict(name=f'{b}-{o}-{q}',model='klein4b',prompt=t2.K+p+t3.extra(b,q)+MORE,refs=[f'{H}/in/{b}-{q}.png'],width=640,height=640,seeds=[43,44,45]))
json.dump(straight,open(H+'/rows4.json','w'),indent=1); json.dump(turned,open(H+'/rowsT.json','w'),indent=1); print(len(straight),len(turned))
