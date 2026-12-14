import math, sys
NAVY='#16115E'; VIOLET='#3730AA'; CORAL='#FF653F'; GOLD='#FFC85C'; FUR='#FBF4E6'; CREAM='#FFFDF8'
OW=5; IW=2.6

def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')
def fluff(pts, bump=0.32, spikes=(), concave=0.06):
    n=len(pts); cx=sum(p[0] for p in pts)/n; cy=sum(p[1] for p in pts)/n
    d=f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n):
        a=pts[i]; b=pts[(i+1)%n]
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1
        nx,ny=-dy/L,dx/L
        if nx*(mx-cx)+ny*(my-cy)<0: nx,ny=-nx,-ny
        k = -concave if (i in spikes or (i+1)%n in spikes) else bump
        d+=f" Q{f(mx+nx*k*L)} {f(my+ny*k*L)} {f(b[0])} {f(b[1])}"
    return d+"Z"
import random
def spline(pts, per=12):
    n=len(pts); out=[]
    for i in range(n):
        p0,p1,p2,p3=pts[i-1],pts[i],pts[(i+1)%n],pts[(i+2)%n]
        for k in range(per):
            t=k/per; t2=t*t; t3=t2*t
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    return out
def resample(poly, n):
    segs=[math.dist(poly[i],poly[(i+1)%len(poly)]) for i in range(len(poly))]; tot=sum(segs); out=[]; acc=0; i=0
    for k in range(n):
        target=k*tot/n
        while acc+segs[i]<target: acc+=segs[i]; i+=1
        t=(target-acc)/segs[i] if segs[i] else 0; a=poly[i]; b=poly[(i+1)%len(poly)]
        out.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
    return out
def fur(pts, n, length=9, sweep=0.35, seed=1, smooth=None):
    """Fur outline: n tufts around a smooth closed curve through pts. smooth: set of tuft indexes drawn as plain bumps."""
    rnd=random.Random(seed); base=resample(spline(pts), n)
    cx=sum(p[0] for p in base)/n; cy=sum(p[1] for p in base)/n
    d=f"M{f(base[0][0])} {f(base[0][1])}"
    for i in range(n):
        a=base[i]; b=base[(i+1)%n]; mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
        dx,dy=b[0]-a[0],b[1]-a[1]; Ls=math.hypot(dx,dy) or 1; ux,uy=dx/Ls,dy/Ls; nx,ny=-uy,ux
        if nx*(mx-cx)+ny*(my-cy)<0: nx,ny=-nx,-ny
        if smooth and i in smooth:
            d+=f" Q{f(mx+nx*Ls*.35)} {f(my+ny*Ls*.35)} {f(b[0])} {f(b[1])}"; continue
        h=length*rnd.uniform(.65,1.3); sw=Ls*sweep*rnd.uniform(.6,1.4)*(1 if (i%2 or rnd.random()<.6) else -1)
        # sweep tips downward-ish: bias tangent direction toward +y
        if uy<0: sw=-sw
        tx,ty=mx+nx*h+ux*sw, my+ny*h+uy*sw
        c1x,c1y=a[0]+nx*h*.55+ux*Ls*.1, a[1]+ny*h*.55+uy*Ls*.1
        c2x,c2y=b[0]+nx*h*.15-ux*Ls*.05, b[1]+ny*h*.15-uy*Ls*.05
        d+=f" Q{f(c1x)} {f(c1y)} {f(tx)} {f(ty)} Q{f(c2x)} {f(c2y)} {f(b[0])} {f(b[1])}"
    return d+"Z"
def mirror(pts): return [(300-x,y) for x,y in reversed(pts)]
def P(d, fill, sw=OW, extra=''): return f'<path d="{d}" fill="{fill}" stroke="{NAVY}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"{extra}/>'
def L(d, sw=IW, extra=''): return f'<path d="{d}" fill="none" stroke="{NAVY}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'

# legs: shaggy shin fur, then a wide bare foot with toes
legL=[(96,318),(122,312),(144,320),(148,346),(150,366),(130,374),(104,374),(84,366),(86,344)]
footL=[(70,374),(84,360),(112,356),(144,360),(156,376),(152,391),(130,395),(110,395),(90,395),(74,391)]
def leg(pts, foot, cls, toes, seed):
    return f'<g class="{cls}">{P(fur(pts,11,8,sweep=.5,seed=seed),FUR)}{P(fluff(foot,0.22),FUR)}{toes}</g>'
