// All dimensions in metres. Wall, casing and traversal use this same section.
export const exitWall=Object.freeze({x:11,depth:.2,half:1.08,top:3.23,ceiling:4,extent:6})
export const exitTrigger=exitWall.x-exitWall.depth/2-.32
export const exitRadius=exitWall.half-.27
export function buildExit(box,plaster,green,wood,light){
 const {x,depth,top,half,ceiling,extent}=exitWall
 const front=x-depth/2
 const beam=0x58321d,brass=0xc7924c
 for(const sign of [-1,1]){
  const mid=sign*(extent+half)/2,w=extent-half
  box(x,ceiling/2,mid,depth,ceiling,w,plaster)
  box(front-.014,.55,mid,.032,1.1,w,green)
  box(front-.04,1.105,mid,.081,.072,w,wood)
  box(front-.038,.065,mid,.077,.13,w,beam)
  box(x,top/2,sign*(half-.036),depth+.04,top,.09,beam)
  box(front-.045,top/2,sign*(half+.037),.116,top+.012,.21,wood)
  box(front-.103,top/2,sign*(half+.118),.024,top,.032,beam)
  box(front-.104,top/2,sign*(half-.04),.02,top,.019,brass)
  box(front-.063,.128,sign*(half+.042),.148,.256,.247,beam)
 }
 box(x,(ceiling+top)/2,0,depth,ceiling-top,half*2,plaster)
 box(x,top-.037,0,depth+.04,.09,half*2,beam)
 box(front-.045,top+.036,0,.116,.18,half*2+.31,wood)
 box(front-.075,top+.14,0,.17,.065,half*2+.41,beam)
 box(front-.104,top-.04,0,.02,.019,half*2+.09,brass)
 box(front,.021,0,.38,.042,half*2,brass)
 if(light)box(x+.025,top/2,0,.035,top,half*2,light)
}

// Hall side is x < 2. Both faces of the wall share the same jambs.
export function buildEntrance(box,plaster,jade,wood){
 const dark=0x623c29
 for(const s of [-1,1]){
  box(2,2,s*1.56,.19,4,.88,plaster)
  box(1.89,.54,s*1.56,.06,1.08,.88,jade)
  box(1.85,1.11,s*1.56,.11,.08,.88,wood)
  box(1.816,.125,s*1.56,.072,.25,.88,dark)
  box(1.846,.62,s*1.6,.032,.86,.02,0x3d6359)
  box(2,1.54,s*1.106,.32,3.08,.096,dark)
  for(const f of [-1,1]){
   box(2+f*.193,1.55,s*1.156,.112,3.1,.202,wood)
   box(2+f*.252,1.55,s*1.229,.025,3.1,.034,dark)
   box(2+f*.2,.142,s*1.156,.14,.284,.222,dark)
  }
 }
 box(2,3.535,0,.19,.93,2.24,plaster)
 box(2,3.066,0,.32,.108,2.24,dark)
 for(const f of [-1,1]){
  box(2+f*.193,3.111,0,.112,.2,2.524,wood)
  box(2+f*.205,3.22,0,.141,.058,2.61,dark)
 }
 box(2,.011,0,.49,.022,2.15,dark)
}
