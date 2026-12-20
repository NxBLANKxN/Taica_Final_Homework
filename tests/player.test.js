import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,valid,move,height} from '../src/player.js'

function walk(p,x,z,n=100){
  for(let i=0;i<n;i++){
    move(p,x,z,.5,true)
    assert.ok(valid(p.x,p.z))
  }
}
test('兩個出生點可通行且不自動觸發',()=>{
  for(const flag of [true,false]){
    const p=spawn(flag)
    assert.ok(valid(p.x,p.z))
    assert.deepEqual(move(p,0,0,.05),{exit:false})
  }
})
test('步速、斜走與視角',()=>{
  for(const fast of [true,false])for(const dx of [0,1]){
    const p=spawn(false)
    p.yaw=Math.PI/2
    move(p,dx,-1,.1,fast)
    assert.ok(Math.abs(Math.hypot(p.x,p.z-13.6)-(fast?.45:.26))<1e-6)
    assert.ok(p.x<0)
  }
})
test('低幀率衝刺無法穿過兩根柱與四面牆',()=>{
  for(const sign of [-1,1]){
    const p=spawn(false)
    p.x=sign*2.7
    walk(p,0,-1)
    assert.ok(p.z>=2.88)
    walk(p,sign,0)
    assert.ok(Math.abs(p.x)<=10.72)
    walk(p,0,1)
    assert.ok(p.z<=15.72)
    p.x=5.4*sign
    walk(p,0,-1)
    assert.ok(p.z>=-15.32 && p.z<-15.2)
    walk(p,-sign,0)
    assert.ok(Math.abs(p.x)>=3.28)
  }
})
test('往返階梯與出口',()=>{
  const p=spawn(false)
  walk(p,0,-1,62)
  assert.equal(height(p.x,p.z),2.4)
  walk(p,1,0,9)
  assert.ok(p.x>3 && height(p.x,p.z)<.4)
  walk(p,-1,0,6)
  assert.ok(p.x>=3.28)
  walk(p,0,1,16)
  walk(p,-1,0,7)
  walk(p,0,1)
  assert.ok(p.z>15)
  walk(p,0,-1)
  assert.ok(move(p,0,0,.1).exit)
})
test('不靠近球仍可從側拱轉往出口',()=>{
  const p=spawn(false)
  p.x=-5.4
  walk(p,0,-1,42)
  walk(p,1,0,12)
  walk(p,0,-1)
  assert.ok(move(p,0,0,.1).exit)
})
