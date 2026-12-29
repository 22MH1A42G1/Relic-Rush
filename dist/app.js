import {regionAt,regions} from './route.js';
import {transferControl} from './transfer.js';
import {choose,gallery,unlocks} from './roster.js';
import {newRun,action,advance,hint,swipe} from './run.js';
import {World} from './world.js';
import {lowGraphics,due,qualityPicker} from './graphics.js';
import {Effects} from './effects.js';
const el=id=>document.getElementById(id);
const field=el('field'),stage=el('stage'),modal=el('modal'),callout=el('callout');
const touch=()=>matchMedia('(pointer:coarse), (max-width:620px)').matches;
const key='relic-rush-v1',fmt=n=>n.toLocaleString('en-US'),distance=n=>fmt(Math.floor(n))+' m';
const stats={avatar:'kai',best:0,coins:0,runs:0,sound:true};
try{
 const prev=JSON.parse(localStorage.getItem(key)||'{}');
 for(const name of ['best','coins','runs'])if(Number.isSafeInteger(prev[name])&&prev[name]>=0)stats[name]=prev[name];
 stats.sound=prev.sound!==false;stats.avatar=choose(prev.avatar,stats.coins);
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(stats))}catch{}}
const fx=new Effects(stats.sound);
let world,g,mode='home',animation=0,last=0,pointer=null,dialogType='',lastHint='',freeze=0,notice='',noticeEnd=0;
function icon(id,title,href){const b=el(id);b.setAttribute('aria-label',title);b.title=title;b.querySelector('use').setAttribute('href','#'+href)}
function soundIcon(){icon('sound',fx.on?'Mute sound':'Enable sound',fx.on?'volume':'mute')}
function fullIcon(){
 el('fullscreen').hidden=!document.fullscreenEnabled||mode!=='home';
 const f=!!document.fullscreenElement;
 icon('fullscreen',f?'Exit full screen':'Full screen',f?'shrink':'expand');
}
function text(e,value){if(e.textContent!==value)e.textContent=value}
function compact(n){
  if(innerWidth>=500||n<1000)return fmt(n);
  return n>=1e6?(n/1e6).toFixed(1)+'M':(n/1000).toFixed(1)+'k';
 }
