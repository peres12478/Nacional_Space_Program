import { ROCKET_HTML } from '../generated-templates.js';
import { playMenuLaunchSound } from '../ambient-audio.js';

// All coordinates are relative to the viewport. The launch exits the top/right
// edge, without changing page layout or intercepting any input.
export function rocketFlightPath(rect, viewportWidth, viewportHeight){
 const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
 const dx=Math.max(90,viewportWidth-x+90),dy=-Math.max(100,y+90,Math.min(viewportHeight*.55,dx*.52));
 return {x,y,dx,dy,midX:dx*.19,midY:Math.min(22,Math.max(-12,y*.14))};
}

export function mountRocketLaunch(host,{win=window,doc=document,sound=playMenuLaunchSound}={}){
 const buttons=[...host.querySelectorAll('[data-rocket-launch]')];
 let active=null,disposed=false;
 const finish=()=>{
  if(!active)return;
  const launch=active;active=null;
  win.clearTimeout(launch.timer);launch.layer.remove();launch.stopSound?.();
  for(const b of buttons)b.removeAttribute('aria-disabled');
 };
 const click=event=>{
  if(disposed||active)return;
  const button=event.currentTarget;
  const {x,y,dx,dy,midX,midY}=rocketFlightPath(button.getBoundingClientRect(),win.innerWidth,win.innerHeight);
  const layer=doc.createElement('div');layer.className='nsp-launch-layer';layer.setAttribute('aria-hidden','true');
  for(const [key,value] of Object.entries({'x':x,'y':y,'dx':dx,'dy':dy,'mid-x':midX,'mid-y':midY}))layer.style.setProperty('--launch-'+key,value+'px');
  const glow=doc.createElement('div');glow.className='nsp-launch-glow';
  const flight=doc.createElement('div');flight.className='nsp-launch-flight';flight.innerHTML='<span class="nsp-launch-trail"></span>'+ROCKET_HTML;
  layer.append(glow,flight);doc.body.append(layer);
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const b of buttons)b.setAttribute('aria-disabled','true');
  active={layer,timer:null,stopSound:null};
  try{active.stopSound=sound();}catch{/* Optional sound never blocks the animation. */}
  const end=reduced?glow:flight;
  end.addEventListener('animationend',event=>{if(event.target===end&&active?.layer===layer)finish();});
  active.timer=win.setTimeout(()=>{if(active?.layer===layer)finish();},reduced?500:1900);
 };
 for(const button of buttons){button.innerHTML=ROCKET_HTML;button.addEventListener('click',click);}
 return {destroy(){disposed=true;finish();for(const button of buttons)button.removeEventListener('click',click);}};
}
