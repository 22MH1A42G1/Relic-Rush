// Each stretch keeps the same controls, but changes the light and the terrain.
export const regions=['Sunvault','Firefly Grove','Ember Gorge'];
export const regionAt=metres=>Math.floor(metres/200)%regions.length;
export function lighting(v,g){
 const d=g.distance,index=regionAt(d);
 const previous=(index+2)%3,f=Math.min(1,(d%200)/20);
 const c=v.ctx;
 const paint=(i,opacity)=>{
  if(i===0||opacity<=.001)return;
  c.save();c.globalAlpha=opacity;
  c.fillStyle=i===1?'#102d6799':'#922b1361';c.fillRect(0,0,v.w,v.h);
  if(i===1){
   const x=v.w*.69,y=v.h*.19,r=v.h*.044;
   v.glow(x,y,r*2.26,'#b9fdf999','#5ce3ff00');v.ellipse(x,y,r,r,'#ddfff7');
  }
  const n=v.lite?12:26;
  for(let j=0;j<n;j++){
   const t=v.reduce?0:g.elapsed;
   const x=((j*.618+.022*Math.sin(j+t)+1)%1)*v.w;
   const y=(.12+((j*.279+(i===1?.04*Math.sin(t*.72+j):1-(t*.1%1))+1)%1)*.56)*v.h;
   const r=v.h*(.0016+.00075*Math.cos(j+3*t));
   v.ellipse(x,y,r,r*(i===1?1:2.1),i===1?'#eeff90':'#ffb743');
  }
  c.restore();
 };
 if(d>=200){paint(previous,1-f);paint(index,f)}
}
export function fissure(v,z,t){
 const width=3.02,a=z+.81,b=z-.83;
 v.poly([[-width,.015,a],[width,.015,a],[width,.015,b],[-width,.015,b]],'#1f1823');
 for(let i=0;i<14;i++){
  const x=-width+.43*i,p=.19*Math.sin(t*4+i);
  v.poly([[x,0,a],[x+.44,0,a],[x+.4,0,z+.26+p],[x+.06,0,z+.26-p]],i%2?'#67362a':'#9e4932');
  v.poly([[x,0,z-.57],[x+.44,0,z-.57],[x+.215,.125,z+.06+p]],i%2?'#ff6327':'#ffa327');
 }
 for(const edge of [a,b])v.block(0,0,edge,6.05,.085,.16,['#8e3f16','#431908','#ffc24f']);
 for(const x of [-2.04,0,2.04]){
  const pt=(u,w)=>[x+u,.055,b+w];
  v.poly([pt(-.39,-.59),pt(0,-.16),pt(.39,-.59),pt(.39,-.83),pt(0,-.41),pt(-.39,-.83)],'#fff0a4','#80320a',1.7);
 }
}
