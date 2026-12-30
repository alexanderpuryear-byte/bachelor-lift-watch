// perspective/ortho heightfield ray caster. near + far grids. outputs x,y,z(m),depth
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct{float*d;int W,H;double x0,y0,m;}G; // x=x0+c*m, y=y0-r*m
static G N,F;
static float smp(G*g,double x,double y){double c=(x-g->x0)/g->m,r=(g->y0-y)/g->m;if(c<0||r<0||c>=g->W-1||r>=g->H-1)return -1e9;int i=c,j=r;float a=c-i,b=r-j;float*p=g->d+j*(long)g->W+i;return (p[0]*(1-a)+p[1]*a)*(1-b)+(p[g->W]*(1-a)+p[g->W+1]*a)*b;}
static float hgt(double x,double y){float h=smp(&N,x,y);if(h>-1e8){double ex=fmin(fmin(x-N.x0,N.x0+N.W*N.m-x),fmin(N.y0-y,y-(N.y0-N.H*N.m)));if(ex<600){float f=smp(&F,x,y);if(f>-1e8){float t=ex/600;return h*t+f*(1-t);}}return h;}return smp(&F,x,y);}
static float*load(const char*p,int n){float*d=malloc(4l*n);FILE*f=fopen(p,"rb");if(fread(d,4,n,f)!=n)exit(2);fclose(f);return d;}
int main(int c,char**v){// near W H x0 y0 m far W H x0 y0 m  ex ey ez  dirx diry dirz  tanhalf(h) OW OH cy ve ortho_w out
 N=(G){load(v[1],atoi(v[2])*atoi(v[3])),atoi(v[2]),atoi(v[3]),atof(v[4]),atof(v[5]),atof(v[6])};
 F=(G){load(v[7],atoi(v[8])*atoi(v[9])),atoi(v[8]),atoi(v[9]),atof(v[10]),atof(v[11]),atof(v[12])};
 double E[3]={atof(v[13]),atof(v[14]),atof(v[15])},D[3]={atof(v[16]),atof(v[17]),atof(v[18])};double th=atof(v[19]);int OW=atoi(v[20]),OH=atoi(v[21]);double cy=atof(v[22]),ve=atof(v[23]),ow=atof(v[24]);
 double R[3]={D[1],-D[0],0};double l=hypot(R[0],R[1]);R[0]/=l;R[1]/=l;double U[3]={R[1]*D[2],-R[0]*D[2],R[0]*D[1]-R[1]*D[0]};
 float*o=malloc(16l*OW*OH);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<OH;j++)for(int i=0;i<OW;i++){double a=(2*(i+.5)/OW-1),b=-(2*(j+.5)-2*cy*OH)/OW;double P[3],d[3];
  if(ow>0){for(int k=0;k<3;k++){P[k]=E[k]+R[k]*a*ow/2+U[k]*b*ow/2;d[k]=D[k];}}
  else{for(int k=0;k<3;k++){P[k]=E[k];d[k]=D[k]+R[k]*a*th+U[k]*b*th;}double q=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);d[0]/=q;d[1]/=q;d[2]/=q;}
  float*r=o+4l*(j*(long)OW+i);r[0]=r[1]=r[2]=0;r[3]=-1;double t=0,pt=0,pd=1e9;
  while(t<130000){double x=P[0]+d[0]*t,y=P[1]+d[1]*t,z=P[2]+d[2]*t;if(z>5200*ve&&d[2]>=0)break;float h=hgt(x,y);if(h<-1e8){if(ow<=0&&t>20000)break;h=0;}
   double drop=(x*x+y*y)/(2*6371000.)*.87*ve; double g=z-(h*ve-(ow>0?0:drop));
   if(g<=0){double lo=pt,hi=t;for(int k=0;k<14;k++){double m=(lo+hi)/2,xx=P[0]+d[0]*m,yy=P[1]+d[1]*m,zz=P[2]+d[2]*m;float hh=hgt(xx,yy);double dr=ow>0?0:(xx*xx+yy*yy)/(2*6371000.)*.87*ve;if(zz-(hh*ve-dr)<=0)hi=m;else lo=m;}
    r[0]=P[0]+d[0]*hi;r[1]=P[1]+d[1]*hi;r[2]=hgt(r[0],r[1]);r[3]=hi;break;}
   pt=t;double s=g*.35;double mn=2.5+t*.00035;if(ow>0)mn=3;t+=s>mn?(s>400?400:s):mn;}
 }
 FILE*f=fopen(v[25],"wb");fwrite(o,16,(long)OW*OH,f);fclose(f);return 0;}
