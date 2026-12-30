from scene import *
import c as C
def pal(name):return hx({'mid':'#16115E','vio':'#3730AA','v75':'#6964BF','v50':'#9B98D5','v20':'#D7D6EE','pap':'#F8F7F3','cor':'#FF653F','gol':'#FFC85C','grn':'#36B77E'}[name])
def poster(cm,SUN=(268,34),sig=5,th=(.12,.33,.52),treeH=34,dens=.16,isl=None):
    W,Hh=cm.W,cm.H;B=cm.cast();x,y,z,d=[B[...,i] for i in range(4)];hit=d>0
    zz=cv2.GaussianBlur(near*cm.ve,(0,0),sig);gy,gx=np.gradient(zz,NM['m']);a,b=map(math.radians,SUN)
    lam=(-gx*math.sin(a)*math.cos(b)+gy*math.cos(a)*math.cos(b)+math.sin(b))/np.sqrt(gx*gx+gy*gy+1)
    rel=np.clip((cv2.GaussianBlur(near*cm.ve,(0,0),16)-cv2.GaussianBlur(near*cm.ve,(0,0),3))/70,-.35,.35)
    lam=cv2.GaussianBlur((lam-rel*.9).astype(np.float32),(0,0),1.2)
    l=samp(lam,x,y);inn=(x>NM['x0']+50)&(x<NM['x0']+Wn*NM['m']-50)&(y<NM['y0']-50)&(y>NM['y0']-Hn*NM['m']+50)
    img=np.zeros((Hh,W,3),np.float32)
    # sky: flat print bands
    img[:]=pal('gol')
    # far country as flat stacked ridges by distance
    cols=['#6964BF','#8B7FC4','#C98BA0','#FF8F63','#FFA96A'];ed=[0,15000,26000,42000,70000,1e9]
    for i,cc in enumerate(cols):
        m=hit&(d>=ed[i])&(d<ed[i+1]);img[m]=hx(cc)
    near_m=hit&inn&(d<15500)
    if isl: far_=hit&((x*cm.D[0]+y*cm.D[1])/np.hypot(*cm.D[:2])>isl);img[far_]=pal('gol');near_m&=~far_;hit=hit&~far_
    f=samp(cv2.GaussianBlur(FORM,(0,0),2.2),x,y,S)
    sn=np.where((l<th[0])[...,None],pal('v75'),np.where((l<th[1])[...,None],pal('v50'),np.where((l<th[2])[...,None],pal('v20'),pal('pap'))))
    fo=np.where((l<.5)[...,None],pal('mid'),hx('#241D7E'))
    m=np.where((f>.5)[...,None],fo,sn);img[near_m]=m[near_m]
    pre=img.copy();N=int(1500000*dens);tx=rng.uniform(NM['x0']+60,NM['x0']+Wn*NM['m']-60,N);ty=rng.uniform(NM['y0']-Hn*NM['m']+60,NM['y0']-60,N)
    fm=samp(cv2.GaussianBlur(FORM,(0,0),2.2),tx,ty,S);k=(fm>.45);hi=H(tx,ty);k|=(rng.random(N)<.02)&(hi>2200)&(hi<2480)&(fm>.02);tx,ty,hi=tx[k],ty[k],hi[k]
    sx,sy,sd=cm.proj(tx,ty,hi);dist=np.sqrt((tx-cm.E[0])**2+(ty-cm.E[1])**2+(hi*cm.ve-cm.E[2])**2);k=(sd>300)&((not isl)|((tx*cm.D[0]+ty*cm.D[1])/np.hypot(*cm.D[:2])<(isl or 0)))&(dist<15500)&(sx>-60)&(sx<W+60)&(sy>-20)&(sy<Hh+200)
    sx,sy,dist,tx,ty=[q[k] for q in(sx,sy,dist,tx,ty)];rr=rng.random(len(sx));hh=treeH*(.7+.6*rr)*cm.ve*W/2/cm.th/dist
    lt=(samp(lam,tx,ty)>.5)*1.
    T=np.stack([sx,sy+hh*.1,hh,dist,lt,rr,np.zeros_like(sx),np.zeros_like(sx)],-1).astype(np.float32);T=T[np.argsort(-T[:,3])]
    img.tofile('rgb.f32');d.astype(np.float32).tofile('dep.f32');T.tofile('trees.f32');np.stack([hx('#16115E'),pal('v75'),pal('mid'),pal('v75')]).tofile('pal.f32')
    subprocess.run(['./ptrees',str(W),str(Hh),str(len(T))],check=True);print('t',len(T));out=np.fromfile('rgb.f32',np.float32).reshape(Hh,W,3);global FRONT;FRONT=near_m|(np.abs(out-pre).sum(-1)>.02);return out,hit,d
