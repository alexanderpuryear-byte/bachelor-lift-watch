from scene import *
import sys
def render(cm,name,SUN=(262,17),sky=None,night=False,treeH=17,dens=1.0,hz=26000,trees=True,h0=4500):
    W,Hh=cm.W,cm.H;B=cm.cast();x,y,z,d=[B[...,i] for i in range(4)];hit=d>0
    lam,sh,ao=light(*SUN,cm.ve);l=samp(lam,x,y);s=samp(sh,x,y);a=samp(ao,x,y)
    inn=(x>NM['x0']+50)&(x<NM['x0']+Wn*NM['m']-50)&(y<NM['y0']-50)&(y>NM['y0']-Hn*NM['m']+50)
    zf=cv2.GaussianBlur(far*cm.ve,(0,0),.8);gy,gx=np.gradient(zf,FM['m']);A,b=math.radians(SUN[0]),math.radians(SUN[1]);lf=(-gx*math.sin(A)*math.cos(b)+gy*math.cos(A)*math.cos(b)+math.sin(b))/np.sqrt(gx*gx+gy*gy+1)
    c=((x-FM['x0'])/FM['m']).astype(np.float32);r=((FM['y0']-y)/FM['m']).astype(np.float32);lff=cv2.remap(lf.astype(np.float32),c,r,cv2.INTER_LINEAR)
    l=np.where(inn,l,lff);s=np.where(inn,s,0);a=np.where(inn,a,1)
    sun=np.clip(l,0,1)*(1-s);E=np.clip(.23*a+sun*1.45*np.clip(a,.8,1.1),0,1)
    n=samp(cv2.GaussianBlur(rng.standard_normal(near.shape).astype(np.float32),(0,0),1.0),x,y)*.04
    snow=ramp(E+n,[(0,'#231C78'),(.12,'#3B34A0'),(.24,'#5F59BE'),(.40,'#918CD6'),(.56,'#C3BDE8'),(.72,'#EDE3EE'),(.86,'#FFF0E6'),(1,'#FFE3CC')])
    f=np.where(inn,fmask(x,y),(z<2150).astype(np.float32)*.92)
    floor=ramp(E*.7,[(0,'#0B0838'),(.5,'#18125E'),(1,'#37308A')]);col=snow*(1-f[...,None]*.88)+floor*f[...,None]*.88
    hzc=ramp(np.clip((d-9000)/60000,0,1),[(0,'#2E2796'),(.35,'#4A40AE'),(.7,'#6A57B8'),(1,'#A070AE')] if night else [(0,'#3A33A6'),(.35,'#6F62BE'),(.7,'#C58BA6'),(1,'#F0A488')])
    h=1-np.exp(-np.clip(d-h0,0,None)/hz);col=col*(1-h[...,None])+hzc*h[...,None]
    yy=np.arange(Hh)[:,None]/Hh;X,Y,_=cm.proj(0,0,H(0,0));hor=max(.02,float(np.median(np.where(hit.any(0),hit.argmax(0),Hh)))/Hh)
    t=np.repeat(np.clip(yy/hor,0,1.05),W,1);xx=np.arange(W)[None,:]/W
    sk=ramp(t,[(0,'#0E0A44'),(.35,'#16115E'),(.62,'#2F28A0'),(.80,'#5A4BB4'),(.91,'#B0759E'),(.965,'#FF8F68'),(1,'#FFC08A')]) if sky is None else sky(t,xx)
    img=np.where(hit[...,None],col,sk).astype(np.float32)
    if trees:
        # candidate trees in grid
        N=int(1500000*dens);tx=rng.uniform(NM['x0']+60,NM['x0']+Wn*NM['m']-60,N);ty=rng.uniform(NM['y0']-Hn*NM['m']+60,NM['y0']-60,N)
        fm=fmask(tx,ty);k=rng.random(N)<fm*1.05
        # sparse high trees
        hi=H(tx,ty);k|=(rng.random(N)<.035)&(hi>2250)&(hi<2520)&(samp(rawcut,tx,ty,S)<.2)
        tx,ty,hi,fm=tx[k],ty[k],hi[k],fm[k];sx,sy,sd=cm.proj(tx,ty,hi)
        k=(sd>150)&(sx>-40)&(sx<W+40)&(sy>-20)&(sy<Hh+200);tx,ty,hi,fm,sx,sy,sd=[q[k] for q in(tx,ty,hi,fm,sx,sy,sd)]
        rr=rng.random(len(tx));hh=treeH*(.55+.75*rr)*cm.ve*np.where(hi>2300,.62,1)*cm.W/2/cm.th/sd
        dist=np.sqrt((tx-cm.E[0])**2+(ty-cm.E[1])**2+(hi*cm.ve-cm.E[2])**2)
        Lt=np.clip(samp(lam,tx,ty)*1.5,0,1)*(1-samp(sh,tx,ty))+.10;hzt=1-np.exp(-np.clip(dist-h0,0,None)/hz)
        T=np.stack([sx,sy+hh*.05,hh,dist,Lt,rr,hzt,np.full_like(sx,.55)],-1).astype(np.float32);T=T[np.argsort(-T[:,3])]
        img.tofile('rgb.f32');d.astype(np.float32).tofile('dep.f32');T.tofile('trees.f32')
        np.stack([hx(q) for q in['#0A0733','#18125E','#4B3F9A','#4A44AE','#E9D8E6','#4B43AE','#000000','#000000']]).tofile('pal.f32')
        L=1 if math.sin(math.radians(SUN[0])-0)*cm.R[0]+math.cos(math.radians(SUN[0]))*cm.R[1]>0 else -1
        print('trees',len(T),'light side',L);subprocess.run(['./trees',str(W),str(Hh),str(len(T)),str(L)],check=True);img=np.fromfile('rgb.f32',np.float32).reshape(Hh,W,3)
    np.save(f'out/{name}_hit.npy',np.packbits(hit))
    return img,hit,d,hor
def lifts2d(cm,d=None,up=10):
    o={}
    for k,v in LIFTS.items():
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(v,axis=0).T))];q=np.linspace(0,s[-1],24);x=np.interp(q,s,v[:,0]);y=np.interp(q,s,v[:,1]);hh=np.convolve(np.pad(H(x,y)+up,3,mode='reflect',reflect_type='odd'),np.ones(7)/7,'valid');X,Y,_=cm.proj(x,y,hh)
        o[k]=[[round(float(a/cm.W),5),round(float(b/cm.H),5)] for a,b in zip(X,Y)]
    return o
def save(img,p,w,q=86):
    im=np.clip(img*255+rng.uniform(-.5,.5,img.shape),0,255).astype(np.uint8);im=cv2.resize(im,(w,int(round(im.shape[0]*w/im.shape[1]))),interpolation=cv2.INTER_AREA);cv2.imwrite(p,im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q] if p.endswith('webp') else [])
    return im
