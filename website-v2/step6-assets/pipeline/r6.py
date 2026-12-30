"""Step 6 surface renderer. Same elevation, cameras, forest map and lifts as Step 5. Only the light and the surface are new."""
import r5
from r5 import *
from scipy.interpolate import PchipInterpolator
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055).astype(np.float32)
LH=lambda h:lin(hx(h))
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def spec(seed,lo,hi,ang=0,an=1,n=2048,beta=1.2):
    """tileable noise with wavelengths lo..hi pixels, stretched `an` times along `ang`"""
    r=np.random.default_rng(seed);fy=np.fft.fftfreq(n)[:,None];fx=np.fft.rfftfreq(n)[None,:];c,s=math.cos(ang),math.sin(ang);a=(fx*c+fy*s)*an;b=-fx*s+fy*c;k=np.hypot(a,b)+1e-9
    m=k**-beta*np.exp(-(k*lo)**4)*np.exp(-(1/(k*hi))**4);h=np.fft.irfft2(np.fft.rfft2(r.standard_normal((n,n)))*m,s=(n,n)).astype(np.float32);return h/h.std()
def grads(h):return cv2.copyMakeBorder(np.dstack([(np.roll(h,-1,1)-np.roll(h,1,1))/2,(np.roll(h,-1,0)-np.roll(h,1,0))/2]).astype(np.float32),0,1,0,1,cv2.BORDER_WRAP)
def tile(t,u,v):
    n=t.shape[0]-1;return cv2.remap(t,(u%n).astype(np.float32),(v%n).astype(np.float32),cv2.INTER_LINEAR)
wd=math.radians(28) # wind drift direction in map space
rid=lambda h:(lambda q:(q-q.mean())/q.std())(-np.abs(h)**.85)
T_drift=grads(spec(1,30,130,wd,2.0)*.95);T_sast=grads(rid(spec(2,9,40,wd,2.1))*.15+spec(3,7,30,wd,2.2)*.13);T_fine=grads(spec(4,3,9,wd,1.8,beta=.6)*.045)
T_flute=grads(rid(spec(6,30,110,math.pi/2,1))*1.1+spec(7,34,120)*.8);T_alb=cv2.copyMakeBorder(spec(8,12,260,wd,2.5,beta=1.6),0,1,0,1,cv2.BORDER_WRAP)
cut0=G(M['cut'].astype(np.float32)/255,1.0)
# forest thins with height. nothing moves, only density
dens_z=1-.80*sst(2130,2470,near+noise(16,31)*22+CLUMP*26)
edge=np.clip(FOR*1.0+(noise(3.2,41)*.16+noise(7,42)*.14)*(4*FOR*(1-FOR)),0,1);FO=G(np.clip(edge,0,1),.6)*np.where(near>2100,dens_z,1).astype(np.float32)
gsm=G(near,1.7)+.30*(G(near,.8)-G(near,2.4))
_L={}
def sweep(z,occ,az,alt,step=1.0,n=900,k0=1):
    """soft cast shadow in map space. occ is what blocks the light, z what receives it"""
    a,b=math.radians(az),math.radians(alt);h,w=z.shape;sh=np.zeros_like(z);k=k0
    while k<n:
        s=cv2.warpAffine(occ,np.float32([[1,0,-k*math.sin(a)],[0,1,k*math.cos(a)]]),(w,h),flags=cv2.INTER_LINEAR,borderValue=-1e4)
        sh=np.maximum(sh,np.clip((s-z-k*math.tan(b)*step)/(1.6+k*step*.030)+.5,0,1));k+=max(1,k*.02)
    return sh
