float h=wp.y;
vec3 N=normalize(normal*mat3(viewMatrix));
float vertical=1.-abs(N.y);
float archX=min(abs(wp.x),abs(abs(wp.x)-5.4));
float border=length(vec2(archX,max(h-2.5,0.)))-2.3;
float arch=abs(wp.z-2.);
if(arch<.605 && border>0. && border<.124){
  float angle=atan(wp.x-5.4*round(wp.x/5.4),max(.0001,h-2.5));
  float joint=abs(fract(angle*22.9)-.5);
  outgoingLight*=1.25-.37*smoothstep(.095,.124,border)-.2*step(2.5,h)*smoothstep(.465,.5,joint);
}
float shade=smoothstep(.08,.7,reflectedLight.directDiffuse.g);
float wallFoot=exp(-abs(h-.3)*1.4);
float topAO=abs(6.-h);
if(topAO>.001&&abs(wp.x)>4.)outgoingLight*=1.-.41*exp(-topAO*2.);
if(h>5.98)outgoingLight*=1.-.42*exp(-abs(arch-.6)*1.8);
if(wp.z< -9.&&abs(wp.x)<3.&&h<2.401&&h>.01)outgoingLight*=.77+.38*max(N.y,0.);
float corner=min(11.-abs(wp.x),16.-abs(wp.z));
if(corner>.001)outgoingLight*=1.-.32*exp(-corner*1.9);
if(h>.001)outgoingLight*=1.-.27*exp(-h*2.);
if(h<.01){
  vec2 delta=max(abs(vec2(abs(wp.x)-2.7,wp.z-2.))-vec2(.4,.6),0.);
  outgoingLight*=1.-.68*exp(-length(delta)*3.);
}
float t=clockTime*.48;
vec2 q=wp.xz+vec2(.74,-.94)*h;
float streak=sin(q.x*52.+q.y*42.)*.005+.011*sin(q.x*3.+q.y*5.);
float trail=texture2D(map,wp.xz*1.1+vec2(.03*h)).g;
float rim=abs(h-.275+streak+.047*(trail-.45));
outgoingLight*=1.-.16*vertical*smoothstep(.39,.67,trail)*exp(-2.6*abs(h-.34));
outgoingLight*=1.-.17*exp(-rim*44.)-.065*wallFoot;
vec3 reflectionRay=reflect(normalize(wp-cameraPosition),N);
float sheen=pow(max(reflectionRay.y,0.),6.)+pow(max(0.,abs(reflectionRay.x)),12.);
outgoingLight+=sheen*(glaze*.048+wallFoot*.14)*(1.-roughnessFactor);
// Two differently scaled and refracted samples of a periodic cell network.
vec2 w=q*.29+.031*sin(q.yx*4.+t)+.014*sin(q*8.-t);
float c1=texture2D(focus,w+vec2(.028,-.021)*t).r;
float c2=texture2D(focus,mat2(.94,.87,-.87,.94)*w-.032*t).r;
float light=(c1*c1+c2*c2)*.45+1.8*c1*c2;
float intensity=h<.22?.14+1.7*shade:vertical*(.25+1.22*shade)*exp(-h*.43);
outgoingLight+=vec3(.88,1.01,.83)*light*intensity*(.61+.21*smoothstep(.08,.28,h));
// Soft window bars reflected by the glaze.
vec3 R=reflectionRay;
vec3 roof=wp+R*(6.5-h)/max(.04,R.y);
float glass=(1.-smoothstep(3.5,4.3,abs(roof.x)))*(1.-smoothstep(10.,19.,abs(roof.z)));
outgoingLight+=vec3(.34,.29,.24)*glaze*glass*smoothstep(.1,.5,R.y)*(1.-roughnessFactor);
