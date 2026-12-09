import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMenuAmbience} from '../../src/app/ambient-audio.js';

function fixture(){
 const created:any[]=[];
 const doc:any=new EventTarget();doc.hidden=false;
 const win:any=new EventTarget();win.setTimeout=setTimeout;win.clearTimeout=clearTimeout;
 const nav:any={userActivation:{hasBeenActive:false}};
 const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(value:number){this.value=value;}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(to:any){return to;},start(){}});
 class FakeAudio {
  state='suspended';currentTime=0;destination={};output:any;reject=false;
  constructor(){created.push(this);}
  createGain(){const g=node();this.output??=g;return g;}
  createBiquadFilter(){return node();}
  createBuffer(){return {copyToChannel(){}};}
  createBufferSource(){return node();}
  createOscillator(){return node();}
  async resume(){if(this.reject)throw Error('Autoplay denied');this.state='running';}
  async suspend(){this.state='suspended';}
 }
 win.AudioContext=FakeAudio;
 const audio=createMenuAmbience(win,doc,nav);
 return {audio,created,doc,nav,win};
}
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
test('No activation: mount does not request playback; user activation starts one graph',async()=>{
 const {audio,created,nav,win}=fixture();const a=audio.mount();assert.equal(created.length,0);
 nav.userActivation.hasBeenActive=true;win.dispatchEvent(new Event('focus'));await wait(0);
 assert.equal(created.length,1);assert.equal(created[0].state,'running');assert.equal(created[0].output.gain.value,.38);a.destroy();await wait(260);
});
test('Menu handoff reuses graph and no duplicate contexts; exit suspends and reentry resumes',async()=>{
 const {audio,created,nav}=fixture();nav.userActivation.hasBeenActive=true;const a=audio.mount();await wait(0);
 a.destroy();const b=audio.mount();await wait(20);assert.equal(created.length,1);assert.equal(created[0].state,'running');
 b.destroy();await wait(280);assert.equal(created[0].state,'suspended');assert.equal(created[0].output.gain.value,0);
 const c=audio.mount();await wait(0);assert.equal(created.length,1);assert.equal(created[0].state,'running');c.destroy();await wait(260);
});
test('Hidden tab suspends and visible tab resumes only while a menu owns the audio',async()=>{
 const {audio,created,doc,nav}=fixture();nav.userActivation.hasBeenActive=true;const a=audio.mount();await wait(0);
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));await wait(0);assert.equal(created[0].state,'suspended');
 doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));await wait(0);assert.equal(created[0].state,'running');
 a.destroy();await wait(280);doc.dispatchEvent(new Event('visibilitychange'));await wait(0);assert.equal(created[0].state,'suspended');
});
