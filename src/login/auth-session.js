// Shared session logic for Angular and the standalone demo. The server validates every token.
const AUTH_STORAGE='login-signals.session';
function readAuth(storage){try{const a=JSON.parse(storage.getItem(AUTH_STORAGE)||'null');return a&&typeof a.username==='string'&&typeof a.loggedAt==='string'&&!Number.isNaN(Date.parse(a.loggedAt))&&/^[a-f0-9]{64}$/.test(a.token)?a:null;}catch{return null;}}
function writeAuth(storage,a){try{if(a)storage.setItem(AUTH_STORAGE,JSON.stringify({id:a.id,username:a.username,email:a.email,loggedAt:a.loggedAt,token:a.token}));else storage.removeItem(AUTH_STORAGE);return true;}catch{return false;}}
async function authRequest(fetcher,path,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);try{const r=await fetcher(path,{cache:'no-store',...options,signal:controller.signal});if(!r.ok){const data=await r.json().catch(()=>({}));const e=new Error(data.message||'HTTP '+r.status);e.status=r.status;throw e;}return await r.json();}finally{clearTimeout(timer);}}

export function createAuthSession({fetcher=globalThis.fetch,storage}={}){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
 let current=readAuth(storage),phase=current?'checking':'anonymous',pending=null;
 function set(session,next){current=session;phase=next;writeAuth(storage,session);}
 async function authenticate(path,body){const result=await authRequest(fetcher,path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});set(result,'authenticated');return result;}
 function validateSession(){
  if(!current){phase='anonymous';return Promise.resolve(null);}
  const saved=current;if(pending?.token===saved.token)return pending.promise;
  const promise=(async()=>{try{const verified=await authRequest(fetcher,'/api/session',{headers:{Authorization:'Bearer '+saved.token}});if(current?.token===saved.token)set(verified,'authenticated');return current;}catch(e){if(current?.token===saved.token){if(e.status===401)set(null,'anonymous');else phase='offline';throw e;}return current;}})();
  pending={token:saved.token,promise};const clear=()=>{if(pending?.promise===promise)pending=null;};promise.then(clear,clear);return promise;
 }
 async function logout(){const token=current?.token;set(null,'anonymous');if(token){try{await authRequest(fetcher,'/api/logout',{method:'POST',headers:{Authorization:'Bearer '+token}});}catch{}}}
 return {getSession:()=>current,getPhase:()=>phase,login:body=>authenticate('/api/login',body),register:body=>authenticate('/api/register',body),validateSession,logout};
}
