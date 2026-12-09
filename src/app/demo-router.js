import { createAuthSession } from '../login/auth-session.js';
import { routeInfo } from './navigation.js';
import { mountRouteView } from './route-view.js';
import { createGame } from '../game/engine.js';
import { mountEncyclopedia } from './encyclopedia/encyclopedia.js';
export function startDemoRouter(host){const auth=createAuthSession();let current=null,kind='',sequence=0;
 const local=/^https?:$/.test(location.protocol);
 async function render(){const request=++sequence;let route=routeInfo(local?location.href:'/login');if(kind==='game'&&route.kind==='game'&&current){current.updateGameRoute(route.path);return;}
 if(local&&route.kind!=='login'){try{await auth.validateSession();}catch{}if(request!==sequence)return;if(auth.getPhase()!=='authenticated'){history.replaceState(null,'','/login');route=routeInfo('/login');}else if(route.kind==='root'||route.kind==='unknown'){history.replaceState(null,'','/inicio');route=routeInfo('/inicio');}else if(route.path!==location.pathname){history.replaceState(null,'',route.path+location.search);}}
 if(request!==sequence)return;current?.destroy();current=null;kind=route.kind;document.title=route.kind==='login'?(route.registration?'National Space Program | Registro':'National Space Program | Acceso'):route.kind==='library'?'National Space Program | Enciclopedia':'National Space Program';current=mountRouteView(host,route,{auth,navigate,mountGame:(h,state)=>createGame(h,state),mountLibrary:mountEncyclopedia});}
 function navigate(url,replace=false){if(!local)return;if(location.pathname+location.search===url)return;const next=routeInfo(url);if(kind==='game'&&next.kind!=='game'&&!replace){void current.canLeave().then(ok=>{if(ok){history.pushState(null,'',url);void render();}else alert('No se pudo confirmar el guardado. Comprueba la conexión y reintenta.');});return;}history[replace?'replaceState':'pushState'](null,'',url);void render();}
 window.addEventListener('popstate',()=>{void render();});void render();}
