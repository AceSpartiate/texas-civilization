import {SKIN_COLOURS,HAIR_COLOURS,CLOTHING_COLOURS,trousersFor,accentFor,BOOTS,BUCKSKIN} from './looks-art.js';
/** Authored material IDs, not anatomy or pixel-position guesses. */
export function semanticMaterial(r,g,b){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
 if(hi<25||hi-lo<hi*.55)return 'ink';
 if(r<hi*.25&&g>hi*.82&&b>hi*.82)return 'socket';
 if(r>hi*.78&&g>hi*.78&&b<hi*.35)return 'fixed';
 if(r===hi)return 'skin';
 return g>=b?'clothing':'hair';
}
/**
 * The same for a body in one of the painted outfits (scripts/art-deliveries/family-outfits-2026-12-30.mjs), which has three materials
 * more: its trousers are painted in the blue a head's hair is, buckskin in orange, and a sash or a shawl in magenta.
 */
export function outfitMaterial(r,g,b){
 const hi=Math.max(r,g,b);
 if(hi>=25&&r>hi*.78&&b>hi*.6&&g<hi*.35)return 'accent';
 if(hi>=25&&r===hi&&g>hi*.35&&g<hi*.7&&b<hi*.35)return 'buckskin';
 const part=semanticMaterial(r,g,b);
 return part==='hair'?'trousers':part;
}
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
export function semanticDefaults(identity='rust'){
 const defaults={elder:{skin:'brown',hair:'grey',clothing:'forest'},teal:{skin:'copper',hair:'brown',clothing:'teal'},indigo:{skin:'tan',hair:'brown',clothing:'indigo'},ochre:{skin:'warm light',hair:'brown',clothing:'ochre'},blue:{skin:'warm light',hair:'brown',clothing:'indigo'},'blue-girl':{skin:'warm light',hair:'brown',clothing:'indigo'},boy:{skin:'warm light',hair:'fair',clothing:'cream'},girl:{skin:'warm light',hair:'brown',clothing:'clay'}};
 return defaults[identity]||{skin:'tan',hair:'brown',clothing:'rust'};
}
export function removeSocketPixels(imageData){
 const d=imageData.data;for(let i=0;i<d.length;i+=4)if(semanticMaterial(d[i],d[i+1],d[i+2])==='socket')d[i+3]=0;return imageData;
}
/**
 * How much of the cloth's own colour stands at this point of the picture: 1, or less where a stripe, a check or a sprig crosses it.
 * `unit` is the pattern's repeat in the picture's own pixels, a set part of the figure's height, so it is the same cloth in every pose.
 */
export function clothAt(cloth,x,y,unit){
 if(cloth==='stripes')return (x%unit)/unit<.3?0:1;
 if(cloth==='checks')return 1-(((x%unit)/unit<.34?.5:0)+((y%unit)/unit<.34?.5:0));
 if(cloth==='calico'){const row=Math.floor(y/unit),u=((x/unit+(row%2)*.5)%1+1)%1-.5,v=(y/unit)%1-.5;return u*u+v*v<.045?0:1;}
 return 1;
}
/** `grain`: the picture's size against the one it was painted at. `outfit`: a body painted in one of the outfits. `socket` with its `socketPixels`: the painted neck mark, filled with skin. */
export function tintSemanticFrame(imageData,appearance={}, {neutralClothing=false,fixedTint=[151,116,71],outfit=false,cloth=null,unit=14,socket=null,socketPixels=0,body=true,grain=1}={}){
 const own=rgb(CLOTHING_COLOURS[appearance.clothing]||CLOTHING_COLOURS.rust);
 const targets={skin:rgb(SKIN_COLOURS[appearance.skin]||SKIN_COLOURS.tan),hair:rgb(HAIR_COLOURS[appearance.hair]||HAIR_COLOURS.brown),clothing:own,fixed:outfit?rgb(BOOTS):fixedTint,trousers:rgb(trousersFor(appearance.clothing)),accent:rgb(accentFor(appearance.clothing)),buckskin:rgb(BUCKSKIN)};
 // The other colour of a patterned cloth: undyed thread on a dark cloth, a dark one on a light.
 const pale=(own[0]*.3+own[1]*.59+own[2]*.11)>150,other=own.map((c,i)=>Math.round(pale?c*.62:c+([240,230,205][i]-c)*.6));
 const d=imageData.data,w=imageData.width||0,material=outfit?outfitMaterial:semanticMaterial,patterned=cloth&&cloth!=='plain'&&w>0;
 // The mark is a dot with an inked ring where head and body join; it is not part of either picture (it stood as a pale hole in the neck).
 const reach=socket&&socketPixels?(Math.sqrt(socketPixels/Math.PI)+3*grain)**2:0,d0=reach&&!body?new Uint8ClampedArray(d):d;
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],g=d[i+1],b=d[i+2];let part=material(r,g,b),lit=null;
  if(reach){const p=i/4,x=p%w-socket[0],y=(p-p%w)/w-socket[1];if(x*x+y*y<reach){
   // On a body, the neck; on a head, whatever stands just above it: a neck, or the hair that hides it from behind.
   const up=body?-1:(Math.floor(socket[1]-Math.sqrt(reach))-1)*w+Math.round(p%w),j=up*4;
   if(up>=0&&d0[j+3]>128){part=material(d0[j],d0[j+1],d0[j+2]);if(part==='ink'||part==='socket')part='skin';}else part='skin';lit=part==='skin'?.95:.8;
  }}
  if(part==='socket'){d[i+3]=0;continue;}
  if(part==='ink'){
    const v=(r+g+b)/3;
    if(neutralClothing&&v>70){for(let c=0;c<3;c++)d[i+c]=Math.round(targets.clothing[c]*v/255);}
    else{d[i]=Math.min(255,v*1.05);d[i+1]=Math.min(255,v);d[i+2]=Math.min(255,v*.91);}continue;
  }
  const shade=lit??Math.max(r,g,b)/255;
  if(part==='clothing'&&patterned){const p=i/4,k=clothAt(cloth,p%w,(p-p%w)/w,unit);for(let c=0;c<3;c++)d[i+c]=Math.round((own[c]*k+other[c]*(1-k))*shade);continue;}
  for(let c=0;c<3;c++)d[i+c]=Math.round(targets[part][c]*shade);
 }
 return imageData;
}
