#include <stdio.h>
#include <stdlib.h>
#include <math.h>
// args: W H n ; files rgb.f32 (W*H*3) dep.f32 trees.f32 (n*8: x y h depth lit r haze kind) lx
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]),n=atoi(v[3]);float lx=atof(v[4]);
 float*R=malloc(12l*W*H),*D=malloc(4l*W*H),*T=malloc(32l*n);FILE*f=fopen("rgb.f32","rb");fread(R,12,(long)W*H,f);fclose(f);f=fopen("dep.f32","rb");fread(D,4,(long)W*H,f);fclose(f);f=fopen("trees.f32","rb");fread(T,32,n,f);fclose(f);
 float P[8][3];f=fopen("pal.f32","rb");fread(P,12,8,f);fclose(f); // 0 dark 1 mid 2 lit 3 snow-shade 4 snow-lit 5 haze
 for(int i=0;i<n;i++){float*t=T+8l*i;float h=t[2],x=t[0],y=t[1],r=t[5];if(h<1.2)h=1.2;float hw=h*(.17+.07*r);int y0=floor(y-h),y1=ceil(y);
  for(int py=y0;py<=y1;py++){if(py<0||py>=H)continue;float q=(y-(py+.5))/h;if(q<0||q>1)continue;
   float tier=q*(5+3*r);float saw=1-.42*(tier-floorf(tier));float w=hw*(1-q)*(q<.05?.25:1.18*saw)+.35;
   int x0=floor(x-w),x1=ceil(x+w);for(int px=x0;px<=x1;px++){if(px<0||px>=W)continue;float dx=(px+.5-x);if(fabsf(dx)>w)continue;long o=py*(long)W+px;if(D[o]>=0&&D[o]<t[3]-14)continue;
    float s=dx/(hw+.01)*lx;float L=t[4]*(.45+.55*s*1.6);if(L<0)L=0;if(L>1)L=1;float fr=tier-floorf(tier);float sn=(fr<.32+.15*r&&h>5)?t[7]*(.55+.45*(s>0)):0;float C[3];
    for(int k=0;k<3;k++){float a=P[0][k]*(1-L)+P[2][k]*L;a=a*(.8+.35*r);float b=P[3][k]*(1-L)+P[4][k]*L;a=a*(1-sn)+b*sn;C[k]=a*(1-t[6])+P[5][k]*t[6];}
    float al=w-fabsf(dx);if(al>1)al=1;for(int k=0;k<3;k++)R[o*3+k]=R[o*3+k]*(1-al)+C[k]*al;}}}
 f=fopen("rgb.f32","wb");fwrite(R,12,(long)W*H,f);fclose(f);}
