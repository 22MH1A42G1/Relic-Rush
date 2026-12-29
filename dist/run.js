export const laneWidth=2.04,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const lanes=[-1,0,1];
export function newRun(random=Math.random){
  const g={random,distance:0,speed:10,elapsed:0,stride:0,lane:0,x:0,lean:0,y:0,vy:0,slide:0,duck:0,shield:false,wings:0,slow:0,timeScale:1,airJump:false,flip:0,coins:0,items:[],rows:[],events:[],crash:null,safeLane:0,rowId:0,next:41,milestone:100,bufferedJump:0};
  for(let i=0;i<6;i++)coin(g,5+i*2.4,0,i===3?1.05:.97,i===3?'boots':'coin');
  populate(g);return g;
}
function coin(g,d,lane,y=.97,type='coin'){g.items.push({type,d,x:lane*laneWidth,y,taken:false});}
function populate(g){
  while(g.next<g.distance+100){
    const i=g.rowId++,d=g.next,rand=g.random,difficulty=Math.min(1,d/900);
    let kind='idol',safe=g.safeLane,blocked=[];
    if(i===0){safe=-1;blocked=[0];}
    else if(i===1)kind='log';
    else if(i===2)kind='gate';
    else if(i===3){safe=0;blocked=[-1,1];}
    else{
      const choice=rand();
      if(i===4||choice<.135)kind='gap';
      else if(choice<.31)kind='log';
      else if(choice<.54)kind='gate';
      else{
        const choices=lanes.filter(v=>v!==g.safeLane&&(Math.abs(v-g.safeLane)===1||(d>350&&rand()<.32)));
        safe=choices[Math.floor(rand()*choices.length)];
        blocked=rand()<(.52+difficulty*.45)?lanes.filter(v=>v!==safe):[g.safeLane];
      }
    }
    g.rows.push({kind,d,safe,blocked,id:i,passed:false,broken:false});
    const step=i===0?2.28:2.12,length=i===0?7:4;
    for(let a=-length;a<=2;a++){
      const pos=d+a*step;let y=.97;
      if(kind==='log'||kind==='gap')y+=1.55*Math.max(0,1-Math.pow(a/2.55,2));
      if(kind==='gate'&&Math.abs(a)<=1)y=.49;
      if((i===0&&a===-3)||(i%7===3&&a===-3))coin(g,pos,safe,1.18,'shield');
      else if(i%7===5&&a===-4)coin(g,pos,safe,1.1,'boots');
      else coin(g,pos,safe,y);
    }
    g.safeLane=safe;
    g.next+=i<3?29:Math.max(24,28-7*difficulty+rand()*7,Math.min(21,10+d*.014)*1.24);
  }
}
export function action(g,cmd){
  if(g.crash)return;
  if(cmd==='left'||cmd==='right'){
    const old=g.lane;
    g.lane=clamp(g.lane+(cmd==='left'?-1:1),-1,1);
    if(old!==g.lane)g.events.push('move');
  }else if(cmd==='jump'){
    if(g.y<=.001&&g.vy<=0){g.airJump=false;g.vy=9.35;g.slide=0;g.bufferedJump=0;g.events.push('jump');}
    else if(g.wings>0&&!g.airJump&&g.y>.01){
      g.airJump=true;g.flip=.6;g.vy=8.35;g.slide=0;g.bufferedJump=0;g.events.push('flip');
    }else if(g.vy< -6.4)g.bufferedJump=.16;
  }else if(cmd==='slide'){
    if(g.y>0)g.vy=-16;
    if(!g.slide)g.events.push('slide');
    g.slide=.91;g.bufferedJump=0;g.flip=0;
  }
}
function simulate(g,real){
  // Timers use active play time. Only movement in the world slows down.
  g.slow=Math.max(0,g.slow-real);g.wings=Math.max(0,g.wings-real);
  const mix=clamp(Math.min((5-g.slow)/.28,g.slow/.72),0,1);
  g.timeScale=1-.4*mix*mix*(3-2*mix);
  const dt=real*g.timeScale;
  g.flip=Math.max(0,g.flip-dt);
  g.elapsed+=dt;
  g.speed=Math.min(21,10+g.distance*.014);g.distance+=dt*g.speed;
  g.stride+=dt*(12.8+g.speed*.25);
  const dx=clamp(g.lane*laneWidth-g.x,-real*12.25,real*12.25);
  g.x+=dx;g.lean+=(dx/real/12.25-g.lean)*Math.min(real*15,1);
  g.slide=Math.max(0,g.slide-dt);
  g.duck=clamp(g.duck+dt*(g.slide>.115&&g.y<=.04?11:-10),0,1);
  g.bufferedJump=Math.max(0,g.bufferedJump-dt);
  if(g.y>0||g.vy>0){
    g.y+=g.vy*dt-10.5*dt*dt;g.vy-=21*dt;
    if(g.y<=0){g.y=0;g.vy=0;g.flip=0;g.airJump=false;g.events.push('land');if(g.bufferedJump)action(g,'jump');}
  }
  for(const item of g.items){
    if(item.d-g.distance>1)break;
    if(item.taken||Math.abs(item.d-g.distance)>.73)continue;
    if(Math.abs(g.x-item.x)<.9&&item.y>g.y-.34&&item.y<g.y+2.06){
      item.taken=true;
      if(item.type==='shield'){g.shield=true;g.slow=5;}else if(item.type==='boots')g.wings=8;else g.coins++;
      g.events.push(item.type);
    }
  }
  for(const row of g.rows){
    if(row.passed)continue;
    const dz=row.d-g.distance;
    if(dz>.69)break;
    const collides=row.kind==='gap'?g.y<.29:row.kind==='log'?g.y<.69:row.kind==='gate'?!(g.slide>0&&g.y<.16):!(g.airJump&&g.y>2.43)&&row.blocked.some(lane=>Math.abs(g.x-lane*laneWidth)<1.005);
    if(collides&&dz>-.34){
      if(g.shield){g.shield=false;row.broken=row.passed=true;g.events.push('smash');}
      else{g.crash=row.kind;g.events.push('crash');return;}
    }
    if(dz<=-.34)row.passed=true;
  }
  if(g.distance>=g.milestone){g.milestone+=100;g.events.push('milestone');}
}
export function advance(g,seconds){
  const parts=Math.ceil(seconds*120);
  for(let i=0;i<parts&&!g.crash;i++)simulate(g,seconds/parts);
  while(g.items[0]?.d<g.distance-5)g.items.shift();
  while(g.rows[0]?.d<g.distance-6)g.rows.shift();
  populate(g);
}
export function hint(g){
  const row=g.rows.find(r=>!r.passed);
  if(!row||row.id>4)return null;
  const time=(row.d-g.distance)/g.speed;
  if(row.kind==='idol'&&!g.airJump&&time<1.85&&row.blocked.includes(g.lane))return row.safe<g.lane?'left':'right';
  if(time<.8&&row.kind!=='idol'&&!(g.slide>0||g.y>0))return row.kind==='gate'?'slide':'jump';
  return null;
}
export function swipe(dx,dy,width){
  if(Math.max(Math.abs(dx),Math.abs(dy))<Math.min(32,width*.064))return null;
  return Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'jump':'slide';
}
