"""Rows for the family clothes: every body pose in every outfit, and four heads in every view."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,t2,one
from PIL import Image
H=t2.H
T=" The trousers are pure flat blue, tucked into tall pure flat yellow boots; keep the boots exactly as tall as they are now."
M={k:v.replace(t2.T,T) for k,v in t2.M.items()}
F=dict(t2.F); F['shawl']=("a pure flat magenta wool shawl with a short fringe over both shoulders and the upper back, its two ends crossed on the chest, "
  "over a pure flat bright green dress with green elbow sleeves and a full green skirt, no apron."+t2.B)
def extra(b,q):
    s=''
    if '-n' in q[-4:] or '-n-' in q: s+=" The mannequin is seen from behind: paint only the back of the clothes, with no buttons, no lapels, no opening and no shirt front."
    elif q in('idle-e','idle-w') or q.startswith('walk-e'): s+=" The mannequin is seen from the side."
    if q.startswith('camp-sleep'): s+=" The cream-coloured blanket over the body stays exactly as it is."
    if b=='adult-female' and q.startswith(('mounted','passenger','saddle')): s+=" The mannequin is sitting; the skirt stays draped over the bent knees in the same shape."
    if b=='adult-male' and q.startswith('sow'): s+=" Remove the yellow hat and the yellow neckerchief. The white seed bag stays."
    if q.startswith(('harvest','sow')): s+=" The grain, seed and tools stay as they are."
    return s
if __name__=='__main__':
    os.makedirs(H+'/in',exist_ok=True); rows=[]; n=0
    HEADS='C:/Users/zachw/TexasData/study1-tree/public/assets/frontier-v1/atlases/'
    for name,src in (('father-hat','elder'),('ochre','ochre'),('indigo','indigo'),('rust-woman','rust-woman')):
        for v in ('e','s','n','closed'):
            f=one.FR[f'rig-head-{name}-{v}']; im,_=one.cut(f'rig-head-{name}-{v}'); k=min(560/im.width,560/im.height); big=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
            bg=Image.new('RGBA',(640,640),one.BG+(255,)); bg.alpha_composite(big,((640-big.width)//2,(640-big.height)//2)); bg.convert('RGB').save(f'{H}/in/head-{src}-{v}.png')
            base="Edit this comic drawing of a head. Keep exactly the same head, position, size, face, eyes, hair, thick black ink lines, flat colouring and flat grey background. "
            p={'elder':base+("He now has a full pure flat blue beard and a blue moustache covering his jaw and cheeks, drawn in the same blue as his hair. The hat and green neckerchief stay." if v!='n' else "Change nothing."),
               'ochre':base+"Remove the green collar completely: the pure flat red neck continues straight down, bare, with a clean black outline on both sides, and the cyan dot stays at its base.",
               'indigo':base+"Remove the green neckerchief completely: the slim pure flat red neck continues straight down, bare, with a clean black outline on both sides, and the cyan dot stays at its base.",
               'rust-woman':base+"The green ribbon bow is smaller and tied close under the chin, and the neck and shoulders below it are removed."}[src]
            rows.append(dict(name=f'head-{src}-{v}',model='klein4b',prompt=p,refs=[f'{H}/in/head-{src}-{v}.png'],width=640,height=640,seeds=[31,32,33]))
    meta={}
    for s in one.FR:
        for b,D in (('adult-male',M),('adult-female',F)):
            if not s.startswith(f'rig-body-{b}-') or 'covered' in s: continue
            q=s[len(f'rig-body-{b}-'):]; im,m=one.place(s); im.save(f'{H}/in/{b}-{q}.png'); meta[f'{b}-{q}']=m
            for o,p in D.items(): rows.append(dict(name=f'{b}-{o}-{q}',model='klein4b',prompt=t2.K+p+extra(b,q),refs=[f'{H}/in/{b}-{q}.png'],width=640,height=640,seeds=[41,42]))
    json.dump(meta,open(H+'/meta.json','w')); rows.sort(key=lambda r:(not r['name'].startswith('head'),'idle' not in r['name'] and 'walk' not in r['name']))
    json.dump(rows,open(H+'/rows3.json','w'),indent=1); print(len(rows),sum(len(r['seeds']) for r in rows))
