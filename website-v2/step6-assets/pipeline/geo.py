import numpy as np,json,math,subprocess,xml.etree.ElementTree as ET,cv2
LAT0,LON0=43.9793848,-121.6885078
def lo(name):
    m=json.load(open(name+'.json'));D=np.load(name+'.npy');n=2**m['z']
    mpp=156543.03392*math.cos(math.radians(LAT0))/n
    gx=(LON0+180)/360*n*256-m['x0']*256;gy=(1-math.log(math.tan(math.radians(LAT0))+1/math.cos(math.radians(LAT0)))/math.pi)/2*n*256-m['y0']*256
    return D,dict(x0=-gx*mpp,y0=gy*mpp,m=mpp)
def xy(lat,lon):
    n=2**14;mpp=156543.03392*math.cos(math.radians(LAT0))/n;f=lambda la:(1-math.log(math.tan(math.radians(la))+1/math.cos(math.radians(la)))/math.pi)/2*n*256
    return (lon-LON0)/360*n*256*mpp,(f(LAT0)-f(lat))*mpp
near,NM=lo('near');far,FM=lo('far')
near=cv2.GaussianBlur(near,(0,0),1.1)
near.astype(np.float32).tofile('near.f32');far.astype(np.float32).tofile('far.f32')
def H(x,y):
    x=np.asarray(x);y=np.asarray(y)
    if x.ndim==1 and len(x)>4096:
        n=len(x);m=-(-n//4096)*4096;return H(np.resize(x,m).reshape(-1,4096),np.resize(y,m).reshape(-1,4096)).ravel()[:n]
    c=(np.asarray(x,np.float32)-NM['x0'])/NM['m'];r=(NM['y0']-np.asarray(y,np.float32))/NM['m']
    return cv2.remap(near,np.atleast_2d(c).astype(np.float32),np.atleast_2d(r).astype(np.float32),cv2.INTER_LINEAR).reshape(np.shape(x))
class Cam:
    def __init__(s,E,D,W,Hh,th=0,cy=.5,ve=1.4,ow=0):
        D=np.array(D,float);D/=np.linalg.norm(D);s.E=np.array(E,float);s.D=D;s.W,s.H,s.th,s.cy,s.ve,s.ow=W,Hh,th,cy,ve,ow
        R=np.array([D[1],-D[0],0]);R/=np.linalg.norm(R);s.R=R;s.U=np.cross(R,D)
    def cast(s):
        a=['./rc','near.f32',near.shape[1],near.shape[0],NM['x0'],NM['y0'],NM['m'],'far.f32',far.shape[1],far.shape[0],FM['x0'],FM['y0'],FM['m'],*s.E,*s.D,s.th,s.W,s.H,s.cy,s.ve,s.ow,'buf.f32']
        subprocess.run([str(x) for x in a],check=True);return np.fromfile('buf.f32',np.float32).reshape(s.H,s.W,4)
    def proj(s,x,y,z):
        z=np.asarray(z)*s.ve
        if not s.ow: z=z-(np.asarray(x)**2+np.asarray(y)**2)/(2*6371000)*.87*s.ve
        q=np.stack([np.asarray(x)-s.E[0],np.asarray(y)-s.E[1],z-s.E[2]],-1);d=q@s.D;a=q@s.R;b=q@s.U
        if s.ow:a,b=a/(s.ow/2),b/(s.ow/2)
        else:a,b=a/d/s.th,b/d/s.th
        return (a+1)/2*s.W,s.cy*s.H-b*s.W/2,d
N2={'Summit Express':'summit','Sunrise Express':'sunrise','Pine Marten Express':'pine-marten','Northwest Express':'northwest','Outback Express':'outback','Skyliner Express':'skyliner','Red Chair':'red-chair','Rainbow Chair':'rainbow','Cloudchaser':'cloudchaser'}
def osm():
    root=ET.parse('/tmp/s3/md/mapdata/osm.xml').getroot()
    nd={n.get('id'):xy(float(n.get('lat')),float(n.get('lon'))) for n in root.iter('node')}
    ways={}
    for w in root.iter('way'):
        t={k.get('k'):k.get('v') for k in w.findall('tag')};r=[a.get('ref') for a in w.findall('nd')]
        ways[w.get('id')]=(t,np.array([nd[i] for i in r if i in nd]),len(r)>2 and r[0]==r[-1])
    rel=[({k.get('k'):k.get('v') for k in r.findall('tag')},[(m.get('type'),m.get('ref'),m.get('role')) for m in r.findall('member')]) for r in root.iter('relation')]
    return ways,rel
WAYS,RELS=osm()
LIFTS={}
for t,p,c in WAYS.values():
    if t.get('name') in N2 and t.get('aerialway')=='chair_lift':
        if H(p[0,0],p[0,1])>H(p[-1,0],p[-1,1]):p=p[::-1]
        LIFTS[N2[t['name']]]=p
S=1;mk=lambda:np.zeros((near.shape[0]*S,near.shape[1]*S),np.uint8)
def px(p):return np.round(np.stack([(p[:,0]-NM['x0'])/NM['m']*S,(NM['y0']-p[:,1])/NM['m']*S],-1)*8).astype(np.int32)
wood=mk()
def rings(role,ms):
    segs=[list(map(tuple,WAYS[r][1])) for t,r,o in ms if t=='way' and o==role and r in WAYS and len(WAYS[r][1])];out=[]
    while segs:
        c=segs.pop(0)
        while c[0]!=c[-1]:
            for i,s in enumerate(segs):
                if s[0]==c[-1]:c+=s[1:];segs.pop(i);break
                if s[-1]==c[-1]:c+=s[::-1][1:];segs.pop(i);break
            else:break
        out.append(np.array(c))
    return out
isw=lambda t:t.get('natural')=='wood' or t.get('landuse')=='forest'
for t,p,c in WAYS.values():
    if c and isw(t):cv2.fillPoly(wood,[px(p)],255,cv2.LINE_AA,3)
for t,m in RELS:
    if isw(t):
        for r in rings('outer',m):cv2.fillPoly(wood,[px(r)],255,cv2.LINE_AA,3)
        for r in rings('inner',m):cv2.fillPoly(wood,[px(r)],0,cv2.LINE_AA,3)
cut=mk();m2=S/NM['m'];ski=mk()
for t,p,c in WAYS.values():
    if t.get('piste:type')=='downhill' and not c:cv2.polylines(cut,[px(p)],False,255,int(44*m2),cv2.LINE_AA,3)
    if t.get('landuse')=='winter_sports' and c:cv2.fillPoly(ski,[px(p)],255,cv2.LINE_AA,3)
    if t.get('aerialway'):cv2.polylines(cut,[px(p)],False,255,max(2,int(20*m2)),cv2.LINE_AA,3)
    if (t.get('amenity')=='parking' or 'building' in t) and c:cv2.fillPoly(cut,[px(p)],255,cv2.LINE_AA,3)
    if t.get('highway') in('secondary','tertiary','unclassified','service'):cv2.polylines(cut,[px(p)],False,255,int(14*m2),cv2.LINE_AA,3)
for t,m in RELS:
    if t.get('piste:type')=='downhill' :
        for r in rings('outer',m):cv2.polylines(cut,[px(r)],False,255,int(44*m2),cv2.LINE_AA,3)
if __name__=='__main__':
    print({k:(len(v),v[0].round(),v[-1].round(),round(float(H(*v[0]))),round(float(H(*v[-1])))) for k,v in LIFTS.items()});print(wood.mean(),cut.mean(),ski.mean())
    np.savez_compressed('masks.npz',wood=wood,cut=cut,ski=ski)
    from collections import Counter
    print(Counter(t.get('landuse') for t,_,_ in WAYS.values()).most_common(5))
