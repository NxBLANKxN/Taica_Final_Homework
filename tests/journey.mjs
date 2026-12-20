import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const dir='evidence/phase21/route'
fs.mkdirSync(dir,{recursive:true})
const server=await preview({base:'/Taica_Final_Homework/',preview:{port:4179,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const url='http://127.0.0.1:4179/Taica_Final_Homework/'
 const errs=[]
 page.on('pageerror',e=>errs.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,600))})
 page.on('response',r=>{if(r.status()>=400)errs.push(r.url())})
 await page.addInitScript(()=>{
  const gl=WebGL2RenderingContext.prototype,locations=new WeakSet()
  window.live={}
  for(const kind of ['Buffer','Texture','Program']){
   const resources=new Set()
   const create=gl['create'+kind],remove=gl['delete'+kind]
   gl['create'+kind]=function(){
    const r=create.call(this);resources.add(r);window.live[kind]=resources.size;return r
   }
   gl['delete'+kind]=function(r){
    resources.delete(r);window.live[kind]=resources.size;return remove.call(this,r)
   }
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(node,...args){
   if(node===this.context.destination){
    window.meter=this.context.createAnalyser()
    connect.call(this,window.meter)
   }
   return connect.call(this,node,...args)
  }
  const loc=gl.getUniformLocation,send=gl.uniform3f
  gl.getUniformLocation=function(program,name){
    const l=loc.call(this,program,name)
    if(l&&name==='cameraPosition')locations.add(l)
    return l
  }
  gl.uniform3f=function(l,x,y,z){
    if(locations.has(l)&&y>0)window.eye=[x,y,z]
    return send.call(this,l,x,y,z)
  }
 })

 await page.goto(url)
 await page.waitForSelector('#start:enabled')
 await page.reload()
 await page.click('#start')
 const waitFor=fn=>page.waitForFunction(fn,null,{timeout:19000})
 const wait=ms=>page.waitForTimeout(ms)
 const shot=name=>page.screenshot({path:dir+'/'+name+'.jpg',quality:93})
 async function walk(k,fn){
  await page.keyboard.down('Shift')
  await page.keyboard.down(k)
  await waitFor(fn)
  await page.keyboard.up(k)
  await page.keyboard.up('Shift')
 }
 const level=()=>page.evaluate(()=>{
  const data=new Float32Array(2048)
  window.meter.getFloatTimeDomainData(data)
  return Math.max(...data.map(Math.abs))
 })
 await wait(1300)
 assert.ok(await level()>0)
 await page.keyboard.press('m');await wait(550)
 assert.ok(await level()<.0001)
 await page.keyboard.press('m')
 const rounds=[]
 for(let i=0;i<2;i++){
  await walk('w',()=>window.eye[2]<-10.3)
  if(!i){await wait(550);await shot('house')}
  await walk('w',()=>location.hash==='#school');await wait(1200)
  await walk('w',()=>window.eye[2]<-9)
  await walk('w',()=>window.eye[2]>6)
  await walk('w',()=>window.eye[2]<.15)
  await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:785})))
  await wait(350)
  if(!i)await shot('reveal')
  await walk('w',()=>window.eye[0]>4)
  if(!i)await shot('desks')
  await walk('w',()=>location.hash==='#sky');await wait(1300)
  await walk('w',()=>window.eye[2]<-9)
  if(!i)await shot('suspended')
  await walk('w',()=>location.hash==='#pool');await wait(1400)
  if(!i)await shot('return')
  await walk('d',()=>window.eye[0]>-.08)
  await walk('w',()=>window.eye[2]<-5)
  if(!i)await shot('water')
  await walk('w',()=>location.hash==='#meadow');await wait(1400)
  rounds.push(await page.evaluate(()=>window.live))
  console.log('round',i+1,rounds[i],errs)
 }
 assert.deepEqual(errs,[])
 assert.deepEqual(rounds[0],rounds[1])
 fs.writeFileSync(dir+'/resources.json',JSON.stringify(rounds))
 await page.keyboard.press('Escape')
 await page.selectOption('#quality',{index:0})
 await page.click('[data-world="2"]')
 await page.click('#start')
 await walk('w',()=>window.eye[2]<5)
 await page.keyboard.press('r')
 await waitFor(()=>window.eye[2]>10.9)
 await page.keyboard.press('Escape')
 assert.deepEqual(errs,[])
 await page.route('**/pool-*.js',route=>route.abort())
 await page.reload()
 await page.waitForSelector('#start:enabled')
 await page.click('[data-world="0"]')
 await page.waitForSelector('#hint:not([hidden])',{state:'attached',timeout:6000})
 assert.ok(page.url().endsWith('#school'))
 assert.match(await page.innerText('#hint'),/泳池/)
 await page.click('[data-world="1"]')
 assert.ok(page.url().endsWith('#meadow'))
 await page.unroute('**/pool-*.js')
 await page.reload()
 await page.click('[data-world="0"]')
 await waitFor(()=>location.hash==='#pool')
 console.log('fallback and retry OK')
}finally{await browser.close();server.httpServer.close()}
