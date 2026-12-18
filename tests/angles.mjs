import {preview} from 'vite'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const [version,folder] of [['v11','evidence/v11/dist'],['v12','dist']]){
  const server=await preview({build:{outDir:resolve(folder)},preview:{port:4194,host:'127.0.0.1',strictPort:true}})
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  try{
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.addInitScript(()=>{
     const gl=WebGL2RenderingContext.prototype,locations=new WeakSet()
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
   await page.goto('http://127.0.0.1:4194/')
   console.log(version,await page.locator('script[type=module]').first().getAttribute('src'))
   await page.click('#start:enabled')
   await page.keyboard.press('m')
   const walk=async(key,condition)=>{
     await page.keyboard.down(key)
     await page.waitForFunction(condition)
     await page.keyboard.up(key)
   }
   await page.keyboard.down('Shift')
   await walk('a',()=>window.eye[0]<-5.38)
   await walk('w',()=>window.eye[2]<-9.2)
   await page.keyboard.up('Shift')
   await page.waitForTimeout(650)
   const capture=async(name,x,y)=>{
     await page.evaluate(([movementX,movementY])=>{
       document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown'))
       window.dispatchEvent(new MouseEvent('mousemove',{movementX,movementY}))
     },[x,y])
     await page.waitForTimeout(500)
     console.log(name,await page.evaluate(()=>window.eye))
     await page.screenshot({path:'evidence/'+version+'/'+name+'.jpg',quality:96})
   }
   await capture('reverse',1340,version==='v11'?-27:-6)
   await capture('light',-1830,-185)
   await page.keyboard.press('r')
   await page.waitForFunction(()=>window.eye[0]===0)
   await page.keyboard.down('Shift')
   await walk('d',()=>window.eye[0]>5.38)
   await walk('w',()=>window.eye[2]<-9.2)
   await page.keyboard.up('Shift')
   await capture('sunward',-1300,version==='v11'?-55:-33)
   await capture('shaft',320,-168)
   assert.deepEqual(errors,[])
  }finally{await page.close();await new Promise(r=>server.httpServer.close(r))}
 }
}finally{await browser.close()}
