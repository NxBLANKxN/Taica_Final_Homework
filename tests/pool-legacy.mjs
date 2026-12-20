// Historical Phase 1.2 capture only. Run against the single-pool build.
import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
mkdirSync('evidence/v12',{recursive:true})
const server=await preview({base:'/Dreamcore/',preview:{port:4179,host:'127.0.0.1',strictPort:true}})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const perf=process.argv.includes('--perf')
 const viewport=perf?{width:1920,height:1080}:{width:1280,height:720}
 const page=await browser.newPage({viewport})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1500))}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const url='http://127.0.0.1:4179/Dreamcore/'
 const shot=name=>page.screenshot({path:'evidence/v12/'+name+'.jpg',quality:94})
 const key=k=>page.keyboard.press(k)
 const enter=()=>page.click('#start',{timeout:7000})
 const wait=n=>page.waitForTimeout(n)
 if(!perf)await page.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(node,...args){
     if(node===this.context.destination){
       const dest=this.context.createMediaStreamDestination()
       connect.call(this,dest)
       const recorder=new MediaRecorder(dest.stream,{mimeType:'audio/webm'})
       const blobs=[]
       recorder.ondataavailable=e=>blobs.push(e.data)
       window.finishAudio=()=>new Promise(resolve=>{
         recorder.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(blobs).arrayBuffer())))
         recorder.stop()
       })
       recorder.start()
     }
     return connect.call(this,node,...args)
   }
   const gl=WebGL2RenderingContext.prototype
   const centers=new WeakSet(),send2=gl.uniform2f
   gl.uniform2f=function(l,x,z){
     if(centers.has(l))window.ball=[x,z]
     return send2.call(this,l,x,z)
   }
   const locations=new WeakSet()
   const loc=gl.getUniformLocation,send=gl.uniform3f
   gl.getUniformLocation=function(program,name){
     const l=loc.call(this,program,name)
     if(l&&name==='center')centers.add(l)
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
 await page.waitForSelector('#start:enabled')
 const device=await page.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 const info={device,viewport,browser:browser.version(),quality:'medium'}
 console.log(info)
 if(!perf)await shot('home')
 if(process.argv.includes('--quick')){console.log(errors);assert.deepEqual(errors,[]);await browser.close();server.httpServer.close();process.exit(0)}
 await enter()
 await wait(500)
 console.log('pointerLock',await page.evaluate(()=>!!document.pointerLockElement))
 if(perf){
   await page.evaluate(ms=>window.duration=ms,process.argv.includes("--short")?6500:60000)
   const result=await page.evaluate(()=>new Promise(resolve=>{
     let start=performance.now(),frames=0,dir=''
     const press=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
     function frame(t){
       let elapsed=t-start
       const k=Math.floor(elapsed/4500)%2?'KeyS':'KeyW'
       if(dir!==k){press('keyup',dir);press('keydown',k);dir=k}
       frames++
       if(elapsed<window.duration)requestAnimationFrame(frame)
       else {press('keyup',dir);resolve({frames,elapsed,fps:frames*1000/elapsed})}
     }
     requestAnimationFrame(frame)
   }))
   console.log(result)
   writeFileSync(process.argv.includes("--short")?'evidence/v12/short.json':'evidence/v12/perf.json',JSON.stringify({...info,...result,errors},null,2))
 }else{
   const pos=async()=>{const p=await page.evaluate(()=>window.eye);console.log(p);return p}
   const walk=async(k,until)=>{
     await page.keyboard.down(k)
     await page.waitForFunction(until,null,{timeout:15000})
     await page.keyboard.up(k)
     await wait(300)
     return pos()
   }
   await pos()
   await key('m')
   await key('m')
   await page.keyboard.down('Shift')
   await walk('w',()=>window.eye[2]<8.9)
   await wait(1500)
   await page.evaluate(()=>{document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown'));window.dispatchEvent(new MouseEvent('mousemove',{movementX:340,movementY:350}))})
   await wait(400)
   await wait(2800)
   await shot('ball')
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-340,movementY:-350})))
   await walk('w',()=>window.eye[2]<-2.4)
   await page.evaluate(()=>{document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown'));window.dispatchEvent(new MouseEvent('mousemove',{movementX:-1380}))})
   await wait(900)
   await shot('back')
   await key('r')
   await walk('w',()=>window.eye[2]<-12)
   await shot('steps')
   await walk('w',()=>window.eye[0]<-1)
   await wait(900)
   assert.ok((await pos())[2]>14)
   await key('r')
   await walk('d',()=>window.eye[0]>9.75)
   await page.keyboard.up('Shift')
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-505,movementY:215})))
   await wait(500)
   await shot('edge')
   await key('r')
   await page.waitForFunction(()=>Math.abs(window.eye[0])<.001)
   await walk('d',()=>window.eye[0]>.77)
   const initial=await page.evaluate(()=>window.ball)
   await walk('w',()=>window.eye[2]<8.28)
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementY:330})))
   await wait(460)
   await shot('push')
   const pushed=await page.evaluate(()=>window.ball)
   console.log({initial,pushed})
   assert.ok(initial[1]-pushed[1]>.45)
   await wait(2700)
   writeFileSync('evidence/v12/session.webm',Buffer.from(await page.evaluate(()=>window.finishAudio())))
   await key('r')
   await wait(400)
   assert.ok(Math.abs((await page.evaluate(()=>window.ball))[1]-8)<.08)
   await page.keyboard.down('w')
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await page.waitForSelector('#settings:visible')
   await page.keyboard.up('w')
   await page.selectOption('#quality',{index:2})
   await enter()
   await wait(700)
   await shot('high')
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await page.waitForSelector('#settings:visible')
   await page.selectOption('#quality',{index:0})
   await page.check('#reduce')
   await page.evaluate(()=>HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(Error('denied')))
   await enter()
   await page.waitForSelector('#pause:visible')
   await key('r')
   await wait(600)
   assert.ok(Math.abs((await pos())[2]-13.6)<.01)
   await page.click('#pause')
   await page.click('#reset')
   await wait(400)
   await key('Escape')
   await page.waitForSelector('#settings:visible')
   console.log('pause, low, denied, resume, reset OK')
   await page.route('**/irradiance.bin',route=>route.fulfill({body:'incomplete'}))
   await page.reload()
   await page.getByText(/場景載入失敗/).waitFor({timeout:7000})
   assert.ok(errors.some(e=>e.includes('incomplete irradiance volume')))
   await page.unroute('**/irradiance.bin')
   errors.length=0
   await page.addInitScript(()=>{window.AudioContext=class{constructor(){throw Error("audio denied")}}})
   await page.reload()
   await enter()
   await page.getByText(/音訊無法啟用/).waitFor({timeout:5000})
   await walk("w",()=>window.eye[2]<13)
   console.log("muted exploration OK")
   assert.deepEqual(errors,[])
   await page.route("**/pool-*.js",route=>route.abort())
   await page.reload()
   await page.getByText(/場景載入失敗/).waitFor({timeout:6000})
   assert.ok(errors.every(e=>/Failed to fetch dynamically imported module|Failed to load resource|Importing a module script failed/i.test(e)),errors.join(" "))
   errors.length=0
   await page.unroute("**/pool-*.js")
   await page.getByText("重新載入").click()
   await page.getByText("進入夢境").waitFor({timeout:6000})
   console.log("module retry OK")
   await page.addInitScript(()=>HTMLCanvasElement.prototype.getContext=()=>null)
   await page.reload()
   await page.getByText(/需要 WebGL/).waitFor()
   console.log('WebGL fallback OK')
 }
 assert.deepEqual(errors,[])
 const comparison=await browser.newPage()
 await comparison.goto(new URL('../evidence/compare.html',import.meta.url).href)
 for(const button of await comparison.locator('button').all()){
   await button.click()
   await comparison.waitForFunction(()=>Array.from(document.images).every(i=>i.naturalWidth===1280&&i.complete))
 }
 await comparison.locator('input').press('ArrowLeft')
 assert.equal(await comparison.locator('figure').evaluate(el=>el.style.getPropertyValue('--x')),'49%')
 console.log('comparison slider and four views OK')
} finally {await browser.close();server.httpServer.close()}

