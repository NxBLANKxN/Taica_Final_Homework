import {exitRadius,exitTrigger,exitWall} from './classroom.js'
export const titles=['無人泳池','無盡草原','寂靜校園','天空階梯']
export const origin=i=>({x:0,z:[0,16,11,9][i],pitch:[0,.04,-.035,.16][i],yaw:0})
const {abs,min,max,sin,cos,hypot}=Math
export function ground(i,x,z){
 if(i===1){
  const edge=min(1,max(0,(abs(x)-4)/7,(abs(z+12)-5)/8))
  return 2.6*min(1,max(0,(8-z)/15))+edge*(1.4*sin(x*.24+z*.13)+.65*cos(z*.43-x*.09)+.55*sin(x*.38))
 }
 if(i===3)return min(6.4,max(0,(5-z)*.4))
 return 0
}
export function walk(i,p,dx,dz,dt,fast,loop,obstacles,closed=false){
 const angle=p.yaw,v=(fast?4.5:2.6)*min(dt,.1)/max(1,hypot(dx,dz))
 const u=(dx*cos(angle)+dz*sin(angle))*v,w=(dz*cos(angle)-dx*sin(angle))*v
 function valid(x,z){
  if(i===1){
   if(closed&&abs(z+8.56)<.29&&abs(x)<1.18)return false
   if(abs(x)<3.6&&z< -8.6&&z> -15.4){
    if(abs(x)>3||z< -14.74||(z> -9.4&&abs(x)>.84))return false
   }
  }
  if(i===2){
   if(z< -13.45&&x<2&&abs(x)>.97)return false
   const hall=abs(x)<1.73&&z<13.68&&z> -13.8
   if(x>exitTrigger&&abs(z)>=exitRadius)return false
   const room=loop&&x>2.32&&x<exitWall.x-exitWall.depth/2-.15&&abs(z)<5.64
   const pass=loop&&x>=1.72&&x<=2.33&&abs(z)<.86
   if(!(hall||room||pass))return false
  }
  if(i===3&&p.air&&abs(x)<=2&&z>=-11&&z<=5&&ground(3,x,z)>p.feet+.16)return false
  return !obstacles.some(([a,b,c,d,h])=>x>a&&x<b&&z>c&&z<d&&(h==null||(p.feet??-Infinity)<ground(i,x,z)+h-.085))
 }
 for(let n=0;n<12;n++){
  if(valid(p.x+u/12,p.z))p.x+=u/12
  if(valid(p.x,p.z+w/12))p.z+=w/12
 }
 if(i===1&&hypot(p.x,p.z)>38)return {edge:true}
 if(i===3&&(abs(p.x)>6||p.z>14||p.z< -19))return {edge:true}
 if(i===2&&p.x<2&&p.z< -13.15&&abs(p.x)<.97){p.z=11;return {loop:true}}
 return {exit:i===1?p.z< -14.42&&abs(p.x)<.86:i===2?p.x>exitTrigger&&abs(p.z)<exitRadius:p.z< -14&&abs(p.x)<.94}
}
