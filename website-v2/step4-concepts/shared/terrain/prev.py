from geo import *
import sys
M=np.load('masks.npz')
def samp(l,x,y,k=1):
    if np.ndim(x)==1:
        n=len(x);m=-(-n//4096)*4096;return samp(l,np.resize(x,m).reshape(-1,4096),np.resize(y,m).reshape(-1,4096),k).ravel()[:n]
    c=((x-NM['x0'])/NM['m']*k).astype(np.float32);r=((NM['y0']-y)/NM['m']*k).astype(np.float32);return cv2.remap(l.astype(np.float32),c,r,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
g=cv2.GaussianBlur(near,(0,0),1.5);gy,gx=np.gradient(g*1.5,NM['m']);
def shade(az,alt):
    a,b=math.radians(az),math.radians(alt);L=(math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b));return (-gx*L[0]+gy*L[1]+L[2])/np.sqrt(gx*gx+gy*gy+1)
if __name__=='__main__':
    ims=[]
    # az = compass direction of viewer; el pitch; dist
    for name,az,dist,h,pitch,fov in [('N',5,9500,3300,-7,52),('N hi',5,8500,5200,-19,50),('NNE',28,9000,4300,-14,50),('Bend',74,9000,4300,-14,42),('NW',-40,9000,4300,-14,45),('NNW',-18,9000,4000,-12,50)]:
        a=math.radians(az);E=(math.sin(a)*dist+200,math.cos(a)*dist+600,h);p=math.radians(pitch)
        c=Cam(E,(-math.sin(a)*math.cos(p),-math.cos(a)*math.cos(p),math.sin(p)),720,450,math.tan(math.radians(fov/2)),.5,1.35);B=c.cast()
        hit=B[...,3]>0;l=samp(shade(300,30),B[...,0],B[...,1]);w=samp(M['wood'],B[...,0],B[...,1],2)/255*(1-samp(M['cut'],B[...,0],B[...,1],2)/255)
        img=np.clip(l*.9+.15,0,1)*255*(1-.65*w)*np.exp(-np.clip(B[...,3],0,None)/90000);img[~hit]=40;img=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_GRAY2BGR)
        for k,v in LIFTS.items():
            X,Y,_=c.proj(v[:,0],v[:,1],H(v[:,0],v[:,1])+12);cv2.polylines(img,[np.stack([X,Y],-1).astype(np.int32)],False,(120,220,60),1,cv2.LINE_AA)
        cv2.putText(img,name,(8,20),0,.6,(0,255,255),1);ims.append(img)
    cv2.imwrite('prev.jpg',np.vstack([np.hstack(ims[i:i+2]) for i in(0,2,4)]))
