import test from 'node:test'
import assert from 'node:assert/strict'
import {createDream} from '../src/dreams.js'
import {origin,ground} from '../src/routes.js'
import {radius} from '../src/ball.js'

test('草原紅球上坡、貼地，在白屋前停止，重置時復位',()=>{
 const d=createDream(1),p=origin(1),ball=d.scene.getObjectByName('thread')
 const start=ball.position.clone()
 for(let i=0;i<160;i++){
  d.move(p,0,-1,.1,false)
  const {x,y,z}=ball.position
  assert.ok(Math.abs(y-radius-ground(1,x,z))<.001)
 }
 assert.ok(ball.position.y>start.y+1.7)
 assert.equal(ball.position.y,2.6+radius)
 assert.ok(ball.position.z> -8.56&&ball.position.z< -7.6)
 d.reset()
 assert.ok(ball.position.equals(start))
 d.dispose()
})
test('校園繞行後紅球才出現，提示音只觸發一次，重置還原燈具',()=>{
 const d=createDream(2),p=origin(2),ball=d.scene.getObjectByName('thread'),lamp=d.scene.getObjectByName('lamp')
 assert.ok(!ball.visible&&lamp.visible)
 let count=0
 for(let i=0;i<125;i++)if(d.move(p,0,-1,.1,true).firstLoop)count++
 assert.equal(count,1)
 assert.ok(ball.visible&&!lamp.visible)
 d.reset()
 assert.ok(!ball.visible&&lamp.visible)
 d.dispose()
})
test('木門只接受兩公尺內朝向門的手動操作',()=>{
 const d=createDream(1)
 assert.equal(d.toggle({x:0,z:-6,yaw:0}),undefined)
 assert.equal(d.toggle({x:0,z:-7,yaw:Math.PI}),undefined)
 assert.equal(d.toggle({x:0,z:-7,yaw:0}),'木門開啟')
 d.dispose()
})
