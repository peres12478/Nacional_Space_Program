// Original, very quiet space ambience. No audio files or overlapping music.
// Browsers allow sound only after a real gesture; never attempt to bypass that.
export function mountMenuAmbience() {
 let context=null,output=null,disposed=false;
 const Audio=window.AudioContext||window.webkitAudioContext;
 function start(){
  if(disposed||document.hidden||!Audio)return;
  try{
   if(!context){
    context=new Audio();output=context.createGain();output.gain.value=0;output.connect(context.destination);
    const low=context.createBiquadFilter();low.type='lowpass';low.frequency.value=680;low.Q.value=.45;low.connect(output);
    for(const [frequency,volume,type] of [[110,.42,'sine'],[164.81,.20,'sine'],[220,.12,'triangle']]){
     const osc=context.createOscillator(),gain=context.createGain(),drift=context.createOscillator(),depth=context.createGain();
     osc.type=type;osc.frequency.value=frequency;gain.gain.value=volume;drift.frequency.value=.07+frequency/8000;depth.gain.value=.6;drift.connect(depth).connect(osc.frequency);osc.connect(gain).connect(low);osc.start();drift.start();
    }
   }
   const c=context;c.resume().then(()=>{if(!disposed&&!document.hidden){output.gain.setTargetAtTime(.026,c.currentTime,.7);}}).catch(()=>{});
  }catch{}
 }
 function visibility(){if(document.hidden){if(context){output.gain.setValueAtTime(0,context.currentTime);context.suspend().catch(()=>{});}}else if(context)start();}
 const gesture=()=>start();
 document.addEventListener('pointerdown',gesture,{passive:true,capture:true});document.addEventListener('keydown',gesture,true);document.addEventListener('visibilitychange',visibility);
 if(navigator.userActivation?.hasBeenActive)start();
 return {destroy(){disposed=true;document.removeEventListener('pointerdown',gesture,true);document.removeEventListener('keydown',gesture,true);document.removeEventListener('visibilitychange',visibility);context?.close().catch(()=>{});context=null;output=null;}};
}
