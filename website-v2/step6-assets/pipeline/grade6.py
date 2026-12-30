"""last grade. The valley in front of the mountain sits in evening shadow; far ground on the phone view cools down. Colour only, no shapes."""
from r6 import *
for n,(a_,b_,lo) in dict(desktop=(7000,4600,.46),phone=(4300,2600,.50)).items():
    p='layers/'+n;z=np.load(p+'-mid.npz');d=np.load(p+'-depth.npy');rgb=z['rgb'].astype(np.float32);a=z['a'];k=1-(1-lo)*sst(-a_,-b_,-np.where(d>0,d,1e5));rgb=rgb*k[...,None]*(1-(1-k[...,None])*np.array([.25,.18,0],np.float32));s=srgb(rgb)
    al=np.clip(a,0,1);cv2.imwrite(p+'-mid.png',cv2.cvtColor(np.dstack([u8(s),(al*255+.5).astype(np.uint8)]),cv2.COLOR_RGBA2BGRA));cv2.imwrite(p+'-mid-16bit.png',cv2.cvtColor(np.dstack([(np.clip(s,0,1)*65535+.5).astype(np.uint16),(al*65535+.5).astype(np.uint16)]),cv2.COLOR_RGBA2BGRA))
    bk=np.load(p+'-back-clean.npy')
    if n=='phone':
        H_=bk.shape[0];lum=bk.mean((1,2));hz=int(np.argmax(lum[:H_//2]));y=(np.arange(H_)-hz)/H_;q=(sst(.012,.075,y)*.46)[:,None,None];g=bk.mean(-1,keepdims=True);bk=bk*(1-q)+(g*1.0)*LH('#4A3FB0')/LH('#4A3FB0').mean()*q*.86
    s=srgb(bk).astype(np.float32);cv2.imwrite(p+'-back.png',u8(s)[...,::-1]);cv2.imwrite(p+'-back-16bit.png',(np.clip(s,0,1)*65535+.5).astype(np.uint16)[...,::-1])
    W_,H2=bk.shape[1],bk.shape[0];c=cv2.resize(np.dstack([rgb*al[...,None],al]),(W_,H2),interpolation=cv2.INTER_AREA);cv2.imwrite(p+'-flat.png',u8(srgb(bk*(1-c[...,3:])+c[...,:3]))[...,::-1])
