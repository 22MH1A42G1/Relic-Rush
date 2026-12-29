const {sin,cos,PI,sqrt,hypot,max,min,abs}=Math;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>mul(a,1/max(.00001,hypot(...a)));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>add(a,mul(diff(b,a),t));
const pants=[99,67,44],leather=[130,59,28],boot=[95,47,28],gold=[250,166,30],shirt=[10,133,134],dark=[49,29,26],skin=[221,128,66],scarf=[215,20,26],hair=[51,32,30],sole=[48,29,22],shine=[255,219,70];
const shades=new Map();
function shaded(rgb,n){
 const sun=max(0,.72*n[0]+.65*n[1]+.25*n[2]),fill=max(0,-.51*n[0]+.23*n[1]-.83*n[2]);
 const int=Math.round(30*(.46+.95*sun+.5*fill)),id=(rgb[0]*65536+rgb[1]*256+rgb[2])*100+int;
 if(!shades.has(id)){
  const b=int/30;
  shades.set(id,'rgb('+min(255,Math.floor(rgb[0]*b+max(0,b-1)*59))+','+min(255,Math.floor(rgb[1]*b+max(0,b-1)*40))+','+min(255,Math.floor(rgb[2]*b+5))+')');
 }
 return shades.get(id);
}
class Model{
 constructor(v){this.v=v;this.faces=[];this.eye=[v.x,v.y,-v.d]}
 face(points,rgb,radial=null,bias=0){
  if(this.flip){
   points=points.map(this.flip);
   if(radial)radial=this.direction(radial);
  }
  const a=points[0];let n=unit(cross(diff(points[1],a),diff(points[2],a)));
  if(radial&&dot(n,radial)<0)n=mul(n,-1);
  if(dot(n,diff(this.eye,a))<=0&&radial)return;
  let depth=0;for(const p of points)depth+=p[2]*this.v.cs-p[1]*this.v.sn;
  const fill=typeof rgb==='string'?rgb:shaded(rgb,n);
  this.faces.push({points,fill,depth:depth/points.length+bias});
 }
 tube(a,b,profile,color,ratio=1,count=9,bias=0,axis=[1,0,0]){
  if(this.v.lite)count=max(5,Math.round(count*.73));
  const up=unit(diff(b,a));if(abs(dot(up,axis))>.98)axis=[0,0,1];
  const front=unit(cross(axis,up)),right=unit(cross(up,front)),basis=[];
  for(let j=0;j<count;j++){
   const t=(j+.5)*2*PI/count;
   basis.push(add(mul(right,sin(t)),mul(front,-cos(t)*ratio)));
  }
  let last=null;
  for(let k=0;k<profile.length;k++){
   const [pos,r]=profile[k],center=lerp(a,b,pos),ring=basis.map(radial=>add(center,mul(radial,r)));
   if(k===0)this.face(ring,color,mul(up,-1),bias);
   if(last)for(let i=0;i<count;i++){
    const j=(i+1)%count;this.face([last[i],last[j],ring[j],ring[i]],color,add(basis[i],basis[j]),bias);
   }
   last=ring;
  }
  this.face(last,color,up,bias);
 }
 limb(a,b,r,s,c,ratio=1,n=8,bias=0){this.tube(a,b,[[-.05,r*.68],[.1,r],[.84,s],[1.05,s*.66]],c,ratio,n,bias)}
 box(pos,u,v,w,color,bias=0){
  const axes=[u,v,w];
  for(let i=0;i<3;i++){
   const front=axes[i],a=axes[(i+1)%3],b=axes[(i+2)%3],sign=dot(front,diff(this.eye,pos))>0?1:-1;
   const fc=add(pos,mul(front,sign));
   this.face([add(add(fc,a),b),add(diff(fc,a),b),diff(diff(fc,a),b),diff(add(fc,a),b)],color,mul(front,sign),bias);
  }
 }
 render(){this.faces.sort((a,b)=>b.depth-a.depth);for(const f of this.faces)this.v.poly(f.points,f.fill,f.fill,.64)}
}
export function runner(v,g){
 const scout=g.avatar==='mira',guard=g.avatar==='onyx';
 const shirt=scout?[97,55,179]:guard?[27,48,61]:[10,133,134];
 const leather=scout?[72,38,113]:guard?[30,45,63]:[130,59,28];
 const pants=scout?[47,33,85]:guard?[20,39,50]:[99,67,44];
 const boot=scout?[71,42,65]:guard?[49,63,68]:[95,47,28];
 const scarf=scout?[235,62,136]:guard?[15,209,178]:[215,20,26];
 const hair=scout?[42,23,46]:guard?[16,29,46]:[51,32,30];
 const skin=guard?[30,38,47]:scout?[181,97,62]:[221,128,66];
 const m=new Model(v),{x,y,lean,duck,stride}=g;
 if(g.flip>0&&!v.reduce){
   const t=1-g.flip/.6,theta=PI*2*(t*t*(3-2*t)),c=cos(theta),s=sin(theta),hip=y+1;
   m.direction=([a,b,d])=>[a,c*b-s*d,s*b+c*d];
   m.flip=([a,b,d])=>[a,hip+c*(b-hip)-s*d,s*(b-hip)+c*d];
 }
 const air=min(1,y*2.6),run=(1-duck)*(1-air),cycle=cos(stride),bounce=.045*cos(stride*2)*run;
 const waist=[x,.928+y+bounce-.66*duck,.05*duck];
 const tilt=.185+duck*(-1.37)+.10*air,twist=cycle*.18*run+lean*.14,angle=-lean*.225-.04*sin(stride)*run;
 const rotate=(u,v,w)=>{
  const rx=u*cos(twist)-w*sin(twist),rz=w*cos(twist)+u*sin(twist),ry=v*cos(tilt)-rz*sin(tilt);
  return [rx*cos(angle)-ry*sin(angle),ry*cos(angle)+rx*sin(angle),rz*cos(tilt)+v*sin(tilt)];
 };
 const local=(a,b,c)=>add(waist,rotate(a,b,c));
 const box=(x,y,z,w,h,d,color,bias=0)=>m.box(local(x,y,z),rotate(w/2,0,0),rotate(0,h/2,0),rotate(0,0,d/2),color,bias);
 const torso=(a,b,profile,color,ratio=1,count=10,bias=0)=>m.tube(local(0,a,0),local(0,b,0),profile,color,ratio,count,bias,rotate(1,0,0));
 v.groundShadow(x-.22,.29,.73,.99,.33-y*.07);v.groundShadow(x,.02,.38,.34,.56-y*.21);
 if(g.shield){const [a,b,k]=v.project(x,waist[1]+.12,0);v.glow(a,b,k*1.4,'#28ffe164','#13cdd800')}
 for(const side of [-1,1]){
  const phase=((stride+(side===1?0:PI))%(2*PI))/(2*PI),lift=phase>.5?sin(PI*(phase-.5)*2):0;
  const hip=local(side*.14,-.02,0);
  let ankle=[x+side*(.147+.05*lift),.137+y+.465*lift,.423*cos(phase*2*PI)-.09];
  ankle=lerp(ankle,add(waist,[side*.18,side<0?-.38:-.69,side<0?.24:-.47]),air);
  ankle=lerp(ankle,add(waist,[side*.18,-.11,side<0?.9:.54]),duck);
  const delta=diff(ankle,hip),height=sqrt(max(.002,.468**2-dot(delta,delta)*.25));
  const knee=add(lerp(hip,ankle,.5),mul(unit([side*.105,delta[2],-delta[1]]),height));
  if(g.wings>0){
   const pos=m.flip?m.flip(ankle):ankle,[px,py,k]=v.project(...pos);
   v.glow(px,py,k*.41,'#ce8effdd','#9450ff00');
   m.limb(lerp(knee,ankle,.52),lerp(knee,ankle,.84),.117,.116,'#b874ff',1,7,-.075);
   for(let j=0;j<3;j++){
    const f=(a,b,d)=>add(ankle,[side*a,b,d]);
    m.face([f(.097,.109+.052*j,-.055),f(.285,.187+.068*j,-.211-.07*j),f(.16,.075+.038*j,-.14),f(.088,.065+.05*j,-.073)],j%2?'#ffde77':'#fff4e7',null,-.17);
   }
  }
  m.limb(hip,knee,.143,.112,pants,1.05,9);
  m.limb(lerp(hip,knee,.88),lerp(knee,ankle,.55),.124,.09,pants);
  m.limb(lerp(knee,ankle,.28),ankle,.118,.094,boot);
  m.limb(lerp(knee,ankle,.29),lerp(knee,ankle,.47),.127,.13,leather);
  m.limb(lerp(knee,ankle,.69),lerp(knee,ankle,.78),.11,.108,dark);
  const pitch=-(lift*1.16+air*(side===1?.87:.42))+.24*duck;
  const foot=(a,b,d)=>add(ankle,[a,b*cos(pitch)+d*sin(pitch),d*cos(pitch)-b*sin(pitch)]);
  m.limb(foot(0,-.02,-.112),foot(0,-.036,.225),.108,.115,boot,.88,9);
  m.box(foot(0,-.112,.057),[.112,0,0],diff(foot(0,.034,0),ankle),diff(foot(0,0,.164),ankle),sole,-.014);
  for(let a=-.064;a<.215;a+=.087)m.box(foot(0,-.15,a),[.086,0,0],diff(foot(0,.008,0),ankle),diff(foot(0,0,.022),ankle),boot,-.015);
  if(air<.05&&duck<.4)v.groundShadow(ankle[0],ankle[2],.165,.33,.49*(1-lift));
  const shoulder=local(side*.281,.526,0),arm=(side*cycle*.93-.59)*run+side*.9*air+duck*.24;
  const elbow=add(shoulder,[side*(.135+.1*air),-.32*cos(arm),.336*sin(arm)]);
  const wrist=add(elbow,[side*.008,-.295*cos(arm+1.4),.304*sin(arm+1.4)]);
  m.limb(shoulder,elbow,.112,.094,skin);
  m.limb(lerp(shoulder,elbow,-.15),lerp(shoulder,elbow,.54),.132,.116,shirt);
  m.limb(lerp(shoulder,elbow,.41),lerp(shoulder,elbow,.49),.122,.122,gold);
  m.limb(elbow,wrist,.096,.066,skin);
  m.limb(lerp(elbow,wrist,.36),wrist,.10,.080,boot);
  m.limb(lerp(elbow,wrist,.43),lerp(elbow,wrist,.53),.103,.104,gold);
  m.limb(lerp(elbow,wrist,.93),lerp(elbow,wrist,1.48),.085,.078,leather);
  m.limb(lerp(elbow,wrist,1.3),lerp(elbow,wrist,1.51),.078,.062,skin);
 }
 torso(-.145,.12,[[0,.21],[.46,.266],[1,.22]],pants,.73);
 torso(.02,.66,[[0,.235],[.18,.226],[.73,.307],[.86,.303],[1,.142]],shirt,.69,11);
 torso(.005,.105,[[0,.249],[.87,.25],[1,.245]],dark,.79);
 box(.237,0,-.026,.115,.174,.21,leather);box(.242,.012,-.144,.106,.049,.036,gold,-.07);
 for(const s of [-1,1])box(.218*s,.41,-.105,.076,.375,.135,leather);
 box(0,.356,-.223,.474,.413,.201,dark,-.015);box(0,.353,-.248,.45,.384,.205,leather,-.024);
 box(0,.449,-.324,.486,.204,.101,boot,-.047);box(0,.453,-.34,.482,.164,.087,leather,-.058);
 box(0,.542,-.303,.45,.027,.146,'#c67132',-.09);
 for(const s of [-1,1]){
  box(.155*s,.29,-.365,.048,.246,.046,boot,-.1);box(.155*s,.283,-.399,.067,.058,.023,gold,-.12);
  box(.155*s,.285,-.411,.039,.026,.015,dark,-.13);
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6,p=(r,b)=>local(r*cos(b),.421+r*sin(b),-.405);
  m.face([p(.05,a-.17),p(.106,a),p(.05,a+.17)],'#ffcf21',null,-.15);
 }
 m.tube(local(0,.421,-.405),local(0,.421,-.445),[[0,.066],[.6,.068],[1,.058]],gold,1,12,-.145);
 m.tube(local(0,.421,-.444),local(0,.421,-.455),[[0,.052],[1,.042]],shine,1,10,-.15);
 torso(.58,.714,[[0,.191],[.24,.26],[.67,.23],[1,.17]],scarf,.92,10,-.055);
 const head=local(0,.891,.02),hp=(a,b,c)=>add(head,[a,b,c]);
 m.tube(hp(0,-.23,0),hp(0,.185,0),[[.01,.12],[.36,.235],[.76,.242],[1,.198]],skin,.98,12);
 for(const s of [-1,1])m.limb(hp(s*.225,-.07,-.012),hp(s*.24,.053,-.019),.052,.048,skin);
 m.tube(hp(0,-.185,-.04),hp(0,.273,0),[[0,.152],[.4,.251],[.69,.274],[.9,.196],[1,.079]],hair,1.08,12,-.031);
 if(guard){
  // Sculpted ear plates and turquoise inlays form the guardian's mask.
  for(const s of [-1,1]){
   m.tube(hp(s*.153,.126,0),hp(s*.287,.396,-.04),[[0,.152],[.32,.121],[1,.012]],hair,.86,6,-.06);
   m.face([hp(s*.278,.367,-.084),hp(s*.256,.106,-.134),hp(s*.106,.162,-.151)],'#ffcd58',null,-.2);
   m.tube(hp(s*.176,-.147,.0),hp(s*.29,.095,-.042),[[0,.077],[.51,.095],[1,.06]],gold,.84,6,-.093);
   m.limb(local(s*.24,.51,.02),local(s*.382,.437,0),.166,.136,gold,1,7,-.1);
   m.limb(local(s*.26,.536,.02),local(s*.369,.483,-.015),.152,.134,shirt,1,7,-.122);
   m.face([hp(0,.049,-.335),hp(s*.186,.151,-.248),hp(s*.207,.098,-.236),hp(0,-.032,-.34)],'#1af1cc',null,-.16);
  }
  m.tube(hp(0,.032,-.293),hp(0,.033,-.37),[[0,.064],[1,.052]],gold,1,6,-.14);
 }else if(scout){
  m.tube(hp(0,0,-.025),hp(0,.097,-.023),[[0,.273],[1,.281]],scarf,1.12,12,-.091);
  m.limb(hp(0,.129,-.169),hp(0,.138,-.332),.148,.117,hair,1,9,-.114);
  m.limb(hp(0,.129,-.318),hp(0,.099,-.414),.096,.097,gold,1,9,-.122);
  let prev=hp(0,.097,-.40);
  for(let i=0;i<8;i++){
    const u=(i+1)/8;
    const cur=hp((i%2?1:-1)*.026+u*(.19+.135*sin(stride*.5+u*2)),.11-.67*u+.04*u*sin(stride+u*2),-.429-.25*u-.067*sin(u*3.14));
    const r=.093-.04*u;
    m.limb(prev,cur,r,r*.93,i===6?gold:i%2?[69,36,63]:hair,1,7,-.145);prev=cur;
  }
 }else for(let k=0;k<12;k++){
  const a=k*PI/6+.15,r=.202,p=hp(r*sin(a),.037+.04*sin(k*3),r*cos(a)),end=hp(.31*sin(a)-.055,.218+.079*sin(k*5.1),.286*cos(a)-.044);
  m.tube(p,end,[[0,.09],[.34,.098],[1,.012]],k%3===2?[64,36,24]:hair,1,5,-.043);
 }
 if(!guard&&!scout)for(let j=0;j<4;j++)m.tube(hp(.065*j-.1,.158,.06),hp(.076*j-.19,.28+.042*sin(j),-.168),[[0,.107],[1,.006]],hair,1,6,-.05);
 m.render();
 if(duck<.77&&!m.flip){
  const start=local(-.06,.665,-.264);
  for(const strand of [1,0]){
   const pts=[],end=[],mid=[];
   for(let i=0;i<=12;i++){
    const t=i/12,timer=g.elapsed*13+strand;
    const p=[start[0]-(.75-strand*.16)*t+.07*sin(t*6+timer)*t-lean*.39*t,start[1]+(.056*sin(t*8-timer)-.087*strand)*t+t*.052-t*t*.096,start[2]-.76*t-.04*sin(t*4+timer)*t];
    pts.push(v.project(...p));end.push(v.project(...add(p,[.026,-.117+.043*t,0])));mid.push(v.project(...add(p,[.01,-.031+.014*t,0])));
   }
   v.path(pts.concat(end.reverse()),guard?(strand?'#007672':'#16d2b1'):scout?(strand?'#9b1757':'#fa498a'):strand?'#a50b16':'#e3131b',guard?'#063b44':scout?'#842465':'#7b1820',.8);v.path(pts.concat(mid.reverse()),guard?'#62f8ee':scout?'#ff9bdc':strand?'#dc1820':'#ff492a');
  }
 }
 if(g.shield){
  const [a,b,k]=v.project(x,waist[1]+.12,0),c=v.ctx;
  c.strokeStyle='#a9fff7bd';c.lineWidth=k*.016;c.beginPath();c.ellipse(a,b,k*.81,k*1.12,0,0,2*PI);c.stroke();
 }
}
