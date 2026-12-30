from r5 import *
import r5
from PIL import Image
OUT='/home/user/bachelor-lift-watch/website-v2/step5-refinement/shared/art/';os.makedirs(OUT,exist_ok=True)
V=dict(desktop=lambda k:cam(17,8300,3380,-4,50,int(1440*k),int(960*k),.445),
 phone=lambda k:fit(60,6000,5500,.285,int(440*k),int(900*k),span=.78),
 phoneA=lambda k:fit(28,8300,4100,.285,int(440*k),int(900*k),span=.78),
 phoneB=lambda k:fit(50,7800,5600,.285,int(440*k),int(900*k),span=.78))
SS=dict(desktop=(2.7,2880,1600),phone=(3.55,1320,880),phoneA=(2.4,880,660),phoneB=(2.4,880,660))
az=dict(desktop=17,phone=60,phoneA=28,phoneB=50)
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def sv(im,al,w,p,q):
    h=round(im.shape[0]*w/im.shape[1])
    if al is not None:
        pm=cv2.resize(np.dstack([im*al[...,None],al]),(w,h),interpolation=cv2.INTER_AREA);a=pm[...,3:];im=pm[...,:3]/np.maximum(a,1e-3);Image.fromarray(np.dstack([u8(im),(a*255).astype(np.uint8)])).save(p,quality=q,method=6)
    else:Image.fromarray(u8(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA))).save(p,quality=q,method=6)
res={}
for n in sys.argv[1:] or V:
    k,w,wb=SS[n];cm=V[n](k);S=(285+(az[n]-17)*.9,14 if n=='desktop' else 15)
    img,B,tr=render(cm,S,dens=1.);d=B[...,3];x,y=B[...,0],B[...,1]
    al=np.where(d>0,1-sm(10500,13500,d),0).astype(np.float32);al=np.maximum(al,tr.astype(np.float32)*(d<13500))
    # what stands behind the mountain, for depth
    N0=near.copy();F0=far.copy();lim=1500
    rr=np.hypot(r5._xx,r5._yy);N0=np.where(rr<9000,np.minimum(N0,1680),N0).astype(np.float32);N0.tofile('near.f32')
    fy=(FM['y0']-np.arange(far.shape[0])*FM['m'])[:,None];fx=(FM['x0']+np.arange(far.shape[1])*FM['m'])[None,:];np.where(np.hypot(fx,fy)<9000,np.minimum(far,1680),far).astype(np.float32).tofile('far.f32')
    k2=k/2;cb=V[n](k2)
    cb.cy=cm.cy;bk,_,_=render(cb,S,dens=0.0001);near.astype(np.float32).tofile('near.f32');far.astype(np.float32).tofile('far.f32')
    # keep the true sky and ranges where the main view shows them
    bk=cv2.resize(bk,(cm.W,cm.H),interpolation=cv2.INTER_CUBIC);a3=cv2.erode((1-al),np.ones((3,3)))[...,None];bk=img*a3+bk*(1-a3)
    sv(bk,None,wb,OUT+n+'-back.webp',88);sv(img,al,w,OUT+n+'-mid.webp',82);sv(img,None,1200 if n=='desktop' else 780,OUT+n+'-flat.webp',84)
    res[n]=dict(w=cm.W,h=cm.H,lifts=lifts2d(cm),vis={a:float(b) for a,b in vis(cm).items()});json.dump(res[n],open(f'out/{n}.json','w'));print(n,res[n]['vis'],[os.path.getsize(OUT+n+s)//1024 for s in('-back.webp','-mid.webp','-flat.webp')],flush=True)
A={n:json.load(open(f'out/{n}.json')) for n in V if os.path.exists(f'out/{n}.json')}
open(OUT+'art.js','w').write('window.ART='+json.dumps(A,separators=(',',':'))+';\n')
