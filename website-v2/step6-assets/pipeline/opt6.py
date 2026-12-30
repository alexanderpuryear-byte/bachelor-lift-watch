import cv2,numpy as np,os,sys
from PIL import Image
from r6 import lin,srgb
O='/tmp/s6/web/';os.makedirs(O,exist_ok=True)
def load(p):
    a=cv2.imread(p,-1).astype(np.float32);k=65535 if a.max()>255 else 255;a/=k;return a[...,[2,1,0]+([3] if a.shape[2]==4 else [])]
def out(a,w,name,qa,qw,qal=70):
    h=round(a.shape[0]*w/a.shape[1]);al=a.shape[2]==4
    c=lin(a[...,:3]);
    if al:c=c*a[...,3:]
    r=np.dstack([c]+([a[...,3]] if al else []));r=cv2.resize(r,(w,h),interpolation=cv2.INTER_AREA) if w<a.shape[1] else r
    rgb=r[...,:3]/np.maximum(r[...,3:],1/512) if al else r;rgb=srgb(np.clip(rgb,0,1))
    if al:m=r[...,3:]<.004;rgb=np.where(m,np.array([.10,.08,.40],np.float32),rgb)
    n=np.random.default_rng(2).uniform(-.5,.5,rgb.shape[:2]+(1,)) # one gray dither, so dark gradients do not band
    u=np.clip(rgb*255+.5*0+n*.9+.0,0,255).round().astype(np.uint8);im=Image.fromarray(np.dstack([u,(r[...,3]*255+.5).clip(0,255).astype(np.uint8)]) if al else u)
    im.save(f'{O}{name}-{w}.avif',quality=qa,speed=3,subsampling='4:2:0' if not al else '4:2:0');im.save(f'{O}{name}-{w}.webp',quality=qw,method=6,alpha_quality=80)
    print(name,w,h,'avif',os.path.getsize(f'{O}{name}-{w}.avif')//1024,'webp',os.path.getsize(f'{O}{name}-{w}.webp')//1024,flush=True)
if __name__=='__main__':
    d=load('layers/desktop-mid-16bit.png');[out(d,w,'mountain-desktop',q,qw) for w,q,qw in((3840,62,80),(2880,64,82),(1920,68,84))]
    d=load('layers/phone-mid-16bit.png');[out(d,w,'mountain-phone',q,qw) for w,q,qw in((1760,62,80),(1320,64,82),(880,68,84))]
    d=load('layers/desktop-back-16bit.png');[out(d,w,'sky-desktop',84,92) for w in(2400,1600)]
    d=load('layers/phone-back-16bit.png');[out(d,w,'sky-phone',84,92) for w in(1320,880)]
    d=load('layers/desktop-fg.png');[out(d,w,'snow-desktop',64,84) for w in(3840,2880,1920)]
    d=load('layers/phone-fg.png');[out(d,w,'snow-phone',66,84) for w in(1320,880)]
    d=load('layers/desktop-flat.png');out(d,1440,'flat-desktop',58,80)
