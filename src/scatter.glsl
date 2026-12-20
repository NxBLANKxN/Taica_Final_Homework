#include <packing>
varying vec2 v;
uniform sampler2D depthTex,sunMap;
uniform mat4 worldFromClip,lightSpace;
uniform vec3 eye;
uniform int steps;
void main(){
  vec4 p=worldFromClip*vec4(vec3(v,texture2D(depthTex,v).r)*2.-1.,1.);
  vec3 ray=p.xyz/p.w-eye;
  vec3 dir=normalize(ray);
  vec3 exitD=(sign(dir)*vec3(11.,3.75,16.)+vec3(0.,3.75,0.)-eye)/(dir+vec3(.000001));
  float len=min(length(ray),min(exitD.x,min(exitD.y,exitD.z)));
  float stepSize=max(0.,len)/float(steps);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float sum=0.;
  for(int i=0;i<steps;i++){
    vec3 samplePos=eye+dir*(float(i)+noise)*stepSize;
    vec3 light=(lightSpace*vec4(samplePos,1.)).xyz;
    float z=unpackRGBAToDepth(texture2D(sunMap,light.xy));
    sum+=step(light.z,z)*(.74+.26*smoothstep(0.,5.,samplePos.y));
  }
  float forward=pow(max(0.,dot(dir,normalize(vec3(-.67,1.,.42)))),4.);
  #ifdef SCHOOL
  forward=pow(max(0.,dot(dir,normalize(vec3(-22.,9.,-10.)))),3.);
  gl_FragColor=vec4(sum*stepSize*(.006+.015*forward));
  #else
  gl_FragColor=vec4(sum*stepSize*(.006+.052*forward));
  #endif
}
