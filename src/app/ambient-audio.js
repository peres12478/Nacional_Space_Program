import { createMenuPianoBuffer } from './menu-piano.js';
// Original synthesized piano soundtrack, shared across login, portal and encyclopedia.
// One audio graph per page, never competing with the games' own soundtracks.
const MENU_GAIN = 0.38;
const FADE_OUT_MS = 240;

function buildMenuAudio(context) {
 const output = context.createGain();
 output.gain.value = 0;
 output.connect(context.destination);
 const piano = context.createBufferSource();
 piano.buffer = createMenuPianoBuffer(context);
 piano.loop = true;
 piano.connect(output);
 piano.start();
 return output;
}

export function createMenuAmbience(win, doc, nav) {
 let context = null, output = null, unlocked = false, stopTimer = null;
 const owners = new Set();
 const Audio = win.AudioContext || win.webkitAudioContext;
 const gestures = ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown'];
 const wanted = () => owners.size > 0 && !doc.hidden;
 function fade(value, seconds) {
  if (!context || !output || context.state === 'closed') return;
  const now = context.currentTime;
  output.gain.cancelScheduledValues(now);
  output.gain.setTargetAtTime(value, now, seconds);
 }
 function clearStop() {
  if (stopTimer !== null) { win.clearTimeout(stopTimer); stopTimer = null; }
 }
 function stop(immediate = false) {
  clearStop();
  if (!context || context.state === 'closed') return;
  const c = context;
  if (immediate) {
   fade(0, 0.01);
   if (c.state !== 'suspended') void c.suspend().catch(() => {});
   return;
  }
  // Defer until after the synchronous route hand-off, so switching between
  // menu screens does not restart or interrupt the melody.
  stopTimer = win.setTimeout(() => {
   stopTimer = null;
   if (wanted() || context !== c) return;
   fade(0, 0.045);
   stopTimer = win.setTimeout(() => {
    stopTimer = null;
    if (!wanted() && context === c && c.state !== 'closed') {
     fade(0, 0.01);
     void c.suspend().catch(() => {});
    }
   }, FADE_OUT_MS);
  }, 0);
 }
 function start(fromGesture = false) {
  if (!wanted() || !Audio || (!fromGesture && !unlocked && !nav.userActivation?.hasBeenActive)) return;
  clearStop();
  try {
   if (!context || context.state === 'closed') {
    context = new Audio();
    output = buildMenuAudio(context);
   }
   const c = context;
   const ready = () => {
    if (context !== c || c.state !== 'running') return;
    unlocked = true;
    if (wanted()) fade(MENU_GAIN, 0.10);
    else stop(doc.hidden);
   };
   if (c.state === 'running') ready();
   else void c.resume().then(ready).catch(() => {
    // Autoplay may be denied. Keep listening for the next real interaction.
   });
  } catch {
   // Audio is optional: an unavailable device must not prevent navigation.
  }
 }
 function gesture(event) { if (event.isTrusted !== false) start(true); }
 function visibility() { if (wanted()) start(); else stop(true); }
 function listen() {
  for (const type of gestures) doc.addEventListener(type, gesture, {capture:true, passive:true});
  doc.addEventListener('visibilitychange', visibility);
  win.addEventListener('focus', visibility);
  win.addEventListener('pageshow', visibility);
 }
 function unlisten() {
  for (const type of gestures) doc.removeEventListener(type, gesture, true);
  doc.removeEventListener('visibilitychange', visibility);
  win.removeEventListener('focus', visibility);
  win.removeEventListener('pageshow', visibility);
 }
 // A brief engine-like chirp on the same audio graph. No separate context.
 function playLaunch() {
  start(true);
  if (!context || !output || !wanted()) return;
  const c=context,t=c.currentTime,osc=c.createOscillator(),gain=c.createGain();
  osc.type='triangle';
  osc.frequency.setValueAtTime(145,t);
  osc.frequency.exponentialRampToValueAtTime(540,t+.34);
  osc.frequency.exponentialRampToValueAtTime(260,t+.80);
  gain.gain.setValueAtTime(.001,t);
  gain.gain.exponentialRampToValueAtTime(.22,t+.11);
  gain.gain.exponentialRampToValueAtTime(.001,t+.88);
  osc.connect(gain).connect(output);
  osc.onended=()=>{osc.disconnect();gain.disconnect();};
  osc.start(t);osc.stop(t+.90);
  return ()=>{try{const now=c.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.02);osc.stop(now+.08);}catch{}};
 }
 return {
  playLaunch,
  mount() {
   const owner = {};
   if (!owners.size) listen();
   owners.add(owner);
   clearStop();
   start();
   return {destroy() {
    if (!owners.delete(owner) || owners.size) return;
    unlisten();
    stop();
   }};
  }
 };
}

let sharedMenuAmbience;
export function mountMenuAmbience() {
 sharedMenuAmbience ??= createMenuAmbience(window, document, navigator);
 return sharedMenuAmbience.mount();
}

export function playMenuLaunchSound(){return sharedMenuAmbience?.playLaunch();}
