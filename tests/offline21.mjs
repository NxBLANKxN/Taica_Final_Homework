import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('Missing scan'))errors.push(m.text().slice(0,500))})
 await page.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
 await page.goto(pathToFileURL('Dreamcore-Worlds.html').href)
 for(const id of [1,2,3,0]){
  await page.click('[data-world="'+id+'"]')
  await page.waitForSelector('#start:enabled')
  await page.click('#start')
  await page.waitForTimeout(1800)
  assert.ok(!await page.locator('#menu').isVisible())
  assert.equal(new URL(page.url()).hash,['#pool','#meadow','#school','#sky'][id])
  await page.keyboard.press('Escape')
 }
 assert.deepEqual(errors,[])
 console.log('Offline world selection OK')
 const base='evidence/phase21/'
 await page.goto(pathToFileURL(base+'index.html').href)
 assert.equal(await page.locator('article').count(),13)
 assert.ok(await page.evaluate(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>=1280)))
 await page.locator('button').last().click()
 await page.locator('input').first().press('ArrowLeft')
 assert.equal(await page.locator('article').first().evaluate(a=>a.style.getPropertyValue('--pos')),'49%')
 await page.locator('button').first().click()
 assert.deepEqual(errors,[])
 console.log('13 pairs, route photos and slider OK')
 // Contact sheet made from the gallery itself, with the original frames accessible in HTML.
 await page.evaluate(()=>{
  for(const a of document.querySelectorAll('article'))if(!['exterior','courtyard','sky','pool'].includes(a.id))a.remove()
  document.querySelectorAll('section,body>h2').forEach(o=>o.remove())
  document.querySelector('header div').remove()
  window.scrollTo(0,0)
 })
 await page.addStyleTag({content:'header{position:static} article{margin:10px 0} h2{margin:10px 0} body{padding:20px}'})
 await page.screenshot({fullPage:true,path:base+'overview.jpg',quality:93})
}finally{await b.close()}
