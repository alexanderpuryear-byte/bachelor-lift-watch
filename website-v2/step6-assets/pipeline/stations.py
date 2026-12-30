# lift stations projected again from the surveyed coordinates, not read from the page data. Also compares silhouettes with Step 5.
from t6 import *
o={}
for n in V:
    cm=V[n]((8/3 if n=='desktop' else 4)+1e-9);l=lifts2d(cm);o[n]={k:[v[0],v[-1]] for k,v in l.items()}
    a=np.load(f'layers/{n}-mid.npz')['a'];z=np.load(f'basebuf_{n}.npz');print(z.files);b=z['al'] if 'al' in z.files else z[z.files[0]];b=cv2.resize(b.astype(np.float32),a.shape[::-1],interpolation=cv2.INTER_AREA)
    # terrain silhouette row per column, trees excluded by using the depth map
    d=np.load(f'layers/{n}-depth.npy');A=(a>.5);Bm=(b>.5);ra=np.where(A.any(0),A.argmax(0),-1);rb=np.where(Bm.any(0),Bm.argmax(0),-1);df=np.abs(ra-rb)/(a.shape[1]/(1440 if n=='desktop' else 440));print(n,'silhouette difference css px: median',np.median(df),'p95',np.percentile(df,95),'max',df.max(),'summit row',ra[ra>=0].min(),rb[rb>=0].min(),'col',int(np.argmin(np.where(ra<0,1e9,ra))),int(np.argmin(np.where(rb<0,1e9,rb))))
json.dump(o,open('stations.json','w'))
