const key='relic-rush-graphics';
const lightweight=globalThis.matchMedia?.('(pointer:coarse), (max-width:620px), (max-height:500px)')?.matches||globalThis.navigator?.connection?.saveData;
let choice=lightweight?'low':'auto';
try {
  const saved=localStorage.getItem(key);
  if(saved==='low'||saved==='auto')choice=saved;
}catch{}
let next=0;
export const lowGraphics=()=>choice==='low';
export function due(now,initial){
  if(!lowGraphics())return true;
  if(!initial&&now+.8<next)return false;
  const interval=1000/30;
  next=initial||now-next>interval ? now+interval : next+interval;
  return true;
}
export function qualityPicker(container,onChange){
  const group=document.createElement('div');
  group.className='quality';group.setAttribute('role','group');group.setAttribute('aria-label','Graphics');
  group.innerHTML='<span>Graphics</span><button type="button" data-graphics="auto">Auto</button><button type="button" data-graphics="low">Low</button>';
  const buttons=[...group.querySelectorAll('button')];
  const sync=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.graphics===choice)));
  for(const b of buttons)b.onclick=()=>{
    choice=b.dataset.graphics;
    try{localStorage.setItem(key,choice)}catch{}
    next=0;sync();onChange();
  };
  sync();container.appendChild(group);
}
