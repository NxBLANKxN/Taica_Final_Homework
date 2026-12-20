import * as T from 'three'
// Opaque luminous surface. No destination geometry or secondary camera.
export function threshold(x,y,z,w,h,turn=false){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;
 void main(){
  float edge=min(v.x,1.-v.x);
  float core=smoothstep(0.,.33,edge)*smoothstep(0.,.35,v.y);
  vec3 c=mix(vec3(.96,1.08,1.18),vec3(3.5,3.26,2.86),smoothstep(0.,.75,v.y));
  gl_FragColor=vec4(c*(.84+.54*core),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 o.name='threshold';o.position.set(x,y,z)
 if(turn)o.rotation.y=-Math.PI/2
 return o
}
