'use strict';
// Authentication sessions and progress persist in SQLite; only token hashes are stored.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const db=require('./database.cjs');
const {searchAstronomy,astronomyArticle,pictureOfDay,nearEarthObjects,highEnergySources}=require('./astronomy.cjs');
const args = process.argv.slice(2);
const angular = args.includes('--angular');
const production = process.env.NODE_ENV === 'production';
const lan = args.includes('--lan') || production;
const allowedOrigins = new Set((process.env.NSP_ALLOWED_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean));
const portArg = args.indexOf('--port');
const port = Number(portArg >= 0 ? args[portArg + 1] : process.env.PORT || 4200);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Puerto invalido');
const session = randomUUID();
const root = angular ? path.join(__dirname, 'dist', 'nsp-hub', 'browser') : __dirname;
const index = path.join(root, angular ? 'index.html' : 'DEMO_SIN_INSTALAR.html');
if (!fs.existsSync(index)) { console.error('No se encontro la pagina. Si usas Angular, ejecuta npm run build primero.'); process.exit(1); }
const injection = `<script>window.__NSP_SERVER_SESSION=${JSON.stringify(session)};</script>`;
const html = Buffer.from(fs.readFileSync(index, 'utf8').replace(/<head>/i, '<head>' + injection));
const mime = {'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.html':'text/html; charset=utf-8','.mp4':'video/mp4','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.map':'application/json'};
const noCache = {'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff'};
const attempts=new Map();
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',...noCache});res.end(JSON.stringify(data));}
async function readJson(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw Object.assign(Error('JSON requerido'),{status:400});let body='';for await(const chunk of req){body+=chunk.toString();if(Buffer.byteLength(body)>32768)throw Object.assign(Error('Solicitud demasiado grande'),{status:413});}try{return JSON.parse(body);}catch{throw Object.assign(Error('JSON inválido.'),{status:400});}}

