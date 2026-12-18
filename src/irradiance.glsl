uniform highp sampler3D probes;
uniform float glaze;
varying vec3 wp;
vec3 indirect(vec3 point,vec3 n){
  vec3 uvw=clamp((point+n*.27+vec3(11.,0.,16.))/vec3(22.,7.,32.),
    vec3(.5/44.,.5/14.,.5/64.),vec3(1.-.5/44.,1.-.5/14.,1.-.5/64.));
  vec3 field=vec3(0.);
  for(int a=0;a<3;a++){
    float w=n[a]*n[a];
    if(w>.001){
      float layer=float(2*a)+(n[a]<0.?1.:0.);
      field+=w*texture(probes,vec3(uvw.xy,(uvw.z+layer)/6.)).rgb;
    }
  }
  return field*(255./178.)*vec3(1.18,.88,.705);
}
