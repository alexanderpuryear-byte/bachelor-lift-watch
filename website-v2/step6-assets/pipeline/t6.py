from r6 import *
import time
V=dict(desktop=lambda k:cam(17,8300,3380,-4,50,int(1440*k),int(960*k),.445),phone=lambda k:fit(60,6000,5500,.285,int(440*k),int(900*k),span=.78))
SUNS=dict(desktop=(285,14),phone=(285+43*.9,15))
if __name__=='__main__':
    for n in sys.argv[2:] or V:
        t=time.time();cm=V[n](float(sys.argv[1])+1e-9);img,B,cov=render6(cm,SUNS[n]);im=u8(srgb(img));cv2.imwrite(f't_{n}.png',im[...,::-1]);print(n,im.shape,round(time.time()-t,1),flush=True)
