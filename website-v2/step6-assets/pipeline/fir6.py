"""eight foreground firs. Each is built bough by bough: a spine that droops, needles under it, snow on top. Light from the right."""
import numpy as np,cv2,sys
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
#        seed wide tiers droop snow dens lean bare  gap  crown
KINDS={'a-tall':(11,.17,30,.55,.75,1.0,.004,.05,.05,1.0),'b-broad':(12,.27,22,.75,.95,1.0,-.006,.03,.03,.9),'c-spire':(13,.115,34,.85,.60,.9,.010,.04,.08,1.25),'d-young':(14,.23,19,.35,.55,.95,.0,.02,.0,.85),
 'e-open':(15,.20,21,.50,.40,.62,-.014,.13,.22,1.0),'f-loaded':(16,.21,24,1.05,1.35,1.0,.012,.02,.03,1.0),'g-windward':(17,.17,25,.60,.70,.8,.034,.07,.14,1.05),'h-sapling':(18,.19,15,.30,.30,.85,-.02,.03,.05,.8)}
def fir(kind,h=1500,ss=2):
    seed,wide,tiers,droop,snow,dens,lean,bare,gap,crown=KINDS[kind];r=np.random.default_rng(seed);H=h*ss;W=int(H*(wide*2+.16));C=np.zeros((H,W,3),np.float32);A=np.zeros((H,W),np.float32);base=H*.985;top=H*.02;L0=base-top;cx=W/2-lean*L0*.5
    Q=lambda P:np.round(np.asarray(P)*16).astype(np.int32)
    def poly(P,c):cv2.fillPoly(C,[Q(P)],[float(v) for v in c],cv2.LINE_AA,4);cv2.fillPoly(A,[Q(P)],1.,cv2.LINE_AA,4)
    def line(p,q,c,w):cv2.line(C,tuple(Q(p)),tuple(Q(q)),[float(v) for v in c],max(1,int(w)),cv2.LINE_AA,4);cv2.line(A,tuple(Q(p)),tuple(Q(q)),1.,max(1,int(w)),cv2.LINE_AA,4)
    dk,md,lt=hx('#0A0632'),hx('#17114F'),hx('#2B2370');sd,sm,sl=hx('#443FA0'),hx('#8078C6'),hx('#E9BDBB')
    tx=lambda t:cx+lean*L0*t+np.sin(t*5+seed)*L0*.0022
    tw=L0*.010;poly([(tx(0)-tw,base),(tx(0)+tw,base),(tx(1)+1,top+4),(tx(1)-1,top+4)],dk)
    def bough(t,sg,yaw,ln,back):
        y0=base-t*L0;x0=tx(t);c=np.cos(yaw);n=26;s=np.linspace(0,1,n);X=x0+sg*ln*c*s;fw=ln*np.sin(yaw)*(-.10 if back else .34);Y=y0+fw*s+ln*(droop*(.20+.42*s)*s*(1-.45*t))-ln*.10*s*(1-s)*2+ln*.05*np.maximum(0,s-.72)*-2.0
        sh=.55 if back else 1;lit=np.clip(.5+.5*sg*c,0,1);th=L0*(.0085+.016*(1-t))*(.7+.6*r.random())
        # needles
        for k in range(int(95*dens*(.45+.55*ln/(L0*wide)))):
            q=r.random()**.8;i=q*(n-1);j=int(i);px,py=X[j],Y[j];a=r.uniform(.15,1.45)*sg;l=th*r.uniform(.7,1.9)*(1-.45*q);e=(px+np.sin(a)*l*1.1,py+np.cos(a)*l*(.9 if q<.85 else .4))
            col=(dk*(1-lit*.55)+(md if r.random()<.65 else lt)*lit*.55+md*.35)*sh;line((px,py-th*.10),e,col,ss*(1.3+1.7*r.random())*h/1500)
        wd=th*np.sin(np.linspace(.9,np.pi-.12,n))*.62;poly(np.r_[np.c_[X,Y-wd*.45],np.c_[X,Y+wd][::-1]],(md*.8+dk*.2)*sh)
        # snow, in uneven clumps along the top
        if r.random()<min(1,.30+.7*snow):
            a0,a1=r.uniform(.05,.30),r.uniform(.72,1.0);m=(s>=a0)&(s<=a1);xs,ys=X[m],Y[m]
            if len(xs)>4:
                u=np.linspace(0,1,len(xs));b=np.sin(np.pi*np.clip(u*1.02,0,1))**.55;lump=.62+.38*np.interp(u,np.linspace(0,1,7),r.random(7))*1.6;tk=th*.62*min(1.45,.45+.75*snow)*b*lump;dn=th*.34*b*np.interp(u,np.linspace(0,1,9),r.random(9)*1.3)
                body=(sd*(1-lit)+sm*lit)*(.62 if back else 1);poly(np.r_[np.c_[xs,ys-tk],np.c_[xs,ys+dn][::-1]],body)
                if not back and lit>.35:poly(np.r_[np.c_[xs,ys-tk],np.c_[xs,ys-tk*(.42 if sg>0 else .74)][::-1]],sm*(1-lit)+sl*lit)
    for i in range(tiers):
        t=bare+(1-bare)*((i+.5)/tiers)**.94;w=L0*wide*(1-t)**(.86*crown)*(1+.10*np.sin(i*2.4+seed))+L0*.010
        nb=max(2,int((4+4*(1-t))*dens))
        for back in(True,False):
            Y=[(sg,y) for sg in(-1,1) for y in np.linspace(.05,1.30,nb)];Y.sort(key=lambda q:q[1])
            for sg,y in Y:
                if r.random()<gap:continue
                k=(1.22 if sg>0 else .80) if kind=='g-windward' else 1;bough(min(.985,t+r.uniform(-.35,.35)/tiers),sg,np.clip(y+r.uniform(-.12,.12),0,1.4),w*k*r.uniform(.78,1.10),back)
    poly([(tx(1)-L0*.0028,top+L0*.03),(tx(1),top),(tx(1)+L0*.0028,top+L0*.03)],md)
    P=np.dstack([C,A]);P=cv2.resize(P,(W//ss,h),interpolation=cv2.INTER_AREA);return np.dstack([P[...,:3]/np.maximum(P[...,3:],1e-3),P[...,3]])
if __name__=='__main__':
    im=[]
    for k in KINDS:
        f=fir(k);cv2.imwrite(f'firs/fir-{k}.png',(np.clip(f[...,[2,1,0,3]],0,1)*255).astype(np.uint8));bg=np.ones((1500,560,3))*hx('#4B45A8');w=f.shape[1];x=(560-w)//2 if w<560 else 0;ff=f[:,max(0,(w-560)//2):][:,:560];bg[:,x:x+ff.shape[1]]=bg[:,x:x+ff.shape[1]]*(1-ff[...,3:])+ff[...,:3]*ff[...,3:];im.append(bg)
    im=np.hstack(im);cv2.imwrite('v1.png',cv2.resize((np.clip(im[...,::-1],0,1)*255).astype(np.uint8),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
