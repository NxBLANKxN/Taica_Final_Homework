import fs from 'node:fs'
const dir='evidence/phase21/'
const names={meadow:'無盡草原',exterior:'白屋外牆與屋簷',side:'側窗與排水管',joinery:'木門近景',school:'寂靜校園',courtyard:'走廊外的中庭',timber:'教室門與五金',sky:'天空階梯',clouds:'俯視雲海',portal:'階梯終點',pool:'無人泳池',column:'磁磚、水線與焦散',steps:'泳池出口'}
const route={house:'白屋內部',reveal:'第二次經過長廊',desks:'教室出口',suspended:'門邊的紅球',return:'回到泳池',water:'水中階梯'}
const result=key=>JSON.parse(fs.readFileSync(dir+key+'/result.json','utf8')).worlds
const before=result('before'),after=fs.existsSync(dir+'after/result.json')?result('after'):{}
if(fs.existsSync(dir+'adjusted/result.json')){
 Object.assign(after,result('adjusted'))
}
const groups=Object.keys(names).filter(k=>fs.existsSync(dir+'after/'+k+'.jpg'))
const cards=groups.map(k=>{
 const metric=after[k]?before[k].fps.toFixed(2)+' → '+after[k].fps.toFixed(2)+' FPS':''
 return `<article id="${k}"><h2>${names[k]} <small>${metric}</small></h2>
 <div class="pair"><a href="before/${k}.jpg"><img alt="Phase 2.0 ${names[k]}" src="before/${k}.jpg"></a>
 <a href="${k==='school'&&fs.existsSync(dir+'adjusted/school.jpg')?'adjusted':'after'}/${k}.jpg"><img alt="Phase 2.1 ${names[k]}" src="${k==='school'&&fs.existsSync(dir+'adjusted/school.jpg')?'adjusted':'after'}/${k}.jpg"></a></div>
 <input aria-label="${names[k]}對照" type="range" min="0" max="100" value="50">
 </article>`
}).join('')
fs.writeFileSync(dir+'index.html',`<!doctype html><html lang="zh-Hant"><meta charset=utf-8>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>夢境漫遊 ｜ Phase 2.1 實機對照</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:2.8%;max-width:1670px;background:#101b1b;color:#f6f2e8;font:16px system-ui}
h1{font-weight:500;letter-spacing:.13em;margin:.5em 0}h2{font-weight:500;font-size:20px;display:flex;align-items:center;justify-content:space-between}small,p,figcaption{color:#a9c7be}small{font-variant-numeric:tabular-nums;letter-spacing:.055em}
header{background:#101b1bf5;position:sticky;top:0;z-index:2;padding:10px 0;display:flex;justify-content:space-between;align-items:center;gap:10px}
button,select,a{font:inherit;color:inherit}button,select{background:#203837;border:1px solid #5a7773;border-radius:8px;padding:7px 14px;cursor:pointer}
[aria-pressed=true]{background:#e1e7d5;color:#152220}
article{scroll-margin-top:85px;margin:1.4rem 0 2.5rem}
.pair,section{display:grid;grid-template-columns:1fr 1fr;gap:12px;position:relative}
img{display:block;width:100%;border-radius:5px}a{display:block}
figure{margin:0}figcaption{padding:8px 0}input{width:100%;accent-color:#ff7761;display:none}
.slide input{display:block}.slide .pair{display:block}.slide .pair a+a{position:absolute;inset:0;clip-path:inset(0 0 0 var(--pos,50%))}
.slide .pair:after{content:'';position:absolute;top:0;bottom:0;left:var(--pos,50%);width:2px;background:white;pointer-events:none}
@media(max-width:600px){body{font-size:13px}header{flex-wrap:wrap}h2{font-size:16px}.pair{gap:4px}}
</style>
<small>DREAMCORE　 /　ENVIRONMENT STUDY　·　02.1</small>
<h1>夢境漫遊　實機對照</h1>
<p>Edge　·　Intel UHD Graphics　·　中畫質　／　入口 1920 × 1080　·　近景 1440 × 810　·　校園中畫質內部最高 900p</p>
<header><span>左　Phase 2.0　　 右　Phase 2.1</span><div><button aria-pressed="true">並列</button> <button aria-pressed="false">滑動</button> <select aria-label="視角">${groups.map(k=>'<option value="'+k+'">'+names[k]+'</option>').join('')}</select></div></header>
${cards}<h2>走完一輪　<small>Phase 2.1　／　1280 × 720</small></h2>
<section>${Object.entries(route).map(([key,name])=>'<figure><a href="route/'+key+'.jpg"><img src="route/'+key+'.jpg" alt="'+name+'"></a><figcaption>'+name+'</figcaption></figure>').join('')}</section>
<h2>建築細節　<small>Phase 2.1　／　1440 × 810</small></h2>
<section>${Object.entries({eaves:'簷下與雨槽',rear:'白屋背面',inside:'回望窗外',back:'從泳池回望拱門'}).map(([k,n])=>'<figure><a href="extra/'+k+'.jpg"><img src="extra/'+k+'.jpg" alt="'+n+'"></a><figcaption>'+n+'</figcaption></figure>').join('')}</section>
<p>按圖片可開啟原圖。兩版使用相同按鍵與位置條件，近景停點會因畫格時間略有差異。FPS 為各境獨立往返 60 秒的平均值。</p>
<script>
const buttons=document.querySelectorAll('button')
buttons.forEach((button,i)=>button.onclick=()=>{
 const target=Array.from(document.querySelectorAll('article')).find(o=>o.getBoundingClientRect().bottom>90)
 document.body.classList.toggle('slide',i===1)
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 target?.scrollIntoView()
})
document.querySelectorAll('input').forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--pos',r.value+'%'))
document.querySelector('select').onchange=e=>document.getElementById(e.target.value).scrollIntoView()
</script></html>`)
