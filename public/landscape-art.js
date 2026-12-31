// Material detail follows the supplied polyline: every point it is given is a point the line
// passes through, and no bend, branch or crossing is invented between courses.
//
// What IS invented is the shape *between* two points, and deliberately. A river's course is a
// curve; the map carries a sample of it - a few points a mile on the real land, and on the
// invented country as few as four points for the whole Guadalupe. Joining those samples with
// straight lines does not draw a river, it draws a survey traverse: at any zoom past a mile it
// reads as ruled lines meeting at corners, which is what a reader noticed. So the line is drawn
// as a curve through every sample instead. The samples are honoured exactly; only the water
// between them is rounded, which is the more truthful of the two guesses.
//
// The surface detail - foam, ripples, reeds, the stones on the bank - goes along the same curve
// (`onCurve`; since 2026-12-29, along the chords before that).
import {drawSprite,spriteImage} from '/art.js';
import {useTextureSource} from '/ground-texture.js';
// The painted tiles come from the art library (public/ground-texture.js): asked for by name, null while their sheet is coming.
useTextureSource(spriteImage);
import {curveThrough,visibleSegments} from '/curve.js';
import {ramp} from '/map-base.js';
function stroke(ctx,points,color,width,visible){curveThrough(ctx,points,visible);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
// Along the curve itself, for the stretches that can be seen: every `spacing` pixels of each piece between two samples.
// Its place is counted from the piece's own start, so a mark keeps its place as the map is moved.
function onCurve(points,segments,spacing,visit,bounds){
  let at=null,piece=-1,count=0;const seen=[...segments.keys()].filter(i=>segments[i]);
  curveThrough({beginPath(){},moveTo(x,y){at={x,y};},lineTo(x,y){this.bezierCurveTo(at.x+(x-at.x)/3,at.y+(y-at.y)/3,at.x+(x-at.x)*2/3,at.y+(y-at.y)*2/3,x,y);},
    bezierCurveTo(ax,ay,bx,by,x,y){
      const index=seen[++piece]??piece,from=at;at={x,y};let last=from,travelled=0,next=spacing*.5,n=0;const steps=Math.max(4,Math.min(48,Math.ceil(Math.hypot(x-from.x,y-from.y)/14)));
      for(let s=1;s<=steps&&count<CAP;s++){const t=s/steps,u=1-t,q={x:u*u*u*from.x+3*u*u*t*ax+3*u*t*t*bx+t*t*t*x,y:u*u*u*from.y+3*u*u*t*ay+3*u*t*t*by+t*t*t*y},dx=q.x-last.x,dy=q.y-last.y,length=Math.hypot(dx,dy);
        for(;length&&next<travelled+length;next+=spacing){const d=(next-travelled)/length,px=last.x+dx*d,py=last.y+dy*d;n++;
          if(px>-100&&py>-100&&px<bounds.width+100&&py<bounds.height+100&&count<CAP){visit({x:px,y:py,tx:dx/length,ty:dy/length,index:index*101+n});count++;}}
        travelled+=length;last=q;}
    }},points,segments);
}
// How many pieces of surface detail one course may put on the screen.
//
// It was seven hundred, and seven hundred is reached partway along a wide river at close zoom -
// so the ripples and reeds simply stopped in the middle of the water, leaving one half of the
// river dressed and the other half bare with a hard seam between them. Only what is on screen is
// ever visited (the loop above clips first), so the number is a budget for a frame rather than
// for a river, and this is what a full screen of the widest water actually asks for.
const CAP=2600;
export function drawWater(ctx,points,width){
  // Only the stretch that can reach the screen is laid down: the widest stroke's half, and the reeds and rocks on the bank.
  const {segments,count}=visibleSegments(points,ctx.canvas.width,ctx.canvas.height,width+48);if(!count)return;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  // A bank to stand on (owner, 2026-12-29; docs/LIGHT.md): damp grass, bare sand, the shade the near bank throws on the water,
  // a broken line of foam along both sides, and the bed going down from the shallows to the dark of the channel.
  const detail=ramp(width,6,12);
  if(detail>0){const was=ctx.globalAlpha;ctx.globalAlpha=was*.3*detail;stroke(ctx,points,'#5c6a42',width+Math.min(26,width*.6),segments);ctx.globalAlpha=was;}
  stroke(ctx,points,'#798666',width+Math.min(12,width*.35),segments);
  stroke(ctx,points,'#b6aa7d',width+Math.min(6,width*.18),segments);
  for(const [i,color] of ['#8fb9a8','#84b2a5','#78a9a1','#6ca09c','#609697','#558c91','#4b838b','#46818d'].entries())stroke(ctx,points,color,width*(1-i*.09),segments);
  if(detail>0){
    const was=ctx.globalAlpha,shade=Math.min(7,width*.07);
    // The rim only: a stroke the width of the water, dashed, with its middle never reached because the channel is laid over it again.
    ctx.save();ctx.translate(shade*.5,shade);ctx.globalAlpha=was*.1*detail;stroke(ctx,points,'#e9f2de',width*.5,segments);ctx.globalAlpha=was*.08*detail;stroke(ctx,points,'#e9f2de',width*.22,segments);ctx.restore();
    ctx.globalAlpha=was;
  }
  // The ripples, stones and reeds fade in as the water widens, rather than appearing at one width (2026-09-17).
  const base=ctx.globalAlpha,ripples=ramp(width,6,10),reeds=ramp(width,14,20);
  // The foam and the wet shade along the two banks, broken so neither edge is a ruled line.
  if(detail>0)onCurve(points,segments,Math.max(7,width*.13),p=>{
    for(const side of [-1,1]){
      const r=Math.sin(p.index*(side>0?12.9898:78.233))*43758.5453,n=r-Math.floor(r),x=p.x-p.ty*width*(.43+n*.06)*side,y=p.y+p.tx*width*(.43+n*.06)*side,l=width*(.05+n*.07);
      // The bank up and to the left is between the water and the sun.
      const near=(-p.ty*side)*-.6+(p.tx*side)*-.8>0;
      ctx.globalAlpha=base*detail*(near?.34:.5)*(n>.35?1:.35);ctx.strokeStyle=near?'#2f5b5f':'#e3efdc';ctx.lineWidth=Math.max(.8,Math.min(near?6:2.4,width*(near?.055:.022)));
      ctx.beginPath();ctx.moveTo(x-p.tx*l,y-p.ty*l);ctx.lineTo(x+p.tx*l,y+p.ty*l);ctx.stroke();
    }
  },ctx.canvas);
  if(ripples>0)onCurve(points,segments,Math.max(15,width*.55),p=>{
    const offset=Math.sin(p.index*2.399)*width*.24,x=p.x-p.ty*offset,y=p.y+p.tx*offset;
    ctx.strokeStyle=p.index%3?'#abd0c0':'#cee0cc';ctx.globalAlpha=base*.55*ripples;ctx.lineWidth=Math.max(.7,Math.min(1.8,width*.035));
    ctx.beginPath();ctx.moveTo(x-p.tx*width*.10,y-p.ty*width*.10);ctx.quadraticCurveTo(x-p.ty*2,y+p.tx*2,x+p.tx*width*.13,y+p.ty*width*.13);ctx.stroke();
    if(p.index%3===0){const side=p.index%2?1:-1;ctx.fillStyle='#8d9570';ctx.globalAlpha=base*.7*ripples;ctx.beginPath();ctx.ellipse(p.x-p.ty*width*.52*side,p.y+p.tx*width*.52*side,Math.max(1,width*.055),Math.max(1,width*.025),Math.atan2(p.ty,p.tx),0,Math.PI*2);ctx.fill();}
    if(reeds>0&&p.index%4===0){const side=p.index%8?1:-1;ctx.globalAlpha=base*reeds;drawSprite(ctx,p.index%12?'reeds':'rocks',p.x-p.ty*width*.57*side,p.y+p.tx*width*.57*side,Math.min(32,width*.32));}
  },ctx.canvas);ctx.restore();
}
export function crossingAngle(site,features,toScreen){
  const q=toScreen(site);let best=Infinity,angle=0;
  for(const f of features.filter(f=>['river','creek'].includes(f.kind)))for(let i=1;i<f.points.length;i++){
    const a=toScreen(f.points[i-1]),b=toScreen(f.points[i]),dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;if(!l)continue;
    const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.y-a.y)*dy)/l)),d=Math.hypot(q.x-a.x-t*dx,q.y-a.y-t*dy);
    if(d<best){best=d;angle=Math.atan2(dy,dx)+Math.PI/2;}
  }return angle;
}
/** The river laid back over the road between a ferry's landings: drawn with the ground, so that high water goes over it, and the ferry after both. */
export function drawFerryWater(ctx,x,y,length,angle,road){
  const half=length/2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineCap='round';
  // The road stops at the water: the river is laid back over the road between the landings, so the way over is the boat.
  if(road>0){const w=road*.62,run=half/1.9;ctx.fillStyle='#6a9e9c';ctx.beginPath();ctx.moveTo(-run,-w);ctx.lineTo(run,-w);ctx.quadraticCurveTo(run+w*.6,0,run,w);ctx.lineTo(-run,w);ctx.quadraticCurveTo(-run-w*.6,0,-run,-w);ctx.fill();
    ctx.strokeStyle='#abd0c0';ctx.globalAlpha=.5;ctx.lineWidth=Math.max(.7,w*.08);for(const f of [-.45,.1,.5]){ctx.beginPath();ctx.moveTo(-run*.6+f*run*.4,f*w*.8);ctx.lineTo(-run*.2+f*run*.4,f*w*.8);ctx.stroke();}ctx.globalAlpha=1;}
  ctx.restore();
}
/**
 * A ferry: the rope stretched bank to bank on a post at each end, and the boat lying at one bank on it (`HIST-TEX-140`: "a
 * flat raft-like barge" on "a bank-to-bank cable"; Lynch's "a flatboat service with a hand-pulled rope", `HIST-TEX-150`).
 * `length` is the span in pixels, `angle` the way across the water.
 *
 * The boat is `ferry-flatboat` and the posts `ferry-post`, both delivered 2026-09-21
 * (docs/ART_DELIVERY_2026-09-21-RIVER-TRANSPORT.md): a square-ended sawn-plank cable flatboat with apron ramps, and a
 * braced bank post with the rope made fast to it, which is the 1829-30s ferry the request asked for rather than the
 * emergency log raft (`ferry-raft`) that stood in for it. The rope between the posts is still canvas strokes, because it
 * spans whatever width the map's own river is here and no sprite can.
 * ceiling: the boat lies at the near bank whatever is crossing. `ferry-flatboat-laden` - the same boat with a covered
 * wagon, an ox team and the ferryman working the cable - is registered and unused, because nothing on this map says who
 * is on the water at this moment; a crossing that knew would draw it.
 */
