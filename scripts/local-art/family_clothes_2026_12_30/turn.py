"""Turn the turned paintings back, into raw4."""
import sys,os,glob;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image; import numpy as np,t2
from again import TURN
for f in glob.glob(t2.H+'/rawT/*/*.png'):
    n=os.path.basename(os.path.dirname(f)); b='-'.join(n.split('-')[:2]); q=n.split('-',3)[3]; im=Image.open(f).convert('RGB'); a=np.asarray(im); bg=tuple(int(x) for x in np.median(np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3)]),0))
    d=f'{t2.H}/raw4/{n}'; os.makedirs(d,exist_ok=True); im.rotate(-TURN[(b,q)],Image.BICUBIC,fillcolor=bg).save(f'{d}/{os.path.basename(f)}')
