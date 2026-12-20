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
  const from=height(p.x,p.z),to=height(x,z)
  // A riser blocks ascent only if the player's feet cannot clear it.
  const reach=Math.max(from,p.feet??from)+.34
  if(Math.abs(x)<=3.28 && Math.abs(x)<Math.abs(p.x) && Math.abs(p.x)>3 &&
     z< -9 && height(0,z)>reach)return false
  return to<=reach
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

