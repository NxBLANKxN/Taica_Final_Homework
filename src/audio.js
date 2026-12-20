import {ambience} from './soundscape.js'
let landscape,worldId=0,footY=0
export function select(id){worldId=id;landscape?.change(id)}
export function opened(){landscape?.open();if(ctx)play("echo",1.56,8)}
let ctx,master,room,load,ambient=4,wet=false
const clips={},voices=new Set(),last={}
export function volume(v){
  if(master)master.gain.setTargetAtTime(v*.53,ctx.currentTime,.03)
}
// A finite stereo impulse, never connected as a playing noise source.
function hall(){
  const rate=ctx.sampleRate,buf=ctx.createBuffer(2,Math.floor(rate*3.8),rate)
  for(let ch=0;ch<2;ch++){
    const data=buf.getChannelData(ch)
    let lp=0
    for(let i=Math.floor(.034*rate);i<data.length;i++){
      const t=i/rate
      lp+=(Math.random()*2-1-lp)*.68/(1+t*3)
      data[i]=lp*Math.exp(-1.95*t)
    }
    for(const delay of [.039,.056,.079,.123])data[Math.floor((delay+ch*.002)*rate)]+=2
  }
  const ir=ctx.createConvolver()
  ir.buffer=buf
  const send=ctx.createGain()
  send.gain.value=.62
  ir.connect(send).connect(master)
  return ir
}
export async function enable(v){
  if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.gain.value=0
    master.connect(ctx.destination)
    room=hall()
    landscape=ambience(ctx,master,room)
    landscape.change(worldId)
    load=Promise.allSettled(['water1','water2','water3','hard1','hard2','hard3'].map(async name=>{
      const res=await fetch(import.meta.env.BASE_URL+'assets/audio/'+name+'.ogg')
      if(!res.ok)throw Error(name)
      clips[name]=await ctx.decodeAudioData(await res.arrayBuffer())
    }))
  }
  volume(v)
  await ctx.resume()
  await load
  if(!Object.keys(clips).length)throw Error('audio')
}
export function reset(){
  for(const s of voices)s.stop()
  voices.clear()
  ambient=4
  wet=false
}
export function play(kind,x,z,fast=false){
  if(!ctx||!room||voices.size>=10)return
  const echo=kind==='echo',dry=kind==='dry'||echo,far=kind==='shore',drop=kind==='drop',impact=kind==='impact'
  if(dry&&worldId===1&&z>=-9){landscape.step(fast);return}
  if(dry&&worldId===3)landscape.step(fast)
  const type=dry?'hard':'water'
  const index=last[type]=((last[type]??0)+1+Math.floor(Math.random()*2))%3
  const clip=clips[type+(index+1)]||clips[type+1]
  if(!clip)return
  const source=ctx.createBufferSource(),gain=ctx.createGain(),pos=ctx.createPanner()
  source.buffer=clip
  const rate=(dry?.86:far?.68:drop?1.46:fast?1.18:1)+Math.random()*.12
  source.playbackRate.value=rate
  pos.setPosition(x,dry?footY+.3:footY+.12,z)
  pos.refDistance=1.6
  pos.rolloffFactor=.65
  const start=ctx.currentTime+(echo?.64:0),offset=dry?0:far?.18:drop?clip.duration*.69:.38+Math.random()*.32
  const duration=Math.min((clip.duration-offset)/rate,far?3:drop?.28:fast?.33:.52)
  const level=echo?.165:dry?[.38,.28,.44,.18][worldId]:far?.23:drop?.16:impact?.68:fast?.56:.43
  gain.gain.setValueAtTime(0,start)
  gain.gain.linearRampToValueAtTime(level,start+(far?.22:dry?.003:.021))
  gain.gain.setTargetAtTime(0,start+duration*.55,duration*.09)
  source.connect(gain).connect(pos)
  pos.connect(master)
  if(worldId!==1)pos.connect(room)
  voices.add(source)
  source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect();pos.disconnect()}
  source.start(start,offset)
  source.stop(start+duration)
}
export function listen(p,y,dt,inWater,world=0){
  if(!ctx||!room)return
  footY=y-1.6
  landscape.update(dt,p,y)
  ctx.listener.setPosition(p.x,y,p.z)
  ctx.listener.setOrientation(-Math.sin(p.yaw),0,-Math.cos(p.yaw),0,1,0)
  if(world===3&&p.z>=-10)ambient=.4
  if(world&&!(world===3&&p.z< -10))return
  if(wet&&!inWater)play('drop',p.x,p.z)
  wet=inWater
  ambient-=dt
  if(ambient<0){
    if(world===3)play('shore',0,-14)
    else play(Math.random()<.45?'drop':'shore',Math.random()<.5?-9:9,Math.random()*24-12)
    ambient=4+Math.random()*8
  }
}
