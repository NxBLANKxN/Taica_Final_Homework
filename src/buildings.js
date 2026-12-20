import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const ivory=0xfff4df,oak=0x865038,zinc=0x48565a,clay=0x905140,cement=0xb8b1a3
const sides=[-1,1]
function windowGlass(){
 return new T.MeshStandardMaterial({color:0xa6c4cd,metalness:.34,roughness:.135,transparent:true,opacity:.32,depthWrite:false})
}

export function farmhouse(scene,box,mesh,base){
 const pane=windowGlass(),sage=0x536c64
 const b=(x,y,z,...args)=>box(x,base+y,z,...args)
 b(0,-.18,-12,6.97,.42,6.35,cement)
 b(0,3.41,-9,2.24,.74,.26,ivory)
 b(0,3.52,-15,2.24,.56,.26,ivory)
 b(0,3.2,-8.65,2.78,.13,1.08,oak)
 b(0,3.29,-8.65,2.94,.07,1.16,zinc)
 b(0,.05,-8.67,2.53,.11,.65,cement)
 for(const s of sides){
  b(s*1.13,1.54,-8.68,.18,3.12,.43,ivory)
  b(s*1.28,2.93,-8.56,.102,.56,.14,oak)
  b(s*3.35,1.9,-8.87,.155,3.8,.19,ivory)
  b(s*3.35,1.9,-15.13,.155,3.8,.19,ivory)
  // Cut each bay around a real opening. x is the horizontal axis in bay space.
  function bay(cx,cz,width,lateral){
   const place=(x,y,z,w,h,d,m)=>lateral?b(cx+z*s,y,cz+x,d,h,w,m):b(cx+x,y,cz+z*s,w,h,d,m)
   place(0,.51,0,width,1.02,.26,ivory)
   place(0,3.29,0,width,1,.26,ivory)
   place(0,.12,.131,width,.24,.081,cement)
   for(const a of sides){
    place(a*(width+1.22)/4,1.904,0,(width-1.22)/2,1.78,.26,ivory)
    place(a*.64,1.91,.08,.117,1.95,.31,ivory)
    place(a*.557,1.91,.051,.049,1.78,.103,sage)
    place(0,1.91+a*.85,.056,1.12,.064,.116,sage)
    place(0,1.91+a*.94,.136,1.49,.128,.29,ivory)
   }
   place(0,1.91,.04,1.13,1.76,.017,pane)
   place(0,1.91,.08,.046,1.76,.075,sage)
   for(const y of [1.62,2.21])place(0,y,.08,1.15,.047,.075,sage)
   place(0,.936,.16,1.56,.078,.44,cement)
   place(0,3.025,.16,1.54,.054,.36,zinc)
   for(let j=0;j<21;j++){
    const y=.26+j*.169
    if(y<.99||y>2.84)place(0,y,.137,width,.017,.027,0xc8c0ac)
    else for(const k of sides)place(k*(width+1.36)/4,y,.137,(width-1.36)/2,.017,.027,0xc8c0ac)
   }
  }
  for(const x of sides)bay(2.25*x,-12+3*s,2.28,false)
  for(const z of [-10,-14])bay(3.3*s,z,2.04,true)
  b(3.3*s,1.9,-12,.26,3.8,1.98,ivory)
  for(let j=0;j<21;j++)b(3.44*s,.26+j*.169,-12,.025,.017,2,0xc8c0ac)
  b(3.33*s,.11,-12,.35,.22,6.24,cement)
  // Overlapping weathered pantiles above the continuous roof deck.
  b(1.86*s,4.83,-12,4.43,.158,7.25,clay,-s*.54)
  for(let row=0;row<14;row++){
   const x=.135+row*.277
   for(let col=0;col<27;col++){
    b(s*x,6.07-.60*x+(col%3)*.004,-15.51+col*.27,.379,.065,.265,clay,-s*.49)
   }
  }
  for(const z of [-15.64,-8.36]){
   b(s*1.88,4.86,z,4.48,.25,.107,0xebe1c9,-s*.54)
   b(s*1.88,5.016,z,4.53,.085,.14,clay,-s*.54)
  }
  b(s*3.63,3.63,-12,.57,.135,7.3,ivory)
  b(s*3.92,3.68,-12,.14,.145,7.37,zinc)
  for(let j=0;j<13;j++)b(s*3.58,3.52,-15.35+j*.56,.41,.16,.092,0xb09c83)
  const pipe=mesh(new T.CylinderGeometry(.064,.064,3.58,14),zinc,3.534*s,base+1.84,-9.22)
  pipe.name='downspout'
  b(s*3.73,3.57,-9.22,.45,.14,.139,zinc)
  for(const h of [.31,1.8,3.32])b(s*3.5,h,-9.22,.238,.053,.165,0x677269)
 }
 for(const z of [-9,-15]){
  const shape=new T.Shape()
  shape.moveTo(-3.45,0);shape.lineTo(3.45,0);shape.lineTo(0,2.11);shape.closePath()
  mesh(new T.ExtrudeGeometry(shape,{depth:.2,bevelEnabled:false}),ivory,0,base+3.77,z-.1)
  const dir=z===-9?1:-1
  b(0,4.57,z+dir*.117,.79,.83,.05,sage)
  for(let j=0;j<8;j++)b(0,4.24+j*.095,z+dir*.174,.82,.04,.1,ivory)
 }
 for(let j=0;j<26;j++)mesh(new T.CylinderGeometry(.122,.133,.297,12),clay,0,base+6.105,-15.58+j*.287).rotation.x=Math.PI/2
 b(-2.25,5.14,-13,.66,2.28,.7,cement)
 b(-2.25,6.31,-13,.83,.16,.89,zinc)
 for(let i=0;i<11;i++)b(0,.04,-9.31-i*.54,6.4,.05,.534,i%2?0xb37b50:0xc68d61)
}

