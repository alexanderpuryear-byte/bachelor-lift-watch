import b,c as C,sys;from scene import *
from t1 import dbg
V={}
D=dict(cd=(17,8300,3700,-6,51,3600,2400,.43),cm=(45,8000,4900,-22,46,1500,3250,.40),bd=(26,8300,4000,-8,50,4320,2880,.43),bm=(58,7600,6600,-32,42,1800,3900,.5))
for n in (sys.argv[1:] or D):
    a=D[n];cm=cam(*a)
    if n[0]=='c':i,h,d,_=C.render(cm,n,dens=.9,night=False,hz=26000,h0=4500 if n=='cd' else 9500)
    else:i,h,d=b.poster(cm,isl=1150 if n=='bm' else None)
    np.save(f'out/{n}.npy',i.astype(np.float16));w=dict(cd=2880,cm=1200,bd=2880,bm=1200)[n]
    im=C.save(i,f'out/{n}.webp',w,84)
    if n[0]=='b':
        from PIL import Image;A=cv2.resize(b.FRONT.astype(np.float32),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_AREA);Image.fromarray(np.dstack([im,(A*255).astype(np.uint8)])).save(f'out/{n}-front.webp',quality=86,method=5)
        if n=='bd': bk=np.where(A[...,None]>.5,b.pal('v75')*255,im).astype(np.uint8);Image.fromarray(bk[:im.shape[0]*6//10]).resize((1920,round(im.shape[0]*.6*1920/2880))).save('out/bd-back.webp',quality=84)
    json.dump(dict(w=a[5],h=a[6],lifts=C.lifts2d(cm)),open(f'out/{n}.json','w'));dbg(cv2.resize(im,(im.shape[1]//2,im.shape[0]//2),interpolation=cv2.INTER_AREA),cm,f'out/{n}_d.jpg')
