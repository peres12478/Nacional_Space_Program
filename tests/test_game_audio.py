# Native Web Audio test; history/storage use the same local-server bridge as the integration suite.
# Scientific providers are fixtures, not live data.
import os, subprocess, tempfile, time, json, urllib.request, urllib.error, base64, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; PORT=4298; BASE=f'http://127.0.0.1:{PORT}'; SITE='https://nsp.test'; count=0
store=tempfile.TemporaryDirectory(); env={**os.environ,'NSP_DATA_DIR':store.name}
def check(name,ok):
 global count
 assert ok,name
 count+=1;print('PASS',name,flush=True)
def request(path,method='GET',headers=None,data=None):
 req=urllib.request.Request(BASE+path,method=method,headers=headers or {},data=data)
 try:
  with urllib.request.urlopen(req,timeout=12) as r:return r.status,r.headers.get('Content-Type','application/octet-stream'),r.read()
 except urllib.error.HTTPError as e:return e.code,e.headers.get('Content-Type','application/json'),e.read()
def start():
 p=subprocess.Popen(['node','server.cjs','--port',str(PORT)],cwd=ROOT,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 for _ in range(80):
  try:
   if request('/__nsp_session')[0]==200:return p
  except:time.sleep(.1)
 raise RuntimeError('Server startup failed')
def api(path,method='GET',token=None,obj=None):
 headers={}
 if token:headers['Authorization']='Bearer '+token
 if obj is not None:headers['Content-Type']='application/json'
 s,_,raw=request(path,method,headers,None if obj is None else json.dumps(obj).encode());return s,json.loads(raw)
def snap(stage):
 b={'x':195,'z':-78,'yaw':0,'pitch':0,'speed':0};return dict(version=3,stage=stage,location='module',escapeCheckpoint=False,moduleNo=stage,pendingWin=0,gateOpen=True,player=b,car=b,boat=b,vehicle=None,boatId=2,abandonedBoat=None,baseReturned=True,carReturned=False,events=['parked'],nodoResult={'version':1,'module':'NODO','completed':True,'gateCode':'4827','runId':'qa'} if stage>=3 else None)
p=start(); errors=[]
try:
 for path in ['/login','/registro','/inicio','/wikipedia','/wikipedia/articulo/618','/wikipedia/imagen-del-dia','/wikipedia/asteroides','/wikipedia/agujeros-negros','/juego','/juego/faro','/juego/nodo','/juego/infiltracion','/favicon.svg']:
  check('Server serves '+path,request(path)[0]==200)
 check('Private database is not served',request('/data/nsp.sqlite')[0]==404)
 check('Protected article API rejects anonymous',api('/api/astronomy/article?id=3')[0]==401)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--no-proxy-server']);ctx=browser.new_context(viewport={'width':1280,'height':800},color_scheme='light',reduced_motion='reduce');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="760" height="420" viewBox="0 0 760 420"><rect width="760" height="420" fill="#13253d"/><circle cx="410" cy="210" r="122" fill="#87a9d0"/><circle cx="410" cy="210" r="93" fill="#09111f"/><text x="24" y="390" fill="white" font-size="17">Imagen de prueba - no es una fotografia real</text></svg>'
  def bridge(path,options):
   data=None
   if path.startswith('/api/astronomy/search'):
    if 'Minecraft' in path:body={'source':'Wikipedia en español','results':[]}
    elif 'Exoplaneta' in path:body={'source':'Wikipedia en español · NASA Exoplanet Archive','results':[{'id':11,'title':'Exoplaneta (prueba)','extract':'Planeta extrasolar.'}],'catalogue':[{'title':'Kepler-22 b (prueba)','host':'Kepler-22','year':2011,'periodDays':289.9,'url':'https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-22%20b'}]}
    else:body={'source':'Wikipedia en español','results':[{'id':3,'title':'Agujero negro (prueba)','extract':'Región del espacio-tiempo. Datos de prueba.'},{'id':618,'title':'TON 618 (prueba)','extract':'Cuásar. Datos de prueba.'}]}
   elif path.startswith('/api/astronomy/article'):body={'title':'TON 618 (prueba)','extract':'Un cuásar. Texto de prueba para verificar la lectura vertical.\n\n== Observación ==\n\nPárrafo de demostración.','image':'https://upload.wikimedia.org/fixture.svg','imageSource':'https://es.wikipedia.org/wiki/Archivo:Prueba.svg','url':'https://es.wikipedia.org/?curid=618'}
   elif path=='/api/astronomy/apod':body={'title':'Imagen astronómica (prueba)','date':'2026-01-01','extract':('Explicación de prueba de una observación astronómica. '*50),'credit':'Fixture','image':'https://upload.wikimedia.org/fixture.svg','url':'https://apod.nasa.gov/'}
   elif path=='/api/astronomy/asteroids':body={'source':'NASA NeoWs','start':'2026-01-01','end':'2026-01-07','total':1,'results':[{'title':'Asteroide (prueba)','date':'2026-01-02','minDiameter':12,'maxDiameter':30,'distanceKm':1000000,'speedKmh':50000,'potentiallyHazardous':False,'url':'https://cneos.jpl.nasa.gov/'}]}
   elif path=='/api/astronomy/black-holes':body={'source':'NASA HEASARC','results':[{'title':'Fuente (prueba)','ra':23.4,'dec':-2.3,'classification':1430,'blackHoleClass':True,'url':'https://heasarc.gsfc.nasa.gov/W3Browse/all/xrbcat.html'}]}
   else:
    headers={k:v for k,v in options.get('headers',{}).items() if k.lower() in ('authorization','content-type')};s,ct,data=request(path,options.get('method','GET'),headers,options.get('body','').encode() or None);return {'status':s,'body':json.loads(data)}
   return {'status':200,'body':body}
  storage={}
  def current_url():return page.evaluate('window.__testURL.href')
  def goto(path):
   global page,storage
   try:storage=page.evaluate('Object.fromEntries(window.__testStorage)')
   except:pass
   page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.expose_function('__testApi',bridge)
   html=request(path)[2].decode().replace("const localServer=location.protocol==='http:'||location.protocol==='https:';",'const localServer=true;').replace('const local=/^https?:$/.test(location.protocol);','const local=true;').replace('location.href','window.__testURL.href').replace('location.pathname','window.__testURL.pathname').replace('location.search','window.__testURL.search')
   html=html.replace('img.src=safe;','img.src=safe.includes("fixture.svg")?'+json.dumps('data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode())+':safe;')
   # Inject the victory trigger only into the browser QA fixture, never the release.
   m=re.search(r'const ORIGINAL_MODULES=(\{[^\n]+\});',html)
   if m:
    modules=json.loads(m.group(1));faro=base64.b64decode(modules['1']).decode();faro=faro.replace('return {getState,destroy(){pointerGate.destroy();','return {getState,qaComplete(){mode="outro";hasPendrive=true;engineStarted=true;completeMission();},destroy(){pointerGate.destroy();',1);modules['1']=base64.b64encode(faro.encode()).decode();html=html[:m.start(1)]+json.dumps(modules,separators=(',',':'))+html[m.end(1):]
   shim='<script>window.__testURL=new URL('+json.dumps(SITE+path)+');history.pushState=history.replaceState=(_a,_b,url)=>{window.__testURL=new URL(url,window.__testURL)};window.__testStorage=new Map(Object.entries('+json.dumps(storage)+'));Object.defineProperty(window,"localStorage",{value:{get length(){return __testStorage.size},key(i){return [...__testStorage.keys()][i]??null},getItem(k){return __testStorage.get(k)??null},setItem(k,v){__testStorage.set(String(k),String(v))},removeItem(k){__testStorage.delete(k)},clear(){__testStorage.clear()}}});window.fetch=async(path,options={})=>{let r=await __testApi(path,{method:options.method||"GET",headers:options.headers||{},...(options.body?{body:options.body}:{})});return {ok:r.status>=200&&r.status<300,status:r.status,json:async()=>r.body}};</script>'
   page.set_content(html.replace('<head>','<head>'+shim+'<script>window.__audioProbe=[];const NativeAudio=window.AudioContext||window.webkitAudioContext;window.AudioContext=new Proxy(NativeAudio,{construct(target,args){const c=new target(...args),nativeGain=c.createGain.bind(c),a=c.createAnalyser();a.fftSize=2048;let master=null;c.createGain=()=>{const g=nativeGain();if(!master){master=g;g.connect(a);}return g;};window.__audioProbe.push({context:c,analyser:a,get master(){return master;}});return c;}});window.__audioRead=()=>{const p=__audioProbe[0];if(!p)return null;const v=new Float32Array(p.analyser.fftSize);p.analyser.getFloatTimeDomainData(v);return {state:p.context.state,gain:p.master.gain.value,rms:Math.sqrt(v.reduce((sum,x)=>sum+x*x,0)/v.length),peak:Math.max(...v.map(Math.abs)),count:__audioProbe.length};};</script>',1),wait_until='domcontentloaded',timeout=15000)
  def wait_path(path):page.wait_for_function('(path)=>window.__testURL.pathname===path',arg=path,timeout=10000)
  def reload():goto(current_url().removeprefix(SITE))
  probe="""(()=>{window.__gameProbe=[];const a=(window.AudioContext||window.webkitAudioContext).prototype;const createGain=a.createGain,createWaveShaper=a.createWaveShaper;const gains=new WeakMap();a.createGain=function(){const g=createGain.call(this);gains.set(this,g);return g;};a.createWaveShaper=function(){const w=createWaveShaper.call(this),g=gains.get(this),an=this.createAnalyser();an.fftSize=2048;w.connect(an);window.__gameProbe.push({ctx:this,g,an,w});return w;};window.__readGame=()=>window.__gameProbe.map(p=>{const b=new Float32Array(p.an.fftSize);p.an.getFloatTimeDomainData(b);return {state:p.ctx.state,gain:p.g.gain.value,rms:Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length),peak:Math.max(...b.map(Math.abs)),curve:p.w.curve?.length};});})()"""
  def verify(frame,name):
   frame.wait_for_function("__readGame().some(p=>p.state==='running'&&p.gain===1.5&&p.curve===4097&&p.rms>0.00003&&p.peak<1)",timeout=12000)
   result=frame.evaluate('__readGame()');print('SIGNAL',name,json.dumps(result),flush=True);check(name+' actual native output',True)
  goto('/login');page.locator('#username').wait_for();page.locator('#username').fill('Perezi@gmail.com');page.locator('#password').fill('123');page.locator('button.primary[type=submit]').click();page.locator('[data-portal-play]').wait_for();token=page.evaluate("JSON.parse(localStorage.getItem('login-signals.session')).token")
  page.locator('[data-portal-play]').click();page.locator('.story-menu').wait_for();page.evaluate(probe);page.locator('.start').click();page.wait_for_function("nspHub.mode==='play'",timeout=10000);verify(page,'Main world');page.keyboard.press('Escape');page.locator('.nsp-pause').wait_for();page.locator('[data-pause-exit]').click();wait_path('/inicio')
  for stage,route,api_name,selector in [(1,'faro','faro','[data-action=start]'),(2,'nodo','nodoGame','[data-start]'),(3,'infiltracion','nspGame','[data-start]')]:
   r=api('/api/progress',token=token)[1];status,_=api('/api/progress','PUT',token,{'revision':r['revision'],'snapshot':snap(stage)});check(route+' snapshot accepted',status==200)
   goto('/juego/'+route);page.wait_for_function("document.querySelector('.module-frame')?.contentWindow?."+api_name+"&&document.querySelector('.module-status').hidden",timeout=20000);f=page.locator('.module-frame').element_handle().content_frame();f.evaluate(probe)
   if route=='nodo' and f.locator('[data-book-close]').is_visible():f.locator('[data-book-close]').click()
   f.locator(selector).click();verify(f,route)
  check('No uncaught browser exceptions',not errors);browser.close()
finally:
 p.terminate();p.wait();store.cleanup();print('CHECKS',count,'ERRORS',errors,flush=True)
