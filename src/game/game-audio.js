// Common output stage for the main world and all three missions.
// The existing mix is left untouched: +3.52 dB on every channel, with a
// soft peak ceiling. Recording receives exactly the same final mix.
export function connectGameOutput(context, mix) {
 const boost = context.createGain();
 boost.gain.value = 1.5;
 const peakGuard = context.createWaveShaper();
 const curve = new Float32Array(4097);
 for(let i=0;i<curve.length;i++){
  const x=2*i/(curve.length-1)-1, a=Math.abs(x);
  // Linear through 0.85; only the very loudest peaks are rounded off.
  curve[i]=Math.sign(x)*(a<=.85?a:.85+.13*Math.tanh((a-.85)/.13));
 }
 peakGuard.curve=curve;
 mix.connect(boost).connect(peakGuard);
 peakGuard.connect(context.destination);
 return peakGuard;
}
