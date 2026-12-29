import {clamp} from './run.js';
import {stone,brass,dark,moss,sand,wood,diamond,rng} from './view.js';
const {sin,cos,PI}=Math;
const greens=[['#174e32','#2a7233'],['#2d772d','#77a832'],['#698d1d','#b1c82c'],['#234d25','#407f33'],['#417512','#7fa31c']];
const reds=[['#b62e1a','#f44c29'],['#e43912','#ff7d23'],['#941f25','#f23529']];
function plant(v,x,y,z,size,rand,flowers=false){
 const close=z<(v.lite?10:15),count=close?(v.lite?7:10):5;
 for(let n=0;n<count;n++){
  const a=n/count*2*PI+rand()*.55,len=(.5+rand()*.53)*size;
  const dx=cos(a)*len,dz=sin(a)*len,h=size*(.48+rand()*.92),w=len*(close?.217:.296);
  const root=[x,y,z],tip=[x+dx,y+h*(.58+rand()*.44),z+dz],mid=[x+dx*.48,y+h*.69,z+dz*.48];
  const left=[mid[0]+sin(a)*w,mid[1]-.067*len,mid[2]-cos(a)*w],right=[mid[0]-sin(a)*w,mid[1]-.045*len,mid[2]+cos(a)*w];
  const p=flowers&&n>=count-3?reds[n%3]:greens[(n+1)%5];
  if(close){v.poly([root,left,tip,mid],p[0]);v.poly([root,mid,tip,right],p[1])}
  else v.poly([root,left,tip,right],p[1]);
 }
}
function palm(v,x,z,height,rand){
 const lean=(rand()-.5)*3;
 for(let i=0;i<6;i++){
  const f=i/6,s0=x+lean*f*f,s1=x+lean*(f+.17)**2,y0=-3+f*height,y1=-3+(f+.17)*height,r=.34-.21*f;
  v.poly([[s0-r,y0,z],[s0+r,y0,z],[s1+r,y1,z],[s1-r,y1,z]],i%2?'#5a4b28':'#4c4223');
  v.poly([[s0+.5*r,y0,z],[s0+r,y0,z],[s1+r,y1,z],[s1+.38*r,y1,z]],'#967735');
 }
 const tx=x+lean,ty=height-3;
 for(let j=0;j<9;j++){
  const a=j*.701+.22,r=2.9+rand()*1.9,side=sin(a),dir=cos(a),tilt=rand()*.6+.19,p=greens[(j+3)%5];
  let last=[tx,ty,z],prevL=last,prevR=last;
  for(let k=0;k<4;k++){
   const t=(k+1)/4,next=[tx+r*dir*t,ty+(t*tilt-t*t*.77)*r,z+r*side*t],w=(1-t)*r*.205;
   const left=[next[0]+side*w,next[1]-w*.76,next[2]-dir*w],right=[next[0]-side*w,next[1]-w*.85,next[2]+dir*w];
   v.poly([last,next,left,prevL],p[0]);v.poly([last,next,right,prevR],p[1]);
   last=next;prevL=left;prevR=right;
  }
 }
}
function brazier(v,x,y,z,time){
 v.block(x,y,z,.68,.13,.68,dark);v.block(x,y+.13,z,.48,.33,.48,brass);
 v.block(x,y+.28,z,.8,.2,.8,wood);v.block(x,y+.4,z,.91,.1,.91,brass);
 const [a,b,k]=v.project(x,y+.5,z),p=(u,w)=>[a+k*u,b-k*w];
 const t=.16*sin(x*7+time*11),pulse=sin(z*.41-time*7);
 v.glow(a,b-.4*k,k*1.17,'#ff941fa0');
 v.path([p(-.24,0),p(-.34,.39),p(-.24,.77),p(-.15,.51),p(-.09,.94),p(.03+t,1.22+.14*pulse),p(.12,.61),p(.25,.76),p(.32,.39),p(.19,0)],'#ff7602');
 v.path([p(-.15,.01),p(-.25,.45),p(-.09,.35),p(.04+t,.84+.08*pulse),p(.13,.27),p(.23,.52),p(.18,.06)],'#ffdf2c');
 v.path([p(-.11,0),p(-.09,.23),p(-.02+t*.5,.51),p(.04,.29),p(.11,0)],'#fffcca');
 if(z<19)for(let j=0;j<4;j++){const life=(time*1.6+j*.27)%1;v.ellipse(a+k*.2*sin(8*life+j),b-k*(.71+life),k*.018,k*.041,'#ffdb45')}
}
function column(v,x,z,h,rand){
 const w=1.18+rand()*.82,front=z-w/2-.02;
 v.block(x,-8,z,w+.57,8.16,w+.49,dark);
 v.block(x,.16,z,w+.27,.36,w+.31,stone);
 v.block(x,.52,z,w,h-.52,w,stone);
 v.block(x,.75,front,w*.72,h-1.04,.14,dark);
 v.block(x,.88,front-.08,w*.58,h-1.29,.12,stone);
 v.block(x,h-.62,z,w+.09,.16,w+.09,brass);
 v.block(x,h-.29,z,w+.34,.35,w+.32,dark);
 v.block(x,h+.05,z,w+.55,.28,w+.52,stone);
 v.block(x,h+.33,z,w+.56,.18,w+.53,moss);
 diamond(v,x,h-1.5,front-.2,w*.4,'#394431');
 diamond(v,x,h-1.5,front-.22,w*.34,'#f8b531','#7f4114');
 if(z<24){
  diamond(v,x,h-1.5,front-.26,w*.16,'#5df9db','#058b85');
  for(let j=0;j<3;j++){
   const a=x+(rand()-.5)*w,len=.45+rand()*1.3;
   v.poly([[a-.085,h+.44,front-.26],[a+.085,h+.44,front-.26],[a+.11,h-len*.58,front-.3],[a-.09,h-len,front-.35]],j%2?'#5e8025':'#426728');
  }
  plant(v,x,h+.43,z,w*.67,rand);
 }
}
export function environment(v,g){
 const c=v.ctx,first=Math.floor(g.distance/4),limit=v.lite?12:16;
 for(let n=first+limit;n>=first-1;n--){
  const z=n*4-g.distance;
  if(z< -4)continue;
  c.globalAlpha=clamp((limit*4-z)/17,.025,1);
  const seed=n+12033;
  for(const side of [-1,1]){
   const rand=rng(seed*2+(side===1?1:0)),x=side*(8+rand()*6),tall=rand()*5-1;
   const [screen,,k]=v.project(x,1,z);
   if(screen<-k*10||screen>v.w+k*10)continue;
   if(rand()>.59&&(!v.lite||z<32)){v.block(x,-12,z,4,12+tall,4,dark);v.block(x,tall,z,4.2,.47,4.1,moss);plant(v,x,tall+.39,z,3.6,rand)}
   if(n%3===0&&z<(v.lite?29:47))palm(v,x,z,9+rand()*4,rand);
   if(n%5===2)column(v,side*5.3,z,4.6+rand()*3.8,rand);
   else if(n%4===0)column(v,side*6.3,z,2.4+rand()*1.5,rand);
   else if(n%3!==0)plant(v,side*(4.2+rand()*1.3),-1.4,z,2.8+rand()*1.8,rand,n%3===1);
   if(n%7===3&&z>1&&z<32)for(let j=0;j<3;j++){
    v.block(side*(4.55+j*1.7),-10,z+1.2*j,1.05,14.6+j*1.5,1.14,stone);
    v.block(side*(4.55+j*1.7),4.3+j*1.5,z+1.2*j,1.34,.32,1.43,moss);
   }
  }
  if(n%20===12&&z>-.5){
   const rand=rng(999+n);
   for(const s of [-1,1]){
    v.block(s*4.15,-3,z,1.55,9,1.83,dark);
    v.block(s*4.15,5.33,z,1.93,.49,2.24,stone);
    v.block(s*3.48,5.76,z,3.27,.5,2.36,stone);
   }
   v.block(0,6.19,z,9.84,1.74,2.46,stone);
   v.block(0,6.43,z,9.99,.85,2.54,dark);
   for(let j=-4;j<5;j++)diamond(v,j*1.05,6.86,z-1.28,.35,'#f6b03f','#743c1e');
   v.block(0,7.6,z,10.2,.24,2.78,brass);v.block(0,7.83,z,10.45,.46,2.93,dark);v.block(0,8.27,z,10.52,.18,2.95,moss);
   for(let j=-2;j<3;j++)plant(v,j*2,8.37,z,1.36,rand);
  }
 }
 c.globalAlpha=1;v.bridge(g.distance);
 const seg=2.4,start=Math.floor(g.distance/seg);
 for(let n=start+(v.lite?22:29);n>=start-2;n--){
  const z=n*seg-g.distance;if(z< -4.55)continue;
  c.globalAlpha=clamp(((v.lite?53:68)-z)/21,.045,1);
  for(const side of [-1,1]){
   const x=side*3.32,[screen,,k]=v.project(x,1,z);
   if(screen< -k*2.2||screen>v.w+k*2.2)continue;
   const rand=rng(n+side*5011),height=.41+rand()*.14;
   if(z>(v.lite?22:34)){
    v.block(x,0,z,.69,.53,seg,stone);
    if(n%3===0)v.block(x,.5,z,.95,.71,1.03,dark);
    if(n%6===0){const [u,t,k]=v.project(x,1.65,z);v.glow(u,t,.96*k,'#ffd948');v.ellipse(u,t,k*.21,k*.48,'#ffb420')}
    continue;
   }
   if(z<27&&(n+side)%3!==1)plant(v,side*3.87,-.05,z,.96+rand()*.52,rand,n%4===1);
   v.block(x,-.012,z,.62,.03+height,seg-.005,n%3===0?stone:dark);
   v.block(x,height-.13,z,.67,.12,seg-.055,n%4===3?brass:sand);
   v.block(x,height,z,.72,.11,seg-.04,n%3===0?moss:stone);
   if(z<(v.lite?14:24)&&n%2===0){v.block(x,height+.105,z-.65,.65,.052,.52,moss);plant(v,x+side*.07,height+.17,z-.71,.43,rand)}
   if(n%3===0){
    v.block(x,-.08,z,.93,.28,.99,dark);v.block(x,.19,z,.79,.69,.83,stone);v.block(x,.83,z,.93,.16,.99,dark);
    v.block(x,.97,z,.9,.1,.97,brass);v.block(x,1.07,z,1,.15,1.04,stone);
    diamond(v,x,.51,z-.43,.29,'#2c463a','#ffd352');
    if(n%6===0)brazier(v,x,1.22,z,g.elapsed);else if(z<29)plant(v,x,1.22,z,.65,rand,true);
   }
  }
 }
 c.globalAlpha=1;
}
