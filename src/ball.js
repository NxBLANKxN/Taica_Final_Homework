export const radius=.215
const step=1/120
// Deck lips, four arch piers and submerged staircase, in metres.
const walls=[[-12,-9.5,-18,18],[9.5,12,-18,18],[-12,12,14,18],[-12,12,-18,-14],
  [-3,3,-16,-9],...[[ -11,-7.7],[-3.1,-2.3],[2.3,3.1],[7.7,11]].map(([l,r])=>[l,r,1.4,2.6])]
export function createBall(){
  return {x:.85,z:8,y:.371,vx:0,vz:0,vy:0,spinX:0,spinZ:0,lag:0,cooldown:0}
}
function impulse(b,nx,nz,amount){
  b.vx+=nx*amount
  b.vz+=nz*amount
  b.spinX+=nz*amount*2.1
  b.spinZ-=nx*amount*2.1
}
function collide(b){
  for(const [left,right,near,far] of walls){
    const dx=b.x-Math.max(left,Math.min(right,b.x))
    const dz=b.z-Math.max(near,Math.min(far,b.z))
    const d=Math.hypot(dx,dz)
    if(d>=radius||!d)continue
    const nx=dx/d,nz=dz/d
    b.x+=nx*(radius-d)
    b.z+=nz*(radius-d)
    impulse(b,nx,nz,Math.max(0,-1.54*(nx*b.vx+nz*b.vz)))
  }
}
// A spherical cap displaces water. At rest ~8% of the ball is submerged.
export function advance(b,p,prev,dt,time){
  if(dt<=0)return 0
  let hit=0
  const vx=(p.x-prev.x)/dt,vz=(p.z-prev.z)/dt
  b.lag+=dt
  while(b.lag+1e-10>=step){
    b.lag-=step
    b.cooldown-=step
    const phase=b.x*2+b.z*3+time-b.lag
    const level=.23+.008*Math.sin(phase)+.004*Math.cos(b.z*4-time*1.4)
    const cap=Math.min(2,Math.max(0,(level-b.y)/radius+1))
    b.vy+=(9.81*(cap*cap*(3-cap)/.32-1)-b.vy*(cap>0?9:.25))*step
    b.y+=step*b.vy
    const dx=b.x-p.x+vx*b.lag,dz=b.z-p.z+vz*b.lag
    const d=Math.hypot(dx,dz)||.00001
    const nx=dx/d,nz=dz/d
    const touchingWater=(p.feet??0)<=.49
    if(touchingWater&&d<.28+radius){
      const closing=(vx-b.vx)*nx+(vz-b.vz)*nz
      const j=Math.max(0,closing*1.25)+(.495-d)*step*110
      impulse(b,nx,nz,j)
      if(j>.45 && b.cooldown<=0){
        hit=Math.max(hit,j)
        b.vy-=Math.min(.67,j*.14)
        b.cooldown=.35
      }
    }else if(touchingWater&&d<1.35){
      impulse(b,nx,nz,Math.hypot(vx,vz)*(1.35-d)*.45*step)
    }
    const drag=Math.exp(-step*(.86+.38*Math.hypot(b.vx,b.vz)))
    b.vx=(b.vx+.053*Math.cos(phase)*step)*drag
    b.vz=(b.vz+.045*Math.sin(phase)*step)*drag
    b.spinX*=.989
    b.spinZ*=.989
    b.x+=step*b.vx
    b.z+=step*b.vz
    collide(b)
  }
  return hit
}
