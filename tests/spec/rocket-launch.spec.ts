import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rocketFlightPath} from '../../src/app/rocket-launch/rocket-launch.js';

test('Launch begins at the actual emblem center, not the window corner',()=>{
 const path=rocketFlightPath({left:35,top:52,width:39,height:39},1280,720);
 assert.equal(path.x,54.5);assert.equal(path.y,71.5);
});
test('Launch clears the viewport on desktop and mobile',()=>{
 for(const [w,h] of [[1280,720],[390,844],[844,390]]){
  const path=rocketFlightPath({left:18,top:26,width:39,height:39},w,h);
  assert.ok(path.x+path.dx>=w+89);assert.ok(path.y+path.dy<=-89);
  assert.ok(path.midX>0);assert.ok(path.midX<path.dx);
 }
});
