// World-space feet allow jumps to land on higher surfaces and drops to lower ones.
export function startJump(p,floor){
 if(p.air||!Number.isFinite(floor))return false
 p.feet=floor;p.vy=5.85;p.air=true
 return true
}
export function vertical(p,floor,dt){
 if(!p.air && ((p.feet??floor)-floor>.39||!Number.isFinite(floor))){
  p.air=true;p.vy=0
 }
 if(!p.air){p.feet=floor;return false}
 const elapsed=Math.min(.1,dt)
 p.feet+=p.vy*elapsed-7*elapsed*elapsed
 p.vy-=14*elapsed
 if(p.feet<=floor){
  p.feet=floor;p.air=false;p.vy=0;return true
 }
 return false
}
export function skyFloor(x,z){
 if(z>12||z< -17||Math.abs(x)>(z>5||z< -11?3.7:2))return -Infinity
 return Math.min(6.4,Math.max(0,(5-z)*.4))
}
export function support(obstacles,x,z){
 let h=0
 for(const [a,b,c,d,top] of obstacles)
  if(top!=null&&x>a&&x<b&&z>c&&z<d)h=Math.max(h,top)
 return h
}