function withProgress(r){return {...r,progress:db.getProgress(r.id)};}
function allowAttempt(req){const ip=req.socket.remoteAddress||'local',now=Date.now();for(const [k,v] of attempts)if(now-v.at>60000)attempts.delete(k);let a=attempts.get(ip);if(!a){a={at:now,count:0};attempts.set(ip,a);}return ++a.count<=30;}
const server = http.createServer(async(req,res)=>{
  let pathname;
  try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch {res.writeHead(400,noCache);return res.end();}
  if(pathname.startsWith('/api/')){
    const origin=req.headers.origin;if(origin&&origin!==`http://${req.headers.host}`&&origin!==`https://${req.headers.host}`&&!allowedOrigins.has(origin))return json(res,403,{message:'Origen no permitido.'});
    if(req.method==='GET'&&pathname==='/api/health')return json(res,200,{ok:true,service:'national-space-program'});
    const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];
    try{
      if(req.method==='POST'&&['/api/login','/api/register'].includes(pathname)){
        if(!allowAttempt(req))return json(res,429,{message:'Demasiados intentos. Espera un minuto.'});
        const c=await readJson(req),user=pathname==='/api/register'?await db.register(c):await db.authenticate(c);
        if(!user)return json(res,401,{message:'Usuario o contraseña incorrectos.'});
        return json(res,pathname==='/api/register'?201:200,withProgress(db.issueSession(user)));
      }
      const r=db.getSession(token);if(!r)return json(res,401,{message:'Sesión inválida o expirada.'});
      if(req.method==='GET'&&pathname==='/api/astronomy/search'){const q=new URL(req.url,'http://localhost').searchParams.get('q');return json(res,200,await searchAstronomy(q));}
      if(req.method==='GET'&&pathname==='/api/astronomy/article')return json(res,200,await astronomyArticle(new URL(req.url,'http://localhost').searchParams.get('id')));
      if(req.method==='GET'&&pathname==='/api/astronomy/apod')return json(res,200,await pictureOfDay());
      if(req.method==='GET'&&pathname==='/api/astronomy/asteroids')return json(res,200,await nearEarthObjects());
      if(req.method==='GET'&&pathname==='/api/astronomy/black-holes')return json(res,200,await highEnergySources());
      if(req.method==='GET'&&pathname==='/api/session')return json(res,200,withProgress(r));
      if(req.method==='POST'&&pathname==='/api/logout'){db.revokeSession(token);return json(res,200,{ok:true});}
      if(req.method==='GET'&&pathname==='/api/progress')return json(res,200,db.getProgress(r.id));
      if(req.method==='POST'&&pathname==='/api/progress/restart'){const c=await readJson(req);if(db.getSession(token)?.id!==r.id)return json(res,401,{message:'Sesión expirada.'});const result=db.restartProgress(r.id,c?.revision);return result?json(res,200,result):json(res,409,{message:'La partida cambió o todavía no se ha completado. Vuelve al inicio y recarga tu progreso.'});}
      if(req.method==='PUT'&&pathname==='/api/progress'){const c=await readJson(req);if(db.getSession(token)?.id!==r.id)return json(res,401,{message:'Sesión expirada.'});const result=db.saveProgress(r.id,c?.revision,c?.snapshot);return result?json(res,200,result):json(res,409,{message:'La partida cambió en otra pestaña. Recarga para recuperar el último guardado.'});}
      return json(res,404,{message:'Ruta no encontrada.'});
    }catch(e){if(!e.status)console.error(e);return json(res,e.status||500,{message:e.status?e.message:'Error interno del servidor.'});}
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD',...noCache});return res.end();}
  if(pathname==='/__nsp_session'){const data=Buffer.from(JSON.stringify({session}));res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Content-Length':data.length,...noCache});return res.end(req.method==='HEAD'?undefined:data);}
  if(pathname==='/'||pathname==='/index.html'||/^\/(?:login|registro|inicio|panel|enciclopedia|wikipedia(?:\/(?:imagen-del-dia|asteroides|agujeros-negros|articulo\/[1-9]\d{0,11}))?|juego(?:\/(?:faro|nodo|infiltracion))?)\/?$/.test(pathname)||(!angular&&pathname==='/DEMO_SIN_INSTALAR.html')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,...noCache});return res.end(req.method==='HEAD'?undefined:html);}
  if(pathname==='/favicon.svg'){const icon=fs.readFileSync(path.join(__dirname,'src','favicon.svg'));res.writeHead(200,{'Content-Type':'image/svg+xml','Content-Length':icon.length,...noCache});return res.end(req.method==='HEAD'?undefined:icon);}
  // Standalone is self-contained. Angular mode serves only its built assets, never project source files.
  if(!angular||pathname.includes('\\')||pathname.includes('\0')){res.writeHead(404,noCache);return res.end();}
  const file=path.resolve(root,'.'+pathname);if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(404,noCache);return res.end();}
  let stat;try{stat=fs.statSync(file);}catch{res.writeHead(404,noCache);return res.end();}if(!stat.isFile()){res.writeHead(404,noCache);return res.end();}
  let start=0,end=stat.size-1,status=200;
  const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes',...noCache};
  if(req.headers.range){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!match||(!match[1]&&!match[2])){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`,...noCache});return res.end();}if(!match[1])start=Math.max(0,stat.size-Number(match[2]));else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}if(start>end||start>=stat.size){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`,...noCache});return res.end();}status=206;headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;}
  headers['Content-Length']=stat.size?end-start+1:0;res.writeHead(status,headers);if(req.method==='HEAD'||!stat.size)return res.end();const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'El puerto ya esta ocupado. Cierra el servidor anterior o usa --port 4201.':e.message);process.exitCode=1;});
db.init().then(()=>server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{console.log(`NSP 8.9 | http://localhost:${port}/`);console.log('Login, registro y guardado SQLite activos. Ctrl+C detiene el servidor sin borrar partidas.');})).catch(e=>{console.error('No se pudo abrir la base de datos:',e.message);process.exitCode=1;});