toesL=L("M96 394 Q96 386 100 382")+L("M116 395 Q116 387 120 383")+L("M136 394 Q137 387 141 384")
toesR=L("M204 394 Q204 386 200 382")+L("M184 395 Q184 387 180 383")+L("M164 394 Q163 387 159 384")
legs=leg(legL,footL,'lr-leg lr-legL',toesL,3)+leg(mirror(legL),mirror(footL),'lr-leg lr-legR',toesR,4)

body_pts=[(84,192),(150,182),(216,192),(244,222),(256,262),(258,300),(246,330),(200,346),(150,350),(100,346),(54,330),(42,300),(44,262),(56,222)]
body=P(fur(body_pts,24,11,sweep=.5,seed=5),FUR)

vest=P("M100 186 C80 204 68 230 66 262 C64 292 66 312 72 326 C108 340 192 340 228 326 C234 312 236 292 234 262 C232 230 220 204 200 186 C182 198 118 198 100 186Z", VIOLET)
vest+=L("M68 262 Q150 276 232 262",IW,' opacity=".55"')+L("M66 296 Q150 310 234 296",IW,' opacity=".55"')+L("M80 230 Q150 244 220 230",IW,' opacity=".55"')
vest+=f'<path d="M150 200 L150 330" stroke="{CREAM}" stroke-width="3.4" stroke-linecap="round"/>'
vest+=f'<rect x="145" y="210" width="10" height="16" rx="3" fill="{GOLD}" stroke="{NAVY}" stroke-width="2.4"/>'
# vest lettering, drawn on the fabric; shown only at large sizes
vest+=('<g class="lr-mark" fill="'+CREAM+'" font-family="Lato, sans-serif" font-weight="900" font-size="13" text-anchor="middle" transform="rotate(-4 184 262)">'
       '<text x="184" y="252">THE</text><text x="184" y="266">LIFT</text><text x="184" y="280">LEDGER</text></g>')

mane_pts=[(88,96),(66,118),(52,146),(56,172),(72,192),(98,206),(124,216),(150,226),(176,216),(202,206),(228,192),(244,172),(248,146),(234,118),(212,96),(150,84)]
mane=P(fur(mane_pts,26,16,sweep=.55,seed=7),FUR)
mane+=L("M78 140 L88 146 L80 152")+L("M222 140 L212 146 L220 152")+L("M120 196 Q126 204 124 210")+L("M180 196 Q174 204 176 210")

hat=P("M80 100 C76 52 118 32 150 32 C182 32 224 52 220 100Z",CORAL)
hat+=L("M112 44 Q104 70 106 92",IW,' opacity=".5"')+L("M150 34 L150 90",IW,' opacity=".5"')+L("M188 44 Q196 70 194 92",IW,' opacity=".5"')
hat+=P("M72 86 Q150 64 228 86 L230 108 Q150 88 70 108Z",CORAL)
hat+=f'<path d="M128 100 L140 86 L146 92 L154 78 L163 92 L168 87 L177 98 Q152 92 128 100Z" fill="{CREAM}" stroke="{NAVY}" stroke-width="1.6" stroke-linejoin="round"/>'
pom_pts=[(140+18*math.cos(a),27+16*math.sin(a)) for a in [i*2*math.pi/8 for i in range(8)]]
hat=f'<g class="lr-pom">{P(fur(pom_pts,16,5,sweep=.2,seed=9),CORAL)}</g>'+hat

eyes=(f'<g class="lr-eyes">'
      f'<ellipse cx="121" cy="126" rx="10" ry="8" fill="{CREAM}"/><ellipse cx="181" cy="126" rx="10" ry="8" fill="{CREAM}"/>'
      f'<circle class="lr-pupil" cx="125" cy="127" r="4.8" fill="{NAVY}"/><circle class="lr-pupil" cx="185" cy="127" r="4.8" fill="{NAVY}"/>'
      f'<path class="lr-lid" d="M109 124 Q121 113 133 124 L133 114 L109 114Z" fill="{FUR}"/><path class="lr-lid" d="M169 124 Q181 113 193 124 L193 114 L169 114Z" fill="{FUR}"/>'
      +L("M110 123 Q121 117 132 123",3)+L("M170 123 Q181 117 192 123",3)+'</g>')
glasses=(f'<rect x="99" y="109" width="44" height="33" rx="11" fill="none" stroke="{NAVY}" stroke-width="6"/>'
         f'<rect x="157" y="109" width="44" height="33" rx="11" fill="none" stroke="{NAVY}" stroke-width="6"/>'
         +L("M143 121 Q150 115 157 121",5)+L("M99 117 L80 112",5)+L("M201 117 L220 112",5))
