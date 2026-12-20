import {chromium} from 'playwright-core'
import fs from 'node:fs'
const extra=process.argv.includes('--details')
const dir=extra?'evidence/phase21/extra':'evidence/phase21/'+(process.argv[2]==='before'?'before':'after')
fs.mkdirSync(dir,{recursive:true})
const url='http://127.0.0.1:4198/'
const b=await chromium.launch({channel:'msedge'})
try{
 const page=await b.newPage({viewport:{width:1440,height:810}})
 const errs=[]
 page.on('pageerror',e=>errs.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,400))})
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


 const names=extra?['eaves','rear','inside','back']:['exterior','joinery','side','courtyard','timber','clouds','portal','column','steps']
 const shot=async()=>{await page.waitForTimeout(650);await page.screenshot({path:dir+'/'+names.shift()+'.jpg',quality:95})}
 await page.goto(url+'#meadow')
 await page.waitForSelector('#start:enabled')
 await page.click('#start')
 const waitFor=async fn=>page.waitForFunction(fn,null,{timeout:23000})
 const wait=ms=>page.waitForTimeout(ms)
 async function walk(k,fn){
  await page.keyboard.down('Shift')
  await page.keyboard.down(k)
  await waitFor(fn)
  await page.keyboard.up(k)
  await page.keyboard.up('Shift')
  console.log(page.url(),await page.evaluate(()=>window.eye))
 }
 try{


 const look=async(x,y=0)=>{await page.evaluate(([movementX,movementY])=>{window.dispatchEvent(new MouseEvent('mousemove',{movementX,movementY}));document.querySelector('#hint').hidden=true},[x,y]);await shot()}
 const enter=async i=>{await page.keyboard.press('Escape');await page.click('[data-world="'+i+'"]');await page.click('#start');await wait(500)}
 if(extra){
 await walk('w',()=>window.eye[2]<-7.1)
 await walk('d',()=>window.eye[0]>6.7)
 await walk('w',()=>window.eye[2]<-12)
 await look(-785,-332)
 await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:785,movementY:332})))
 await walk('w',()=>window.eye[2]<-21)
 await look(-1245,-28)
 await page.keyboard.press('r')
 await waitFor(()=>window.eye[2]>15)
 await walk('w',()=>window.eye[2]<-12.2)
 await look(1100,62)
 await page.keyboard.press('Escape')
 await page.click('[data-world="0"]')
 await page.click('#start')
 await walk('w',()=>window.eye[2]<-4)
 await look(1490,15)
 }else if(process.argv.includes('--school')){
  names.splice(0,3)
  await enter(2)
  await walk('w',()=>window.eye[2]<5);await look(-522,25);await look(1160)
 }else{
 await walk('w',()=>window.eye[2]<-3.6)
 await walk('d',()=>window.eye[0]>5.35)
 await look(-322,-58)
 await walk('w',()=>window.eye[2]<-7.6)
 await look(-165)
 await enter(1);await walk('w',()=>window.eye[2]<-7.1);await walk('d',()=>window.eye[0]>5.83);await walk('w',()=>window.eye[2]<-10);await look(-640,-54)
 await enter(2);await walk('w',()=>window.eye[2]<5);await look(-522,25);await look(1160)
 await enter(3);await walk('w',()=>window.eye[2]<-5);await look(-502,265)
 await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:502,movementY:-180})));await walk('w',()=>window.eye[2]<-9);await look(0)
 await enter(0);await walk('w',()=>window.eye[2]<4.8);await look(338,79)
 await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-338,movementY:-79})))
 await walk('w',()=>window.eye[2]<-6);await look(0)
 }
 if(errs.length)throw Error(errs.join(' '))

 }catch(e){throw Error(['STOP',page.url(),await page.evaluate(()=>window.eye),errs.slice(0,3),e.message].join(" "))}
}finally{await b.close()}
