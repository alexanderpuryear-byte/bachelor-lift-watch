"""Larry for 90 to 120 px. Shapes come from the approved master, one region at a time: small marks removed, outlines thickened.
The face is redrawn over the same eye, nose and mouth positions."""
import cv2,numpy as np,subprocess,re
K=6;W,H=300*K,412*K
subprocess.run(['node','svg2png.js',f'rig.svg=>larry/rig6.png=>{300*K}'],check=True)
im=cv2.imread('larry/rig6.png',-1);im=np.pad(im,((0,H-im.shape[0]),(0,0),(0,0)));al=im[...,3]>127
PAL={'fur':'#FDF1E6','vest':'#3730AA','gold':'#FFC85C','coral':'#FF653F','ink':'#16115E','shadow':'#9B98D5'}
P=np.array([[int(h[i:i+2],16) for i in(5,3,1)] for h in PAL.values()]);lab=np.argmin(((im[...,None,:3].astype(int)-P)**2).sum(-1),-1);lab[~al]=9;names=list(PAL)
E=lambda u:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(u*K)|1,)*2);cl=lambda m,u:cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(u));op=lambda m,u:cv2.morphologyEx(m,cv2.MORPH_OPEN,E(u));er=lambda m,u:cv2.erode(m,E(u));di=lambda m,u:cv2.dilate(m,E(u))
sil=((lab!=9)&(lab!=5)).astype(np.uint8);n,L,st,_=cv2.connectedComponentsWithStats(sil);sil=(L==1+np.argmax(st[1:,4])).astype(np.uint8);sil=cl(sil,3)
comp=[]
for i,nm in enumerate(names[:4]):
    m=op(((lab==i)&(sil>0)).astype(np.uint8),1.3);n,L,st,_=cv2.connectedComponentsWithStats(m)
    for k in range(1,n):
        if st[k,4]>70*K*K:comp.append((nm,st[k,4]/K/K,(L==k).astype(np.uint8),(st[k,0]+st[k,2]/2)/K,(st[k,1]+st[k,3]/2)/K))
for c in comp:print(c[0],round(c[1]),round(c[3]),round(c[4]))
def curve(m,eps=.55,minA=30):
    d=''
    cs,hr=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    for c,hq in zip(cs,hr[0] if len(cs) else []):
        if cv2.contourArea(c)<(160 if hq[3]>=0 else minA)*K*K:continue
        c=c[:,0].astype(float)/K;kk=np.arange(-6,7);w=np.exp(-(kk/3.)**2);w/=w.sum();c=sum(np.roll(c,k,0)*q for k,q in zip(kk,w));p=cv2.approxPolyDP(c.astype(np.float32)[:,None],eps,True)[:,0];n=len(p);d+=f'M{p[0][0]:.1f} {p[0][1]:.1f}'
        for i in range(n):
            a,b,cc,e=p[i-1],p[i],p[(i+1)%n],p[(i+2)%n];t=lambda u,v,w_:.16 if np.dot(v-u,w_-v)/(np.linalg.norm(v-u)*np.linalg.norm(w_-v)+1e-6)>.35 else 0
            c1=b+(cc-a)*t(a,b,cc);c2=cc-(e-b)*t(b,cc,e);d+=f'C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {cc[0]:.1f} {cc[1]:.1f}'
        d+='Z'
    return d
allc=sum(c[2] for c in comp);out=[f'<path fill="{PAL["ink"]}" d="{curve(di(sil,3.2),.5)}"/>'];face=np.zeros_like(sil)
hx_=[c for c in comp if c[0]=='fur' and 90<c[3]<225 and 100<c[4]<215]
hd=np.zeros_like(sil)
for c in hx_:hd|=c[2]
hd=cl(hd,16);oth=np.zeros_like(sil)
for c in comp:
    if not any(c is q for q in hx_):oth|=c[2]
hd&=1-di(oth,5.2)
parts=[('fur',hd)]
for c in comp:
    if any(c is q for q in hx_):continue
    o=(allc-c[2]>0).astype(np.uint8);m=cl(c[2],7)&(1-di(o,5.4));m=op(m,2.2);parts.append((c[0],m))
for nm,m in sorted(parts,key=lambda q:-int(q[1].sum())):
    d=curve(m)
    if d:out.append(f'<path fill="{PAL[nm]}" d="{d}"/>')
I=PAL['ink'];F=PAL['fur']
out.append(f'<path fill="{PAL["vest"]}" d="M176 250h34v20h-34z"/>')
out.append(f'''<g fill="none" stroke="{I}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="5.6" d="M104 131 L152 126 Q155 153 138 159 Q113 163 107 147 Z" fill="{F}"/><path stroke-width="5.6" d="M166 124 L206 116 Q210 141 195 148 Q176 152 169 140 Z" fill="{F}"/><path stroke-width="5.6" d="M153 131 Q159 126 166 129M104 133 L94 139"/>
<path stroke-width="6.5" d="M116 116 Q130 109 145 119M171 108 Q181 101 194 107"/><path stroke-width="6.5" d="M143 170 Q163 180 182 166"/><path stroke-width="5.5" fill="{F}" d="M151 154 Q150 146 162 146 Q175 144 177 152 Q177 160 164 161 Q152 162 151 154Z"/></g><g fill="{I}"><path d="M112 141 Q120 136 130 137 Q139 133 146 134 L145 138 Q141 148 132 148 Q124 148 122 140Z"/><path d="M172 133 Q178 129 186 128 Q194 124 201 124 L200 129 Q196 138 188 138 Q180 138 178 131Z"/></g>''')
out.append(f'<g stroke="{I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path fill="{PAL["gold"]}" d="M126 214 L139 192 L151 198 L140 220Z"/><path fill="{F}" d="M139 192 Q142 184 149 182 Q153 188 151 198Z"/><path d="M146.500 183.500l1.500 .8"/><path fill="none" d="M99 226 Q90 232 88 242M62 262 Q58 270 50 271M97 279 Q97 287 90 292M70 352 Q80 352 84 346M214 356 Q206 356 202 350"/></g>')
out.append(f'<path fill="{F}" stroke="{F}" stroke-width="2.5" stroke-linejoin="round" d="M119 100 L128 82 L133 87 L140 74 L148 86 L153 79 L165 88 L150 87 L147 93 L139 85 L133 95 L128 90Z"/>')
open('larry/larry-small.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 30 300 370"><title>Larry</title>'+''.join(out)+'</svg>')
