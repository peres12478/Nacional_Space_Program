# Native Web Audio test; history/storage use the same local-server bridge as the integration suite.
# Scientific providers are fixtures, not live data.
import os, subprocess, tempfile, time, json, urllib.request, urllib.error, base64, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; PORT=4297; BASE=f'http://127.0.0.1:{PORT}'; SITE='https://nsp.test'; count=0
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
  goto('/login');page.locator('#username').wait_for(timeout=10000);wait_path('/login')
  print('INITIAL_AUDIO',page.evaluate('({activation:navigator.userActivation?.hasBeenActive,count:__audioProbe.length})'),flush=True)
  def audible(name):
   page.wait_for_function("(()=>{const s=__audioRead();return s?.state==='running'&&s.rms>.007&&s.peak<.5})()",timeout=12000)
   stats=page.evaluate('__audioRead()');check(name,stats['count']==1 and .007<stats['rms']<.30);print('SIGNAL',json.dumps(stats),flush=True)
  page.locator('#username').click();audible('Native signal in login')
  def launch(name):
   button=page.locator('[data-rocket-launch]');button.wait_for();check(name+' emblem',button.count()==1 and button.locator('svg').count()==1)
   initial=current_url();button.click();page.locator('.nsp-launch-layer').wait_for(state='attached');check(name+' overlay does not intercept input',page.locator('.nsp-launch-layer').evaluate('(el)=>getComputedStyle(el).pointerEvents')=='none')
   button.evaluate('(el)=>el.click()');check(name+' repeated clicks do not duplicate launch',page.locator('.nsp-launch-layer').count()==1)
   page.locator('.nsp-launch-layer').wait_for(state='detached',timeout=4000);check(name+' launch ends on same route',current_url()==initial and button.get_attribute('aria-disabled') is None)
   check(name+' shares one audio graph',page.evaluate('__audioRead().count')==1)
  check('Login branding is National Space Program',page.locator('.nsp-brand-wordmark').inner_text()=='NATIONAL SPACE PROGRAM' and 'National Space Program' in page.title())
  check('Unnecessary intro footer removed',page.locator('.intro-footer').count()==0 and 'ESPACIO PROFUNDO' not in page.locator('app-login').inner_text())
  check('Original tesseract link retained',page.locator('.nsp-tesseract-link').get_attribute('href').startswith('https://youtu.be/'))
  page.emulate_media(reduced_motion='no-preference');launch('Login')
  page.locator('#username').fill('Perezi@gmail.com');page.locator('#password').fill('123');page.locator('button.primary[type=submit]').click();page.locator('[data-portal-play]').wait_for();wait_path('/inicio');check('Login via email navigates to portal',True)
  token=page.evaluate("JSON.parse(localStorage.getItem('login-signals.session')).token");check('Real token stored in browser',len(token)==64)
  audible('Same context remains audible in portal');launch('Portal');check('Portal branding',page.locator('.nsp-brand-wordmark').inner_text()=='NATIONAL SPACE PROGRAM')
  page.locator('[data-portal-library]').click();page.locator('#astro-search').wait_for();audible('Same context remains audible in encyclopedia');launch('Encyclopedia')
  page.locator('[data-rocket-launch]').click();page.locator('.nsp-launch-layer').wait_for(state='attached');page.locator('[data-topic="Exoplaneta"]').click();page.locator('[data-article="11"]').wait_for();check('Navigation cancels launch overlay',page.locator('.nsp-launch-layer').count()==0);audible('Search route retains ambience');page.emulate_media(reduced_motion='reduce');launch('Reduced motion')
  page.locator('[data-article="11"]').click();page.locator('.astro-full-article').wait_for();audible('Article route retains ambience')
  page.locator('[data-source=apod]').click();page.locator('.apod').wait_for();audible('APOD route retains ambience')
  page.locator('[data-library-back]').click();page.locator('[data-portal-play]').wait_for();audible('Return to portal keeps ambience')
  page.locator('[data-portal-play]').click();page.locator('.story-menu').wait_for();check('No rocket overlay or launcher in game',page.locator('.nsp-launch-layer,[data-rocket-launch]').count()==0);page.wait_for_function("__audioRead()?.state==='suspended'",timeout=8000);check('Menu audio suspended in game',page.evaluate('__audioRead().count')==1)
  page.locator('[data-story-home]').click();page.locator('[data-portal-play]').wait_for();audible('Same context resumes on returning from game')
  page.locator('[data-portal-logout]').click();page.locator('#username').wait_for();audible('Logout returns to audible login')
  check('No browser exceptions',not errors);browser.close()
finally:
 p.terminate();p.wait();store.cleanup();print('CHECKS',count,'ERRORS',errors,flush=True)
