"""Cut single body poses out of the coded sheets onto flat grey, for the outfit painter."""
import json,os,sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R='C:/Users/zachw/TexasData/study1-tree/public/assets/frontier-v1/'
H=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')
FR=json.load(open(R+'atlas.json'))['frames']; SH={}
S=640; BG=(128,128,140)
def cut(src):
    f=FR[src]; 
    if f['sheet'] not in SH: SH[f['sheet']]=Image.open(R+'atlases/'+f['sheet']+'.png').convert('RGBA')
    a=np.array(SH[f['sheet']].crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h'])))
    solid=a[...,3]>=200; lab,n=nd.label(solid)
    if n>1:  # specks off the figure
        sz=nd.sum(solid,lab,range(1,n+1)); solid&=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>40])
    a[~solid]=0; return Image.fromarray(a),f
def place(src):
    im,f=cut(src); k=min(540/im.width,560/im.height,2.2); w,h=round(im.width*k),round(im.height*k)
    big=im.resize((w,h),Image.LANCZOS); ox,oy=(S-w)//2,(S-h)//2
    bg=Image.new('RGBA',(S,S),BG+(255,)); bg.alpha_composite(big,(ox,oy)); return bg.convert('RGB'),(k,ox,oy)
if __name__=='__main__':
    os.makedirs(H+'/in',exist_ok=True)
    for s in FR:
        if s.startswith(('rig-body-adult-male-','rig-body-adult-female-')) and 'covered' not in s: place(s)[0].save(f'{H}/in/{s[9:]}.png')
    print(len(os.listdir(H+'/in')))
