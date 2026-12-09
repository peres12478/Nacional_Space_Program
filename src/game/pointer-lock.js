// Pointer Lock must be requested directly from a user gesture. The game remains
// paused until the browser confirms that the correct canvas owns the pointer.
export function createPointerGate(canvas,{onLost=()=>{},onError=()=>{}}={}) {
 const doc=canvas.ownerDocument,win=doc.defaultView;
 let pending=null,timer=null,owned=false,wanted=false,disposed=false,serial=0;
 const touch=()=>win.matchMedia('(pointer:coarse)').matches;
 const locked=()=>doc.pointerLockElement===canvas;
 function exit(){try{if(locked())doc.exitPointerLock?.();}catch{}}
 function settle(ok,reason=''){
  if(!pending)return;
  const done=pending;pending=null;clearTimeout(timer);timer=null;
  if(ok){owned=locked();done(true);}else{wanted=false;owned=false;exit();done(false,reason);onError(reason);}
 }
 function change(){const now=locked(),was=owned;owned=now;if(now){if(disposed||!wanted){owned=false;exit();return;}settle(true);}else if(was&&!disposed){wanted=false;onLost();}}
 function error(){settle(false,'No se pudo capturar el ratón. Pulsa Continuar otra vez.');}
 doc.addEventListener('pointerlockchange',change);doc.addEventListener('pointerlockerror',error);
 function request(done=()=>{}){
  if(disposed)return;if(touch()||locked()){wanted=locked();owned=locked();done(true);return;}
  if(pending)return;
  wanted=true;pending=done;const attempt=++serial;
  if(typeof canvas.requestPointerLock!=='function'){settle(false,'Este navegador no permite capturar el ratón. Usa Chrome o Edge.');return;}
  timer=setTimeout(()=>{if(attempt===serial)settle(false,'No se confirmó la captura del ratón. Pulsa Continuar otra vez.');},1500);
  try{canvas.focus({preventScroll:true});const promise=canvas.requestPointerLock();if(promise&&typeof promise.then==='function')promise.then(()=>{if(attempt===serial&&locked())change();else if(!wanted)exit();},()=>{if(attempt===serial)error();});if(locked())change();}catch{if(attempt===serial)error();}
 }
 function release(){++serial;wanted=false;pending=null;clearTimeout(timer);timer=null;owned=false;exit();}
 return {request,release,locked,touch,get pending(){return !!pending;},destroy(){disposed=true;release();doc.removeEventListener('pointerlockchange',change);doc.removeEventListener('pointerlockerror',error);}};
}
