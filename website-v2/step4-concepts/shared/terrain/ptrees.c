#include <stdio.h>
#include <stdlib.h>
#include <math.h>
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]),n=atoi(v[3]);float*R=malloc(12l*W*H),*D=malloc(4l*W*H),*T=malloc(32l*n);FILE*f=fopen("rgb.f32","rb");fread(R,12,(long)W*H,f);fclose(f);f=fopen("dep.f32","rb");fread(D,4,(long)W*H,f);fclose(f);f=fopen("trees.f32","rb");fread(T,32,n,f);fclose(f);
 float P[4][3];f=fopen("pal.f32","rb");fread(P,12,4,f);fclose(f);
 for(int i=0;i<n;i++){float*t=T+8l*i,h=t[2],x=t[0],y=t[1];float hw=h*.24;for(int py=floor(y-h);py<=ceil(y);py++){if(py<0||py>=H)continue;float q=(y-(py+.5))/h;if(q<0||q>1)continue;float w=hw*(1-q)+.3;
  for(int px=floor(x-w);px<=ceil(x+w);px++){if(px<0||px>=W)continue;float dx=px+.5-x;if(fabsf(dx)>w)continue;long o=py*(long)W+px;if(D[o]>=0&&D[o]<t[3]-30)continue;
   float*C=(t[4]>.5&&dx>w*.12&&t[5]>.70)?P[3]:P[0];for(int k=0;k<3;k++)R[o*3+k]=C[k];}}}
 f=fopen("rgb.f32","wb");fwrite(R,12,(long)W*H,f);fclose(f);}