export function drawFerry(ctx,x,y,length,angle,figure){
  const half=length/2,post=Math.max(2,length*.035),dx=Math.cos(angle),dy=Math.sin(angle);
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineCap='round';
  // The landings: bare, trodden bank at each end, where the gullies were filled for the boat.
  ctx.fillStyle='#c5bc90';ctx.globalAlpha=.7;for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*half,0,Math.max(3,length*.09),Math.max(3,length*.12),0,0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  // The rope: a slack double line, darker beneath.
  for(const [color,width,sag] of [['#4d3b26',Math.max(1.6,length*.016),.035],['#a88a5a',Math.max(.8,length*.008),.03]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(-half,0);ctx.quadraticCurveTo(0,length*sag,half,0);ctx.stroke();}
  ctx.restore();
  // The posts the rope is made fast to, upright whatever way the river runs - a sprite has no business being rotated with
  // the water - and the drawn strokes beneath them while the sheet has not arrived.
  const postHeight=Math.max(6,Math.min(length*.22,figure*1.1));
  for(const s of [-1,1]){
    const px=x+s*dx*half,py=y+s*dy*half;
    if(drawSprite(ctx,'ferry-post',px,py,postHeight))continue;
    ctx.save();ctx.translate(px,py);ctx.rotate(angle);
    ctx.fillStyle='#59452d';ctx.fillRect(-post/2,-post*2.2,post,post*2.6);ctx.fillStyle='#c1a170';ctx.fillRect(-post/2,-post*2.2,post*.7,post*.6);
    ctx.restore();
  }
  // The boat at the near landing, upright whatever way the river runs.
  const bx=x-dx*half*.55,by=y-dy*half*.55,height=Math.max(8,Math.min(length*.45,figure*2.4));
  if(!drawSprite(ctx,'ferry-flatboat',bx,by+height*.35,height))drawSprite(ctx,'ferry-raft',bx,by+height*.35,height);
}
/** A ford's trodden gravel, or a log bridge: a plank deck on two logs, as wide as the road that comes to it (`road`, its width drawn). */
export function drawCrossing(ctx,x,y,length,angle,bridge=false,road=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);const half=length/2,wide=Math.max(bridge?5:4,length*.12,road*(bridge?.4:.34));
  if(bridge){
    // Its shade on the water, the deck board by board, the wheels' worn tracks, then a log down each side with its light and its posts.
    const board=Math.max(2.5,length/22),edge=Math.max(1.6,wide*.2);let n=0;
    ctx.fillStyle='#13262a66';ctx.fillRect(-half+wide*.3,-wide+wide*.45,length-wide*.6,wide*2);
    ctx.fillStyle='#3d3323';ctx.fillRect(-half,-wide,length,wide*2);
    for(let p=-half;p<half-.5;p+=board){const run=Math.min(board-.7,half-p),lap=((n*7)%5-2)*wide*.03;ctx.fillStyle=['#a98553','#96744a','#b08d5c','#8b6b43','#a27e4f'][n++%5];ctx.fillRect(p,-wide*.94+lap,run,wide*1.88);}
    ctx.fillStyle='#d8bd8638';for(const s of [-1,1])ctx.fillRect(-half,s*wide*.45-wide*.13,length,wide*.26);
    for(const s of [-1,1]){
      ctx.fillStyle='#4a3822';ctx.fillRect(-half-edge*.6,s*wide-edge/2,length+edge*1.2,edge);
      ctx.fillStyle='#8d7048';ctx.fillRect(-half-edge*.6,s*wide-edge/2,length+edge*1.2,edge*.4);
      for(const p of [-half,0,half]){ctx.fillStyle='#3a2c1b';ctx.beginPath();ctx.arc(p,s*wide,edge*.95,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b69663';ctx.beginPath();ctx.arc(p-edge*.15,s*wide-edge*.2,edge*.6,0,Math.PI*2);ctx.fill();}
    }
  }
  else{ctx.fillStyle='#c5bc90';ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(0,0,half,wide*1.4,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    for(let i=0;i<9;i++){const p=-half+length*(i+.5)/9;ctx.fillStyle=i%2?'#929883':'#b8bda4';ctx.beginPath();ctx.ellipse(p,Math.sin(i*2.4)*wide*.5,Math.max(1,length*.025),Math.max(1,wide*.25),i,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d6e4cf';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(p,wide*.45,Math.max(2,wide*.35),0,Math.PI*.8);ctx.stroke();}}
  ctx.restore();
}
