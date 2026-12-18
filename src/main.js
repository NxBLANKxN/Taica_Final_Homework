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
  const pool=await (await import('./pool.js')).load()
  const air=atmosphere(renderer,camera,pool.sun)
  function resize(){
    const level=$('quality').selectedIndex
    renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.5][level]))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
    pool.quality(level)
    air.resize(level)
  }
  resize()
  addEventListener('resize',resize)
  $('quality').onchange=resize
  $('reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  $('volume').oninput=()=>audio.volume(gain())
  $('sound').onclick=mute
  let previous={...player}
  function reset(alternate=false){
    keys.clear()
    player=spawn(alternate)
    pool.enter()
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
      reset(true)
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
    keys.add(e.code)
  }
  window.onkeyup=e=>keys.delete(e.code)
  const held=k=>Number(keys.has(k))
  let last=performance.now(),eye=1.6
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000)
    last=now
    if(running && transition){
      const old=transition
      transition+=dt
      if(old<.65 && transition>=.65)reset(true)
      $('fade').style.opacity=Math.max(0,1-Math.abs(transition-.65)/.65)
      if(transition>=1.3){transition=0;audio.volume(gain())}
    }else if(running){
      const {x,z}=player
      const event=move(player,held('KeyD')-held('KeyA'),held('KeyS')-held('KeyW'),dt,held('ShiftLeft')||held('ShiftRight'))
      const dry=deck(player.x,player.z)||player.z< -9.34&&Math.abs(player.x)<=3
      audio.listen(player,eye,dt,!dry)
      steps+=Math.hypot(player.x-x,player.z-z)
      if(steps>.94){
        steps%=.94
        audio.play(dry?"dry":"wet",player.x,player.z,!!(held("ShiftLeft")||held("ShiftRight")))
        if(!dry)pool.splash(player.x,player.z,.66)
      }
      if(event.exit){transition=.001;keys.clear();audio.volume(0)}
      if(!Number.isFinite(player.x+player.z)||Math.abs(player.z)>17||Math.abs(player.x)>11)reset()
    }
    const target=height(player.x,player.z)+1.6
    eye=Math.abs(target-eye)>.4?target:T.MathUtils.lerp(eye,target,1-Math.exp(-dt*20))
    camera.position.set(player.x,eye,player.z)
    camera.rotation.set(player.pitch,player.yaw,0,'YXZ')
    if((running&&!transition)||!menu.classList.contains('paused')){
      const impact=pool.update(dt,player,previous,$('reduce').checked)
      if(impact)audio.play('impact',impact.x,impact.z)
      previous.x=player.x
      previous.z=player.z
    }
    air.draw(pool.scene)
  }
  frame(last)
  start.disabled=false
  start.querySelector('span').textContent='進入夢境'
  renderer.setAnimationLoop(frame)
  canvas.onwebglcontextlost=()=>{pause();renderer.setAnimationLoop(null);fail('圖形連線中斷，請重新載入。')}
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    renderer.setAnimationLoop(null)
    pool.leave()
    air.dispose()
    pool.dispose()
    renderer.dispose()
  })
}
init().catch(e=>{console.error(e);fail('場景載入失敗，請檢查連線後重試。')})

