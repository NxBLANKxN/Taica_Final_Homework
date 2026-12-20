// All ambient layers are synthesized locally. The same audio graph works offline.
export function ambience(ctx,output,room){
 const noise=ctx.createBuffer(2,ctx.sampleRate*9,ctx.sampleRate)
 for(let ch=0;ch<2;ch++){
  const data=noise.getChannelData(ch)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 let world=-1,bed,delay=0,active=new Set(),sources=new Set(),height=0
 const gain=(v,to)=>{const n=ctx.createGain();n.gain.value=v;n.connect(to);return n}
 const at=()=>ctx.currentTime
 function run(s,t,end){
  const group=sources
  group.add(s);s.onended=()=>{group.delete(s);s.disconnect()}
  s.start(t);if(end)s.stop(end)
 }
 function mod(p,hz,depth){
  const osc=ctx.createOscillator(),amount=ctx.createGain()
  osc.frequency.value=hz;amount.gain.value=depth
  osc.connect(amount).connect(p);run(osc,at())
 }
 function wind(freq,q,v,hz){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gain(v,bed)
  s.buffer=noise;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q
  s.connect(f).connect(g);mod(f.frequency,hz,freq*.23);mod(g.gain,hz*.67,v*.47);run(s,at())
 }
 function note(freq,vol,duration,offset=0,pan=0,slide=1){
  const t=at()+offset,o=ctx.createOscillator(),p=ctx.createStereoPanner(),g=gain(0,p)
  p.pan.value=pan;p.connect(bed);p.connect(room)
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*slide,t+duration*.64)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.018,duration*.12))
  g.gain.exponentialRampToValueAtTime(.00001,t+duration)
  o.connect(g);run(o,t,t+duration+.02)
 }
 function bell(f,v,offset=0,pan=0){
  for(const [r,a,d] of [[1,1,3.3],[2.012,.33,1.8],[3.93,.12,.72]])note(f*r,v*a,d,offset,pan)
 }
 function rustle(hz,v,d,pan){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),p=ctx.createStereoPanner(),g=gain(0,p),t=at()
  p.pan.value=pan;p.connect(bed)
  s.buffer=noise;s.playbackRate.value=.9+Math.random()*.22
  f.type='bandpass';f.Q.value=.85;f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(hz*.43,t+d)
  s.connect(f).connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.00001,t+d)
  run(s,t,t+d)
 }
 function change(id){
  if(world===id)return
  const t=at()
  if(bed){
   const old=bed
   old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.065)
   for(const s of sources)s.stop(t+.35)
   active.add(old);setTimeout(()=>{old.disconnect();active.delete(old)},450)
  }
  sources=new Set();world=id;delay=[2,3.4,6,2.8][id]
  bed=gain(0,output);bed.gain.setTargetAtTime(1,t,.32)
  // Pool ambience comes from spatial water recordings.
  if(id===1){wind(235,1.15,.15,.081);wind(2200,1.6,.029,.18)}
  if(id===2){wind(106,3,.083,.067);wind(490,4,.018,.139)}
  if(id===3){wind(320,1.45,.134,.069);wind(965,2,.04,.14)}
 }
 function update(dt,p,y){
  if(world===1)bed.gain.setTargetAtTime(p.z< -9?.065:1,at(),.45)
  height=y-1.5
  delay-=dt
  if(delay>0)return
  delay=[5,8,19,10][world]+Math.random()*5
  const side=Math.random()*1.4-.7

  if(world===1&&p.z> -9){
   for(let i=0;i<3;i++)note([2100,2520,2090][i],.013,.24,i*.165,side,i===1?.72:1.26)
  }
  if(world===2){bell(493.88,.032,0,-.42);bell(369.99,.031,1.1,-.28)}
  if(world===3){bell(659.25,.022,0,side);bell(987.77,.012,.54,-side)}
 }
 let left=false
 function step(fast){
  left=!left
  if(world===1){
   const side=left?-.21:.21
   rustle(1840,fast?.109:.082,.32,side);rustle(275,.28,.19,side)
   note(fast?115:94,.053,.135,0,side,.44)
  }
  if(world===3)bell(523.25*Math.pow(2,Math.round(height/1.6)*.25),.009,0,left?-.26:.26)
 }
 function open(){rustle(375,.094,.73,.86);note(184,.024,.85,.21,.82,.64);note(83,.033,.39,.87,.68)}
 return {change,update,step,open}
}
