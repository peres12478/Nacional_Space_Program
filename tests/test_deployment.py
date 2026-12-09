# Smoke test for production backend, independent of Angular and Netlify network.
import json, os, socket, subprocess, tempfile, time, urllib.request, urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as data:
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
    base=f'http://127.0.0.1:{port}'
    origin='https://nacional-space-program.netlify.app'
    env={**os.environ,'NODE_ENV':'production','NSP_DATA_DIR':data,'NSP_ALLOWED_ORIGINS':origin,'PORT':str(port)}
    def req(path, method='GET', obj=None, token=None, site=origin):
        headers={'Origin':site}
        if obj is not None: headers['Content-Type']='application/json'
        if token: headers['Authorization']='Bearer '+token
        request=urllib.request.Request(base+path,method=method,headers=headers,data=json.dumps(obj).encode() if obj is not None else None)
        try:
            with urllib.request.urlopen(request,timeout=3) as r: return r.status,json.loads(r.read())
        except urllib.error.HTTPError as e: return e.code,json.loads(e.read())
    def start():
        process=subprocess.Popen(['node','server.cjs'],cwd=ROOT,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(50):
            try:
                if req('/api/health')[0]==200: return process
            except (OSError,urllib.error.URLError): pass
            time.sleep(.1)
        process.terminate(); process.wait(); raise RuntimeError('Backend did not start')
    p=start()
    try:
        assert req('/api/health')==(200,{'ok':True,'service':'national-space-program'})
        assert req('/api/session')[0]==401
        assert req('/api/health',site='https://untrusted.example.test')[0]==403
        assert req('/api/login','POST',{'username':'Perezi','password':'123'})[0]==401
        account={'username':'DeployQA','email':'deploy@example.test','password':'secure-test-123'}
        status,session=req('/api/register','POST',account); assert status==201
        status,session=req('/api/login','POST',{'username':account['username'],'password':account['password']}); assert status==200
        token=session['token']; assert req('/api/session',token=token)[0]==200
        assert req('/api/progress',token=token)[0]==200
        assert req('/api/not-found',token=token)[0]==404
    finally: p.terminate(); p.wait(timeout=5)
    p=start()
    try:
        assert req('/api/session',token=token)[0]==200
        assert req('/api/logout','POST',token=token)[0]==200
        assert req('/api/session',token=token)[0]==401
    finally: p.terminate(); p.wait(timeout=5)
print('PASS: backend production health, origin, login, register, progress, restart, logout.')
