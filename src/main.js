import {probe} from './probe.js'
import {cloudPass} from './clouds.js'
import {startJump,vertical} from './motion.js'
import {createDream} from './dreams.js'
import {titles,origin} from './routes.js'
import * as T from 'three'
import {move,spawn,height,deck} from './player.js'
import {atmosphere} from './atmosphere.js'
import * as audio from './audio.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),start=$('start'),menu=$('menu')
const keys=new Set()
let player=spawn(false),running=false,drag=false,muted=false,transition=0,steps=0,timer
const gain=()=>muted||!running?0:+$('volume').value/100
function hint(msg){
  clearTimeout(timer)
  $('hint').textContent=msg
  $('hint').hidden=false
  timer=setTimeout(()=>$('hint').hidden=true,5200)
}
function mute(){
  $('sound').classList.toggle('mute',muted=!muted)
  audio.volume(gain())
  if(running)hint(muted?'已靜音':'已開啟聲音')
}
function fail(message){
  start.disabled=false
  start.querySelector('span').textContent='重新載入'
  start.onclick=()=>location.reload()
  $('hint').style.bottom='48%'
  $('hint').hidden=false
  $('hint').textContent=message
}
async function init(){
  const gl=canvas.getContext('webgl2',{antialias:false})
  if(!gl)return fail('需要 WebGL 2。請啟用硬體加速或更換桌面瀏覽器。')
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.88
  const camera=new T.PerspectiveCamera(54,1,.035,125)
  let reflection,probeAge=0
  let pool,air,loading=false,elapsed=0,guideAt=32
  let world=0,dream=null
  const buttons=[...document.querySelectorAll('[data-world]')]
  async function choose(id,arrive=false){
    if(loading)return
    if(!id&&!pool){
      loading=start.disabled=true
      try{
        pool=await (await import('./pool.js')).load()
        pool.quality($('quality').selectedIndex)
      }catch(error){
        console.warn(error)
        if(arrive){transition=0;$('fade').style.opacity=0;pause();reset()}
        if(!dream)id=1
        else return
      }finally{
        loading=start.disabled=false
        if(!pool)hint('泳池暫時無法載入，可選其他場景或重新整理後重試')
      }
    }
    if(id&&pool){
      air.dispose()
      pool.dispose()
      pool=air=null
    }
    if(world===2||world===3){air?.dispose();air=null}
    if(!id&&!air){
      air=atmosphere(renderer,camera,pool.sun)
      air.resize($('quality').selectedIndex)
    }
    reflection?.dispose();reflection=null;probeAge=0
    dream?.dispose()
    world=id
    renderer.toneMappingExposure=.88
    audio.select(id)
    dream=id?createDream(id):null
    if(id===2||id===3){
      air=id===3?cloudPass(renderer,camera):atmosphere(renderer,camera,dream.sun,true)
      air.resize($('quality').selectedIndex)
    }
    $('title').textContent=titles[id]
    document.title='Dreamcore · '+titles[id]
    for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.world===id))
    reset(arrive)
    dream?.quality($('quality').selectedIndex)
    const link=new URL(location.href)
    link.hash=['pool','meadow','school','sky'][id]
    try{history.replaceState(null,'',link)}catch{}
  }
  buttons.forEach(b=>b.onclick=()=>choose(+b.dataset.world))
  function resize(){
    const level=$('quality').selectedIndex
    renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.5][level]))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
    dream?.quality(level)
    pool?.quality(level)
    air?.resize(level)
  }
  resize()
  addEventListener('resize',resize)
  $('quality').onchange=resize
  $('reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  $('volume').oninput=()=>audio.volume(gain())
  $('sound').onclick=mute
  let previous={...player}
  const floor=()=>dream?dream.floor(player):height(player.x,player.z)
  function reset(alternate=false){
    keys.clear()
    player=world?origin(world):spawn(alternate)
    dream?.reset()
    player.feet=floor()
    pool?.enter(alternate)
    elapsed=0
    guideAt=32
    previous={...player}
    audio.reset()
    renderer.shadowMap.needsUpdate=true
    steps=0
  }
  function pause(){
    if(!running)return
    running=drag=false
    keys.clear()
    document.exitPointerLock?.()
    document.body.classList.remove('play')
    $('pause').hidden=$('hint').hidden=true
    menu.hidden=$('settings').hidden=false
    menu.classList.add('paused')
    start.querySelector('span').textContent='繼續探索'
    audio.volume(0)
    if(transition){
      transition=0
      reset()
      $('fade').style.opacity=0
    }
  }
  $('pause').onclick=pause
  $('reset').onclick=()=>{reset();start.click()}
  function fallback(){
    if(!running)return
    $('pause').hidden=false
    hint('按住滑鼠拖曳環視　·　WASD 移動　·　Esc 暫停')
  }
  document.onpointerlockerror=fallback
  document.onpointerlockchange=()=>{
    if(document.pointerLockElement===canvas)$('pause').hidden=true
    else pause()
  }
  start.onclick=()=>{
    running=true
    menu.hidden=true
    document.body.classList.add('play')
    if(!menu.classList.contains('paused'))hint('WASD 移動　·　滑鼠環視　·　Shift 加速\nM 靜音　·　R 重置　·　Esc 暫停')
    audio.enable(gain()).catch(()=>hint('音訊無法啟用，仍可繼續探索'))
    try{canvas.requestPointerLock()?.catch(fallback)}catch{fallback()}
  }
  canvas.onmousedown=()=>drag=running
  window.onmouseup=()=>drag=false
  window.onmousemove=e=>{
    if(!running||transition||(!drag&&!document.pointerLockElement))return
    player.yaw-=e.movementX*.002
    player.pitch=T.MathUtils.clamp(player.pitch-e.movementY*.002,-1.5,1.5)
  }
  window.onblur=pause
  document.onvisibilitychange=()=>{if(document.hidden)pause()}
  window.onkeydown=e=>{
    if(!running||e.repeat)return
    if(e.code==='Escape')return pause()
    if(e.code==='KeyM')mute()
    if(transition)return
    if(e.code==='KeyR')return reset()
    if(e.code==='Space'){e.preventDefault();startJump(player,floor());return}
    if(e.code==='KeyE'){const m=dream?.toggle(player);if(m)hint(m);return}
    keys.add(e.code)
  }
  window.onkeyup=e=>keys.delete(e.code)
  const held=k=>Number(keys.has(k))
  let last=performance.now(),eye=1.6
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000)
    last=now
    if(loading)return
    if(running && transition){
      const old=transition
      transition+=dt
      if(old<.65 && transition>=.65){
        choose((world+1)%4,true)
        if(loading){$('fade').style.opacity=1;return}
      }
      $('fade').style.opacity=Math.max(0,1-Math.abs(transition-.65)/.65)
      if(transition>=1.3){transition=0;audio.volume(gain())}
    }else if(running){
      const {x,z}=player
      const event=(dream?dream.move.bind(dream):move)(player,held('KeyD')-held('KeyA'),held('KeyS')-held('KeyW'),dt,held('ShiftLeft')||held('ShiftRight'))
      if(event.edge){reset();hint('回到場景起點');return}
      elapsed+=dt
      if(event.firstLoop){audio.opened();guideAt=elapsed+24}
      if(elapsed>guideAt){
        hint(['水面盡頭有一道天光','白屋裡還有一扇門',dream?.looped?'右側傳來一聲輕響':'走向長廊盡頭','門邊有水聲'][world])
        guideAt=Infinity
      }
      const dry=world!==0||deck(player.x,player.z)||player.z< -9.34&&Math.abs(player.x)<=3
      const landed=vertical(player,floor(),dt)
      if(world===3&&player.feet< -3){reset();hint('回到階梯起點');return}
      audio.listen(player,eye,dt,!dry,world)
      if(player.air)steps=0
      else if(landed)steps=.95
      else if(!event.loop)steps+=Math.hypot(player.x-x,player.z-z)
      if(steps>.94){
        steps%=.94
        audio.play(dry?"dry":"wet",player.x,player.z,!!(held("ShiftLeft")||held("ShiftRight")))
        if(!dry)pool.splash(player.x,player.z,.66)
      }
      if(event.exit&&(world!==3||player.feet>=6.35)){transition=.001;keys.clear();audio.volume(0)}
      if(!Number.isFinite(player.x+player.z)||(!world&&(Math.abs(player.z)>17||Math.abs(player.x)>11)))reset()
    }
    const target=player.feet+1.6
    eye=player.air||Math.abs(target-eye)>.4?target:T.MathUtils.lerp(eye,target,1-Math.exp(-dt*20))
    camera.position.set(player.x,eye,player.z)
    camera.rotation.set(player.pitch,player.yaw,0,'YXZ')
    if(dream){
      dream.update(running||!menu.classList.contains('paused')?dt:0,camera,$('reduce').checked)
      probeAge+=dt
      if(!reflection&&world!==3&&probeAge>.55&&$('quality').selectedIndex&&renderer.extensions.has('EXT_color_buffer_float')){
        reflection=probe(renderer,dream.scene,world)
      }
      const indoor=world===1&&Math.abs(player.x)<3.15&&player.z< -8.65&&player.z> -15
      renderer.toneMappingExposure=T.MathUtils.lerp(renderer.toneMappingExposure,indoor?1.14:.88,1-Math.exp(-dt*2.1))
      if(air)air.draw(dream.scene,running&&!$('reduce').checked?dt:0)
      else renderer.render(dream.scene,camera)
      return
    }
    if((running&&!transition)||!menu.classList.contains('paused')){
      const impact=pool.update(dt,player,previous,$('reduce').checked)
      if(impact)audio.play('impact',impact.x,impact.z)
      previous.x=player.x
      previous.z=player.z
    }
    air.draw(pool.scene)
  }
  await choose(Math.max(0,['#pool','#meadow','#school','#sky'].indexOf(location.hash||'#meadow')))
  frame(last)
  start.disabled=false
  start.querySelector('span').textContent='進入夢境'
  renderer.setAnimationLoop(frame)
  canvas.onwebglcontextlost=()=>{pause();renderer.setAnimationLoop(null);fail('圖形連線中斷，請重新載入。')}
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    renderer.setAnimationLoop(null)
    reflection?.dispose()
    dream?.dispose()
    air?.dispose()
    pool?.dispose()
    renderer.dispose()
  })
}
init().catch(e=>{console.error(e);fail('場景載入失敗，請檢查連線後重試。')})

