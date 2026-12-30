# Foreground artwork: a snow rise with a few firs. Drawn, not surveyed. Two lights: dusk (C1) and page (C2)
import numpy as np,cv2,sys
from PIL import Image
OUT='/home/user/bachelor-lift-watch/website-v2/step5-refinement/shared/art/'
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
G=lambda a,s,t=None:cv2.GaussianBlur(a,(0,0),s,sigmaY=t or s)
def ramp(t,st):
    t=np.clip(t,0,1);return np.stack([np.interp(t,[s[0] for s in st],[hx(s[1])[k] for s in st]) for k in range(3)],-1).astype(np.float32)
def fir(img,al,x,y,h,r,P):
    """one fir, base at x,y. boughs droop, snow sits on top, warm rim on the right"""
    n=int(10+h/70);W=h*(.185+.05*r.random());lean=r.uniform(-.02,.02);q=lambda a:np.round(np.array(a)*16).astype(np.int32)
    for c,m in((P['dark'].tolist(),img),(1.,al)):cv2.rectangle(m,(int(x-h*.014),int(y-h*.09)),(int(x+h*.014),int(y+2)),c,-1)
    for i in range(n):
        t=i/n;yc=y-h*(.06+.88*t);w=(W*(1-t)**.8+h*.012)*r.uniform(.88,1.08);th=h*.94/n;xc=x+lean*h*t;dr=th*(.75+.5*(1-t))
        m=max(5,int(w/9));L=[]
        for s in np.linspace(-1,1,2*m+1):
            e=dr*abs(s)**1.25+(th*.26 if len(L)%2 else -th*.10)*r.uniform(.5,1.1);L.append((xc+s*w,yc+e))
        body=np.array([(xc,yc-th*2.1)]+L[::-1]);shade=(P['fir']*(.82+.36*t)).tolist()
        cv2.fillPoly(img,[q(body)],shade,cv2.LINE_AA,4);cv2.fillPoly(al,[q(body)],1.,cv2.LINE_AA,4)
        for sgn in(-1,1):
            if r.random()<.10:continue
            s0,s1=.10+r.random()*.15,r.uniform(.62,.96);P0=[]
            up=lambda s:yc-th*.62*(1-s)+dr*s**1.25*.80-th*.10
            ss=np.linspace(s0,s1,7);tk=th*r.uniform(.20,.34)*np.sin(np.linspace(.35,np.pi-.15,7));tp=[(xc+sgn*w*s*.96,up(s)-k*.4) for s,k in zip(ss,tk)];bt=[(xc+sgn*w*s*.96,up(s)+k) for s,k in zip(ss,tk)]
            cv2.fillPoly(img,[q(tp+bt[::-1])],(P['snowR'] if sgn>0 else P['snowL']).tolist(),cv2.LINE_AA,4)
    tx=x+lean*h
    for c,m in((P['fir'].tolist(),img),(1.,al)):cv2.fillPoly(m,[q([(tx-h*.012,y-h*.90),(tx,y-h),(tx+h*.012,y-h*.90)])],c,cv2.LINE_AA,4)