function hud(){
 const home=mode==='home';
 text(el('distance'),home&&innerWidth<420&&stats.best>=10000?compact(stats.best)+' m':distance(home?stats.best:g.distance));
 text(el('coins'),compact(home?stats.coins:g.coins));
 el('shield').hidden=home||!g.shield;
 for(const [id,label] of [['slow','Slow'],['wings','Boots']]){
   const node=el(id),left=home?0:g[id];
   node.hidden=left<=0;
   if(left>0)text(node,label+' '+Math.ceil(left)+'s');
 }
 stage.classList.toggle('slowed',!home&&g.slow>0);
}
function setMode(m){
 mode=m;stage.dataset.mode=m;
 const home=m==='home';el('home').hidden=!home;field.hidden=home;
 el('pause-btn').hidden=home||m==='caught'||m==='lost';el('help').hidden=!home;
 el('runners').hidden=!home;el('record').disabled=!home;
 el('record').setAttribute('aria-label',home?'Run records':'Distance');
 el('record').title=home?'Run records':'Distance';
 text(el('distance-label'),home?'Best':'Distance');
 el('countdown').hidden=m!=='countdown';fullIcon();hud();pointer=null;
}
function initialize(){if(!world)world=new World(el('scene'))}
function closeDialog(){if(modal.open)modal.close();dialogType=''}
function showMenu(){
 closeDialog();cancelAnimationFrame(animation);g=null;last=0;lastHint='';setMode('home');document.activeElement?.blur();
}
function play(){
 fx.unlock();closeDialog();initialize();cancelAnimationFrame(animation);
 g=newRun();g.avatar=choose(stats.avatar,stats.coins);last=0;noticeEnd=0;lastHint='';freeze=0;world.particles=[];world.rewards=[];
 setMode('running');callout.hidden=true;document.activeElement?.blur();
 world.draw(g);fx.play('go');animation=requestAnimationFrame(tick);
}
function pause(){
 if(mode!=='running'&&mode!=='countdown')return;
 cancelAnimationFrame(animation);setMode('paused');showDialog('paused');
}
function resume(){
 fx.unlock();closeDialog();setMode('countdown');document.activeElement?.blur();
 el('countdown').textContent='3';last=0;freeze=1.65;animation=requestAnimationFrame(tick);
}
function gameOver(){
 cancelAnimationFrame(animation);
 const record=Math.floor(g.distance)>stats.best;
 g.unlocked=unlocks(stats.coins,stats.coins+g.coins);
 stats.best=Math.max(stats.best,Math.floor(g.distance));stats.coins+=g.coins;stats.runs++;save();
 setMode('caught');el('pause-btn').hidden=true;callout.hidden=true;
 const start=performance.now();
 function catchUp(now){
  if(mode!=='caught')return;
  const u=Math.min(1,(now-start)/640);
  if(due(now,false)||u===1){
   g.caught=1-(1-u)**2;
   world.draw(g);
  }
  if(u<1)animation=requestAnimationFrame(catchUp);
  else{setMode('lost');showDialog('lost',record)}
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)catchUp(start+650);
 else animation=requestAnimationFrame(catchUp);
}
function cue(){
 const kind=hint(g),value=kind||(noticeEnd>g.elapsed?notice:'');
 if(value===lastHint)return;
 lastHint=value;callout.hidden=!value;if(!value)return;
 if(kind){
  const guide={left:'Move left',right:'Move right',jump:'Jump',slide:'Slide'};
  const dir={left:'left',right:'right',jump:'',slide:'down'};
  callout.innerHTML='<svg class="cue-'+dir[kind]+'"><use href="#key"/></svg>'+guide[kind];
 }else callout.textContent=value;
}
function tick(now){
 if(mode!=='running'&&mode!=='countdown')return;
 if(mode==='running'&&!due(now,!last)){animation=requestAnimationFrame(tick);return}
 const interval=last?Math.max(0,now-last):0,dt=Math.min(.09,interval/1000);last=now;
 if(mode==='countdown'){
  freeze-=Math.min(.36,interval/1000);
  if(freeze<=0){setMode('running');fx.play('go')}else text(el('countdown'),String(Math.ceil(freeze/.55)));
  animation=requestAnimationFrame(tick);return;
 }
 world.adapt(interval);advance(g,dt);
 for(const event of g.events){
  fx.play(event);
  if(event==='coin')world.reward(g);
  if(event==='coin'&&!lowGraphics()){const pill=el('coins').parentElement;pill.classList.remove('ping');void pill.offsetWidth;pill.classList.add('ping')}
  if(event==='boots'){
    notice=touch()?'Swipe up twice to flip':'Jump twice to flip';noticeEnd=g.elapsed+2;
  }
  if(['smash','milestone','shield'].includes(event)){
   if(event==='smash')g.threatUntil=g.elapsed+2.6;
   notice=event==='smash'?'Shield used! Keep running':event==='shield'?'Slow motion + shield':distance(g.milestone-100);
   if(event==='milestone'&&(g.milestone-100)%200===0)notice=regions[regionAt(g.milestone-100)]+' · '+notice;
   noticeEnd=g.elapsed+1.05;
  }
  if(['coin','shield','boots','flip','land','smash'].includes(event))world.burst(g,event);
 }
 g.events.length=0;hud();cue();world.draw(g,dt);
 if(g.crash)gameOver();else animation=requestAnimationFrame(tick);
}
function scores(d,coins,label='Distance'){return '<div class="score"><div>'+label+'<strong>'+distance(d)+'</strong></div><div>Coins<strong>'+fmt(coins)+'</strong></div></div>'}
function guide(){
 const key=dir=>'<kbd class="'+dir+'"><svg><use href="#key"/></svg></kbd>';
 const mobile=touch();
 const rows=[['Dodge idols',mobile?'Swipe left or right':key('left')+key('right')],['Jump logs & gaps',mobile?'Swipe up or tap':key('up')],['Slide under gates',mobile?'Swipe down':key('down')]];
 return '<div class="guide">'+rows.map(([caption,keys])=>'<span>'+caption+'</span><b>'+keys+'</b>').join('')+'</div><p>Double-jump to flip while the <b>winged boots</b> are active (8 seconds). A <b>crystal</b> slows time for 5 seconds and blocks one hit.</p>'+(mobile?'':'<p>WASD also works. Press <b>Esc</b> to pause.</p>');
}
function showDialog(kind,isRecord=false){
 dialogType=kind;
 let heading,html,verb='Play',primary=play,icon='play';
 if(kind==='runners'){
   heading='Runners';html='<div class="bank"><img src="./relic.svg" alt="">'+fmt(stats.coins)+' coins</div>';
 }else if(kind==='help'){heading='How to play';html=guide()}
 else if(kind==='records'){
  heading='Run records';html=scores(stats.best,stats.coins,'Best run')+'<p>'+fmt(stats.runs)+' completed '+(stats.runs===1?'run':'runs')+'</p>';
 }else if(kind==='paused'){
  heading='Paused';html=scores(g.distance,g.coins)+'<p>Best run &nbsp; <b>'+distance(stats.best)+'</b></p>';verb='Resume';primary=resume;
 }else{
  heading=isRecord?'New best!':'Run over';
  const tip={gap:'Jump before the broken edge of the bridge.',idol:'Move left or right to dodge stone idols.',log:'Jump over the fallen log.',gate:'Slide under the red banners.'};
  html=scores(g.distance,g.coins)+'<p class="gold">Best run &nbsp; '+distance(stats.best)+'</p><p>'+tip[g.crash]+'</p>';
  if(g.unlocked?.length){
    html+='<button id="new-runner" class="new-runner">'+g.unlocked.map(r=>r.name).join(' &amp; ')+' unlocked! Choose runner</button>';
    el('runners').classList.add('unlocked');
  }
  verb='Retry';icon='again';
 }
 el('heading').textContent=heading;el('content').innerHTML=html;el('verb').textContent=verb;
 if(kind==='runners'){
   el('runners').classList.remove('unlocked');
   gallery(el('content'),stats,id=>{stats.avatar=id;save();fx.play('tap')});
 }
 if(kind==='records')transferControl(el('content'),stats,()=>{
   save();hud();
   const content=el('content'),numbers=content.querySelectorAll('strong');
   numbers[0].textContent=distance(stats.best);numbers[1].textContent=fmt(stats.coins);
   content.querySelector('p').textContent=fmt(stats.runs)+' completed '+(stats.runs===1?'run':'runs');
 });
 if(el('new-runner'))el('new-runner').onclick=()=>{showMenu();showDialog('runners')};
 if(kind==='paused'||kind==='help')qualityPicker(el('content'),()=>{if(world){world.resize();if(g)world.draw(g)}});
 el('primary').querySelector('use').setAttribute('href','#'+icon);el('primary').onclick=primary;
 el('secondary').hidden=!['paused','lost'].includes(kind);el('close').hidden=kind==='lost';
 if(!modal.open)modal.showModal();el('primary').focus({preventScroll:true});
}
function dismiss(){if(dialogType==='paused')resume();else if(dialogType==='lost')showMenu();else closeDialog()}
el('start').onclick=play;
el('sound').onclick=()=>{fx.on=!fx.on;stats.sound=fx.on;save();soundIcon();fx.unlock();fx.play('tap')};
el('runners').onclick=()=>{fx.unlock();fx.play('tap');showDialog('runners')};
el('record').onclick=()=>{fx.unlock();fx.play('tap');showDialog('records')};
el('help').onclick=()=>{fx.unlock();fx.play('tap');showDialog('help')};
el('close').onclick=dismiss;el('pause-btn').onclick=pause;el('secondary').onclick=showMenu;
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
modal.addEventListener('click',e=>{if(e.target===modal&&mode==='home')dismiss()});
el('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('fullscreen').hidden=true}};
document.addEventListener('fullscreenchange',fullIcon);
window.addEventListener('resize',()=>{hud();if(!world)return;world.resize();if(g)world.draw(g)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{if(window.top===window)pause()});
const keys={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'jump',ArrowDown:'slide',KeyA:'left',KeyD:'right',KeyW:'jump',KeyS:'slide',Space:'jump'};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(modal.open){if(e.code==='KeyP'&&dialogType==='paused'){resume();e.preventDefault()}return}
 if(mode==='home'){
  if((e.code==='Enter'||e.code==='Space')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();play()}
  return;
 }
 if(['Escape','KeyP'].includes(e.code)){e.preventDefault();pause();return}
 if(keys[e.code]&&mode==='running'){e.preventDefault();action(g,keys[e.code])}
});
field.addEventListener('pointerdown',e=>{
 if(mode!=='running'||!e.isPrimary||e.button!==0)return;
 pointer={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()};
 field.setPointerCapture(e.pointerId);
});
function gesture(e,end=false){
 if(mode!=='running'||!pointer||e.pointerId!==pointer.id)return;
 const cmd=swipe(e.clientX-pointer.x,e.clientY-pointer.y,innerWidth);
 if(cmd){action(g,cmd);pointer=null}
 else if(end){if(performance.now()-pointer.t<345)action(g,'jump');pointer=null}
}
field.addEventListener('pointermove',e=>gesture(e));field.addEventListener('pointerup',e=>gesture(e,true));
field.addEventListener('pointercancel',()=>{pointer=null});
window.addEventListener('contextmenu',e=>{if(mode==='running')e.preventDefault()});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let i=0;i<32;i++){
 const dot=document.createElement('i');
 dot.style.cssText='left:'+Math.random()*99+'%;bottom:'+(2+Math.random()*42)+'%;width:'+(1.25+Math.random()*2.5)+'px;animation-duration:'+(4+Math.random()*7)+'s;animation-delay:-'+Math.random()*8+'s';
 el('dust').append(dot);
}
soundIcon();setMode('home');
if('requestIdleCallback'in window)window.requestIdleCallback(initialize,{timeout:2000});else setTimeout(initialize,400);
