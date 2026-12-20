import * as T from 'three'

// One static reflection per building, prefiltered for roughness. Never render a
// second scene through a doorway. Avoid recursively capturing glass or clues.
export function probe(renderer,scene,id){
 const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType})
 const camera=new T.CubeCamera(.12,90,target)
 camera.position.set(...(id===1?[0,4.25,-6.97]:[0,1.68,1.3]))
 const hidden=[]
 scene.traverse(o=>{
  if(o.visible&&(o.material?.transparent||o.name==='thread')){
   hidden.push(o);o.visible=false
  }
 })
 const generator=new T.PMREMGenerator(renderer)
 try{
  camera.update(renderer,scene)
  const env=generator.fromCubemap(target.texture)
  if(id===2){
   // Matte plaster already has baked irradiance. Only polished surfaces need the cube lookup.
   scene.traverse(o=>{
    const m=o.material
    if(m?.isMeshStandardMaterial&&(m.transparent||m.roughness<.4||m.metalness>.3)){
     m.envMap=env.texture
     m.envMapIntensity=.22
     m.needsUpdate=true
    }
   })
  }else{
   scene.environment=env.texture
   scene.environmentIntensity=.24
  }
  return env
 }finally{
  for(const o of hidden)o.visible=true
  target.dispose();generator.dispose()
 }
}
