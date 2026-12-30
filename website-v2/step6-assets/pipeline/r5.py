import numpy as np,cv2,math,json,subprocess,sys,os
from geo import *
import geo
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def ramp(t,st):
    t=np.clip(t,0,1);return np.stack([np.interp(t,[s[0] for s in st],[hx(s[1])[k] for s in st]) for k in range(3)],-1).astype(np.float32)
M=np.load('masks.npz');Hn,Wn=near.shape;rng=np.random.default_rng(5)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def smp(a,x,y):
    x=np.asarray(x,np.float32);y=np.asarray(y,np.float32)
    if x.ndim==1:
        n=len(x);m=-(-n//4096)*4096;return smp(a,np.resize(x,m).reshape(-1,4096),np.resize(y,m).reshape(-1,4096)).ravel()[:n]
    return cv2.remap(a,((x-NM['x0'])/NM['m']).astype(np.float32),((NM['y0']-y)/NM['m']).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def noise(s,seed=1):
    r=np.random.default_rng(seed);k=max(1,int(s/2));a=G(r.standard_normal((Hn//k+2,Wn//k+2)).astype(np.float32),s/k);a=cv2.resize(a,(Wn,Hn),interpolation=cv2.INTER_CUBIC);return a/a.std()
# forest mask, same rules as step 4
wob=noise(12,3);wood=M['wood'].astype(np.float32)/255;cut=M['cut'].astype(np.float32)/255
ys,xs=np.where(M['wood'][::8,::8]>0);bx=(xs.min()*8,xs.max()*8,ys.min()*8,ys.max()*8)
out=np.ones_like(wood,bool);out[bx[2]+40:bx[3]-40,bx[0]+40:bx[1]-40]=False
low=near+wob*45<2290;wood=np.where(out&low,1,wood)
_yy=(NM['y0']-np.arange(Hn)*NM['m'])[:,None];_xx=(NM['x0']+np.arange(Wn)*NM['m'])[None,:]
wood=np.where(low&(((_yy>2680)&(_xx<0))|(_yy>4500)),1,wood);wood=np.where(near+wob*30>2480,0,wood)
wood*=np.where((_yy>2680)&(_xx<0),1,1-cut)
rad=np.hypot(_xx,_yy);wood=np.where(((rad>4300)|((_yy>2790)&(_xx>-900))|((_yy>2300)&(_xx>1000)&(near<1912)))&low,1,wood) # quiet the odd clearings (sno-parks) well off the ski area
FOR=G(wood.astype(np.float32),.8)
# snow relief: real terrain, its own fine structure amplified, plus wind texture
hp=near-G(near,5);wind=cv2.warpAffine(noise(2.2,7),np.float32([[1,.6,0],[0,.35,0]]),(Wn,Hn),borderMode=cv2.BORDER_WRAP)
slope=np.hypot(*np.gradient(G(near,2),NM['m']))
REL=G(near,1.0)+.45*hp+(noise(1.2,11)*.045+noise(3.5,12)*.07+noise(9,13)*.14)*np.clip(slope*2.2,.25,1)+wind*.06
_l={}
def light(az,alt,ve):
    if (az,alt) in _l:return _l[az,alt]
    a,b=math.radians(az),math.radians(alt);gy,gx=np.gradient(REL*ve,NM['m']);L=(math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b))
    n=np.sqrt(gx*gx+gy*gy+1);lam=(-gx*L[0]+gy*L[1]+L[2])/n;up=1/n
    z=cv2.resize(near*ve,(Wn//2,Hn//2),interpolation=cv2.INTER_AREA);mm=NM['m']*2;sh=np.zeros_like(z)
    for k in range(1,520):
        T=np.float32([[1,0,-k*math.sin(a)],[0,1,k*math.cos(a)]]);s=cv2.warpAffine(z,T,(z.shape[1],z.shape[0]),flags=cv2.INTER_LINEAR,borderValue=-1e4);sh=np.maximum(sh,np.clip((s-z-k*math.tan(b)*mm)/(5+k*.16),0,1))
    sh=cv2.resize(G(sh,.8),(Wn,Hn));zz=near*ve
    ao=np.clip(1-(G(zz,5)-zz)/16,.55,1.18)*np.clip(1-(G(zz,16)-zz)/60,.6,1.15)*np.clip(1-(G(zz,60)-zz)/320,.7,1.1)
    sky=G(up.astype(np.float32),.5);_l[az,alt]=[q.astype(np.float32) for q in(lam,sh,ao,sky)];return _l[az,alt]
def cam(az,dist,h,pitch,fov,W,Hh,cy=.5,ve=1.4,ox=0,oy=0):
    a=math.radians(az);p=math.radians(pitch);E=(math.sin(a)*dist+ox,math.cos(a)*dist+oy,h)
    return Cam(E,(-math.sin(a)*math.cos(p),-math.cos(a)*math.cos(p),math.sin(p)),W,Hh,math.tan(math.radians(fov/2)),cy,ve)
def horizon(cm):
    # screen row of the true horizon
    dz=cm.D[2];return cm.cy*cm.H+dz/math.sqrt(1-dz*dz)/cm.th*cm.W/2
SKY=[(0,'#0B0838'),(.30,'#120E52'),(.55,'#251E86'),(.74,'#4A3FA8'),(.87,'#7D5BA8'),(.945,'#C47C98'),(.982,'#F59C80'),(1,'#FFC493')]
def skycol(cm,sunx,P=SKY,glow=1,hz=None):
    W,Hh=cm.W,cm.H;hz=hz or horizon(cm);y=np.arange(Hh,dtype=np.float32)[:,None];x=(np.arange(W,dtype=np.float32)[None,:]/W-sunx)
    # warmth sits lower and thinner away from the sun
    e=.72+.50*np.clip(np.abs(x),0,1.4)*glow;t=1-np.clip((hz-y)/(hz*1.0),0,1);t=1-np.clip((1-t),0,1)**(1/e if False else 1)*1.0
    d=np.clip((hz-y)/hz,0,1);d=np.clip(d*e*1.18,0,1)
    c=ramp(np.broadcast_to(1-d,(Hh,W)).copy(),P)
    b=np.exp(-((x/.34)**2))*np.exp(-np.clip((hz-y)/hz,0,1)*7)*.22*glow;return np.clip(c+b[...,None]*hx('#FFB27A'),0,1)
def render(cm,SUN=(285,15),sunx=.86,h0=6500,hz=30000,treeH=15,dens=1.,flat=False,warm=1.,seed=5):
    W,Hh=cm.W,cm.H;rn=np.random.default_rng(seed);B=cm.cast();x,y,z,d=[B[...,i] for i in range(4)];hit=d>0
    lam,sh,ao,up=light(*SUN,cm.ve);l,s,a,u=[smp(q,x,y) for q in(lam,sh,ao,up)]
    m=300;inn=np.clip(np.minimum(np.minimum(x-NM['x0'],NM['x0']+Wn*NM['m']-x),np.minimum(NM['y0']-y,y-NM['y0']+Hn*NM['m']))/m,0,1)
    zf=G(far*cm.ve,.7);gy,gx=np.gradient(zf,FM['m']);A,b=map(math.radians,SUN);lf=(-gx*math.sin(A)*math.cos(b)+gy*math.cos(A)*math.cos(b)+math.sin(b))/np.sqrt(gx*gx+gy*gy+1)
    lff=cv2.remap(lf.astype(np.float32),((x-FM['x0'])/FM['m']).astype(np.float32),((FM['y0']-y)/FM['m']).astype(np.float32),cv2.INTER_LINEAR)
    l=l*inn+lff*(1-inn);s=s*inn;a=a*inn+(1-inn)
    sun=np.clip(l,0,1)*(1-s);wrap=np.clip(l*.5+.5,0,1)
    amb=np.clip(.16+.30*wrap+.22*(u*inn+(1-inn)*.9),0,1)*a          # blue sky light
    shade=ramp(np.clip(amb*1.12-.06,0,1),[(0,'#120D52'),(.25,'#2C2788'),(.42,'#4B49AE'),(.58,'#7F80D2'),(.75,'#B4B6EA'),(1,'#DADCF6')])
    k=np.clip(sun*2.6*np.clip(a,.75,1.1)*warm,0,1);k=k*k*(3-2*k)
    lit=ramp(np.clip(sun*2.1,0,1),[(0,'#C99BC4'),(.3,'#F3BFB4'),(.6,'#FFDCC2'),(1,'#FFF3E4')])
    snow=shade*(1-k[...,None])+lit*k[...,None]
    f=smp(FOR,x,y)*inn+(z<2150)*.93*(1-inn)
    floor=ramp(np.clip(amb*.75+sun*.8,0,1),[(0,'#0C0940'),(.4,'#1B165E'),(.7,'#35307F'),(1,'#5E5498')])
    col=snow*(1-f[...,None]*.9)+floor*f[...,None]*.9
    xs=np.arange(W)[None,:]/W;gl=np.exp(-((xs-sunx)/.5)**2)[...,None]
    far1=ramp(np.clip((d-9000)/70000,0,1),[(0,'#2B2590'),(.25,'#4940A4'),(.55,'#7C60B0'),(.8,'#B87FA6'),(1,'#E29B96')])
    far1=far1*(1-gl*.18)+hx('#FFB38C')*gl*.18
    h=1-np.exp(-np.clip(d-h0,0,None)/hz);h=np.where(hit,h,0)
    # low valley air: thicker where the land is low
    hlow=np.clip((1750-z)/700,0,1)*np.clip((d-9000)/14000,0,1)*.42;h=1-(1-h)*(1-hlow);col=col*(1-h[...,None])+far1*h[...,None]
    hr=np.where(hit.any(0),hit.argmax(0),Hh);sk=skycol(cm,sunx,hz=max(8,float(np.percentile(hr,70))));img=np.where(hit[...,None],col,sk).astype(np.float32);bare=img.copy()
    N=int(3600000*dens);tx=rn.uniform(NM['x0']+60,NM['x0']+Wn*NM['m']-60,N);ty=rn.uniform(NM['y0']-Hn*NM['m']+60,NM['y0']-60,N)
    fm=smp(FOR,tx,ty);hi=H(tx,ty);q=rn.random(N);cl=smp(CLUMP,tx,ty);keep=q<fm*(.62+.22*np.clip(cl,-1.4,1.4));keep|=(q<.02)&(hi>2230)&(hi<2500)&(smp(cut,tx,ty)<.2)&(cl>.3)
    tx,ty,hi,cl=tx[keep],ty[keep],hi[keep],cl[keep];sx,sy,sd=cm.proj(tx,ty,hi);k=(sd>150)&(sx>-40)&(sx<W+40)&(sy>-20)&(sy<Hh+200);tx,ty,hi,cl,sx,sy,sd=[q[k] for q in(tx,ty,hi,cl,sx,sy,sd)]
    rr=rn.random(len(tx));hh=treeH*(.45+.95*rr**1.5+.12*cl)*cm.ve*np.where(hi>2300,.6,1)*cm.W/2/cm.th/sd
    dist=np.sqrt((tx-cm.E[0])**2+(ty-cm.E[1])**2+(hi*cm.ve-cm.E[2])**2)
    Lt=np.clip(smp(lam,tx,ty)*2.1,0,1)*(1-smp(sh,tx,ty))+.05+.05*np.clip(cl,-1,1);hzt=1-np.exp(-np.clip(dist-h0,0,None)/hz)
    T=np.stack([sx,sy+hh*.05,hh,dist,Lt,rr,hzt,np.full_like(sx,.42)],-1).astype(np.float32);T=T[np.argsort(-T[:,3])]
    img.tofile('rgb.f32');d.astype(np.float32).tofile('dep.f32');T.tofile('trees.f32')
    np.stack([hx(q) for q in['#0A0735','#1A1560','#453A7C','#3C3A86','#D9B4BE','#332C8C','#000000','#000000']]).tofile('pal.f32')
    Ls=1 if math.sin(A)*cm.R[0]+math.cos(A)*cm.R[1]>0 else -1
    subprocess.run(['./trees',str(W),str(Hh),str(len(T)),str(Ls)],check=True);img=np.fromfile('rgb.f32',np.float32).reshape(Hh,W,3)
    return img,B,np.abs(img-bare).max(-1)>.004
CLUMP=noise(10,21)*.7+noise(28,22)*.7
def lifts2d(cm,up=10):
    o={}
    for k,v in LIFTS.items():
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(v,axis=0).T))];q=np.linspace(0,s[-1],24);x=np.interp(q,s,v[:,0]);y=np.interp(q,s,v[:,1]);hh=np.convolve(np.pad(H(x,y)+up,3,mode='reflect',reflect_type='odd'),np.ones(7)/7,'valid');X,Y,_=cm.proj(x,y,hh)
        o[k]=[[round(float(a/cm.W),5),round(float(b/cm.H),5)] for a,b in zip(X,Y)]
    return o
def vis(cm):
    r={}
    for k,v in LIFTS.items():
        t=np.linspace(0,1,40);s=np.r_[0,np.cumsum(np.hypot(*np.diff(v,axis=0).T))];x=np.interp(t*s[-1],s,v[:,0]);y=np.interp(t*s[-1],s,v[:,1]);z=(H(x,y)+14)*cm.ve;n=0
        for a in range(40):
            P=np.array([x[a],y[a],z[a]]);u=np.linspace(.004,.75,500)[:,None];q=P+(cm.E-P)*u;n+=np.all(H(q[:,0],q[:,1])*cm.ve<q[:,2])
        if n<40:r[k]=round(n/40,2)
    return r
def u8(img,seed=1):return np.clip(img*255+np.random.default_rng(seed).uniform(-.6,.6,img.shape),0,255).astype(np.uint8)
def dbg(img,cm,p,w=1400):
    im=u8(img)[...,::-1].copy();im=cv2.resize(im,(w,int(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
    for k,v in lifts2d(cm).items():cv2.polylines(im,[np.int32(np.array(v)*[im.shape[1],im.shape[0]])],False,(126,183,54),2,cv2.LINE_AA)
    cv2.imwrite(p,im)
def fit(az,dist,h,top,W,Hh,span=.88,ve=1.4,cx=.5,aim=None):
    """camera whose lifts fill `span` of the width, centred, summit at `top` of the height"""
    fov,off,cy=40,0,.5;pitch=-math.degrees(math.atan2(h-2300*ve,dist)) if aim is None else aim
    for _ in range(9):
        a=math.radians(az);R=np.array([-math.cos(a),math.sin(a)]);cm=cam(az,dist,h,pitch,fov,W,Hh,cy,ve,*(R*off))
        P=np.array(sum(lifts2d(cm).values(),[]));lo,hi=P[:,0].min(),P[:,0].max();fov=math.degrees(2*math.atan(math.tan(math.radians(fov/2))*(hi-lo)/span))
        off+=((lo+hi)/2-cx)*2*math.tan(math.radians(fov/2))*dist*(1 if cm.R[0]*R[0]+cm.R[1]*R[1]>0 else -1)
        X,Y,_=cm.proj(0,0,H(0,0));cy+=top-float(Y)/Hh
    return cm
