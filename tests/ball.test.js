import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,createBall,radius} from '../src/ball.js'
const far={x:-9,z:9}
function run(b,frames,dt=1/60){
  for(let i=0;i<frames;i++){
    advance(b,far,far,dt,i*dt)
    assert.ok(b.y>.23 && b.y<.23+radius)
  }
}
test('停留三分鐘仍浸水，無距離觸發',()=>{
  const b=createBall()
  for(let i=0;i<1800;i++){
    const close={x:b.x,z:b.z+1}
    assert.equal(advance(b,close,close,.1,i/10),0)
    assert.ok(b.y>.32&&b.y<.41)
  }
})
test('碰撞推動、旋轉及衰減，衝刺比走路快',()=>{
  const speeds=[2.6,4.5].map(v=>{
    const b=createBall()
    assert.ok(advance(b,{x:.85,z:8.45},{x:.85,z:8.45+v*.1},.1,.1)>0)
    assert.ok(b.vz<0&&b.spinX<0)
    const speed=-b.vz
    run(b,300)
    assert.ok(Math.abs(b.vz)<.1)
    return speed
  })
  assert.ok(speeds[1]>speeds[0])
})
test('衝擊四面池壁、柱腳及樓梯後反彈',()=>{
  for(const [x,z,vx,vz] of [[9,5,6,0],[-9,5,-6,0],[5,13.5,0,6],[5,-13.5,0,-6],[2.7,3,0,-6],[0,-8.5,0,-6]]){
    const b={...createBall(),x,z,vx,vz}
    run(b,1,.1)
    assert.ok(b.vx*vx+b.vz*vz<0)
    assert.ok(Math.abs(b.x)<=9.5-radius&&Math.abs(b.z)<=14-radius)
    if(x===0)assert.ok(b.z>=-9+radius)
    if(x===2.7)assert.ok(b.z>=2.6+radius)
  }
})
test('10 與 60 FPS 的一秒漂移差小於一公分',()=>{
  const a={...createBall(),vx:2},b={...a}
  run(a,10,.1);run(b,60)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
})
