# Browser history/storage are simulated in about:blank; API requests bridge to the real Node server.
# Scientific providers are fixtures, not live data.
import os, subprocess, tempfile, time, json, urllib.request, urllib.error, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; PORT=4292; BASE=f'http://127.0.0.1:{PORT}'; SITE='https://nsp.test'; count=0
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
   shim='<script>window.__testURL=new URL('+json.dumps(SITE+path)+');history.pushState=history.replaceState=(_a,_b,url)=>{window.__testURL=new URL(url,window.__testURL)};window.__testStorage=new Map(Object.entries('+json.dumps(storage)+'));Object.defineProperty(window,"localStorage",{value:{get length(){return __testStorage.size},key(i){return [...__testStorage.keys()][i]??null},getItem(k){return __testStorage.get(k)??null},setItem(k,v){__testStorage.set(String(k),String(v))},removeItem(k){__testStorage.delete(k)},clear(){__testStorage.clear()}}});window.fetch=async(path,options={})=>{let r=await __testApi(path,{method:options.method||"GET",headers:options.headers||{},...(options.body?{body:options.body}:{})});return {ok:r.status>=200&&r.status<300,status:r.status,json:async()=>r.body}};</script>'
   page.set_content(html.replace('<head>','<head>'+shim,1),wait_until='domcontentloaded',timeout=15000)
  def wait_path(path):page.wait_for_function('(path)=>window.__testURL.pathname===path',arg=path,timeout=10000)
  def reload():goto(current_url().removeprefix(SITE))
  goto('/wikipedia');page.locator('#username').wait_for(timeout=10000);wait_path('/login');check('Anonymous direct private route returns to login',True)
  page.locator('#username').fill('Perezi@gmail.com');page.locator('#password').fill('123');page.locator('button.primary[type=submit]').click();page.locator('[data-portal-play]').wait_for();wait_path('/inicio');check('Login via email navigates to portal',True)
  token=page.evaluate("JSON.parse(localStorage.getItem('login-signals.session')).token");check('Real token stored in browser',len(token)==64)
  print('PORTAL_DIM',page.evaluate("Array.from(document.querySelectorAll('html,body,#game,.portal-screen,.portal-orbit,.portal-header,.portal-main,.portal-stars')).map(e=>[e.className||e.tagName,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.getBoundingClientRect().toJSON()])"),flush=True);page.screenshot(path='/tmp/nsp85_portal.png')
  check('Portal no horizontal or vertical overflow',page.evaluate("(()=>{let e=document.querySelector('.portal-screen');return e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1})()"));page.screenshot(path='/tmp/nsp85_portal.png')
  goto('/login');page.locator('[data-saved-session]').wait_for();check('Explicit login remains accessible while signed in',page.locator('#username').is_visible());page.get_by_text('Continuar con mi sesión',exact=True).click();wait_path('/inicio');page.locator('[data-portal-library]').click();wait_path('/wikipedia');page.locator('#astro-theme').wait_for();check('Automatic OS light theme',page.locator('.encyclopedia').get_attribute('data-theme')=='light');page.screenshot(path='/tmp/nsp85_wiki_light.png');page.locator('#astro-theme').select_option('dark');check('Dark theme selection',page.locator('.encyclopedia').get_attribute('data-theme')=='dark')
  page.locator('#astro-search').fill('Minecraft');page.locator('[data-search-form] button').click();page.get_by_text('No se encontraron artículos astronómicos.',exact=False).wait_for();check('Unrelated search empty',page.locator('.astro-result').count()==0)
  page.locator('[data-topic="TON 618"]').click();page.locator('[data-article="618"]').wait_for();check('Search results are compact internal links',page.locator('.astro-search-hit').count()==2 and page.locator('.astro-result img').count()==0);check('Search URL stores term','q=TON' in current_url());page.screenshot(path='/tmp/nsp85_wiki_search.png');page.locator('[data-article="618"]').click();wait_path('/wikipedia/articulo/618');page.locator('.astro-full-article').wait_for();check('Article uses own route and persisted dark theme',page.locator('.encyclopedia').get_attribute('data-theme')=='dark');page.wait_for_function("document.querySelector('.astro-full-article img')?.naturalWidth>0");check('Left-aligned article image below first paragraph',page.evaluate("(()=>{const p=document.querySelector('.astro-full-article p').getBoundingClientRect(),i=document.querySelector('.astro-full-article img').getBoundingClientRect();return i.y>=p.bottom&&Math.abs(p.x-i.x)<1})()"));page.screenshot(path='/tmp/nsp85_article.png');reload();page.locator('.astro-full-article').wait_for();check('Article survives full reload',current_url().endswith('/wikipedia/articulo/618'))
  page.locator('[data-source=apod]').click();wait_path('/wikipedia/imagen-del-dia');page.locator('.apod-expand').wait_for();page.wait_for_function("document.querySelector('.apod img')?.naturalWidth>0");check('APOD photo precedes explanation',page.evaluate("document.querySelector('.apod img').getBoundingClientRect().bottom<=document.querySelector('.apod-explanation').getBoundingClientRect().top"));check('APOD initially clamped',page.locator('.apod-preview').count()==1);page.locator('.apod-expand').click();check('APOD expand',page.locator('.apod-preview').count()==0 and page.locator('.apod-expand').inner_text()=='Contraer');page.locator('.apod-expand').click();check('APOD collapse',page.locator('.apod-preview').count()==1);page.screenshot(path='/tmp/nsp85_apod.png');page.locator('[data-source=black-holes]').click();wait_path('/wikipedia/agujeros-negros');page.locator('.astro-result').wait_for();check('HEASARC view loads',page.locator('.astro-result h2').inner_text()=='Fuente (prueba)');page.locator('[data-source=asteroids]').click();page.locator('.astro-result').wait_for();check('Asteroids view loads',page.locator('.astro-result h2').inner_text()=='Asteroide (prueba)');page.set_viewport_size({'width':390,'height':844});check('Mobile has no horizontal overflow',page.evaluate("(()=>{const x=document.querySelector('.encyclopedia');return x.scrollWidth<=x.clientWidth+1})()"));page.set_viewport_size({'width':1280,'height':800})
  p.terminate();p.wait();p=start();reload();page.locator('.astro-result').wait_for();check('Session survives actual server restart without login',current_url().endswith('/wikipedia/asteroides') and api('/api/session',token=token)[0]==200)
  goto('/juego/infiltracion');wait_path('/juego');page.locator('.story-menu').wait_for();check('Cannot skip locked mission with direct URL',page.evaluate("nspHub.mode==='intro'"));page.locator('[data-story-home]').click();wait_path('/inicio');page.locator('[data-portal-play]').wait_for();check('Game returns to portal and unloads',page.evaluate('!window.nspHub'))
  r=api('/api/progress',token=token)[1];check('Prepare valid saved Faro checkpoint',api('/api/progress','PUT',token,{'revision':r['revision'],'snapshot':snap(1)})[0]==200);goto('/juego/faro');page.wait_for_function("document.querySelector('.module-frame')?.contentWindow?.faro&&document.querySelector('.module-status').hidden",timeout=20000);check('Direct Faro route restores correct saved mission',current_url().endswith('/juego/faro'));fr=page.frame_locator('.module-frame');fr.locator('[data-action=home]').click();wait_path('/inicio');check('Faro returns to portal',page.locator('[data-portal-play]').is_visible());check('Faro progress retained',api('/api/progress',token=token)[1]['snapshot']['moduleNo']==1)
  page.locator('[data-portal-logout]').click();wait_path('/login');page.locator('#username').wait_for();check('Logout revokes persisted token',api('/api/session',token=token)[0]==401);check('Browser exception-free',not errors);browser.close()
finally:
 p.terminate();p.wait();store.cleanup();print('CHECKS',count,'ERRORS',errors,flush=True)
