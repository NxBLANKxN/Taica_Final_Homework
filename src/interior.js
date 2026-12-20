import * as T from 'three'
export function furnish(scene,box,mesh,obstacles,base){
 const b=(x,y,z,...args)=>box(x,y+base,z,...args)
 const oak=0x865038,honey=0xbb8358,cream=0xffedce,red=0x963c32,brass=0xe9b35e
 const milk=new T.MeshBasicMaterial({color:0xffe3a6})
 const orb=(x,y,z,r,m)=>mesh(new T.SphereGeometry(r,18,12),m,x,base+y,z)
 const light=(x,y,z,p)=>{
  const l=new T.PointLight(0xffd399,p,8);l.position.set(x,y+base,z);scene.add(l)
 }
 b(0,3.75,-12,6.5,.12,5.94,cream)
 for(const z of [-9.28,-10.65,-12,-13.35,-14.72])b(0,3.62,z,6.42,.16,.135,oak)
 for(const s of [-1,1]){
  b(3.14*s,.184,-12,.09,.25,5.8,oak)
  b(3.13*s,3.53,-12,.12,.16,5.8,honey)
  for(const z of [-9.16,-14.72]){
   const x=2.23*s
   // Clear glass is fitted into the wall opening in farmhouse().
   for(const k of [-1,0,1]){
    b(x+k*.59,1.93,z+(z<-12?.04:-.04),.059,1.84,.08,honey)
    b(x,1.93+k*.89,z+(z<-12?.04:-.04),1.25,.06,.08,honey)
   }
   b(x,1,z,1.46,.084,.34,oak)
  }
 }
 // Woven runner with double edging and diamond motif
 b(0,.073,-12,1.76,.014,5.42,red)
 for(const s of [-1,1])for(const x of [.68,.79])b(s*x,.082,-12,.033,.004,5.38,cream)
 for(let i=-3;i<=3;i++){
  const z=-12+i*.73
  for(let j=-5;j<=5;j++)b(0,.084,z+j*.057,.073+(5-Math.abs(j))*.096,.004,.055,Math.abs(j)===2?red:0xe6b578)
 }
 b(0,3.29,-12,.027,.56,.027,oak)
 mesh(new T.CylinderGeometry(.16,.42,.24,32),0x3a635a,0,base+2.99,-12)
 orb(0,2.85,-12,.14,milk);light(0,2.66,-12,12)
 // Library
 b(-3.12,1.29,-12,.08,2.48,2.52,0x4e3022)
 for(const s of [-1,1])b(-2.88,1.29,-12+s*1.23,.53,2.48,.09,oak)
 const colors=[0x43645b,red,0x414d5c,0xc89d52,cream,0x764637]
 for(let j=0;j<=5;j++){
  const y=.14+.47*j
  b(-2.87,y,-12,.59,.075,2.56,oak)
  if(j===5)break
  for(let i=0;i<21;i++){
   if((i+j*4)%13<3)continue
   const h=.26+.135*Math.abs(Math.sin(i*7+j*2)),z=-13.12+i*.112
   b(-2.855,y+.04+h/2,z,.36,h,.107,colors[(i*5+j*j)%6])
   b(-2.67,y+.09,z,.015,.018,.097,brass)
  }
 }
 obstacles.push([-3.3,-2.39,-13.46,-10.54])
 // Drawer chest, reading lamp and wildflowers
 b(2.81,.56,-12,.62,.85,2.35,oak)
 b(2.81,1,-12,.73,.086,2.47,honey)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  b(2.48,.3+j*.268,-12+s*.574,.075,.235,1.1,honey)
  orb(2.421,.3+j*.268,-12+s*.574,.04,brass)
 }
 obstacles.push([2.21,3.3,-13.4,-10.6])
 b(2.78,1.08,-11.27,.33,.07,.33,oak)
 b(2.78,1.32,-11.27,.048,.52,.048,brass)
 mesh(new T.CylinderGeometry(.16,.3,.36,32),milk,2.78,base+1.66,-11.27)
 light(2.56,1.72,-11.28,4)
 orb(2.78,1.198,-12.77,.17,0x407775)
 b(2.78,1.36,-12.77,.124,.18,.124,0x407775)
 for(let j=-3;j<=3;j++){
  const a=j*.19,z=-12.77+.032*j
  b(2.78-.24*Math.sin(a),1.41+.24*Math.cos(a),z,.015,.5,.015,0x516741,a)
  orb(2.78-.49*Math.sin(a),1.41+.49*Math.cos(a),z,.063,j%2?cream:0xffb42e)
 }
}