export function campus(scene,box,mesh,rnd){
 const glass=windowGlass(),rim=0x60777b
 const handle=new RoundedBoxGeometry(.06,.26,.103,2,.028)
 for(let j=-3;j<=3;j++){
  const z=j*4
  box(-2.02,2.3,z,.012,2.58,3.95,glass)
  for(const y of [1.09,2.92,3.51])box(-1.926,y,z,.065,.025,4,rim)
  for(let k=0;k<7;k++)box(-1.945,.16+k*.129,z,.053,.009,4,0x75897d)
  if(j%2){
   for(const sign of sides){
    box(1.718,1.45,z+sign*.71,.117,2.9,.092,0x613a28)
    box(1.694,1.91,z+sign*.52,.076,1.22,.059,oak)
    box(1.696,1.91+sign*.58,z,.083,.067,1.08,oak)
    box(1.668,1.93,z+sign*.172,.045,1.11,.026,rim)
   }
   box(1.748,.117,z,.021,.211,1.27,zinc)
   box(1.71,2.91,z,.18,.112,1.62,oak)
   box(1.751,.64,z,.022,.73,1.135,0x865038)
   mesh(handle,0xc7924c,1.696,1.133,z+.48)
   box(1.662,1.137,z+.48,.013,.171,.046,0x3b3028)
  }
 }
 box(-1.68,3.39,0,.068,.09,28,0xc7b7a2)
 for(let k=-6;k<=6;k++)box(-1.68,3.445,k*2,.11,.2,.045,rim)
 // Across the court, recessed windows sit behind continuous galleries.
 box(-15,-4.82,0,40,.34,72,cement)
 box(-12,-4.63,0,14,.043,31,0x9e6653)
 for(const s of sides){
  box(-12+6.74*s,-4.59,0,.078,.015,29,ivory)
  box(-12,-4.59,14.5*s,13.48,.015,.078,ivory)
  box(-12,-3.05,s*13,.097,3.2,.097,zinc)
  box(-12,-1.55,s*12.87,1.82,1.06,.08,ivory)
  mesh(new T.TorusGeometry(.222,.022,6,24),0xb14c32,-12,-1.92,s*12.58).rotation.x=1.57
 }
 box(-12,-4.59,0,13.48,.015,.079,ivory)
 for(let j=0;j<4;j++){
  const y=-2.91+j*3.48
  box(-26,y,0,5,3.46,64,0xd8b79c)
  box(-22.12,y+1.6,0,3.1,.244,64,cement)
  box(-20.64,y-1.18,0,.153,1.11,64,ivory)
  box(-20.64,y-.59,0,.25,.071,64,rim)
  for(let k=-10;k<=10;k++){
   const z=k*3
   box(-20.89,y,z-1.49,.44,3.51,.35,ivory)
   box(-23.42,y,z,.14,2.12,2.53,rnd()<.32?0x465864:0x25333e)
   for(const s of sides)box(-23.26,y,z+s*.47,.08,2.18,.054,ivory)
   box(-23.28,y+.57,z,.11,.056,2.61,rim)
   box(-23.22,y-1.06,z,.32,.102,2.74,cement)
   if(k%5===0)box(-20.47,y,z-1.5,.106,3.51,.125,rim)
  }
 }
 // Leaf sprays have actual silhouette and parallax from the corridor.
 const positions=[],colors=[]
 for(const z of [-21,-12,-4,5,12,20]){
  const x=-18+rnd()*1.32
  mesh(new T.CylinderGeometry(.14,.29,5.7,10),0x554838,x,-1.81,z)
  for(let j=0;j<17;j++){
   const a=j*2.4,r=1.2+rnd()*1.28
   const tip=new T.Vector3(x+Math.cos(a)*r,1.7+rnd()*1.41-r*.59,z+Math.sin(a)*r)
   const axis=tip.clone().sub(new T.Vector3(x,-.78,z))
   const branch=mesh(new T.CylinderGeometry(.027,.115,axis.length(),7),0x574738,tip.x-axis.x/2,tip.y-axis.y/2,tip.z-axis.z/2)
   branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
   for(let i=0;i<680;i++){
    const u=rnd()*2-1,v=rnd()*2-1,w=rnd()*2-1
    if(u*u+v*v+w*w>1)continue
    const px=tip.x+1.27*u,py=tip.y+.97*v,pz=tip.z+1.24*w
    const size=.075+.108*rnd(),angle=rnd()*6.28
    const dx=size*Math.cos(angle),dz=size*Math.sin(angle),dy=(rnd()-.51)*size*1.37
    const shade=new T.Color().setHSL(.205+.072*rnd(),.31+.23*rnd(),.16+.115*rnd()+.068*v)
    positions.push(px-dx,py-dy,pz-dz,px+dz*.69,py+.034,pz-dx*.69,px+dx,py+dy,pz+dz,
      px-dx,py-dy,pz-dz,px+dx,py+dy,pz+dz,px-dz*.69,py-.018,pz+dx*.69)
    for(let q=0;q<6;q++)colors.push(shade.r,shade.g,shade.b)
   }
  }
 }
 const branches=new T.BufferGeometry()
 branches.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 branches.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 branches.computeVertexNormals()
 const leaves=new T.Mesh(branches,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 leaves.name='foliage';scene.add(leaves)
 const fans=new T.Group()
 fans.name='fans';scene.add(fans)
 for(const x of [4.35,8.65]){
  mesh(new T.CylinderGeometry(.024,.024,.51,12),zinc,x,3.64,0)
  mesh(new T.CylinderGeometry(.18,.154,.133,20),ivory,x,3.32,0)
  const hub=new T.Group()
  hub.position.set(x,3.33,0);fans.add(hub)
  for(let j=0;j<3;j++){
   const wing=new T.Mesh(new RoundedBoxGeometry(.76,.036,.172,1,.016).translate(.48,0,0),new T.MeshStandardMaterial({color:0xbfc5ae}))
   wing.rotation.y=j*2.094;hub.add(wing)
  }
 }
 const panes=new T.InstancedMesh(new T.BoxGeometry(.92,1.97,.042),new T.MeshStandardMaterial({color:0xc1b9a6}),17)
 for(let k=-8;k<=8;k++)panes.setMatrixAt(k+8,new T.Matrix4().makeRotationY(.81).setPosition(-22.73,4.05,k*3))
 panes.name='opened';panes.visible=false;scene.add(panes)
}
