export const spawn = alternate => ({x:alternate?-1.4:0,z:alternate?14.8:13.6,yaw:0,pitch:.004,alternate})
export const deck = (x,z)=> Math.abs(x)>9.5 || z>14 || z< -14
export function height(x,z){
  if(Math.abs(x)<=3 && z<=-9) return Math.min(2.4,(-9-z)*.48)
  return deck(x,z)?.32:0
}
export function valid(x,z){
  if(Math.abs(x)>10.72 || (Math.abs(x)>10.4 && Math.abs(z-4*Math.round(z/4))<.66) || z>15.72 || z< -16.4) return false
  if(Math.abs(z-2)<.88 && ![-5.4,0,5.4].some(cx=>Math.abs(cx-x)<=2.02)) return false
  if(z< -15.32 && Math.abs(x)>.92) return false
  return true
}
function can(p,x,z){
  if(!valid(x,z)) return false
  const a=Math.abs(x), b=Math.abs(p.x)
  if(z< -9.25 && a>2.72 && a<3.28 && z<p.z && p.z>=-9.25)return false
  if(z< -9.3 && ((b<=3 && a>2.72 && a>b)||(b>3 && a<3.28 && a<b))) return false
  return Math.abs(height(x,z)-height(p.x,p.z))<.4
}
export function move(p,dx,dz,seconds,fast){
  const d=Math.min(.1,seconds)*(fast?4.5:2.6)
  const n=Math.ceil(d/.04)||1, scale=d/n/(Math.hypot(dx,dz)||1)
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  const vx=(dx*c+dz*s)*scale,vz=(dz*c-dx*s)*scale
  for(let i=0;i<n;i++){
    if(can(p,p.x+vx,p.z)) p.x+=vx
    if(can(p,p.x,p.z+vz)) p.z+=vz
  }
  return {exit:p.z< -15.95 && Math.abs(p.x)<.93}
}