def make(name,W,H,ridge,trees,P,seed=4):
    r=np.random.default_rng(seed);xs=np.arange(W)/W;edge=np.array([ridge(x) for x in xs])*H
    img=np.zeros((H,W,3),np.float32);al=np.zeros((H,W),np.float32)
    yy=np.arange(H)[:,None];d=yy-edge[None,:]
    s=W/2880*(1 if W>1500 else 2.0)
    n=G(r.standard_normal((H,W)).astype(np.float32),150*s,20*s);n/=n.std();n2=G(r.standard_normal((H,W)).astype(np.float32),46*s,5*s);n2/=n2.std()
    # long soft drifts, lit from the right
    gx=np.gradient(n,axis=1)*150*s;gy=np.gradient(n,axis=0)*20*s
    lit=.5+.16*gx+.16*gy+.035*n2;t=np.clip(d/H,0,1)
    lit=lit*np.exp(-t*P['calm'])+P['rest']*(1-np.exp(-t*P['calm']))+np.exp(-np.clip(d,0,None)/(16*s))*P['rim']*(.55+.45*xs[None,:])
    lit=np.where(lit>.72,.72+(lit-.72)*.28,lit);lit=np.maximum(lit,np.exp(-np.clip(d,0,None)/(9*s))*(.62+.38*xs[None,:])*P['hot']);snow=ramp(lit,P['snow']);k=np.clip(t*P['fade'],0,1)[...,None];k=k*k*(3-2*k);snow=snow*(1-k)+P['end']*k
    a=np.clip(d+.5,0,1);
    order=sorted(trees,key=lambda q:q[1])
    for x,off,h in [o for o in order if o[1]<0]:fir(img,al,x*W,edge[min(W-1,max(0,int(x*W)))]+6*s,h*s*2,r,P)
    img=img*(1-a[...,None])+snow*a[...,None];al=np.maximum(al,a)
    for x,off,h in [o for o in order if o[1]>=0]:
        by=edge[min(W-1,max(0,int(x*W)))]+off*s*2
        sh=np.zeros((H,W),np.float32);cv2.fillPoly(sh,[np.int32([[x*W-h*s*.2,by],[x*W+h*s*.25,by],[x*W-h*s*2.6,by+h*s*.36],[x*W-h*s*2.9,by+h*s*.30]])],1.);sh=G(sh,5*s)*.5
        img=img*(1-sh[...,None]*a[...,None])+P['shadow']*sh[...,None]*a[...,None];fir(img,al,x*W,by,h*s*2,r,P)
    im=np.clip(img*255+r.uniform(-.6,.6,img.shape),0,255).astype(np.uint8)
    Image.fromarray(np.dstack([im,(np.clip(al,0,1)*255).astype(np.uint8)])).save(OUT+name+'.webp',quality=84,method=6)
DUSK=dict(snow=[(0,'#1B1666'),(.35,'#2E2990'),(.6,'#4A45AC'),(.8,'#8A80CC'),(1,'#F0B9B4')],end=hx('#0D0A42'),hot=.98,fade=1.25,calm=2.2,rest=.34,rim=.42,fir=hx('#0E0A40'),dark=hx('#080530'),snowL=hx('#3F3AA0'),snowR=hx('#A896CE'),shadow=hx('#120E50'))
PAGE=dict(snow=[(0,'#A9A8DA'),(.3,'#CBCBEB'),(.55,'#E4E3F4'),(.8,'#F6F3F7'),(1,'#FFEFE4')],end=hx('#F8F7F3'),hot=1.,fade=2.6,calm=4.5,rest=.66,rim=.30,fir=hx('#1A1560'),dark=hx('#0F0B45'),snowL=hx('#8F8DD0'),snowR=hx('#FBE6DC'),shadow=hx('#A6A4DA'))
sn=np.sin
rd=lambda x:.150+.030*sn(x*5.2+.6)+.012*sn(x*13+1)-.055*np.exp(-((x-.93)/.13)**2)+.02*x
rp=lambda x:.120+.022*sn(x*5+.4)+.008*sn(x*12)-.030*np.exp(-((x-.9)/.2)**2)
TD=[(.010,-1,74),(.030,8,92),(.052,-1,60),(.070,12,50),(.094,-1,34),(.112,-1,26),(.955,-1,44),(.972,-1,74),(.992,10,96)]
TP=[(.02,6,44),(.075,-1,34),(.97,-1,40)]
make('fg-dusk-desktop',2880,900,rd,TD,DUSK);make('fg-page-desktop',2880,900,rd,TD,PAGE)
make('fg-dusk-phone',1170,900,rp,TP,DUSK);make('fg-page-phone',1170,900,rp,TP,PAGE)
