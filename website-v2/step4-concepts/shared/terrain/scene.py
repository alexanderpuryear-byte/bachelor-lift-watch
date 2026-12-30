from geo import *
from prev import samp,M
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def ramp(t,st):
    t=np.clip(t,0,1);return np.stack([np.interp(t,[s[0] for s in st],[hx(s[1])[k] for s in st]) for k in range(3)],-1).astype(np.float32)
def cam(az,dist,h,pitch,fov,W,Hh,cy=.5,ve=1.35,ox=0,oy=0):
    a=math.radians(az);p=math.radians(pitch);E=(math.sin(a)*dist+ox,math.cos(a)*dist+oy,h)
    return Cam(E,(-math.sin(a)*math.cos(p),-math.cos(a)*math.cos(p),math.sin(p)),W,Hh,math.tan(math.radians(fov/2)),cy,ve)
_c={}
def light(az,alt,ve):
    if (az,alt,ve) in _c:return _c[az,alt,ve]
    z=near*ve;zz=cv2.GaussianBlur(z,(0,0),.7);gy,gx=np.gradient(zz,NM['m']);a,b=math.radians(az),math.radians(alt);L=(math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b))
    lam=(-gx*L[0]+gy*L[1]+L[2])/np.sqrt(gx*gx+gy*gy+1)
    sh=np.zeros_like(z);Hh,W=z.shape;ta=math.tan(b)*NM['m']
    for k in range(1,240,1 if True else 2):
        dc,dr=int(round(k*math.sin(a))),int(round(-k*math.cos(a)));T=np.float32([[1,0,-dc],[0,1,-dr]])
        s=cv2.warpAffine(z,T,(W,Hh),flags=cv2.INTER_NEAREST,borderValue=-1e4);sh=np.maximum(sh,np.clip((s-z-k*ta)/(6+k*.12),0,1))
    ao=np.clip(1-(cv2.GaussianBlur(z,(0,0),7)-z)/45,.5,1.2)*np.clip(1-(cv2.GaussianBlur(z,(0,0),25)-z)/220,.6,1.15)
    _c[az,alt,ve]=(lam,cv2.GaussianBlur(sh,(0,0),1.1),ao);return _c[az,alt,ve]
rng=np.random.default_rng(5)
Hn,Wn=near.shape
z2=cv2.resize(near,(Wn*S,Hn*S))
wob=cv2.GaussianBlur(rng.standard_normal((Hn//2,Wn//2)).astype(np.float32),(0,0),6);wob=cv2.resize(wob/wob.std(),(Wn*S,Hn*S))
box=(M['ski']>127)|False
inner=np.zeros((Hn*S,Wn*S),bool)
def g2(x,y):return int((x-NM['x0'])/NM['m']*S),int((NM['y0']-y)/NM['m']*S)
# OSM woods cover the box downloaded; outside it, forest everywhere below treeline (wobbled)
ys,xs=np.where(M['wood'][::8,::8]>0);bx=(xs.min()*8,xs.max()*8,ys.min()*8,ys.max()*8)
wood=M['wood'].astype(np.float32)/255
out=np.ones_like(wood,bool);out[bx[2]+40:bx[3]-40,bx[0]+40:bx[1]-40]=False
rawcut=M['cut'].astype(np.float32)/255
low=(z2+wob*45<2290)
wood=np.where(out&low,1,wood)
_yy=(NM['y0']-np.arange(Hn*S)*NM['m']/S)[:,None];_xx=(NM['x0']+np.arange(Wn*S)*NM['m']/S)[None,:]
wood=np.where(low&(((_yy>2680)&(_xx<0))|(_yy>4500)),1,wood)
# keep crater-side openings from OSM inside the box
wood=np.where(z2+wob*30>2480,0,wood)
wood*=np.where((_yy>2680)&(_xx<0),1,1-rawcut)
FORM=cv2.GaussianBlur(wood.astype(np.float32),(0,0),1)
def fmask(x,y):return samp(FORM,x,y,S)
