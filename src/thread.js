import * as T from 'three'
import {ground} from './routes.js'
import {rubber} from './effects.js'
import {radius} from './ball.js'

// A surface-bound trail in the field, a delayed reveal, then a suspended echo.
export function thread(scene,id){
 const ball=rubber()
 ball.name='thread'
 ball.receiveShadow=true
 const shade=new T.Mesh(new T.PlaneGeometry(1.1,1.1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.04,.022,.013,${id===3?'.15':'.68'}*exp(-29.*dot(p,p)));}`
 }))
 scene.add(ball,shade)
 let z,active
 function reset(){
  z=9.18;active=false
  ball.visible=shade.visible=id!==2
  ball.rotation.x=0
  update(0,{z:16,x:0},false,0)
 }
 function update(dt,p,loop,time){
  if(id===1){
   if(p.z<14&&Math.abs(p.x)<6)active=true
   const old=z
   if(active)z=Math.max(-7.86,z-dt*T.MathUtils.clamp(2.85+(5-p.z+z)*.55,1.4,5.2))
   const x=.55*Math.sin(z*.39)
   ball.rotation.x+=(z-old)/radius
   ball.position.set(x,ground(1,x,z)+radius,z)
   shade.rotation.x=z<8&&z> -7?Math.atan(2.6/15):0
  }else if(id===2){
   ball.visible=shade.visible=loop
   ball.position.set(3.51,radius,.51)
  }else{
   ball.position.set(-.48,7.64+.055*Math.sin(time*1.7),-12.83)
   shade.scale.setScalar(1.4)
  }
  shade.position.copy(ball.position)
  shade.position.y=id===3?6.415:ball.position.y-radius+.014
 }
 reset()
 return {reset,update}
}
