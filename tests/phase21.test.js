import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {walk} from '../src/routes.js'
import {createDream} from '../src/dreams.js'
import data from '../src/roomData.js'

test('屋後舊校園走廊已無碰撞，白屋背牆仍阻擋玩家',()=>{
 const p={x:0,z:-26,yaw:0}
 for(let i=0;i<40;i++)walk(1,p,0,1,.1,true,false,[])
 assert.ok(p.z>=-15.85&&p.z<=-15.4)
})
test('每道出口使用無場景取樣的柔光材質，移除舊預覽幾何',()=>{
 for(const id of [1,2,3]){
  const dream=createDream(id)
  const gate=dream.scene.getObjectByName('threshold')
  assert.ok(gate)
  assert.ok(!gate.material.transparent&&!gate.material.fragmentShader.includes('sampler'))
  if(id===1){
   assert.equal(dream.scene.getObjectByName('downspout').geometry.type,'CylinderGeometry')
  }
  if(id===2){
   const p={x:0,z:-13.14,yaw:0}
   assert.ok(dream.move(p,0,-1,.1,false).firstLoop)
   const windows=dream.scene.getObjectByName('opened')
   assert.ok(windows.visible)
   dream.reset();assert.ok(!windows.visible)
  }
  dream.dispose()
 }
})
test('地板光照貼圖和體積探針尺寸與世界網格對應',()=>{
 for(const {volume,floor,size:[x,y,z]} of Object.values(data)){
  const buf=Buffer.from(volume,'base64')
  assert.equal(buf.length,x*y*z*4)
  assert.equal(Buffer.from(floor,'base64').length,x*z*16)
  const values=new Set(buf.filter((_,i)=>i%4===0))
  assert.ok(values.size>40)
 }
})
test('六組 PBR 素材與 Poly Haven 提供的原檔校驗值一致',()=>{
 const path='public/assets/scans/'
 let name,count=0
 for(const line of fs.readFileSync(path+'credits.txt','utf8').split(/\r?\n/)){
  if(line.includes('polyhaven.com/a/'))name=line.split(' ')[0]
  const map=line.match(/^(Diffuse|arm|nor_gl) .k ([0-9a-f]{32})$/)
  if(!map)continue
  const file=fs.readFileSync(path+name+'_'+map[1]+'.jpg')
  assert.equal(createHash('md5').update(file).digest('hex'),map[2])
  count++
 }
 assert.equal(count,18)
})
