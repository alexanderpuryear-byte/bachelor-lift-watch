"""foreground snow, Step 6. A drifted field in real perspective behind an exact crest line, so the interface still meets it in the same place."""
import sys
from fir6 import *
from r6 import spec,rid,grads,tile,sst,sweep,LH,lin,srgb
sn=np.sin
RD=lambda x:.150+.030*sn(x*5.2+.6)+.012*sn(x*13+1)-.055*np.exp(-((x-.93)/.13)**2)+.02*x   # Step 5 crest, unchanged
RP=lambda x:.120+.022*sn(x*5+.4)+.008*sn(x*12)-.030*np.exp(-((x-.9)/.2)**2)
wd=np.pi/2+.30
big=spec(21,90,520,wd,2.6,beta=1.9);mid=rid(spec(22,26,120,wd,3.0,beta=1.5));fin=spec(23,7,24,wd,3.4,beta=1.0);gr=spec(24,2.2,6,0,1,beta=.4)
bg2=spec(31,240,900,wd,2.2,beta=2.2);Hh_=big*7.5+bg2*17+mid*.42*np.clip(.3+.6*np.roll(big,300,0),0,1.3);T1=grads(Hh_);T2=grads(fin*.045+gr*.012);TH=cv2.copyMakeBorder(sweep(np.tile(Hh_,(2,2)),np.tile(Hh_,(2,2)),90,13,1.,260)[1024:3072,1024:3072],0,1,0,1,cv2.BORDER_WRAP);TB=cv2.copyMakeBorder(big,0,1,0,1,cv2.BORDER_WRAP)
def ground(W,H,ridge,out,u0,near_,hor,seedv=0):
    """returns linear colour and alpha. near_: map px across the frame at the bottom"""
    x=np.arange(W);edge=(np.array([ridge(q/W) for q in x])*out).astype(np.float32);y=np.arange(H)[:,None]+.5;d=y-edge[None]
    a=np.clip(d+.5,0,1).astype(np.float32);t=np.clip(d,0,None)/(out*.87);dep=1/(np.clip(t,0,1.4)+hor)
    u=((x[None]-W*.5)/W*near_*dep/(1/(1+hor))+u0).astype(np.float32);v=(np.broadcast_to(dep*near_*.95+seedv,u.shape)).astype(np.float32)
    px=near_/W*dep*(1+hor);f1=np.clip(1.5-px*.05,0,1);f2=np.clip(1.4-px*.45,0,1)
    g=tile(T1,u,-v)*f1[...,None]+tile(T2,u*2.,-v*2.)*(f2*1.3)[...,None];sh=tile(TH,u,-v);hu,hv=g[...,0],-g[...,1]
    q=1/np.sqrt(hu*hu+hv*hv+1);S=(.966,.08,.245);lam=np.clip((-hu*S[0]-hv*S[1]+S[2])*q,0,1);up=.5+.5*q;ao=np.clip(1+tile(TB,u,-v)*.10,.7,1.25)
    return edge,d,a,t,lam*(1-.92*sh),up,ao,np.clip(-hu*q,0,1)
