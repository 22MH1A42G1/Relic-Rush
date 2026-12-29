import {lowGraphics} from './graphics.js';
import {clamp} from './run.js';
const {sin,cos,max,min,sqrt}=Math;
export function rng(seed){
 let n=(seed*13199+404021)>>>0;
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
}
function pathTexture(){
 const w=768,h=2304,rand=rng(211),image=document.createElement('canvas');
 image.width=w;image.height=h;
 const c=image.getContext('2d',{alpha:false});
 function poly(points,col){
  c.fillStyle=col;c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill();
 }
 c.fillStyle='#573e2b';c.fillRect(0,0,w,h);
 const palette=['#c79b6c','#c09b72','#d5ae7c','#e4be8a','#c29b73','#d0a678','#cdab83','#ddba8b','#c5a27a'];
 for(let row=0;row<12;row++)for(let col=0;col<3;col++){
  const x=col*256,y=row*192,base=palette[Math.floor(rand()*palette.length)],corner=9+rand()*13;
  poly([x+corner,y+2,x+240,y+2,x+254,y+11,x+254,y+180,x+242,y+191,x+14,y+191,x+2,y+179,x+2,y+14],'#886241');
  poly([x+corner,y+2,x+240,y+2,x+254,y+11,x+254,y+177,x+242,y+187,x+14,y+187,x+2,y+176,x+2,y+14],'#ffe3a4');
  poly([x+corner,y+6,x+240,y+5,x+249,y+13,x+249,y+176,x+238,y+185,x+14,y+185,x+5,y+174,x+6,y+14],base);
  poly([x+12,y+185,x+5,y+174,x+6,y+14,x+3+corner,y+7,x+42,y+7,x+9+corner,y+11,x+11,y+19,x+9,y+170],'#a3734f72');
  const glaze=c.createLinearGradient(x+16,y+180,x+160,y-12);
  glaze.addColorStop(0,'#5b3c2c24');glaze.addColorStop(.65,'#fff1bb10');glaze.addColorStop(1,'#fff1bd54');
  c.fillStyle=glaze;c.fillRect(x+7,y+9,240,168);
  for(let k=0;k<64;k++){
   const a=x+9+rand()*225,b=y+9+rand()*166,s=rand()*(k<26?3:12);
   poly([a-s,b,a,b-s*.6,a+s*1.4,b-s*.2,a+s*.4,b+s*.45,a-s*.7,b+s*.32],rand()>.56?'#62412716':'#ffeeb81c');
  }
  if(rand()<.68){
   const a=x+rand()*195+23;
   poly([a-4,y+5,a+11,y+5,a+4,y+12,a+rand()*8+17,y+30,a+12,y+47,a+17,y+72,a+9,y+49,a+13,y+30,a-1,y+13],'#6a4c3494');
  }
 }
 for(const x of [256,512]){
  c.fillStyle='#78532d';c.fillRect(x-7,0,14,h);
  c.fillStyle='#e7b957';c.fillRect(x-5,0,9,h);
  c.fillStyle='#ffe49b';c.fillRect(x-1,0,3,h);
  for(let y=96;y<h;y+=192){
   poly([x-14,y,x,y-23,x+14,y,x,y+23],'#82512d');
   poly([x-10,y,x,y-17,x+10,y,x,y+17],'#ffdc78');
   poly([x-5,y,x,y-9,x+5,y,x,y+9],'#b06c2e');
  }
 }
 for(let j=0;j<34;j++){
  const x=rand()*w,y=rand()*h,r=70+rand()*200,light=c.createRadialGradient(x,y,r*.08,x,y,r);
  light.addColorStop(0,j%3===0?'#ffe8a064':'#593d251e');light.addColorStop(1,'rgba(150,100,42,0)');
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
 }
 const sides=c.createLinearGradient(0,0,w,0);
 for(const [t,col] of [[0,'#1e3426ba'],[.08,'#3c371947'],[.28,'#5c3b2130'],[.63,'#ffc75815'],[.88,'#55361613'],[1,'#3c351b9e']])sides.addColorStop(t,col);
 c.fillStyle=sides;c.fillRect(0,0,w,h);
 for(let j=0;j<1100;j++){
  const x=rand()**3*70,y=rand()*h,s=rand()*7;
  c.fillStyle=['#4d6227','#85972c','#95aa38','#434f24','#839336'][j%5];c.fillRect(j%2?x:w-x,y,s,s*.82);
 }
 return image;
}
export class View{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:true});this.image=pathTexture();
  this.reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  this.budget=1150000;this.lite=false;this.adaptiveLow=false;this.samples=[];this.resize();
 }
 adapt(ms){
  if(this.lite||ms<1||ms>480)return;
  this.samples.push(ms);if(this.samples.length<20)return;
  this.samples.sort((a,b)=>a-b);
  if(this.samples[10]>42){this.adaptiveLow=true;this.resize()}
  this.samples.length=0;
 }
 resize(){
  this.lite=lowGraphics()||this.adaptiveLow;
  this.budget=lowGraphics()?395000:this.adaptiveLow?540000:1150000;
  const ratio=min(devicePixelRatio||1,2,sqrt(this.budget/(innerWidth*innerHeight)));
  this.w=this.canvas.width=Math.round(innerWidth*ratio);this.h=this.canvas.height=Math.round(innerHeight*ratio);
  this.ctx.lineJoin='round';this.ctx.lineCap='round';this.vertical=clamp((1.23-this.w/this.h)/.8,0,1);
 }
 camera(g){
  const t=this.vertical;
  this.d=6.38+.2*t;this.x=g.x*(.35+.34*t);this.y=4.03+.65*t+g.y*.27;
  this.f=this.h*(1-.245*t-(this.reduce?0:.035*(g.speed-10)/11));
  const tilt=.215+.008*t+g.y*.008;
  this.cs=cos(tilt);this.sn=sin(tilt);this.cx=this.w/2;this.cy=this.h/2;
  this.p1=g.distance*.048+.36;this.p2=g.distance*.081+2.5;this.s1=sin(this.p1);this.s2=sin(this.p2);
  this.slope=cos(this.p1)*.209+cos(this.p2)*.095;
 }
 bend(z){return (sin(this.p1+z*.048)-this.s1)*4.35+(sin(this.p2+z*.081)-this.s2)*1.17-z*this.slope}
 project(x,y,z){
  const u=z+this.d,v=this.y-y,k=this.f/max(.16,u*this.cs+v*this.sn);
  return [this.cx+(x-this.x+this.bend(z))*k,this.cy+(v*this.cs-u*this.sn)*k,k];
 }
 groundZ(pixelY){const t=(pixelY-this.cy)/this.f;return this.y*(this.cs-t*this.sn)/(this.sn+t*this.cs)-this.d}
 path(points,fill,stroke,lineWidth=1){
  const c=this.ctx;c.beginPath();c.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
  c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke()}
 }
 poly(points,color,stroke,width){this.path(points.map(p=>this.project(p[0],p[1],p[2])),color,stroke,width)}
 ellipse(x,y,rx,ry,color,angle=0){
  if(rx<.07||ry<.07)return;
  const c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
 }
 glow(x,y,r,color,border='#ffa51400'){
  if(r<1)return;
  const c=this.ctx,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,border);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 groundShadow(x,z,r,depth,alpha=.42){
  const [a,b,k]=this.project(x,.015,z),c=this.ctx;
  c.save();c.translate(a,b);c.scale(k*r,k*depth*min(.8,this.y/max(.1,z+this.d)));
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(25,13,6,'+alpha+')');g.addColorStop(.56,'rgba(33,21,10,'+alpha*.78+')');g.addColorStop(1,'#26180c00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 block(x,y,z,w,h,depth,p){
  const l=x-w/2,r=x+w/2,near=z-depth/2,far=z+depth/2,top=y+h;
  const a=this.project(l,y,near),b=this.project(r,y,near),c=this.project(r,top,near),d=this.project(l,top,near);
  if(this.x<l+this.bend(near))this.path([a,d,this.project(l,top,far),this.project(l,y,far)],p[1]);
  else if(this.x>r+this.bend(near))this.path([b,c,this.project(r,top,far),this.project(r,y,far)],p[3]||p[1]);
  if(this.y>top)this.path([d,c,this.project(r,top,far),this.project(l,top,far)],p[2]);
  if(this.y<y)this.path([a,b,this.project(r,y,far),this.project(l,y,far)],p[1]);
  this.path([a,b,c,d],p[0]);
 }
 bridge(distance){
  const {ctx,image,w,h}=this,span=19.2,width=3.12;
  const top=Math.floor(this.project(0,0,79)[1]),thickness=max(1,Math.round(h/(this.lite?220:440)));
  for(let i=top;i<h;i+=thickness){
   const z=this.groundZ(i),z2=this.groundZ(i+thickness);
   const [x,,k]=this.project(0,0,z),srcY=(((span-(distance+z)%span)%span+span)%span)/span*image.height;
   const srcH=min(image.height-srcY,max(1,(z-z2)*image.height/span));
   if(srcH>0)ctx.drawImage(image,0,srcY,image.width,srcH,x-width*k,i,width*k*2,thickness+.75);
  }
  const fade=ctx.createLinearGradient(0,top,0,this.project(0,0,14)[1]);
  fade.addColorStop(0,'#b2dec1fa');fade.addColorStop(.25,'#ffeeb16e');fade.addColorStop(1,'#ffe29900');
  const points=[];
  for(let z=80;z>=13;z-=1)points.push([-width,0,z]);
  for(let z=13;z<=80;z+=1)points.push([width,0,z]);
  this.poly(points,fade);
  const shade=ctx.createLinearGradient(0,h*.78,0,h);
  shade.addColorStop(0,'#2f180f00');shade.addColorStop(1,'#2519113d');ctx.fillStyle=shade;ctx.fillRect(0,h*.78,w,h*.22);
 }
}
export const stone=['#657364','#3a5249','#bec386','#909773'],brass=['#de8a18','#85400b','#ffec80','#ffbb26'],
 dark=['#304b42','#192f28','#6b8876','#4e6a59'],sand=['#a7865e','#635945','#fdd697','#b9a46d'],
 moss=['#759737','#315328','#b3c943','#97ae31'],wood=['#8b4525','#402b1b','#e68c35','#ae5a2c'];
export function diamond(v,x,y,z,r,color,inner){
 v.poly([[x-r,y,z],[x,y+r,z],[x+r,y,z],[x,y-r,z]],color);
 if(inner)v.poly([[x-r*.58,y,z],[x,y+r*.6,z],[x+r*.58,y,z],[x,y-r*.6,z]],inner);
}
