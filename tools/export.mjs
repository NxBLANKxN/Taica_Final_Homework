import * as T from 'three'
import {architecture} from '../src/architecture.js'
import {writeFileSync} from 'node:fs'
const scene=new T.Scene(),data=[]
architecture(scene,color=>new T.MeshStandardMaterial({color}))
for(const mesh of scene.children){
  const a=mesh.geometry.attributes.position.array
  const albedo=mesh.material.color.clone().multiplyScalar(.73)
  for(let i=0;i<a.length;i+=9)data.push(...a.subarray(i,i+9),...albedo.toArray())
}
writeFileSync('evidence/v12/mesh.bin',Buffer.from(new Float32Array(data).buffer))
console.log(data.length/12,'triangles')
