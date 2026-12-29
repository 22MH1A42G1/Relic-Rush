export class Effects{
 constructor(on){this.on=on}
 unlock(){
   if(!this.on)return;
   try{const Audio=window.AudioContext||window.webkitAudioContext;
   if(Audio&&!this.audio)this.audio=new Audio();
   if(this.audio?.state==='suspended')this.audio.resume().catch(()=>{});
   }catch{this.audio=null}
 }
 play(event){
  if(!this.on||!this.audio||this.audio.state!=='running')return;
  const ctx=this.audio,t=ctx.currentTime;
  const sweep=(a,b,volume,duration,shape='sine')=>{
    const wave=ctx.createOscillator(),gain=ctx.createGain();
    wave.type=shape;wave.frequency.setValueAtTime(a,t);
    wave.frequency.exponentialRampToValueAtTime(b,t+duration);
    gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    wave.connect(gain);gain.connect(ctx.destination);wave.start(t);wave.stop(t+duration+.01);
  };
  switch(event){
   case 'coin':sweep(1250,1820,.065,.145);sweep(2690,2450,.024,.122);break;
   case 'shield':case 'milestone':sweep(440,1940,.079,.46);sweep(1290,2320,.04,.39);break;
   case 'boots':sweep(330,1370,.065,.28);break;
   case 'flip':sweep(380,1600,.077,.32,'triangle');break;
   case 'jump':sweep(190,620,.074,.285,'triangle');break;
   case 'slide':sweep(248,49,.061,.31,'triangle');break;
   case 'land':sweep(85,34,.091,.14);break;
   case 'move':sweep(178,97,.04,.106,'triangle');break;
   case 'smash':case 'crash':sweep(160,23,.22,.54,'triangle');sweep(102,26,.18,.38);break;
   case 'go':sweep(185,785,.085,.245,'triangle');break;
   case 'tap':sweep(620,302,.065,.11);break;
  }
 }
}
