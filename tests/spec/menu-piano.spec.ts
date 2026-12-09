import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderMenuPiano,PIANO_SCORE,PIANO_DURATION} from '../../src/app/menu-piano.js';
const p=renderMenuPiano();
function rms(from:number,to:number){let total=0,n=0;for(let i=Math.floor(from*p.sampleRate);i<Math.floor(to*p.sampleRate);i++){total+=p.left[i]**2;n++;}return Math.sqrt(total/n);}
test('Original piano score has distinct keystrokes and rests',()=>{
 assert.equal(PIANO_DURATION,56);assert.equal(PIANO_SCORE.length,32);
 assert.ok(PIANO_SCORE.every(([t,m,v],i)=>t>=0&&t<PIANO_DURATION&&m>=40&&m<=80&&v>0&&v<=1&&(!i||t>PIANO_SCORE[i-1][0])));
 assert.ok(rms(.24,.45)>.06);assert.ok(rms(55.6,56)<.0005);assert.equal(rms(55.97,56),0);assert.ok(rms(.24,.45)>rms(.0,.15)*10);
 assert.ok(rms(4.8,5.5)<rms(3.75,3.95));
});
test('Stereo piano waveform is bounded, finite, and loop edges are silent',()=>{
 assert.equal(p.left.length,p.sampleRate*PIANO_DURATION);assert.equal(p.right.length,p.left.length);
 let peak=0,difference=0;for(let i=0;i<p.left.length;i++){assert.ok(Number.isFinite(p.left[i])&&Number.isFinite(p.right[i]));peak=Math.max(peak,Math.abs(p.left[i]),Math.abs(p.right[i]));difference+=Math.abs(p.left[i]-p.right[i]);}
 assert.ok(peak>.8&&peak<.85);assert.ok(difference>10);assert.equal(p.left[0],0);assert.equal(p.left.at(-1),0);assert.equal(renderMenuPiano(),p);
});
