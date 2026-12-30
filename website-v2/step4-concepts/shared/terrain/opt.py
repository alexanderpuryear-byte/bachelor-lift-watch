from scene import *;import c as C
def vis(cm,x,y,z,up=14):
    P=np.array([x,y,(z+up)*cm.ve]);E=cm.E;t=np.linspace(0.004,.75,500);q=P+(E-P)*t[:,None];return np.all(H(q[:,0],q[:,1])*cm.ve<q[:,2]+0)
for ve in(1.35,1.5):
 for az in(-30,0,18,30,45,55,66,74):
  for dist,h in((8300,3900),(8000,5200),(7200,6800),(6000,8200)):
    cm=cam(az,dist,h,-math.degrees(math.atan2(h-2200*ve,dist)),40,390,844,.5,ve);bb=[];mid={};hid={}
    for k,v in LIFTS.items():
        X,Y,_=cm.proj(v[:,0],v[:,1],H(v[:,0],v[:,1])+10);bb+=list(zip(X,Y));mid[k]=(X.mean(),Y.mean());f=np.mean([vis(cm,a,b,c) for a,b,c in zip(v[:,0],v[:,1],H(v[:,0],v[:,1]))])
        if f<.97:hid[k]=round(float(f),2)
    bb=np.array(bb);X,Y,_=cm.proj(0,0,H(0,0));w=np.ptp(bb[:,0]);s=350/w;ht=(bb[:,1].max()-min(bb[:,1].min(),Y))*s
    ks=list(mid);pr=sorted((round(math.dist(mid[a],mid[b])*s),a,b) for i,a in enumerate(ks) for b in ks[i+1:])[:2]
    print(ve,az,dist,h,'h@350 %d'%ht,pr[0],pr[1][0],hid)