def light6(az,alt,ve):
    key=(az,alt,ve)
    if key in _L:return _L[key]
    a,b=math.radians(az),math.radians(alt);sz=(Wn//2,Hn//2);z2=cv2.resize(gsm*ve,sz,interpolation=cv2.INTER_AREA);mm=NM['m']*2
    terr=sweep(z2,z2,az,alt,mm,620);r=np.random.default_rng(3);can=cv2.resize(FO,sz,interpolation=cv2.INTER_AREA);can=can*(8+5*G(r.random(can.shape).astype(np.float32),.7)*2-5)*ve
    wood=sweep(z2,z2+np.where(can>.6,can,0),az,alt,mm,60)
    # sky seen from each point, 16 directions out to 1.4 km, plus how much of the bright west sky
    vis=np.zeros_like(z2);west=np.zeros_like(z2);wt=0;h,w=z2.shape
    for i in range(16):
        q=i/16*2*math.pi;hor=np.zeros_like(z2);k=1.
        while k*mm<1500:
            s=cv2.warpAffine(z2,np.float32([[1,0,-k*math.sin(q)],[0,1,k*math.cos(q)]]),(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);hor=np.maximum(hor,(s-z2)/(k*mm));k*=1.38
        v=1-hor/np.sqrt(1+hor*hor);vis+=v/16;c=max(0,math.cos(q-a))**2;west+=v*c;wt+=c
    up=lambda q,s=.6:cv2.resize(G(q,s),(Wn,Hn),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    curv=(G(gsm,7)-gsm);_L[key]=(up(terr,.7),up(wood,.5),up(vis),up(west/wt),curv.astype(np.float32));return _L[key]
SK=[(0,'#090731'),(.22,'#0F0B47'),(.45,'#1D1772'),(.64,'#362D98'),(.78,'#5A46A6'),(.875,'#8E60A3'),(.94,'#C97E97'),(.978,'#F0A084'),(1,'#FFC796')]
_sk=PchipInterpolator([s[0] for s in SK],np.stack([LH(s[1]) for s in SK]))
def sky6(cm,sunx,hz):
    """linear light sky. warmth is thin and leans to the sun"""
    W,Hh=cm.W,cm.H;y=(np.arange(Hh)[:,None]+.5);x=np.abs(np.arange(W)[None,:]/W-sunx);d=np.clip((hz-y)/hz,0,1)
    e=.86+.50*np.clip(x,0,1.4)**1.1;t=1-np.clip(d*e*1.1,0,1);c=np.zeros((Hh,W,3),np.float32)
    for i in range(0,Hh,256):c[i:i+256]=_sk(t[i:i+256])
    g=np.exp(-((x/.38)**2))*np.exp(-d*8.5)*.16;return np.clip(c+(g[...,None]*LH('#FFB27A')).astype(np.float32),0,None)
CORE,SH_,LIT=LH('#080630'),LH('#171254'),LH('#54437F')
def render6(cm,SUN,sunx=.86,h0=6500,hz=30000,treeH=15,dens=1.,seed=5,trees=True,bufs=None):
    W,Hh=cm.W,cm.H;rn=np.random.default_rng(seed);B=cm.cast() if bufs is None else bufs;x,y,z,d=[B[...,i].copy() for i in range(4)];hit=d>0
    A,b=map(math.radians,SUN);ve=cm.ve;S=np.array([math.sin(A)*math.cos(b),math.cos(A)*math.cos(b),math.sin(b)])
    terr,wsh,sv,wst,curv=[smp(q,x,y) for q in light6(*SUN,ve)]
    gy,gx=np.gradient(gsm,NM['m']);gx=smp(gx.astype(np.float32),x,y);gy=-smp(gy.astype(np.float32),x,y) # d/dx, d/dy(north)
    m=300;inn=np.clip(np.minimum(np.minimum(x-NM['x0'],NM['x0']+Wn*NM['m']-x),np.minimum(NM['y0']-y,y-NM['y0']+Hn*NM['m']))/m,0,1)
    zf=G(far,.7);fgy,fgx=np.gradient(zf,FM['m']);R=lambda q:cv2.remap(q.astype(np.float32),((x-FM['x0'])/FM['m']).astype(np.float32),((FM['y0']-y)/FM['m']).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    gx=gx*inn+R(fgx)*(1-inn);gy=gy*inn-R(fgy)*(1-inn);terr=terr*inn;wsh=wsh*inn;sv=sv*inn+(1-inn)*.95;wst=wst*inn+(1-inn)*.95;curv=curv*inn
    f=smp(FO,x,y)*inn+(z<2150)*.93*(1-inn);cu=smp(cut0,x,y)*inn;sl=np.hypot(gx,gy)
    # surface detail, faded out before it is finer than a pixel
    vdn=np.clip(np.abs((cm.E[0]-x)*-gx*ve+(cm.E[1]-y)*-gy*ve+(cm.E[2]-z*ve))/np.maximum(d,1)/np.sqrt((gx*gx+gy*gy)*ve*ve+1),.16,1);fp=np.maximum(d,1)*2*cm.th/W/vdn;fd=lambda lam:np.clip(1.5-fp*2.4/lam,0,1)*inn
    wild=1-.62*cu;hi=sst(1950,2350,z)
    pat=np.clip(.75+.55*tile(T_alb,x*.7+900,-y*.7+300),.1,1.6)
    dt=tile(T_drift,x,-y)*(fd(40)*wild)[...,None];st=tile(T_sast,x*1.0,-y)*(fd(11)*wild*(.45+.55*hi)*pat)[...,None];s2=tile(T_sast,x*.43+311,-y*.43+77)*(fd(26)*.75*wild*(.4+.6*hi)*pat)[...,None];fn=tile(T_fine,x*1.3,-y*1.3)*(fd(4.5)*(.6+.4*wild))[...,None]
    px=dt[...,0]+st[...,0]+s2[...,0]+fn[...,0];py=-(dt[...,1]+st[...,1]+s2[...,1]+fn[...,1])
    # gullies run down the fall line on the steep upper cone
    rad=np.hypot(x,y)+1;th=np.arctan2(y,x);ff=tile(T_flute,(th*620*1.9).astype(np.float32),rad*.20)*(np.clip(1.5-fp*2.4/np.maximum(15*rad/1178,.01),0,1)*inn*wild*sst(.30,.62,sl)*sst(2080,2330,z))[...,None]
    tx,ty=-y/rad,x/rad;k=np.clip(620/rad,.35,2.2);px+=ff[...,0]*tx*k*.60*pat;py+=ff[...,0]*ty*k*.60*pat
    amp=np.clip(sl*2.0,.42,1.0);nx,ny=-(gx+px*amp)*ve,-(gy+py*amp)*ve;q=1/np.sqrt(nx*nx+ny*ny+1);nx,ny,nz=nx*q,ny*q,q
    lam=np.clip(nx*S[0]+ny*S[1]+nz*S[2],0,1);sun=lam*(1-terr)*(1-.80*wsh)
    ao=np.clip(1-curv*.045,.62,1.16)
    alb=1+.035*np.clip(tile(T_alb,x*.9,-y*.9),-2,2)*inn
    # half vector sheen: wind-packed snow is a little glossier
    vx,vy,vz=cm.E[0]-x,cm.E[1]-y,cm.E[2]-z*ve;vn=np.sqrt(vx*vx+vy*vy+vz*vz)+1e-6;hx_,hy_,hz_=vx/vn+S[0],vy/vn+S[1],vz/vn+S[2];hn=np.sqrt(hx_**2+hy_**2+hz_**2)+1e-6
    sp=np.clip((nx*hx_+ny*hy_+nz*hz_)/hn,0,1)**26*(1-terr)*(1-wsh)*.10*(.5+.5*hi)
    skyc,wstc,sunc,bnc=LH('#6C66DC'),LH('#A678CE'),np.array([1.0,.665,.405],np.float32),LH('#5F5ACA')
    up=.5+.5*nz;we=np.clip(.16+.95*(nx*math.sin(A)+ny*math.cos(A)),0,1)
    amb=(sv*(.42+.58*up)*ao)[...,None]*skyc*.56+(wst*we*ao)[...,None]*wstc*.44+((1-sv)*.5)[...,None]*bnc*.25
    col=alb[...,None]*(amb+(sun*2.55)[...,None]*sunc)+(sp)[...,None]*sunc
    col=np.where(col>.55,.55+(1-np.exp(-(col-.55)/.38))*.38,col) # soft shoulder, never blown out
    floor=(SH_*.62+(sun*.8)[...,None]*LH('#40357F')*.6)*np.clip(sv,.5,1)[...,None];fk=np.clip(f*1.05,0,1)**1.25*.93;col=col*(1-fk[...,None])+floor*fk[...,None]
    xs=np.arange(W)[None,:]/W;gl=np.exp(-((xs-sunx)/.5)**2)[...,None]
    st6=[(0,'#28228A'),(.18,'#3D349B'),(.42,'#6450A8'),(.7,'#A473A4'),(.88,'#D08E98'),(1,'#EBA592')];hp=PchipInterpolator([s[0] for s in st6],np.stack([LH(s[1]) for s in st6]))
    far1=hp(np.clip((d-9000)/70000,0,1)).astype(np.float32);far1=far1*(1-gl*.16)+LH('#FFB38C')*gl*.16
    h=1-np.exp(-np.clip(d-h0,0,None)/hz);h=np.where(hit,h,0);hlow=np.clip((1750-z)/700,0,1)*np.clip((d-9000)/14000,0,1)*.42;h=(1-(1-h)*(1-hlow)).astype(np.float32);col=col*(1-h[...,None])+far1*h[...,None]
    hr=np.where(hit.any(0),hit.argmax(0),Hh);sk=sky6(cm,sunx,max(8,float(np.percentile(hr,70))));img=np.where(hit[...,None],col,sk).astype(np.float32)
    if not trees:return img,B,np.zeros((Hh,W),np.float32)
    N=int(4200000*dens);X=rn.uniform(NM['x0']+60,NM['x0']+Wn*NM['m']-60,N);Y=rn.uniform(NM['y0']-Hn*NM['m']+60,NM['y0']-60,N)
    fm=smp(FO,X,Y);hi=H(X,Y);q=rn.random(N);cl=smp(CLUMP,X,Y);kp=q<fm*(.68+.13*np.clip(cl,-1.4,1.4));kp|=(q<.013)&(hi>2200)&(hi<2470)&(smp(cut0,X,Y)<.15)&(cl>.35)
    X,Y,hi,cl=X[kp],Y[kp],hi[kp],cl[kp];sx,sy,sd=cm.proj(X,Y,hi);k=(sd>150)&(sx>-60)&(sx<W+60)&(sy>-20)&(sy<Hh+400);X,Y,hi,cl,sx,sy,sd=[q[k] for q in(X,Y,hi,cl,sx,sy,sd)]
    r=rn.random(len(X));hh=treeH*(.38+1.02*r**1.7+.14*cl)*ve*(1-.52*sst(2120,2440,hi))*cm.W/2/cm.th/sd;dist=np.sqrt((X-cm.E[0])**2+(Y-cm.E[1])**2+(hi*ve-cm.E[2])**2)
    l6=light6(*SUN,ve);Lt=np.clip((1-smp(l6[0],X,Y))*(.35+1.3*np.clip(smp(_lamb(SUN,ve),X,Y),0,.6))*(1-.45*smp(l6[1],X,Y)),0,1)+.06+.05*np.clip(cl,-1,1)
    hz_=1-np.exp(-np.clip(dist-h0,0,None)/hz);sn=np.clip(.05+.42*sst(1950,2400,hi)+.12*cl,.05,.62)
    TT=np.stack([sx,sy+hh*.04,hh,dist,Lt,rn.random(len(X)),hz_,sn,Lt],-1).astype(np.float32);TT=TT[np.argsort(-TT[:,3])]
    img.tofile('rgb.f32');d.astype(np.float32).tofile('dep.f32');TT.tofile('trees.f32');np.stack([CORE,SH_,LIT*.85,LH('#3F3A92'),LH('#CFA5B0'),LH('#332C8C'),CORE*0,CORE*0]).astype(np.float32).tofile('pal.f32')
    Ls=1 if math.sin(A)*cm.R[0]+math.cos(A)*cm.R[1]>0 else -1
    subprocess.run(['./trees6',str(W),str(Hh),str(len(TT)),str(Ls)],check=True);return np.fromfile('rgb.f32',np.float32).reshape(Hh,W,3),B,np.fromfile('cov.f32',np.float32).reshape(Hh,W)
_lb={}
def _lamb(SUN,ve):
    if SUN not in _lb:
        a,b=map(math.radians,SUN);gy,gx=np.gradient(gsm*ve,NM['m']);_lb[SUN]=((-gx*math.sin(a)*math.cos(b)+gy*math.cos(a)*math.cos(b)+math.sin(b))/np.sqrt(gx*gx+gy*gy+1)).astype(np.float32)
    return _lb[SUN]
