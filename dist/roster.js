import {runner} from './runner.js';
import {View} from './view.js';
export const roster=[
  {id:'kai',name:'Kai',description:'Sun runner',cost:0},
  {id:'mira',name:'Mira',description:'Jungle scout',cost:20},
  {id:'onyx',name:'Onyx',description:'Masked guardian',cost:60}
];
export const canEquip=(id,coins)=>roster.some(r=>r.id===id&&r.cost<=coins);
export const unlocks=(before,after)=>roster.filter(r=>r.cost>before&&r.cost<=after);
export const choose=(id,coins)=>canEquip(id,coins)?id:'kai';

function portrait(canvas,id){
 canvas.width=162;canvas.height=162;
 const context=canvas.getContext('2d');
 const v=Object.create(View.prototype);
 Object.assign(v,{ctx:context,x:1.68,y:2.39,d:3.6,w:162,h:162,reduce:true});
 const yaw=.46,ca=Math.cos(yaw),sa=Math.sin(yaw);
 v.sn=.19;v.cs=Math.sqrt(1-.19**2);
 v.project=(x,y,z)=>{
   const X=ca*x-sa*z,Z=sa*x+ca*z;
   const k=420/(3.6+Z+.19*(2.39-y));
   return [86+X*k,82+(1.56-y-.19*Z)*k,k];
 };
 context.lineJoin='round';context.lineCap='round';
 runner(v,{avatar:id,x:0,y:0,lean:0,duck:0,stride:.91,elapsed:.44,shield:false});
}
export function gallery(parent,stats,select){
 const list=document.createElement('div');list.className='roster';
 list.setAttribute('role','group');list.setAttribute('aria-label','Choose a runner');
 const refresh=()=>{
  for(const b of list.querySelectorAll('button')){
   const selected=b.dataset.id===stats.avatar;
   b.setAttribute('aria-pressed',String(selected));
   if(!b.disabled)b.querySelector('.equip').textContent=selected?'Selected':'Select';
  }
 };
 for(const r of roster){
  const locked=stats.coins<r.cost;
  const b=document.createElement('button');b.type='button';b.disabled=locked;b.dataset.id=r.id;
  b.innerHTML='<canvas aria-hidden="true"></canvas><span class="runner-bio"><strong>'+r.name+'</strong><small>'+r.description+'</small></span><span class="equip">'+(locked?r.cost+' coins':'Select')+'</span>';
  b.onclick=()=>{if(!canEquip(r.id,stats.coins))return;select(r.id);refresh()};
  list.appendChild(b);
  portrait(b.querySelector('canvas'),r.id);
 }
 parent.appendChild(list);refresh();
}