brows=(f'<g class="lr-browL">{L("M100 103 Q118 92 140 99",7.5)}</g>'
       f'<g class="lr-browR">{L("M160 99 Q182 90 202 101",7.5)}</g>')
nose=f'<ellipse cx="150" cy="152" rx="14" ry="11" fill="{FUR}" stroke="{NAVY}" stroke-width="4"/>'+L("M144 148 Q147 145 151 145",2,' opacity=".6"')
mouth=(f'<g class="lr-mouth">'+L("M136 172 Q151 180 166 167",3.6,' class="lr-smile"')
       +f'<path class="lr-talk" d="M141 170 Q151 168 161 169 Q158 182 150 182 Q143 181 141 170Z" fill="{NAVY}" opacity="0"/></g>')
head=f'<g class="lr-head">{mane}<g class="lr-hat" transform="rotate(-5 150 96)">{hat}</g>{eyes}{glasses}{brows}{nose}{mouth}</g>'

armR_pts=[(212,202),(236,208),(264,228),(276,256),(284,280),(280,300),(264,304),(252,290),(234,266),(220,240),(210,222)]
clip=(f'<g transform="translate(14 0) rotate(12 236 256)">'
      f'<rect x="208" y="212" width="58" height="90" rx="6" fill="{GOLD}" stroke="{NAVY}" stroke-width="{OW}"/>'
      f'<rect x="216" y="220" width="42" height="74" rx="3" fill="none" stroke="{NAVY}" stroke-width="1.8" opacity=".35"/>'
      f'<rect x="224" y="204" width="26" height="16" rx="4" fill="{GOLD}" stroke="{NAVY}" stroke-width="4"/>'
      f'<circle cx="237" cy="203" r="5" fill="none" stroke="{NAVY}" stroke-width="3.4"/></g>')
handR=P(fluff([(262,270),(278,268),(290,280),(288,296),(276,305),(260,300),(254,286)],0.3),FUR)+L("M266 278 Q262 284 266 290")+L("M274 280 Q270 287 274 294")
armR=f'<g class="lr-armR">{P(fur(armR_pts,15,11,sweep=.5,seed=11),FUR)}{clip}{handR}</g>'

armL_pts=[(76,198),(108,204),(126,206),(132,222),(122,238),(104,248),(80,266),(74,292),(56,302),(38,294),(30,268),(36,240),(50,216)]
# pencil: from fist (116,214) toward the mouth (138,170)
def pencil():
    x0,y0,x1,y1=114,220,136,172; dx,dy=x1-x0,y1-y0; Lp=math.hypot(dx,dy); ux,uy=dx/Lp,dy/Lp; px,py=-uy*5,ux*5
    tipx,tipy=x1+ux*14,y1+uy*14
    body=f'M{f(x0+px)} {f(y0+py)} L{f(x1+px)} {f(y1+py)} L{f(x1-px)} {f(y1-py)} L{f(x0-px)} {f(y0-py)}Z'
    cone=f'M{f(x1+px)} {f(y1+py)} L{f(tipx)} {f(tipy)} L{f(x1-px)} {f(y1-py)}Z'
    lead=f'M{f(tipx-ux*5+px*.35)} {f(tipy-uy*5+py*.35)} L{f(tipx)} {f(tipy)} L{f(tipx-ux*5-px*.35)} {f(tipy-uy*5-py*.35)}Z'
    return f'<g class="lr-pencil">{P(body,GOLD,3.4)}{P(cone,CREAM,3.4)}<path d="{lead}" fill="{NAVY}"/></g>'
fistL=P(fluff([(100,206),(118,200),(132,208),(134,224),(122,234),(104,232),(96,220)],0.3),FUR)+L("M112 208 Q108 215 112 222")+L("M121 209 Q117 217 121 225")
armL=f'<g class="lr-armL">{P(fur(armL_pts,16,11,sweep=.5,seed=13),FUR)}{pencil()}{fistL}{L("M50 258 L60 262 L52 268")}</g>'

shadow=f'<ellipse class="lr-shadow" cx="150" cy="391" rx="96" ry="8" fill="{VIOLET}" opacity=".16"/>'
svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" class="larry-art">'
     f'<title>Larry</title>{shadow}<g class="lr-legs">{legs}</g><g class="lr-upper">{body}{vest}{head}{armR}{armL}</g></svg>')
open(sys.argv[1],'w').write(svg)