def make(name,W,H,out,ridge,trees,u0,near_,hor,k_h,end='#0D0A42',rise=None):
    edge,d,a,t,lam,up,ao,west=ground(W,H,ridge,out,u0,near_,hor)
    xs=(np.arange(W)/W)[None]
    fall=np.exp(-t*4.2);amb=LH('#5650C0')*.62;sunc=np.array([1.,.62,.60],np.float32)
    c=(ao*up)[...,None]*amb*(.10+.90*np.exp(-t*4.0))[...,None]+(west*.5*fall)[...,None]*LH('#A06FCB')*.5+(lam*1.18*fall*(.62+.38*xs))[...,None]*sunc
    # the crest catches the last light, unevenly
    r=np.random.default_rng(3);cr=np.interp(np.arange(W),np.linspace(0,W,40),r.random(40));ln=out*.012;c+=(np.exp(-np.clip(d,0,None)/ln)*(.10+.42*cr*(.5+.5*xs)))[...,None]*sunc*.62
    c=np.where(c>.55,.55+(1-np.exp(-(c-.55)/.38))*.38,c);k=sst(.10,.80,t)[...,None];c=c*(1-k)+LH(end)*k;img=srgb(c);snowonly=np.dstack([img,a]).copy();al=a.copy();spr={}
    def put(kind,x,off,h,flip):
        nonlocal img,al
        h=int(h*k_h);f=spr.setdefault((kind,h),fir(kind,h,3));f=f[:,::-1] if flip and 0 else f;fw=f.shape[1];bx=int(x*W);by=int(edge[min(W-1,max(0,bx))]+off*k_h)
        if off>=0:
            # a soft shadow thrown left along the snow, and a small bowl round the trunk
            s=np.zeros((H,W),np.float32);cv2.fillPoly(s,[np.int32([[bx-h*.05,by],[bx+h*.05,by],[bx-h*1.7,by+h*.10],[bx-h*1.9,by+h*.05]])],1.);s=G(s,h*.022)*.55;cv2.ellipse(s,(bx,by),(int(h*.13),int(h*.03)),0,0,360,.6,-1);s=G(s,h*.012)*a;img=img*(1-s[...,None])+hx('#1D1868')*s[...,None]
        y0=by-h+int(h*.02);x0=bx-fw//2;X0,X1,Y0,Y1=max(0,x0),min(W,x0+fw),max(0,y0),min(H,y0+h);g=f[Y0-y0:Y1-y0,X0-x0:X1-x0].copy()
        yy=(np.arange(Y0,Y1)-(by-h*.035))[:,None]/(h*.05);foot=np.clip(1-yy,0,1);g[...,3]*=foot   # lowest boughs sink into the snow
        aa=g[...,3:];gc=g[...,:3];lyr=al[Y0:Y1,X0:X1];
        if off<0:aa=aa*(1-a[Y0:Y1,X0:X1,None])
        out_a=aa+lyr[...,None]*(1-aa);img[Y0:Y1,X0:X1]=(gc*aa+img[Y0:Y1,X0:X1]*lyr[...,None]*(1-aa))/np.maximum(out_a,1e-3);al[Y0:Y1,X0:X1]=out_a[...,0]
    for tr in sorted(trees,key=lambda q:q[2]):put(tr[0],tr[1],tr[2],tr[3],0)
    P=np.dstack([img,al]);r=np.random.default_rng(1);w=lambda p,A_:cv2.imwrite(p,cv2.cvtColor(np.dstack([np.clip(A_[...,:3]*255+r.uniform(-.6,.6,A_.shape[:2]+(3,)),0,255),np.clip(A_[...,3]*255+.5,0,255)]).astype(np.uint8),cv2.COLOR_RGBA2BGRA));w(f'layers/{name}-fg.png',P);w(f'layers/{name}-fg-snow.png',snowonly);w(f'layers/{name}-fg-firs.png',np.dstack([img,np.where(a>0,np.abs(al-a)*0,al)]))
#      kind        x    off  height (CSS px at 1440 or 390)
TD=[('a-tall',.010,46,112),('d-young',.030,26,74),('c-spire',.047,-2,66),('e-open',.066,8,68),('h-sapling',.083,20,30),('g-windward',.104,-1,40),('d-young',.121,-1,24),('c-spire',.946,-1,36),('b-broad',.966,16,56),('f-loaded',.992,44,84)]
TP=[('a-tall',.022,32,66),('d-young',.078,12,42),('e-open',.118,-1,32),('h-sapling',.150,6,18),('c-spire',.958,-1,26),('f-loaded',.994,18,44)]
if __name__=='__main__':
    W=3840;make('desktop',W,1200,1200,RD,TD,700,900,.075,W/1440)
    W=1320;make('phone',W,1000,1015,RP,TP,300,420,.085,W/390)
