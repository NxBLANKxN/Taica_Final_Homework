import test from 'node:test'
import assert from 'node:assert/strict'
import {origin,ground,walk} from '../src/routes.js'
const run=(id,p,x,z,n,loop=false)=>{
 for(let j=0;j<n;j++){
  const e=walk(id,p,x,z,.1,true,loop,[])
  if(e.exit||e.loop||e.edge)return e
 }
 return {}
}
test('草原可直達內門，不能穿過外牆',()=>{
 const a=origin(1),b={...a,x:2}
 assert.ok(run(1,a,0,-1,80).exit)
 run(1,b,0,-1,80);assert.ok(b.z>=-8.6)
})
test('走廊繞回一次才能入教室',()=>{
 const p=origin(2)
 assert.ok(run(2,p,0,-1,56).loop)
 run(2,p,0,-1,24,true)
 run(2,p,1,0,12);assert.ok(p.x<1.74)
 assert.ok(run(2,p,1,0,24,true).exit)
})
test('階梯高度、邊界與門框',()=>{
 const p=origin(3)
 run(3,p,0,-1,19)
 run(3,p,1,0,5)
 assert.ok(p.x>2 && skyFloor(p.x,p.z)===-Infinity)
 assert.ok(run(3,p,1,0,10).edge)
 p.x=0
 assert.ok(run(3,p,0,-1,50).exit)
 assert.equal(ground(3,p.x,p.z),6.4)
})
import {createDream} from '../src/dreams.js'
test('校園實景的門扇、課桌碰撞、出口和重置',()=>{
 const room=createDream(2),p=origin(2)
 let event
 for(let i=0;i<60&&!event?.loop;i++) event=room.move(p,0,-1,.1,true)
 assert.ok(event.loop)
 let notice=false
 for(let i=0;i<24;i++)if(room.move(p,0,-1,.1,true).door)notice=true
 assert.ok(notice)
 // Stop mid-door and walk through the aisle.
 for(let i=0;i<8;i++)room.move(p,1,0,.1,true)
 for(let i=0;i<9;i++)room.move(p,0,1,.1,true)
 assert.ok(p.z<1.59-.43)
 for(let i=0;i<2;i++)room.move(p,0,-1,.1,true)
 let exit=false
 for(let i=0;i<19;i++)exit ||= !!room.move(p,1,0,.1,true).exit
 assert.ok(exit)
 room.reset()
 const q={...origin(2),z:0}
 for(let i=0;i<10;i++)room.move(q,1,0,.1,true)
 assert.ok(q.x<1.75)
 room.dispose()
})
import {skyFloor,startJump,vertical} from '../src/motion.js'
test('跳躍不能連按浮空，能降落於不同高度',()=>{
 for(const level of [0,.845,-.4]){
  const p={feet:0}
  assert.ok(startJump(p,0));assert.ok(!startJump(p,0))
  for(let i=0;i<4;i++)vertical(p,0,.1)
  assert.ok(p.feet>1.1)
  for(let i=0;i<12;i++)vertical(p,level,.1)
  assert.ok(!p.air);assert.equal(p.feet,level)
 }
})
test('木門預設關閉，可從兩側開門及關門',()=>{
 const house=createDream(1),p={...origin(1),z:-6.6}
 assert.equal(house.toggle(p),'木門開啟')
 for(let j=0;j<8;j++)house.move(p,0,0,.1,false)
 for(let j=0;j<14;j++)house.move(p,0,-1,.1,false)
 assert.ok(p.z< -10)
 p.yaw=Math.PI
 assert.equal(house.toggle(p),'木門關上')
 p.yaw=0
 for(let j=0;j<8;j++)house.move(p,0,0,.1,false)
 for(let j=0;j<10;j++)house.move(p,0,1,.1,false)
 assert.ok(p.z< -8.56)
 house.dispose()
})
test('草原走到遠端時回傳安全重置訊號，矮欄可跳過',()=>{
 const p={...origin(1),feet:ground(1,0,16)},f=[[-2,2,14.5,15,.91]]
 walk(1,p,0,-1,.1,true,false,f)
 walk(1,p,0,-1,.1,true,false,f)
 assert.ok(p.z>=15)
 startJump(p,ground(1,p.x,p.z))
 for(let j=0;j<9;j++){vertical(p,ground(1,p.x,p.z),.1);walk(1,p,0,-1,.1,true,false,f)}
 assert.ok(p.z<14)
 assert.ok(run(1,p,0,1,80).edge)
})
