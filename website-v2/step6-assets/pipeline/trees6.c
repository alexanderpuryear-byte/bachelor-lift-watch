// tree splatter, Step 6. args: W H n lx. files rgb.f32 dep.f32 trees.f32 (n*9: x y h depth lit seed haze snow litx) pal.f32 cov.f32(out)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
static float hs(unsigned a){a=(a^61)^(a>>16);a*=9;a^=a>>4;a*=0x27d4eb2d;a^=a>>15;return (a&0xffffff)/16777216.f;}
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]),n=atoi(v[3]);float lx=atof(v[4]);
 float*R=malloc(12l*W*H),*D=malloc(4l*W*H),*T=malloc(36l*n),*K=calloc((long)W*H,4);FILE*f=fopen("rgb.f32","rb");fread(R,12,(long)W*H,f);fclose(f);f=fopen("dep.f32","rb");fread(D,4,(long)W*H,f);fclose(f);f=fopen("trees.f32","rb");fread(T,36,n,f);fclose(f);
 float P[8][3];f=fopen("pal.f32","rb");fread(P,12,8,f);fclose(f); //0 core 1 shade bough 2 lit bough 3 snow shade 4 snow lit 5 haze
 for(int i=0;i<n;i++){float*t=T+9l*i;float h=t[2],x=t[0],y=t[1];unsigned id=(unsigned)(t[5]*16777215.f);float r1=hs(id),r2=hs(id+77),r3=hs(id+191),r4=hs(id+333);if(h<.8)h=.8;
  float asp=.13+.10*r1*r1+.03*r2, lean=(r3-.5)*.07, pw=.72+.5*r2, tiers=4.5+4*r3+h*.03, dead=r4<.03;float hw=h*asp;if(dead)hw*=.35;
  int y0=floor(y-h),y1=ceil(y);float ab=h<3?fminf(1,h/3+.15):1;
  for(int py=y0;py<=y1;py++){if(py<0||py>=H)continue;float q=(y-(py+.5f))/h;if(q<0||q>1)continue;float cx=x+lean*h*q;
   for(int sd=-1;sd<=1;sd+=2){float tier=q*tiers+(sd>0?.45f*r2:0)+.35f*r1;int ti=floorf(tier);float fr=tier-ti;float jit=.72f+.5f*hs(id+ti*31+(sd>0)*13);
    float saw=h>7?(1.f-.52f*fr)*jit:.86f;float w=hw*powf(1-q,pw)*(q<.045f?.22f:1.12f*saw)+.28f;
    int a=sd<0?floor(cx-w):floor(cx),b=sd<0?floor(cx):ceil(cx+w);for(int px=a;px<=b;px++){if(px<0||px>=W)continue;float dx=px+.5f-cx;if((dx<0)!=(sd<0))continue;if(fabsf(dx)>w+.5f)continue;long o=py*(long)W+px;if(D[o]>=0&&D[o]<t[3]-10)continue;
     float s=dx/(hw+.01f)*lx;float L=t[4]*(.42f+.62f*s*1.5f);L=L<0?0:L>1?1:L;float under=h>7?.62f+.38f*(1-fr):.85f;
     float sn=(h>4)?t[7]*(fr<.30f+.2f*r2?1.f:.12f)*(.35f+.65f*fabsf(dx)/(w+.01f)):t[7]*.4f;if(sn>.92f)sn=.92f;float C[3];
     for(int k=0;k<3;k++){float d=P[1][k]*(1-L)+P[2][k]*L;d=(P[0][k]*(1-under)+d*under)*(.78f+.44f*r1);float e=P[3][k]*(1-L)+P[4][k]*L;d=d*(1-sn)+e*sn;C[k]=d*(1-t[6])+P[5][k]*t[6];}
     float al=w+.5f-fabsf(dx);al=(al>1?1:al<0?0:al)*ab*(dead?.6f:1);for(int k=0;k<3;k++)R[o*3+k]=R[o*3+k]*(1-al)+C[k]*al;K[o]=K[o]+(1-K[o])*al;}}}}
 f=fopen("rgb.f32","wb");fwrite(R,12,(long)W*H,f);fclose(f);f=fopen("cov.f32","wb");fwrite(K,4,(long)W*H,f);fclose(f);return 0;}
