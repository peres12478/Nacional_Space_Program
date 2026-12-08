import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {bindFaroIntro,faroIntroBridge} from '../../src/app/faro-menu/faro-menu.js';
import {FARO_HTML} from '../../src/app/generated-templates.js';

test('Faro entrance declares only the three navigation actions',()=>{
 assert.match(FARO_HTML,/>El Faro<\/h1>/);
 assert.equal((FARO_HTML.match(/<button\b/g)||[]).length,3);
 assert.match(FARO_HTML,/data-action="start">Jugar/);
 assert.match(FARO_HTML,/data-action="home">Volver al inicio/);
 assert.match(FARO_HTML,/aria-expanded="false"/);
 assert.match(FARO_HTML,/id="faro-intro-controls"[^>]*hidden/);
});
function exercise(bind:any){
 const handlers=new Map();let mode='intro',expanded='false';const toggle={disabled:false,setAttribute(k:string,v:string){if(k==='aria-expanded')expanded=v;}},controls={hidden:true},win={},overlay={hidden:true};
 const panel={innerHTML:'',ownerDocument:{defaultView:win},querySelector(s:string){return s==='[data-faro-controls]'?toggle:controls;}};
 const listen=(target:any,type:string,fn:any)=>handlers.set(target===win?'key':type,fn);
 bind(panel,overlay,FARO_HTML,listen,()=>mode);assert.equal(panel.innerHTML,FARO_HTML);assert.equal(overlay.hidden,false);
 handlers.get('click')();assert.equal(controls.hidden,false);assert.equal(expanded,'true');
 let prevented=false;handlers.get('key')({key:'Escape',repeat:false,preventDefault(){prevented=true;}});assert.equal(controls.hidden,true);assert.equal(expanded,'false');assert.equal(prevented,true);
 handlers.get('key')({key:'Escape',repeat:true,preventDefault(){throw Error('repeat');}});assert.equal(controls.hidden,true);
 mode='playing';handlers.get('click')();assert.equal(controls.hidden,true);handlers.get('key')({key:'Escape',preventDefault(){throw Error('interferes with gameplay');}});
 mode='intro';toggle.disabled=true;handlers.get('click')();assert.equal(controls.hidden,true);
}
test('controls toggle by click or Escape only in the intro',()=>exercise(bindFaroIntro));
test('serialized iframe bridge mounts the same component',()=>{
 const bridge=faroIntroBridge();assert.match(bridge,/<style>/);const code=bridge.match(/<script>([\s\S]*?)<\/script>/)?.[1];assert.ok(code);const window:any={};runInNewContext(code,{window});exercise((panel:any,overlay:any,_html:any,listen:any,getMode:any)=>window.__NSP_MOUNT_FARO_MENU(panel,overlay,listen,getMode));
});
