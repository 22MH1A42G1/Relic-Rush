import {clamp} from './run.js';

const {sin,cos,max,min,hypot}=Math;
const midnight='#0a101b', blue='#212f47', black='#081222', brass='#ec9b25';
// Gallop and pursuit use world coordinates so the paws stay on the stone path.
export function pursuit(v,g){
 const c=v.ctx, hit=g.caught||0,panic=max(0,(g.threatUntil||0)-g.elapsed);
 const close=hit>0?hit:clamp(panic/2.6,0,1)*.67;
 const clock=g.stride*.83+hit*6.1,beat=sin(clock),sweep=cos(clock);
 const reargait=.09*sin(clock+.75),foregait=.08*sin(clock-.62);
 const lean=clamp(g.lean,-1,1);
 const near=(1.68-.23*(1-v.vertical))+.095*sin(g.elapsed*2.7)-.76*close;
 const anchor=-near;
 const edge=v.project(v.x,0,anchor)[2],space=v.w/(2*edge);
 const offset=min(1.46,space*.63);
 // Chase on the other side of the bridge when the runner hugs the left rail.
 const sideBias=1-2*clamp(-g.x/2.04,0,1);
 const targetX=clamp(v.x-offset*sideBias-.085*lean,-2.52,2.52);
 const start=targetX+(g.x-targetX)*(.53*close);
 const angle=clamp((g.x-start)*.235+.05*lean,-.38,.38);
 const scale=.94-.08*v.vertical,co=cos(angle)*scale,si=sin(angle)*scale;
 const hx=.028*beat,base=.80+.048*beat+.06*hit;
 function point(x,y,z){const p=v.project(start+x*co+z*si,y*scale,anchor+z*co-x*si);p[2]*=scale;return p}
 function blob(x,y,z,rx,ry,col,tilt=0){
  const [a,b,k]=point(x,y,z);
  v.ellipse(a,b,rx*k,ry*k,col,tilt);
 }
 function body(a,b,r1,r2,col,shine=false){
  const p=point(...a),q=point(...b),dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy)||1;
  const nx=-dy/d,ny=dx/d,w=r1*p[2],h=r2*q[2];
  const gradient=shine?c.createLinearGradient(p[0]-nx*w,p[1]-ny*w,p[0]+nx*w,p[1]+ny*w):null;
  if(gradient){gradient.addColorStop(0,'#0a131d');gradient.addColorStop(.3,'#263349');gradient.addColorStop(.69,'#152132');gradient.addColorStop(1,'#060d1a')}
  const fill=gradient||col;
  v.path([[p[0]+nx*w,p[1]+ny*w],[q[0]+nx*h,q[1]+ny*h],[q[0]-nx*h,q[1]-ny*h],[p[0]-nx*w,p[1]-ny*w]],fill);
  v.ellipse(...p.slice(0,2),w,w,fill);v.ellipse(...q.slice(0,2),h,h,fill);
 }
 function glint(a,b,r,col){const A=point(...a),B=point(...b);c.lineWidth=r*A[2];c.strokeStyle=col;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.stroke()}
 function coat(x,y,z,r,w){
  const [a,b,k]=point(x,y,z);
  const tint=c.createRadialGradient(a+.28*r*k,b-.53*w*k,.04*k,a,b,w*k*1.17);
  tint.addColorStop(0,'#40556a');tint.addColorStop(.34,'#25354d');tint.addColorStop(.68,'#152232');tint.addColorStop(1,'#070e1b');
  v.ellipse(a,b,r*k,w*k,tint,angle*.9);
 }
 function paw(x,y,z){
   blob(x,y,z,.106,.087,black);glint([x-.045,y+.024,z-.043],[x+.06,y+.028,z-.043],.018,'#2a3447');
 }
 c.save();c.lineCap='round';
 v.groundShadow(start,anchor,.71,1.36,.67);
 // Front paws reach forward, the hind hocks fold as they pass under the hips.
 for(const side of [-1,1]){
   const t=clock+side*.58,reach=cos(t)*.46;
   const toe=.093+.34*max(0,sin(t));
   const z=.44+reach;
   const shoulder=[side*.205,base+foregait,.39];
   const elbow=[side*.21,.42+toe*.39,.19+reach*.42];
   const ankle=[side*.204,toe+.085,z-.04];
   body(shoulder,elbow,.128,.091,black);body(elbow,ankle,.086,.057,blue);
   paw(side*.205,toe,z+.05);
 }
 const head=base+foregait+ .175+.05*hit;
 const turn=clamp(angle+.05*sweep,-.57,.57);
 blob(hx+turn*.19,head-.065,.975,.215,.15,midnight);
 for(const s of [-1,1]){
  blob(hx+s*.278,head+.005,.76,.104,.129,black,s*.31);
  blob(hx+s*.261,head+.013,.78,.056,.078,'#52e8ca',s*.31);
  blob(hx+s*.25,head+.005,.75,.058,.104,'#1d263b',s*.31);
 }
 coat(hx,head,.797,.30,.265);
 for(const s of [-1,1]){
  const x=hx+s*.235;
  blob(x,head+.19,.74,.102,.116,'#171e2c',s*.58);
  blob(x,head+.20,.744,.073,.092,'#3b4b60',s*.58);
  blob(x,head+.19,.735,.065,.084,'#0d1323',s*.58);
  blob(x,head+.204,.724,.037,.046,'#d9ddd3',s*.58);
 }
 body([hx,head-.015,.635],[0,base+foregait+.03,.32],.235,.302,midnight);
 // Patinated gold sun collar and the blue jewel on its nape.
 for(const [z,r,color] of [[.606,.304,'#64410e'],[.582,.307,'#ffe38d'],[.541,.311,brass],[.506,.309,'#744212']]){
   blob(hx,head-.034,z,r,.206,color,turn*.7);
 }
 for(const s of [-1,1])coat(s*.158,base+foregait+.04,.335,.195,.261);
 body([0,base+.07+foregait,.319],[0,base+reargait-.01,-.431],.287,.226,midnight,true);
 coat(hx*.35,base+.07,.033,.273,.35);
 blob(hx,head+.12,.505,.087,.081,'#604312');blob(hx,head+.13,.505,.075,.065,'#ffd46b');
 blob(hx,head+.14,.502,.048,.041,'#13b9b0');blob(hx-.009,head+.154,.498,.021,.018,'#beffea');
 // Fur flecks sit on the moving shoulder blades.
 for(const s of [-1,1]){
  glint([s*.28,base+.17+foregait,.33],[s*.254,base+.21,.122],.023,s>0?'#577181':'#435266');
  for(let j=0;j<3;j++)blob(s*(.121+j*.047),base+.246+foregait*.4,.25-j*.14,.039,.021,'#0a162582',s*.47);
 }
 for(const s of [-1,1]){
  const t=clock+Math.PI+s*.51,reach=cos(t)*.397,lift=max(0,sin(t));
  const hip=[s*.158,base+reargait,-.434], knee=[s*.19,.458+.17*lift,-.368+.38*reach];
  const hock=[s*.20,.237+.31*lift,-.702+.70*reach],pad=[s*.196,.088+.29*lift,-.657+reach];
  body(hock,pad,.064,.048,black);paw(...pad);body(knee,hock,.101,.062,blue);
  body(hip,knee,.161,.106,midnight,true);coat(...hip,.159,.207);
 }
 coat(0,base+reargait+.048,-.435,.243,.208);
 glint([.19,base+reargait+.178,-.471],[.233,base+reargait+.089,-.557],.021,'#617480');
 // A continuous, curling tail, lifted away from the ground as the cat bounds.
 const tail=[];
 for(let i=0;i<=11;i++){
   const t=i/11;
   tail.push(point(sideBias*(.55+.10*sin(clock*.46))*(1-cos(t*3.0))*.53,
     base+reargait+.06+.36*t*t+.127*sin(t*5-clock*.53)*t,-.52-.92*sin(t*2.14)));
 }
 for(let j=1;j<tail.length;j++){
  const a=tail[j-1],b=tail[j];
  c.lineWidth=a[2]*(.119-j*.0036);c.strokeStyle=j===10?'#fabb45':'#111b2e';
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
 }
 c.restore();
}
