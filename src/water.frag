uniform sampler2D reflection,floorMap;
uniform float time;
uniform vec2 center;
uniform vec4 rings[10];
varying vec3 pos;
varying vec4 clip;
void main(){
  vec2 p=pos.xz;
  vec2 uv=clip.xy/clip.w*.5+.5;
  vec3 eye=normalize(cameraPosition-pos);
  float t=time;
  mat2 rot=mat2(.8,.6,-.6,.8);
  vec2 a=sin(p*vec2(2.,3.)+vec2(t,-t)+sin(rot*p*2.+t*.43));
  vec2 b=sin(rot*p*12.+a*1.65-t*1.36+sin(p.yx*4.+t));
  vec2 n=a*.34+b*.32+.21*sin(p*28.+b+t*2.)+.09*sin(rot*p*63.+a*3.-t*2.7);
  vec2 r=p-center;
  float d=length(r);
  n+=r/max(.01,d)*sin(41.*d-3.*t)*exp(-d*3.);
  for(int i=0;i<10;i++){
    vec4 event=rings[i];
    vec2 offset=p-event.xy;
    float age=event.z;
    if(age>2.2||event.w==0.)continue;
    float len=length(offset);
    float front=len-age*1.36;
    n+=offset/max(len,.01)*sin(front*31.)*event.w*exp(-age*1.52-front*front*14.);
  }
  n+=r/max(.01,d)*2.3*exp(-abs(d-.17)*55.);
  vec3 normal=normalize(vec3(n.x*.074,1.,n.y*.074));
  float f=.086+.914*pow(1.-max(dot(normal,eye),0.),4.3);
  vec2 shift=n*vec2(.005,.016)*min(1.,9./clip.w);
  vec3 ref=texture2D(reflection,vec2(1.-uv.x,uv.y)+shift).rgb;
  vec3 bed=texture2D(floorMap,uv+shift*.62).rgb;
  float path=.23/max(eye.y,.095);
  vec3 transmit=exp(-path*vec3(1.85,.69,.75));
  vec3 under=bed*transmit+vec3(.018,.162,.17)*(1.-transmit);
  vec2 shadow=r-vec2(.19,-.17);
  under*=1.-.68*exp(-dot(shadow,shadow)*22.);
  under*=1.-.34*exp(-d*d*14.);
  vec3 col=mix(under,ref*vec3(.94,1.,.99),f);
  col+=vec3(2.2,1.58,.68)*pow(max(dot(reflect(-eye,normal),normalize(vec3(-.67,1.,.42))),0.),420.);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
