import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildExit,exitWall,exitTrigger,exitRadius} from '../src/classroom.js'
import {walk} from '../src/routes.js'
test('側框、門楣、門檻與牆面相交，門洞封住天空',()=>{
 const parts=[]
 buildExit((...b)=>parts.push(b),'wall','green','wood','portal')
 const {x,top,half,depth}=exitWall
 const contains=(a,b,c,kind)=>parts.some(([u,v,w,l,h,d,k])=>(!kind||k===kind)&&Math.abs(a-u)<=l/2+1e-6&&Math.abs(b-v)<=h/2+1e-6&&Math.abs(c-w)<=d/2+1e-6)
 for(let y=.02;y<3.9;y+=.04)for(let z=-1.5;z<1.51;z+=.03)assert.ok(contains(x+.025,y,z))
 for(const s of [-1,1])assert.ok(contains(x-depth/2+.004,1,s*(half+.04),'wood'))
 assert.ok(contains(x,top+.3,0,'wall'))
 assert.ok(contains(x-.1,.02,0))
})
test('走到門框才轉場，靠牆走不會誤觸',()=>{
 for(const z of [0,exitRadius+.1]){
  const p={x:10.05,z,yaw:0}
  assert.equal(walk(2,p,1,0,.1,false,true,[]).exit,false)
  const ev=walk(2,p,1,0,.1,true,true,[])
  assert.equal(ev.exit,z===0)
  assert.equal(p.x>exitTrigger,z===0)
 }
})
import {buildEntrance} from '../src/classroom.js'
test('走廊牆裙、踢腳板和門楣接合，通道保持暢通',()=>{
 const parts=[]
 buildEntrance((...p)=>parts.push(p),'wall','green','wood')
 const at=(x,y,z)=>parts.some(([a,b,c,w,h,d])=>Math.abs(x-a)<=w/2+1e-6&&Math.abs(y-b)<=h/2+1e-6&&Math.abs(z-c)<=d/2+1e-6)
 for(const s of [-1,1])for(let z=1.11;z<2;z+=.01){
  assert.ok(at(1.88,.59,z*s))
  assert.ok(at(1.82,1.11,z*s))
  assert.ok(at(1.81,.1,z*s))
 }
 for(let z=-1.15;z<=1.15;z+=.01)assert.ok(at(1.81,3.09,z))
 for(let x=1.7;x<2.36;x+=.025)for(const z of [-.85,0,.85])assert.ok(!at(x,1.6,z))
})
