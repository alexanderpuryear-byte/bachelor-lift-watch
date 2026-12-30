"""alignment overlays: the new mountain, the Step 5 outline, and stations projected again from surveyed coordinates"""
import cv2,numpy as np,json
S=json.load(open('stations.json'))
from t6 import *
for n in V:
    w=dict(desktop=2880,phone=1320)[n];m=cv2.imread(f'layers/{n}-mid.png',-1).astype(np.float32);h=round(m.shape[0]*w/m.shape[1]);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA);a=m[...,3:]/255;bg=cv2.resize(cv2.imread(f'layers/{n}-back.png').astype(np.float32),(w,h));im=(m[...,:3]*a+bg*(1-a))*.72
    b=cv2.resize(np.load(f'basebuf_{n}.npz')['al'].astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);c,_=cv2.findContours((b>.5).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);im=im.astype(np.uint8).copy();cv2.drawContours(im,c,-1,(255,255,255),2,cv2.LINE_AA)
    k=w/(1440 if n=='desktop' else 440);cm=V[n](k+1e-9);old=json.loads(open('/home/user/bachelor-lift-watch/website-v2/step6-assets/demo/art/art.js').read().split('=',1)[1].rstrip().rstrip(';'))[n]['lifts'];mx=0
    for id_,pts in lifts2d(cm).items():
        P=np.array(pts)*[w,h];Q=np.array(old[id_])*[w,h];cv2.polylines(im,[np.int32(P*8)],False,(80,220,255),2,cv2.LINE_AA,3)
        for j in(0,-1):
            mx=max(mx,np.hypot(*(P[j]-Q[j]))/k);cv2.circle(im,tuple(np.int32(P[j]*8)),int(3*k*8),(92,200,255),2,cv2.LINE_AA,3);cv2.drawMarker(im,tuple(np.int32(Q[j])),(63,101,255),cv2.MARKER_CROSS,int(8*k),2,cv2.LINE_AA)
    print(n,'max page station vs projected, css px',round(mx,3));y=slice(0,int(h*.62)) if n=='desktop' else slice(int(h*.2),int(h*.72));cv2.imwrite(f'g/align-{n}.png',im[y])
