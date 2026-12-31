import json,os
H=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')
K=("Edit this drawing of a headless costume mannequin. Keep exactly the same pose, position, size and outline, the bare red neck stump with its cyan dot, "
   "the solid pure red hands and forearms, anything held in the hands, the thick black ink lines, the flat comic colouring and the flat grey background. Change only the clothes: ")
T=" The trousers are pure flat blue. The boots are pure flat yellow."
M={'work':"a collared work shirt with rolled sleeves, pure flat bright green all over, with yellow suspenders and a yellow belt."+T,
 'waistcoat':"a white linen shirt with white rolled sleeves and white collar, under a sleeveless buttoned waistcoat that is pure flat bright green front and back. Both sleeves are white. Yellow belt."+T,
 'coat':"a tailored 1830s frock coat, pure flat bright green all over, with lapels, long sleeves down to the wrists and a skirt that ends at mid-thigh, open at the front over a white shirt."+T,
 'buckskin':"a loose frontier hunting shirt of orange-tan buckskin leather, pure flat orange all over, reaching the hips, with rows of hanging leather fringe on the shoulders, sleeves and hem, and a yellow belt. The trousers are the same pure flat orange. The boots are pure flat yellow.",
 'jacket':"a short waist-length ranchero jacket, pure flat bright green, open over a white shirt, and a wide pure magenta cloth sash wrapped around the waist."+T}
B=" The boots are pure flat yellow."
F={'apron':"a simple 1830s dress, pure flat bright green, with a small white collar, elbow sleeves and a clean white apron tied at the waist."+B,
 'dress':"no apron. A plain 1830s dress, pure flat bright green all over, with a wide white collar, elbow sleeves, a gathered waist and a full skirt."+B,
 'blouse':"no apron. A white blouse with a white bodice and white sleeves, tucked into a full gathered skirt that is pure flat bright green."+B,
 'shawl':"a pure flat magenta wool shawl with a short fringe over both shoulders and the upper back, its two ends crossed on the chest, over a pure flat bright green dress with a full green skirt, no apron."+B}
P={'m':['idle-s','idle-n','walk-e-1','dig-1','passenger-s-1','wounded-1','camp-sleep-1','mounted-e-fire'],'f':['idle-s','idle-n','walk-e-1','dig-1','passenger-s-1','wounded-1','camp-sleep-1','mounted-e-fire']}
if __name__=='__main__':
    rows=[]
    for b,D,ps in (('adult-male',M,P['m']),('adult-female',F,P['f'])):
        for o,p in D.items():
            for q in ps: rows.append(dict(name=f'{b}-{o}-{q}',model='klein4b',prompt=K+p,refs=[f'{H}/in/{b}-{q}.png'],width=640,height=640,seeds=[21]))
    json.dump(rows,open(H+'/rows2.json','w'),indent=1); print(len(rows))
