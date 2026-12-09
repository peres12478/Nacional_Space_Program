from pathlib import Path
from playwright.sync_api import sync_playwright
import re, os
root=Path(__file__).resolve().parents[1]
html=(root/'DEMO_SIN_INSTALAR.html').read_text()
# Login-only fixture: remove heavy embedded videos and game modules, not UI code.
html=re.sub(r'window\.__NSP_MEMORY_ASSETS=[^\n]*;', 'window.__NSP_MEMORY_ASSETS={};',html,count=1)
html=re.sub(r'const ORIGINAL_MODULES=[^\n]*;', 'const ORIGINAL_MODULES={};',html,count=1)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
 for kind in ['angular','demo']:
   for w,h in [(1366,650),(1280,720),(1920,1080),(768,600),(390,844),(320,568)]:
    page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce'); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    for mode in ['', '?register']:
     host='document.getElementById("game")' if kind=='demo' else 'document.querySelector(".nsp-route-host")'
     markup=html if kind=='demo' else html.replace('<main id="game"></main>','<app-root><div class="nsp-route-host"></div></app-root>')
     markup=markup.replace('startDemoRouter(document.getElementById("game"));',f'createAuthenticatedApp({host},()=>{{}},undefined,{{registration:{str(bool(mode)).lower()}}});mountRocketLaunch({host});').replace("const localServer=location.protocol==='http:'||location.protocol==='https:';",'const localServer=true;')
     page.set_content(markup,wait_until='domcontentloaded',timeout=15000);page.locator('.primary').wait_for(timeout=5000)
     metrics=page.evaluate('''()=>{let host=document.querySelector('.nsp-auth'),b=document.querySelector('.primary'),svg=b.querySelector('svg'),shell=document.querySelector('.shell'),scene=document.querySelector('.space-scene'),rect=e=>e.getBoundingClientRect().toJSON();return {button:rect(b),arrow:rect(svg),shell:rect(shell),host:{w:host.clientWidth,sw:host.scrollWidth,h:host.clientHeight,sh:host.scrollHeight},scene:rect(scene),cols:getComputedStyle(shell).gridTemplateColumns}}''')
     assert metrics['arrow']['width']==20 and metrics['arrow']['height']==20,metrics
     assert metrics['button']['height']<=65,metrics
     assert metrics['host']['sw']<=metrics['host']['w']+1,metrics
     assert metrics['shell']['left']>=-1 and metrics['shell']['right']<=w+1,metrics
     assert not errors,errors
     if kind=='angular' and w==1366 and not mode and os.getenv('NSP_LOGIN_SCREENSHOT'):page.screenshot(path=os.environ['NSP_LOGIN_SCREENSHOT'])
     if w>=1000 and not mode:assert metrics['host']['sh']<=metrics['host']['h']+1,metrics
     print('PASS',kind,w,h,mode or 'login',metrics['button']['height'],metrics['host']['sh'],flush=True)
    page.close()
 browser.close()

