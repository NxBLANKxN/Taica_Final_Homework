import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1800,height:1200}})
 await page.goto(new URL('../evidence/phase-1.2.html',import.meta.url).href)
 const images=page.locator('main img')
 assert.equal(await images.count(),18)
 assert.ok(await images.evaluateAll(all=>all.every(el=>el.complete&&el.naturalWidth>0)))
 await images.first().click()
 assert.ok(await page.locator('dialog').isVisible())
 await page.keyboard.press('Escape')
 await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)})
 const y=await page.locator('h2').nth(2).evaluate(el=>el.getBoundingClientRect().top)
 await page.screenshot({path:'evidence/v12/three-way.jpg',clip:{x:0,y:0,width:1800,height:Math.floor(y)},quality:95})
 console.log('18 images and zoom OK')
}finally{await browser.close()}
