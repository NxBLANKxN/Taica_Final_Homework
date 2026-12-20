import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'sample'
assert.match(tag,/^[a-zA-Z0-9_-]+$/)
const sustained=process.argv.includes('--continuous')
const url=process.argv[3]||'http://127.0.0.1:4198/'
const dir='evidence/phase21/'+tag
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await b.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const report={version:b.version(),errors,worlds:{}}
 const selected=process.argv.slice(4).filter(k=>['meadow','school','sky','pool'].includes(k))
 for(const world of selected.length?selected:sustained?['pool']:['meadow','school','sky','pool']){
  await page.goto('about:blank')
  await page.goto(url+'#'+world)
  await page.waitForSelector('#start:enabled')
  await page.click('#start')
  await page.waitForTimeout(5550)
  if(errors.length)throw Error(errors.join('\n'))
  assert.equal(await page.locator('#menu').isVisible(),false)
  report.gpu=await page.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
  await page.screenshot({path:dir+'/'+world+'.jpg',quality:94})
  report.worlds[world]=await page.evaluate(async duration=>{
   const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
   const times=[],start=await frame()
   let t=start,last=''
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
   while(t-start<duration){
    const code=Math.floor((t-start)/3000)%2?'KeyS':'KeyW'
    if(last!==code){if(last)key('keyup',last);key('keydown',code);last=code}
    const next=await frame();times.push(next-t);t=next
   }
   key('keyup',last)
   times.sort((a,b)=>a-b)
   return {frames:times.length,ms:t-start,fps:+(1000*times.length/(t-start)).toFixed(2),p95:times[Math.floor(times.length*.95)]}
  },60000)
  console.log(world,report.worlds[world],errors)
  await page.keyboard.press('r')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#menu')
  await page.click('#start')
  await page.keyboard.press('m')
  fs.writeFileSync(dir+'/result.json',JSON.stringify(report,null,2))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
