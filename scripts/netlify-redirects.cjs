'use strict';
const fs=require('node:fs');
const path=require('node:path');
function redirects(value){
  let url;
  try{url=new URL(value||'');}catch{throw Error('Configura BACKEND_URL en Netlify con la URL HTTPS de tu servidor.');}
  if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||url.username||url.password||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(url.hostname))throw Error('BACKEND_URL debe ser un origen HTTPS publico, sin /api, ruta ni credenciales.');
  return `/api/* ${url.origin}/api/:splat 200!\n/* /index.html 200\n`;
}
if(require.main===module){
  const output=redirects(process.env.BACKEND_URL);
  if(!process.argv.includes('--check'))fs.writeFileSync(path.resolve(__dirname,'../dist/nsp-hub/browser/_redirects'),output);
}
module.exports={redirects};
