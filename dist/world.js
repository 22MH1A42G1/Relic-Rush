import {lighting,fissure} from './route.js';
import {wingedBoot} from './power-art.js';
import {pursuit} from "./panther.js";
import {View,stone,brass,dark,wood,diamond,moss,sand} from './view.js';
import {laneWidth,clamp} from './run.js';
import {environment} from './ruins.js';
import {runner} from './runner.js';
const {cos,sin,PI,abs}=Math;
const ochre=['#b43b13','#672013','#ff7031','#f24a19'],idolFront=['#506559','#233c33','#92aa80','#819375'];
function drawIdol(v,x,z){
 v.groundShadow(x,z,1.4,1.45,.6);
 v.block(x,0,z,1.77,.23,1.46,dark);v.block(x,.23,z,1.7,.12,1.37,brass);
 v.block(x,.34,z,1.61,1.82,1.19,idolFront);v.block(x,2.08,z,1.78,.22,1.4,dark);
 v.block(x,2.30,z,1.66,.12,1.33,moss);v.block(x,1.78,z-.21,1.78,.19,1.29,brass);
 v.block(x,1.22,z-.568,1.34,.48,.29,dark);
 const zz=z-.78;
 for(const s of [-1,1]){
  const pt=(a,b)=>[x+s*a,b,zz-.045];
  v.poly([pt(.17,1.36),pt(.54,1.5),pt(.6,1.41),pt(.48,1.285),pt(.23,1.285)],'#55fff4');
  v.poly([pt(.13,1.4),pt(.72,1.61),pt(.72,1.78),pt(.11,1.64)],'#9cab80');
  v.poly([pt(.13,1.4),pt(.72,1.61),pt(.72,1.55),pt(.14,1.33)],'#24392f');
  v.block(x+s*.687,1.03,z-.56,.16,.42,.36,brass);v.block(x+s*.515,.56,z-.601,.12,.37,.17,sand);
  v.poly([pt(.47,.55),pt(.57,.55),pt(.52,.42)],'#fdf0cf');
  if(z<27){const [a,b,k]=v.project(...pt(.36,1.41));v.glow(a,b,k*.39,'#0bffe481','#17efd400')}
 }
 v.block(x,.52,z-.55,.85,.45,.23,dark);v.block(x,.875,z-.64,.93,.22,.32,stone);
 v.block(x,1.07,z-.71,.285,.39,.41,stone);v.block(x,1,z-.807,.36,.2,.3,brass);
 diamond(v,x,1.997,zz-.19,.335,'#795022');diamond(v,x,2.015,zz-.2,.29,'#ffe772','#007a6c');diamond(v,x,2.015,zz-.23,.118,'#38fff2');
}
function chevron(v,x,y,z,dir,size){
 const p=(u,w)=>[x+u*size,y+w*size*dir,z];
 v.poly([p(-.47,-.05),p(0,.23),p(.47,-.05),p(.47,-.28),p(0,-.027),p(-.47,-.28)],'#fff0a0');
}
function log(v,z){
 v.groundShadow(0,z,4.8,1.14,.62);
 for(let j=0;j<8;j++){
  const pt=(x,i)=>[x,.44+.41*sin(-PI*.5+i*PI/8),z-.41*cos(-PI*.5+i*PI/8)];
  v.poly([pt(-3.2,j),pt(3.2,j),pt(3.2,j+1),pt(-3.2,j+1)],['#50250c','#54290f','#803710','#a44318','#bc5613','#da6928','#dc7f3a','#ffb343'][j]);
 }
 for(const x of [-2.88,-1.01,1.01,2.88]){v.block(x,.045,z,.24,.795,.825,wood);v.block(x,.067,z,.12,.806,.85,brass)}
 for(const x of [-laneWidth,0,laneWidth]){
  v.block(x,.14,z-.35,.96,.645,.155,brass);v.block(x,.177,z-.44,.868,.573,.053,ochre);chevron(v,x,.49,z-.475,1,.77);
 }
}
function gate(v,z){
 v.groundShadow(0,z,4.6,1.33,.61);
 for(const s of [-1,1]){
  v.block(s*3.17,0,z,.44,3.49,.81,dark);v.block(s*3.17,1,z,.59,.24,.88,brass);v.block(s*3.17,0,z,.69,.47,1.05,stone);
 }
 v.block(0,1.14,z,6.53,1.92,.89,dark);v.block(0,1.2,z,6.35,1.68,.99,wood);
 v.block(0,1.15,z,6.58,.18,1.01,ochre);v.block(0,1.3,z,6.51,.09,1.03,brass);
 v.block(0,2.82,z,6.82,.22,1.14,brass);v.block(0,3.02,z,6.97,.29,1.23,stone);v.block(0,3.28,z,7,.12,1.27,moss);
 for(const x of [-3.1,-1.03,1.03,3.1]){v.block(x,1.41,z-.495,.2,1.39,.11,brass);diamond(v,x,2.11,z-.57,.25,'#f4b136','#066a64')}
 for(const x of [-laneWidth,0,laneWidth]){
  const p=(dx,y)=>[x+dx,y,z-.576];
  v.poly([p(-.69,2.82),p(-.69,1.79),p(0,1.32),p(.69,1.79),p(.69,2.82)],'#f7ad32');
  v.poly([p(-.61,2.82),p(-.61,1.83),p(0,1.425),p(.61,1.83),p(.61,2.82)],'#bd2a18');
  chevron(v,x,2.31,z-.58,-1,1.03);chevron(v,x,1.94,z-.58,-1,1.03);
 }
}
function coin(v,item,z,t){
 const [x,y,k]=v.project(item.x,item.y+.061*sin(t*4+item.d*.43),z),turn=t*3.45-item.d*.25;
 const r=k*.292,w=r*(.32+.68*abs(cos(turn))),shadow=r*(.18*sin(turn));
 if(z<27)v.groundShadow(item.x,z,.33,.24,.32);
 if(z<34)v.glow(x,y,r*1.82,'#fff223e8');
 v.ellipse(x+shadow,y+r*.045,w*1.015,r*1.04,'#9e4307');v.ellipse(x,y,w,r,'#fff177');
 v.ellipse(x,y,w*.915,r*.926,'#ffc400');v.ellipse(x,y,w*.75,r*.766,'#c86800');
 v.ellipse(x,y+r*.04,w*.652,r*.68,'#ffac05');
 if(r>5){
  const vertices=[];
  for(let j=0;j<20;j++){const phi=j*PI/10,f=j%2?.36:.637;vertices.push([x+w*f*cos(phi),y+r*f*sin(phi)])}
  v.path(vertices,'#fff375');v.ellipse(x,y,w*.25,r*.25,'#ffd11f');v.ellipse(x+w*.43,y-r*.68,w*.13,r*.14,'#fffedd');
 }
}
function powerup(v,item,z,t){
 const y=item.y+.13*sin(t*5),[x0,y0,k]=v.project(item.x,y,z);v.glow(x0,y0,k*.89,'#8cfff7','#29dec100');
 const ring=[[-1,0],[0,-1],[1,0],[0,1]].map(([a,b])=>[item.x+.46*(a*cos(t)+b*sin(t)),y,z+.46*(a*sin(t)-b*cos(t))]);
 for(let j=0;j<4;j++){
  const a=ring[j],b=ring[(j+1)%4];if((a[2]+b[2])/2>z)continue;
  v.poly([a,b,[item.x,y+.61,z]],j%2?'#43f9ed':'#e3fffb','#eafffa',1);v.poly([a,b,[item.x,y-.67,z]],j%2?'#08867e':'#05cdcd','#6ffff9',1);
 }
}
export class World extends View{
 constructor(el){super(el);this.particles=[];this.rewards=[]}
 reward(g){
  if(this.rewards.length>=4)this.rewards.shift();
  this.rewards.push({age:0,side:g.x>0?-1:1});
 }
 drawRewards(g,dt){
  const c=this.ctx;
  const [a,b,k]=this.project(g.x,g.y+1.6,.028);
  const size=clamp(this.h*.035,17,42);
  c.save();c.textAlign='center';c.textBaseline='middle';c.font=size+'px Lilita, sans-serif';c.lineJoin='round';
  for(const pop of this.rewards){
   pop.age+=dt;const f=pop.age/.39;if(f>=1)continue;
   const x=clamp(a+pop.side*(k*.69+size*.45),size,this.w-size),y=b-size*(.25+(this.reduce?0:f*2.32));
   c.globalAlpha=1-Math.max(0,(f-.58)/.42);
   c.lineWidth=size*.19;c.strokeStyle='#753408';c.strokeText('+1',x,y);
   c.fillStyle='#fff68b';c.fillText('+1',x,y);
   if(!this.reduce)for(let i=0;i<3;i++){
     const ang=i*2.09-.65,r=(1+f*.45)*size,px=x+r*cos(ang),py=y+r*sin(ang)*.7,w=(1-f)*size*.30;
     this.path([[px-w,py],[px-.18*w,py-.2*w],[px,py-1.2*w],[px+w*.19,py-.2*w],[px+w,py],[px+w*.18,py+w*.16],[px,py+1.2*w],[px-.2*w,py+.2*w]],i===1?'#fff':'#ffd527','#c57912',.65);
   }
  }
  c.restore();this.rewards=this.rewards.filter(p=>p.age<.39);
 }
 burst(g,type){
  if(this.reduce)return;
  const dust=type==='land',count=type==='smash'?24:7;
  for(let i=0;i<count;i++){
   const phi=i/count*2*PI;
   this.particles.push({x:g.x+cos(phi)*.21,y:g.y+(dust?.09:1.07),z:g.distance,dx:cos(phi)*(dust?2.1:3.8),dy:sin(phi)*(dust?.1:2.7)+1.46,life:0,color:dust?'#ebc388':type==='coin'?'#ffed5d':type==='boots'||type==='flip'?'#edbaff':'#50ffeb'});
  }
 }
 draw(g,dt=0){
  this.camera(g);const ctx=this.ctx;ctx.clearRect(0,0,this.w,this.h);environment(this,g);lighting(this,g);
  let i=g.items.length-1,j=g.rows.length-1;
  while(i>=0||j>=0){
   const pick=g.items[i],row=g.rows[j],drawPick=pick&&(!row||pick.d>row.d);
   if(drawPick)i--;else j--;
   const obj=drawPick?pick:row,z=obj.d-g.distance;
   if(z>60||z< -1.4||obj.taken||obj.broken)continue;
   ctx.globalAlpha=clamp((59-z)/23,0,1)*clamp((z+1.4)/1.7,.03,1);
   if(drawPick){if(pick.type==='coin')coin(this,pick,z,g.elapsed);else if(pick.type==='boots')wingedBoot(this,pick,z,g.elapsed);else powerup(this,pick,z,g.elapsed)}
   else if(row.kind==='gap')fissure(this,z,g.elapsed);
   else if(row.kind==='log')log(this,z);
   else if(row.kind==='gate')gate(this,z);
   else for(const l of row.blocked)drawIdol(this,l*laneWidth,z);
  }
  ctx.globalAlpha=1;runner(this,g);pursuit(this,g);
  for(const p of this.particles){
   p.life+=dt;const u=p.life;if(u>.42)continue;
   const [a,b,k]=this.project(p.x+p.dx*u,p.y+u*p.dy-u*u*3.2,(p.z-g.distance)*.16);
   const s=k*(.43-u)*.097;ctx.globalAlpha=1-u/.43;
   this.path([[a,b-s*1.65],[a+s*.81,b],[a,b+s*1.65],[a-s*.81,b]],p.color);
  }
  this.particles=this.particles.filter(p=>p.life<.42);ctx.globalAlpha=1;
  if(this.rewards.length)this.drawRewards(g,dt);
 }
}
