// "Luz distante" - original score and synthesized felt-piano timbre for NSP.
// No recordings, third-party samples or external downloads. Times in seconds.
export const PIANO_DURATION = 56;
export const PIANO_SCORE = Object.freeze([
 // Dm(add9), Bbmaj7, Gm(add9), C6, Fmaj7, Am7, Gm9, Dm(add9).
 // Each phrase is a few distinct keystrokes, with room for their decay.
 [0.20,50,.76],[0.95,65,.84],[2.35,69,.65],[3.72,64,.56],
 [7.05,46,.69],[7.85,60,.76],[9.40,65,.70],[11.05,69,.48],
 [14.10,43,.72],[14.95,62,.78],[16.35,70,.63],[17.85,67,.57],
 [21.15,48,.71],[22.15,64,.74],[23.58,67,.58],[25.00,69,.51],
 [28.10,41,.71],[29.12,64,.81],[30.75,72,.64],[32.15,69,.52],
 [35.05,45,.72],[36.02,60,.76],[37.75,67,.62],[39.25,64,.52],
 [42.10,43,.72],[43.15,65,.80],[44.62,69,.67],[46.07,62,.52],
 [49.08,50,.76],[49.82,57,.53],[50.72,64,.72],[51.92,65,.58]
].map(Object.freeze));
const PIANO_RATE = 22050;
let pianoRendered;

// Damped, slightly inharmonic strings. The hammer attack is short and the
// upper partials die faster than the fundamental, unlike a sustained synth pad.
function makePianoNote(midi,rate){
 const f=440*2**((midi-69)/12),duration=3.5;
 const n=Math.floor(duration*rate),samples=new Float32Array(n);
 const harmonics=[1,.48,.28,.17,.10,.065,.042,.028,.017,.010,.006];
 for(let h=1;h<=harmonics.length;h++){
  const hz=f*h*Math.sqrt(1+.00018*h*h);
  if(hz>rate*.43)break;
  const omega=2*Math.PI*hz/rate,phase=.32*h;
  const tau=(1.16+Math.max(0,60-midi)*.014)/(1+.32*(h-1));
  const decay=Math.exp(-1/(tau*rate));
  const a=2*Math.cos(omega)*decay,b=decay*decay;
  let prev=Math.sin(phase-omega)/decay,cur=Math.sin(phase);
  const weight=harmonics[h-1];
  for(let i=0;i<n;i++){
   samples[i]+=weight*cur;
   const next=a*cur-b*prev;prev=cur;cur=next;
  }
 }
 // A second string is just off pitch, providing gentle acoustic beating.
 let ph=.41,amp=.20;const step=2*Math.PI*f*1.0019/rate,decay=Math.exp(-1/(1.0*rate));
 for(let i=0;i<n;i++){
  const t=i/rate;
  const attack=Math.min(1,t/.012),release=Math.min(1,Math.max(0,(duration-t)/.42));
  samples[i]=(samples[i]+amp*Math.sin(ph))*attack*release;
  ph+=step;amp*=decay;
 }
 return samples;
}
export function renderMenuPiano(){
 if(pianoRendered)return pianoRendered;
 const n=PIANO_DURATION*PIANO_RATE, dry=new Float32Array(n),notes=new Map();
 for(const [time,midi,velocity] of PIANO_SCORE){
  if(!notes.has(midi))notes.set(midi,makePianoNote(midi,PIANO_RATE));
  const note=notes.get(midi),start=Math.round(time*PIANO_RATE);
  for(let i=0;i<note.length&&start+i<n;i++)dry[start+i]+=note[i]*velocity;
 }
 // Short stereo reflections simulate room space without a constant noise bed.
 const left=new Float32Array(n),right=new Float32Array(n);
 const tapsL=[[.043,.19],[.127,.14],[.284,.08],[.461,.045]];
 const tapsR=[[.061,.18],[.173,.13],[.319,.08],[.527,.045]];
 for(const [channel,taps] of [[left,tapsL],[right,tapsR]]){
  channel.set(dry);
  for(const [seconds,level] of taps){const delay=Math.round(seconds*PIANO_RATE);for(let i=delay;i<n;i++)channel[i]+=dry[i-delay]*level;}
 }
 let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
 const scale=.84/Math.max(peak,1e-6);
 for(let i=0;i<n;i++){
  const edge=Math.min(1,i/(PIANO_RATE*.025),(n-1-i)/(PIANO_RATE*.15));
  left[i]*=scale*edge;right[i]*=scale*edge;
 }
 pianoRendered={sampleRate:PIANO_RATE,left,right};
 return pianoRendered;
}
export function createMenuPianoBuffer(context){
 const {sampleRate,left,right}=renderMenuPiano();
 const buffer=context.createBuffer(2,left.length,sampleRate);
 buffer.copyToChannel(left,0);buffer.copyToChannel(right,1);
 return buffer;
}
