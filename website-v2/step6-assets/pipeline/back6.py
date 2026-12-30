"""clean the hidden part of the back layer: a hazy plain, so nothing odd shows when layers shift"""
from r6 import *
for n in ('desktop','phone'):
    p='layers/'+n;bk=np.load(p+'-back.npy');H_,W_=bk.shape[:2];a=cv2.resize(np.load(p+'-mid.npz')['a'],(W_,H_),interpolation=cv2.INTER_AREA)
    R_=W_//200;m=cv2.dilate((a>.004).astype(np.uint8),np.ones((R_*2+1,R_*2+1)));open_=(m==0)
    # each row takes the mean colour still visible in that row, smoothed; below the last visible row, hold and sink toward midnight
    row=np.zeros((H_,3),np.float32);ok=open_.mean(1)>.02
    for i in np.where(ok)[0]:row[i]=bk[i][open_[i]].mean(0)
    idx=np.where(ok)[0];last=idx.max()
    for c in range(3):row[:,c]=np.interp(np.arange(H_),idx,row[idx,c])
    t=np.clip((np.arange(H_)-last)/(H_*.45),0,1)[:,None];row=row*(1-t)+LH('#16115A')*t;row=cv2.GaussianBlur(row[:,None],(1,0) if 0 else (0,0),1,sigmaY=H_/300)[:,0] if 0 else np.stack([np.convolve(np.pad(row[:,c],12,'edge'),np.ones(25)/25,'valid') for c in range(3)],-1)
    # carry real edge colours inward before settling to the row colour
    w=open_.astype(np.float32);acc=np.zeros_like(bk);wa=np.zeros_like(w)
    for s in(4,12,40):
        s=s*W_/2400;q=cv2.GaussianBlur(w,(0,0),s*2,sigmaY=s*.35);v=cv2.GaussianBlur(bk*w[...,None],(0,0),s*2,sigmaY=s*.35);k=np.clip(1-wa,0,1)*np.clip(q*3,0,1);acc+=v/np.maximum(q,1e-4)[...,None]*k[...,None];wa+=k
    fill=acc+row[:,None]*(1-np.clip(wa,0,1))[...,None]
    f=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))).astype(np.float32),(0,0),R_*.5);f=np.maximum(f,(a>.004));out=bk*(1-f[...,None])+fill*f[...,None]
    s_=srgb(out);np.save(p+'-back-clean.npy',out);cv2.imwrite(p+'-back.png',u8(s_)[...,::-1]);cv2.imwrite(p+'-back-16bit.png',(np.clip(s_,0,1)*65535+.5).astype(np.uint16)[...,::-1])
    M_=np.load(p+'-mid.npz');rgb=cv2.resize(M_['rgb'].astype(np.float32),(W_,H_),interpolation=cv2.INTER_AREA);fl=out*(1-a[...,None])+rgb*a[...,None];cv2.imwrite(p+'-flat.png',u8(srgb(fl))[...,::-1])
