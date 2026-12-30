from scene import *;import base64
def make(az,tilt,half,vf,vb,nr,nc,ve,name):
    a=math.radians(az);D=np.array([-math.sin(a),-math.cos(a)]);R=np.array([D[1],-D[0]]) # away, right
    us=np.linspace(-half,half,nc);t=np.linspace(0,1,nr);vs=vb+(vf-vb)*t  # back to front
    U,Vv=np.meshgrid(us,vs);x=U*R[0]+Vv*D[0];y=U*R[1]+Vv*D[1]
    g=cv2.GaussianBlur(near,(0,0),1.6);inn=(x>NM['x0']+20)&(x<NM['x0']+Wn*NM['m']-20)&(y<NM['y0']-20)&(y>NM['y0']-Hn*NM['m']+20)
    e=samp(g,x,y);c=((x-FM['x0'])/FM['m']).astype(np.float32);r=((FM['y0']-y)/FM['m']).astype(np.float32);e=np.where(inn,e,cv2.remap(far,c,r,cv2.INTER_LINEAR))
    lam,sh,ao=light(a and math.degrees(a)+ (285-az) or 285,30,1.5);E=np.clip(samp(lam,x,y)*(1-.8*samp(sh,x,y))*np.clip(samp(ao,x,y),.6,1.1)+.08,0,1);f=samp(cv2.GaussianBlur(FORM,(0,0),1),x,y,S);f=np.where(inn,f,1)
    E=cv2.GaussianBlur(E.astype(np.float32),(0,0),1.5);f=cv2.GaussianBlur(f.astype(np.float32),(0,0),.9)
    L={}
    for k,v in LIFTS.items():
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(v,axis=0).T))];q=np.linspace(0,s[-1],24);X=np.interp(q,s,v[:,0]);Y=np.interp(q,s,v[:,1]);z=np.convolve(np.pad(H(X,Y)+10,3,mode='reflect',reflect_type='odd'),np.ones(7)/7,'valid')
        L[k]=[[round(float((p*R[0]+w*R[1]+half)/(2*half)),5),round(float(p*D[0]+w*D[1]),1),round(float(h),1)] for p,w,h in zip(X,Y,z)]
    b=lambda q:base64.b64encode(q.tobytes()).decode()
    open(f'out/{name}.js','w').write('window.LL_TERRAIN=window.LL_TERRAIN||{};LL_TERRAIN["%s"]=%s;\n'%(name,json.dumps(dict(tilt=tilt,ve=ve,span=2*half,nr=nr,nc=nc,vb=vb,vf=vf,lifts=L,elev=b(np.clip(e*8,0,65535).astype('<u2')),shade=b((np.clip(E,0,1)*255).astype(np.uint8)),wood=b((np.clip(f,0,1)*255).astype(np.uint8))))))
make(20,24,4700,-4600,2300,176,520,1.5,'a-desktop');make(57,41,3600,-5600,2500,136,340,1.4,'a-mobile')
