// g++ -std=c++17 -O3 -fopenmp tools/bake.cpp -o evidence/v12/bake.exe
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <cstdint>
using namespace std;
struct V {
 float x,y,z;
 float operator[](int k)const{return k==0?x:k==1?y:z;}
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 V operator*(float s)const{return{x*s,y*s,z*s};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1e-20f));}
};
struct Tri {V a,b,c,color;};
struct Box {
 V lo={99,99,99},hi={-99,-99,-99};
 int l=0,r=0,i=0,n=0;
 void expand(V p){
   lo={min(p.x,lo.x),min(p.y,lo.y),min(p.z,lo.z)};
   hi={max(p.x,hi.x),max(p.y,hi.y),max(p.z,hi.z)};
 }
};
vector<Tri> tris;
vector<Box> tree;
int build(int i,int n){
 Box b;
 int k=tree.size();tree.push_back(b);
 for(int j=i;j<i+n;j++){auto &t=tris[j];b.expand(t.a);b.expand(t.b);b.expand(t.c);}
 if(n<=6){b.i=i;b.n=n;}
 else{
   V d=b.hi-b.lo;
   int axis=d.x>d.y?0:1;if(d.z>d[axis])axis=2;
   auto center=[axis](const Tri&t){return (t.a+t.b+t.c)[axis];};
   nth_element(tris.begin()+i,tris.begin()+i+n/2,tris.begin()+i+n,[&](const Tri&a,const Tri&b){return center(a)<center(b);});
   b.l=build(i,n/2);b.r=build(i+n/2,n-n/2);
 }
 tree[k]=b;return k;
}
struct Ray {
 V o,d,inv;
 float dist=100;
 int hit=-1;
 Ray(V p,V v):o(p),d(v),inv{1/v.x,1/v.y,1/v.z}{}
 void trace(int k=0,bool any=false){
   const auto& b=tree[k];
   V a=(b.lo-o)*inv,c=(b.hi-o)*inv;
   float nearT=max(max(min(a.x,c.x),min(a.y,c.y)),max(0.f,min(a.z,c.z)));
   float farT=min(min(max(a.x,c.x),max(a.y,c.y)),min(dist,max(a.z,c.z)));
   if(nearT>farT)return;
   if(!b.n){trace(b.l,any);if(!any||hit<0)trace(b.r,any);return;}
   for(int j=b.i;j<b.i+b.n;j++){
     auto&t=tris[j];V e=t.b-t.a,f=t.c-t.a,h=d.cross(f),s=o-t.a;
     float det=e.dot(h);if(abs(det)<1e-9f)continue;
     float u=s.dot(h)/det;if(u<0||u>1)continue;
     V q=s.cross(e);float v=d.dot(q)/det;
     if(v<0||u+v>1)continue;
     float len=f.dot(q)/det;if(len>.001f&&len<dist){dist=len;hit=j;if(any)return;}
   }
 }
};
const V sun=V{-.67,1,.42}.unit();
V incoming(V p,V dir,V secondary){
 V energy{},throughput{1,1,1};
 for(int bounce=0;bounce<3;bounce++){
   Ray ray(p,dir);ray.trace();
   if(ray.hit<0)return energy+throughput*V{.68,.87,1.18}*(.7f+.35f*dir.y);
   auto&t=tris[ray.hit];V n=(t.b-t.a).cross(t.c-t.a).unit();
   if(n.dot(dir)>0)return energy;
   p=p+dir*ray.dist+n*.004f;
   throughput=throughput*t.color;
   float cosine=n.dot(sun);
   if(cosine>0){
     Ray shadow(p,sun);shadow.trace(0,true);
     if(shadow.hit<0)energy=energy+throughput*V{2.15,1.53,.91}*cosine;
   }
   dir=(n+secondary).unit();
   secondary=V{-secondary.y,secondary.z,secondary.x};
 }
 return energy;
}
int main(){
 FILE*f=fopen("evidence/v12/mesh.bin","rb");if(!f)return 1;
 Tri t;while(fread(&t,sizeof t,1,f))tris.push_back(t);fclose(f);
 if(tris.empty())return 2;
 build(0,tris.size());
 constexpr int X=44,Y=14,Z=64,S=384;
 vector<uint8_t> tex(X*Y*Z*6*4);
 V dirs[S];
 for(int i=0;i<S;i++){
   float y=2.f*(i+.5f)/S-1,r=sqrtf(1-y*y);
   dirs[i]={r*cosf(i*2.399963f),y,r*sinf(i*2.399963f)};
 }
 #pragma omp parallel for schedule(dynamic,32) num_threads(6)
 for(int j=0;j<X*Y*Z;j++){
   V p={(j%X)*.5f-10.75f,(j/X%Y)*.5f+.25f,(j/X/Y)*.5f-15.75f};
   V sum[6]{};
   for(int i=0;i<S;i++){
     V d=dirs[i],L=incoming(p,d,dirs[(i*47+j*71)%S]);
     for(int axis=0;axis<3;axis++){
       int l=axis*2+(d[axis]<0);sum[l]=sum[l]+L*abs(d[axis]);
     }
   }
   for(int l=0;l<6;l++){
     int offset=(l*X*Y*Z+j)*4;
     for(int k=0;k<3;k++)tex[offset+k]=uint8_t(clamp(sum[l][k]*4/S*178,0.f,255.f));
     tex[offset+3]=255;
   }
 }
 f=fopen("public/assets/ceramic/irradiance.bin","wb");if(!f)return 3;
 fwrite(tex.data(),1,tex.size(),f);fclose(f);
 printf("%zu bytes\n",tex.size());
}
