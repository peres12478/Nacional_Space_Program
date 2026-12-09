import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPointerGate} from '../../src/game/pointer-lock.js';
function fixture(touch=false){
 const doc:any=new EventTarget();doc.defaultView={matchMedia:()=>({matches:touch})};doc.pointerLockElement=null;
 const canvas:any={ownerDocument:doc,focus(){},requestPointerLock(){return undefined;}};
 const set=(value:any)=>{doc.pointerLockElement=value;doc.dispatchEvent(new Event('pointerlockchange'));};doc.exitPointerLock=()=>set(null);
 return {doc,canvas,set};
}
test('Continue waits for pointerlockchange and loss automatically pauses',()=>{const {doc,canvas,set}=fixture();let resumed=0,lost=0;const gate=createPointerGate(canvas,{onLost:()=>lost++});try{gate.request(ok=>{if(ok)resumed++;});assert.equal(gate.pending,true);assert.equal(resumed,0);set(canvas);assert.equal(gate.locked(),true);assert.equal(resumed,1);set(null);assert.equal(lost,1);gate.request(ok=>{if(ok)resumed++;});set(canvas);assert.equal(resumed,2);gate.release();assert.equal(doc.pointerLockElement,null);assert.equal(lost,1);}finally{gate.destroy();}});
test('Pointer rejection keeps pause open, allows a new request, and does not leak stale lock',async()=>{const {doc,canvas,set}=fixture();let errors=0,resumed=0;const gate=createPointerGate(canvas,{onError:()=>errors++});try{canvas.requestPointerLock=()=>Promise.reject(new Error('rejected'));gate.request(ok=>{if(ok)resumed++;});await Promise.resolve();assert.equal(errors,1);assert.equal(resumed,0);canvas.requestPointerLock=()=>undefined;gate.request(ok=>{if(ok)resumed++;});set(canvas);assert.equal(resumed,1);gate.release();set(canvas);assert.equal(doc.pointerLockElement,null);}finally{gate.destroy();}});
test('Touch input never requests desktop pointer lock',()=>{const {canvas}=fixture(true);let requests=0;canvas.requestPointerLock=()=>{requests++;};const gate=createPointerGate(canvas);try{gate.request(ok=>assert.equal(ok,true));assert.equal(requests,0);}finally{gate.destroy();}});
