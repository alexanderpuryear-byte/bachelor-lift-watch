import math,os,urllib.request,concurrent.futures as cf,numpy as np,cv2,json,sys
def tile(lat,lon,z):
    n=2**z;return (lon+180)/360*n,(1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*n
def get(a):
    z,x,y=a;p=f'tiles/{z}_{x}_{y}.png'
    if not os.path.exists(p):
        for k in range(4):
            try:
                b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read();open(p,'wb').write(b);break
            except Exception as e: err=e
        else: print('fail',a,err)
def grid(z,la0,la1,lo0,lo1,name):
    x0,y0=map(int,tile(la1,lo0,z));x1,y1=map(int,tile(la0,lo1,z))
    T=[(z,x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
    print(name,len(T))
    with cf.ThreadPoolExecutor(24) as e:list(e.map(get,T))
    D=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for z,x,y in T:
        a=cv2.imread(f'tiles/{z}_{x}_{y}.png')[...,::-1].astype(np.float32);D[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    np.save(name+'.npy',D);json.dump(dict(z=z,x0=x0,y0=y0,W=D.shape[1],H=D.shape[0]),open(name+'.json','w'));print(D.shape,D.min(),D.max())
grid(14,43.93,44.04,-121.76,-121.60,'near')
grid(11,43.0,44.75,-122.7,-120.9,'far')
