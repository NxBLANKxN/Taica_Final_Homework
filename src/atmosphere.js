import * as T from 'three'
import scatter from './scatter.glsl?raw'

export function atmosphere(renderer,camera,sun,school=false){
  const hdr=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
  const mask=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType,format:T.RedFormat})
  const mist=mask(),scratch=mask()
  const shared={
    axis:{value:new T.Vector2()},inputMask:{value:null},
    depthTex:{value:hdr.depthTexture},colorTex:{value:hdr.texture},mistTex:{value:mist.texture},
    worldFromClip:{value:new T.Matrix4()},eye:{value:camera.position},lightSpace:{value:sun.shadow.matrix},
    sunMap:{value:null},steps:{value:10},pixel:{value:new T.Vector2()}
  }
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const geometry=new T.PlaneGeometry(2,2)
  function pass(fragmentShader){
    const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
      depthTest:false,depthWrite:false,uniforms:shared,fragmentShader,
      vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
    }))
    mesh.frustumCulled=false
    return mesh
  }
  const volume=pass(school?'#define SCHOOL\n'+scatter:scatter)
  // Filter the shadow samples at their native low resolution before compositing.
  const blur=pass(`
    varying vec2 v;
    uniform sampler2D inputMask;
    uniform vec2 axis;
    void main(){
      float sum=texture2D(inputMask,v).r*.227027;
      sum+=.316216*(texture2D(inputMask,v-axis*1.385).r+texture2D(inputMask,v+axis*1.385).r);
      sum+=.070270*(texture2D(inputMask,v-axis*3.231).r+texture2D(inputMask,v+axis*3.231).r);
      gl_FragColor=vec4(sum);
    }`)
  const finish=pass(`
    varying vec2 v;
    uniform sampler2D colorTex,mistTex,depthTex;
    float depthAt(vec2 uv){return .035/(1.-texture2D(depthTex,uv).r*.99972);}
    uniform vec2 pixel;
    void main(){
      vec3 rgb=texture2D(colorTex,v).rgb;
      vec3 haze=texture2D(mistTex,v).r*vec3(1.12,.78,.43);
      // Reconstruct high contrast edges and limit the highlight bleed.
      vec3 a=texture2D(colorTex,v+pixel*.65).rgb;
      vec3 b=texture2D(colorTex,v-pixel*.65).rgb;
      float contrast=smoothstep(.09,.5,abs(a.g-b.g));
      rgb=mix(rgb,(a+b)*.5,.42*contrast);
      // Paired depth taps cancel linear slopes on flat walls.
      float z=depthAt(v),ao=0.;
      for(int i=0;i<4;i++){
        float angle=float(i)*2.4;
        vec2 delta=pixel*vec2(cos(angle),sin(angle))*clamp((22.+float(i)*20.)/z,1.,19.);
        vec2 dz=(z-vec2(depthAt(v+delta),depthAt(v-delta)))/max(z,.25);
        ao+=smoothstep(.002,.038,dz.x+dz.y)*(1.-smoothstep(.042,.18,length(dz)));
      }
      rgb*=1.-ao*.056;
      rgb+=haze+min(vec3(.055),max(a+b-2.7,0.)*.022);
      gl_FragColor=vec4(rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`)
  let enabled=false
  return {
    resize(level){
      enabled=level>0&&renderer.extensions.has('EXT_color_buffer_float')
      const {width:w,height:h}=renderer.domElement
      const div=level===2?2:4
      // Keep the UI and final composite at native resolution. Bound the cost of
      // the corridor's many overlapping material layers at 1080p and above.
      const scale=school&&level===1?Math.min(1,900/h):1
      hdr.setSize(Math.round(w*scale),Math.round(h*scale))
      mist.setSize(Math.ceil(w/div),Math.ceil(h/div))
      scratch.setSize(mist.width,mist.height)
      shared.pixel.value.set(1/hdr.width,1/hdr.height)
      shared.steps.value=level===2?20:9
    },
    draw(scene){
      if(!enabled)return renderer.render(scene,camera)
      renderer.setRenderTarget(hdr)
      renderer.render(scene,camera)
      shared.worldFromClip.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
      shared.sunMap.value=sun.shadow.map.texture
      renderer.setRenderTarget(mist)
      renderer.render(volume,ortho)
      shared.inputMask.value=mist.texture
      shared.axis.value.set(1/mist.width,0)
      renderer.setRenderTarget(scratch)
      renderer.render(blur,ortho)
      shared.inputMask.value=scratch.texture
      shared.axis.value.set(0,1/mist.height)
      renderer.setRenderTarget(mist)
      renderer.render(blur,ortho)
      renderer.setRenderTarget(null)
      renderer.render(finish,ortho)
    },
    dispose(){
      geometry.dispose()
      volume.material.dispose()
      finish.material.dispose()
      hdr.dispose()
      mist.dispose()
      scratch.dispose()
      blur.material.dispose()
    }
  }
}
