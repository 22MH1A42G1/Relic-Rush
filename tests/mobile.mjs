import {newRun,action,advance,swipe,hint,laneWidth} from '../dist/run.js';
import assert from 'node:assert/strict';
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const finger={left:[-44,4],right:[52,9],jump:[2,-46],slide:[3,49]};
for(const width of [320,360,412,600,780,1000]){
  for(const [cmd,delta] of Object.entries(finger))assert.equal(swipe(...delta,width),cmd);
  assert.equal(swipe(5,-5,width),null);
}
const plain=newRun();advance(plain,4.2);assert.equal(plain.crash,'idol');
const protection=newRun();protection.shield=true;advance(protection,4.2);assert(!protection.crash&&!protection.shield);assert(protection.events.includes('smash'));
for(const kind of ['log','gate']){
 const fail=newRun();fail.items=fail.items.filter(o=>o.type!=='shield');action(fail,'left');advance(fail,6.2);
 if(kind==='gate')action(fail,'jump');
 advance(fail,4);assert.equal(fail.crash,kind);
}
let runs=0,coins=0,crystals=0,maxItems=0;
for(const fps of [15,24,30,60,90])for(let i=0;i<10;i++){
 const trial=newRun(seed(9+i)),dt=1/fps;
 let last=-1;
 while(trial.distance<2500&&!trial.crash){
   const r=trial.rows.find(r=>!r.passed),time=(r.d-trial.distance)/trial.speed;
   const cmd=r.kind==='idol'?(trial.lane===r.safe?null:trial.lane<r.safe?'right':'left'):r.kind==='gate'?'slide':'jump';
   if(cmd&&time<(r.kind==='idol'?1.16:.46)&&last!==r.id){
     action(trial,swipe(...finger[cmd],360));
     if(r.kind!=='idol'||r.safe===trial.lane)last=r.id;
   }
   advance(trial,dt);
   assert(!trial.events.includes('smash'));
   if(trial.events.includes('shield'))crystals++;
   assert(Math.abs(trial.x)<=laneWidth);
   maxItems=Math.max(maxItems,trial.items.length);trial.events.length=0;
 }
 assert.equal(trial.crash,null);
 assert(trial.coins>500);coins+=trial.coins;runs++;
}
console.log({runs,coins,crystals,maxItems,metresPerRun:2500,simulatedFPS:[15,24,30,60,90]});
