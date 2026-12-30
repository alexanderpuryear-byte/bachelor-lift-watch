"""Step 6 layers. python3 final6.py desktop|phone"""
import sys
from t6 import *
from PIL import Image
OUT='/tmp/s6/layers/';os.makedirs(OUT,exist_ok=True)
SP=dict(desktop=(4.0,3840,2400,(1440,960)),phone=(6.0,1760,1320,(440,900)))
def down(im,w):
    h=round(im.shape[0]*w/im.shape[1]);return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
for n in sys.argv[1:]:
    k,w,wb,_=SP[n];cm=V[n](k+1e-9);S=SUNS[n];img,B,tr=render6(cm,S);d=B[...,3]
    al=np.where(d>0,1-sst(10500,13500,d),0).astype(np.float32);al=np.maximum(al,np.clip(tr,0,1)*(d<13500)).astype(np.float32)
    np.save(OUT+n+'-depth.npy',down(np.where(d>0,d,0).astype(np.float32),w))
    pm=down(np.dstack([img*al[...,None],al]),w);a=pm[...,3:];rgb=pm[...,:3]/np.maximum(a,1e-3);np.savez(OUT+n+'-mid.npz',rgb=rgb.astype(np.float16),a=a[...,0].astype(np.float32))
    flat=down(img,wb);ab=down(al,wb);del img,B,tr,pm
    # what stands behind the mountain: same camera, near ground pressed down
    rr=np.hypot(r5._xx,r5._yy);np.where(rr<9000,np.minimum(near,1680),near).astype(np.float32).tofile('near.f32')
    fy=(FM['y0']-np.arange(far.shape[0])*FM['m'])[:,None];fx=(FM['x0']+np.arange(far.shape[1])*FM['m'])[None,:];np.where(np.hypot(fx,fy)<9000,np.minimum(far,1680),far).astype(np.float32).tofile('far.f32')
    cb=V[n](wb/(1440 if n=='desktop' else 440)+1e-9);cb.cy=cm.cy;bk,_,_=render6(cb,S,trees=False)
    near.astype(np.float32).tofile('near.f32');far.astype(np.float32).tofile('far.f32')
    a3=cv2.erode(1-ab,np.ones((3,3)))[...,None];bk=flat*a3+bk*(1-a3);np.save(OUT+n+'-back.npy',bk.astype(np.float32))
    cv2.imwrite(OUT+n+'-mid.png',cv2.cvtColor(np.dstack([u8(srgb(rgb)),(np.clip(a[...,0],0,1)*255+.5).astype(np.uint8)]),cv2.COLOR_RGBA2BGRA))
    cv2.imwrite(OUT+n+'-back.png',u8(srgb(bk))[...,::-1]);r=srgb(bk);cv2.imwrite(OUT+n+'-back-16bit.png',(np.clip(r,0,1)*65535+.5).astype(np.uint16)[...,::-1])
    mm=srgb(rgb);cv2.imwrite(OUT+n+'-mid-16bit.png',cv2.cvtColor(np.dstack([(np.clip(mm,0,1)*65535+.5).astype(np.uint16),(np.clip(a[...,0],0,1)*65535+.5).astype(np.uint16)]),cv2.COLOR_RGBA2BGRA));print(n,rgb.shape,bk.shape,flush=True)
