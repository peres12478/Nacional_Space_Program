import { mountRocketLaunch } from './rocket-launch/rocket-launch.js';
import { mountMenuAmbience } from './ambient-audio.js';
import { PORTAL_HTML } from './generated-templates.js';
import { createAuthenticatedApp } from '../login/login.js';
import { routeInfo, SOURCE_PATHS, pathForGameState, missionAllowed } from './navigation.js';
// Mount only the active screen. The game engine is supplied lazily by Angular.
export function mountRouteView(host,route,{auth,navigate,mountGame,mountLibrary}){
 const ambience=['login','portal','library'].includes(route.kind)?mountMenuAmbience():null;
 let disposed=false,child=null,interval=null,game=null,gamePath=route.path,session=auth.getSession(),leaving=false,constructing=false;
 const go=(url,replace=false)=>{if(!disposed)navigate(url,replace);};
 const home=()=>go('/inicio');
 const logout=async()=>{await auth.logout();go('/login',true);};
 function message(text){host.replaceChildren();const d=document.createElement('div');d.className='route-message';const p=document.createElement('p');p.textContent=text;const b=document.createElement('button');b.textContent='Volver al inicio';b.onclick=home;d.append(p,b);host.append(d);}
 if(route.kind==='login'){
  child=createAuthenticatedApp(host,()=>{throw Error('Login aislado');},undefined,{auth,loginOnly:true,registration:!!route.registration,onModeChange:r=>go(r?'/registro':'/login'),onAuthenticated:()=>go('/inicio',true)});
 }else if(!session||auth.getPhase()!=='authenticated'){go('/login',true);}
 else{
  window.__NSP_AUTH_USER=session.username;window.__NSP_AUTH={token:session.token,progress:session.progress};window.__NSP_LOGOUT=logout;window.__NSP_HOME=home;
  const verify=async()=>{if(disposed)return;try{const valid=await auth.validateSession();if(!disposed&&!valid)go('/login',true);}catch(e){if(!disposed&&e.status===401)go('/login',true);}};
  interval=setInterval(verify,10000);window.addEventListener('focus',verify);
  if(route.kind==='portal'){
   host.innerHTML=PORTAL_HTML;host.querySelector('[data-portal-user]').textContent='Cuenta: '+session.username;
   const click=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-portal-play'))go('/juego');else if(b.hasAttribute('data-portal-library'))go('/wikipedia');else if(b.hasAttribute('data-portal-logout'))void logout();};host.addEventListener('click',click);child={destroy(){host.removeEventListener('click',click);}};
  }else if(route.kind==='library'){
   child=mountLibrary(host,{token:session.token,onBack:home,initialSource:route.source,initialQuery:route.query,articleId:route.articleId,onSource:s=>go(SOURCE_PATHS[s]),onSearch:q=>go('/wikipedia?q='+encodeURIComponent(q)),onArticle:id=>go('/wikipedia/articulo/'+id)});
  }else if(route.kind==='game'){
   const stateChanged=s=>{if(disposed||constructing||s.mode==='intro')return;const next=pathForGameState(s);if(next!==gamePath){gamePath=next;go(next,true);}};
   const startGame=async(progress,auto=false)=>{if(disposed)return;constructing=true;game?.destroy();game=null;window.__NSP_AUTH={token:session.token,progress};try{game=await mountGame(host,stateChanged);if(disposed){game?.destroy();game=null;return;}constructing=false;if(auto)game.start();}catch(e){constructing=false;if(!disposed)message('No se pudo abrir el juego. '+(e.message||''));}};
   window.__NSP_REPLAY=progress=>{gamePath='/juego';go('/juego',true);void startGame(progress,true);};
   async function open(){try{const r=await fetch('/api/progress',{headers:{Authorization:'Bearer '+session.token},cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('No se pudo recuperar tu partida.');const progress=await r.json();if(disposed)return;const requested=route.mission||0,allowed=missionAllowed(requested,progress.snapshot);if(requested&&!allowed){gamePath='/juego';go('/juego',true);}await startGame(progress,allowed);}catch(e){if(!disposed)message(e.message||'Error al cargar la partida.');}}void open();
  }
  // Store the listener so a page transition removes it without affecting other routes.
  child=(()=>{const mounted=child;return{destroy(){window.removeEventListener('focus',verify);mounted?.destroy();}};})();
 }
 const rocket=['login','portal','library'].includes(route.kind)?mountRocketLaunch(host):null;
 return {updateGameRoute(next){if(disposed||route.kind!=='game')return;const wanted=routeInfo(next).path;if(wanted!==gamePath&&!constructing){go(gamePath,true);}},async canLeave(){if(leaving||auth.getPhase()==='anonymous')return true;leaving=true;try{await game?.flush?.();return true;}catch(e){return false;}finally{leaving=false;}},destroy(){disposed=true;rocket?.destroy();ambience?.destroy();clearInterval(interval);child?.destroy();game?.destroy();if(window.__NSP_HOME===home)delete window.__NSP_HOME;if(window.__NSP_LOGOUT===logout)delete window.__NSP_LOGOUT;if(route.kind!=='login'){delete window.__NSP_REPLAY;delete window.__NSP_AUTH;delete window.__NSP_AUTH_USER;}host.replaceChildren();}};
}
