import base64
N='#161158';C='#fdeee2';O='#ff6b40';B='#3a30aa';Y='#fdc55c';W='#ffffff'
png=base64.b64encode(open('/home/user/bachelor-lift-watch/website-v2/step9-review/larry-references/larry-phone-v1.png','rb').read()).decode()
st=f'stroke="{N}" stroke-width="27" stroke-linejoin="round" stroke-linecap="round"'
ln=f'fill="none" stroke="{N}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"'
# one lower leg: calf, boot, binding, ski. knee at 925,1140
def lower(tilt,shade=0):
    return f'''<g><g transform="rotate({tilt} 960 1545)">
<path d="M480 1546C462 1546 450 1558 450 1575S462 1604 480 1604H1226C1296 1604 1346 1572 1378 1512C1386 1496 1362 1478 1346 1494C1310 1530 1276 1546 1226 1546Z" fill="{Y}" {st}/>
<path d="M1150 1575H1226M560 1575H660" stroke="{O}" stroke-width="22" stroke-linecap="round"/>
<path d="M812 1530H1130V1552H812Z" fill="{N}" {st}/></g>
<path d="M846 1120C836 1200 832 1260 822 1330L852 1322L868 1350H1010L1016 1318L1036 1326C1024 1260 1030 1190 1030 1120Z" fill="{C}" {st}/>
<path d="M828 1352C824 1338 834 1326 850 1326H1008C1022 1326 1030 1334 1032 1348L1044 1428C1080 1442 1118 1456 1132 1484C1142 1506 1136 1528 1114 1528H842C826 1528 818 1518 820 1502Z" fill="{O}" {st}/>
<path d="M868 1398H1030M872 1450H1046" {ln}/>
<rect x="960" y="1380" width="46" height="34" rx="9" fill="{C}" stroke="{N}" stroke-width="12"/><rect x="972" y="1434" width="46" height="34" rx="9" fill="{C}" stroke="{N}" stroke-width="12"/></g>'''
thigh=f'<path d="M210 1050C190 1170 240 1228 380 1230H880C980 1232 1046 1200 1046 1128C1046 1062 990 1034 900 1030L260 1010Z" fill="{C}" {st}/>'
fluff=f'<path d="M600 1232C612 1200 634 1180 664 1168C646 1190 638 1210 638 1232ZM700 1232C712 1206 732 1190 756 1182C742 1200 736 1216 736 1232ZM984 1214C1000 1192 1008 1168 1006 1138C1024 1162 1026 1186 1014 1204Z" fill="{N}"/>'
# face, in the drawing's own direction
goggles=f'''
<path d="M335 284C356 262 408 262 436 296M492 318C530 292 580 300 606 336" stroke="{C}" stroke-width="44" fill="none" stroke-linecap="round"/>
<path d="M640 336C710 350 770 372 822 398L812 470C760 446 700 432 632 428Z" fill="{O}" {st}/>
<path d="M292 306L236 318L232 372L280 396Z" fill="{O}" {st}/>
<path d="M300 292C400 292 540 318 634 350C668 362 676 392 670 424C660 474 628 508 566 508C520 508 498 496 478 470C462 450 444 440 414 436C392 434 376 440 362 448C340 460 312 456 288 440C258 420 250 380 254 340C258 308 272 292 300 292Z" fill="{W}" {st}/>
<path d="M308 324C400 326 530 348 616 378C638 386 642 400 638 420C630 456 606 474 566 474C534 474 520 466 504 446C484 420 452 404 414 402C388 400 370 408 352 416C332 424 314 420 302 410C286 396 282 372 284 348C286 332 294 324 308 324Z" fill="{Y}" stroke="{N}" stroke-width="13"/>
<ellipse cx="350" cy="366" rx="19" ry="25" transform="rotate(35 350 366)" fill="{N}"/><ellipse cx="520" cy="396" rx="19" ry="26" transform="rotate(30 520 396)" fill="{N}"/>
<path d="M572 392L548 446M604 402L584 446" stroke="{W}" stroke-width="15" stroke-linecap="round"/>
<ellipse cx="413" cy="446" rx="54" ry="41" fill="{C}" {st}/>'''
hem='0,0 976,0 976,960 930,1082 905,1100 868,1132 838,1146 800,1156 775,1147 750,1160 715,1142 698,1112 600,1124 500,1128 400,1126 300,1118 220,1102 165,1078 130,1030 130,1012 0,1012'
edge=f'<path d="M143 1026C143 1052 156 1070 186 1082C290 1118 560 1130 702 1100M706 1092C712 1134 742 1152 774 1138C800 1158 850 1140 862 1112C888 1106 906 1088 914 1062" fill="none" {st}/>'
chair=f'''<g fill="none" stroke="{W}" stroke-linecap="round" stroke-linejoin="round"><path d="M430 -430H550" stroke-width="58"/>
<path d="M490 -420V-250" stroke-width="34"/><path d="M930 1262H150Q70 1262 62 1182L10 640Q4 560 4 480V0Q4 -210 214 -232L490 -250" stroke-width="34"/></g>
<path d="M22 660L78 1130" stroke="{W}" stroke-width="86" stroke-linecap="round"/><path d="M22 660L78 1130" stroke="{B}" stroke-width="48" stroke-linecap="round"/>
<path d="M150 1262H880" stroke="{W}" stroke-width="82" stroke-linecap="round"/><path d="M150 1262H880" stroke="{B}" stroke-width="44" stroke-linecap="round"/>'''
torso=f'''<g transform="translate(976 0) scale(-1 1)"><g clip-path="url(#h)"><image href="data:image/png;base64,{png}" width="976" height="1368"/></g><circle cx="836" cy="434" r="17" fill="{N}"/>{goggles}{edge}</g>'''
main=f'<g transform="translate(86 -34)">{thigh}</g>{thigh}{fluff}{torso}'
VB='-90 -470 1570 2140'
def svg(x): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="1570" height="2140"><defs><clipPath id="h"><polygon points="{hem}"/></clipPath></defs>{x}</svg>'
L={'chair':chair,'far':f'<g transform="translate(92 -46)">{lower(-7)}</g>','near':lower(-3),'body':main}
for k,v in L.items(): open(f'{k}.svg','w').write(svg(v))
open('all.svg','w').write(svg(''.join(L.values())))
import re
# inline art for the page: chair and lower legs. the body is one picture on top
g=chair.replace('<path d="M430 -430H550"','<path class="grip" d="M430 -430H550"')
def leg(c,x): return f'<g class="leg {c}">{x}</g>'
inl=f'<svg viewBox="0 0 1570 2140"><g transform="translate(90 470)">{g}<g transform="translate(92 -46)">{leg("a",lower(-7))}</g>{leg("b",lower(-3))}</g></svg>'
inl=re.sub(r'\s*\n\s*','',inl)
p='/home/user/refine/index.html';s=open(p).read()
a=s.index('<div class="seat">')+18;b=s.index('</div></div></div></div>',a)
s=s[:a]+'\n      '+inl+'\n      <picture><source type="image/avif" srcset="site/img/larry-ski-v1.avif"><img src="site/img/larry-ski-v1.webp" alt="" decoding="async" fetchpriority="low" width="440" height="600"></picture>'+s[b:]
open(p,'w').write(s)
print(len(inl))
p='/home/user/refine/site/css/open.css';s=open(p).read()
a=s.index('.seat {\n  --w: 100px');b=s.index('/* ---------- the way down */')
s=s[:a]+'''.seat {
  /* the clamp on the cable sits at 36.94% across the drawing and 1.87% down */
  --w: 112px;
  position: absolute;
  width: var(--w);
  aspect-ratio: 1570/2140;
  left: calc(var(--w) * -0.3694);
  top: calc(var(--w) * -0.0255);
  transform-origin: 36.94% 1.87%;
}
.seat > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.seat picture {
  position: absolute;
  left: BXL%;
  top: BXT%;
  width: BXW%;
}
.seat img {
  display: block;
  width: 100%;
  height: auto;
}
.seat .leg {
  transform-box: fill-box;
  transform-origin: 52% 0;
}

'''+s[b:]
s=s.replace('--w: clamp(72px, 11svh, 112px)','--w: clamp(80px, 12svh, 124px)').replace('    --w: 80px;','    --w: 88px;').replace('--w: clamp(92px, 12.5svh, 140px)','--w: clamp(102px, 14svh, 156px)')
from subprocess import run
run(['node','r.mjs'],check=True)
from PIL import Image
i=Image.open('body.png');x0,y0,x1,y1=i.getbbox();c=i.crop((x0,y0,x1,y1));W=440;H=round(W*c.height/c.width)
c=c.resize((W,H),Image.LANCZOS)
c.save('/home/user/refine/site/img/larry-ski-v1.webp',quality=82,method=6);c.save('/home/user/refine/site/img/larry-ski-v1.avif',quality=62,speed=2)
s=s.replace('BXL',f'{x0/15.7:.3f}').replace('BXT',f'{y0/21.4:.3f}').replace('BXW',f'{(x1-x0)/15.7:.3f}')
open(p,'w').write(s)
h='/home/user/refine/index.html';t=open(h).read().replace('width="440" height="600"',f'width="440" height="{H}"');open(h,'w').write(t);print(H)
