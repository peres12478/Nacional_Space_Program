import {test} from 'node:test';
import assert from 'node:assert/strict';
import {connectGameOutput} from '../../src/game/game-audio.js';
import {ORIGINAL_MODULES} from '../../src/game/modules.js';
function fixture(){
 const node=()=>({connected:[] as any[],connect(n:any){this.connected.push(n);return n;}});
 const mix=node(),destination=node(),boost={...node(),gain:{value:0}},guard={...node(),curve:new Float32Array()};
 return {mix,destination,boost,guard,ctx:{destination,createGain:()=>boost,createWaveShaper:()=>guard}};
}
test('One common output stage raises the entire mix by 50 percent',()=>{
 const {mix,destination,boost,guard,ctx}=fixture();const out=connectGameOutput(ctx,mix);
 assert.equal(boost.gain.value,1.5);assert.deepEqual(mix.connected,[boost]);assert.deepEqual(boost.connected,[guard]);assert.deepEqual(guard.connected,[destination]);assert.equal(out,guard);
});
test('Peak protection remains linear at moderate amplitudes and never reaches clipping',()=>{
 const {mix,guard,ctx}=fixture();connectGameOutput(ctx,mix);
 const c=guard.curve;assert.equal(c.length,4097);assert.equal(c[2048],0);assert.ok(Math.abs(c[3072]-.5)<1e-6);assert.ok(Math.abs(c[1024]+.5)<1e-6);assert.ok(c.at(-1)!<.98&&c.at(-1)!>.9);assert.ok(c[0]>-.98);for(let i=1;i<c.length;i++)assert.ok(c[i]>=c[i-1]);
});
test('Every mission connects its existing master to the shared output',()=>{
 for(const [id,encoded] of Object.entries(ORIGINAL_MODULES)){
  const html=Buffer.from(encoded,'base64').toString('utf8');assert.match(html,/window\.__NSP_CONNECT_GAME_OUTPUT\(/,id);
 }
});
