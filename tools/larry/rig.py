"""Rig the Larry master art for the page.

The design system ships Larry as a flat trace: one path per colour. To make him move, this
script cuts that art into parts (legs, torso, head, pom, arms, brows, eyes, pupils, mouth),
fills the gaps a moving part would leave, and writes one SVG with named groups that
index.html animates. The drawing itself is not redrawn: every part is the master, cut.

usage: python3 tools/larry/rig.py tools/larry/larry_classic_master_v1.svg assets/larry/larry_classic_full_color_v1.svg
needs: pip install shapely svgelements
"""
import re, sys
from svgelements import Path
from shapely.geometry import Polygon, MultiPolygon, LineString, box
from shapely.ops import unary_union
from shapely.affinity import translate

SRC, OUT = sys.argv[1], sys.argv[2]
S, TY = 0.15496, 28.2           # master 1936 x 2399 -> page box 300 x 400
NAVY, VIOLET, CORAL, GOLD, FUR, SHADOW = '#16115E', '#3730AA', '#FF653F', '#FFC85C', '#FDF1E6', '#9B98D5'
ORDER = [('fur', FUR), ('vest', VIOLET), ('hat', CORAL), ('props', GOLD), ('linework', NAVY)]

def geom(d):
    g = None
    for sp in Path(d).as_subpaths():
        pts = []
        for seg in Path(sp):
            try: n = max(2, int(seg.length(error=1e-2) * S / 0.5))
            except Exception: n = 2
            for i in range(n):
                q = seg.point(i / n)
                if q is not None: pts.append((q.x * S, q.y * S + TY))
        if len(pts) >= 3:
            r = Polygon(pts).buffer(0)
            g = r if g is None else g.symmetric_difference(r)
    return g

src = open(SRC).read()
L = {m.group(1): geom(m.group(2)) for m in re.finditer(r'<path id="(\w+)"[^>]*d="([^"]*)"', src)}
sil = unary_union(list(L.values())).buffer(0.15).buffer(-0.15)   # whole figure, for gap fillers
lw = L['linework']

def poly(*pts): return Polygon(pts)
def below(*pts):  # area under a left-to-right polyline
    return Polygon(list(pts) + [(pts[-1][0], 460), (pts[0][0], 460)])
def above(*pts):
    return Polygon(list(pts) + [(pts[-1][0], -60), (pts[0][0], -60)])
EVERY = box(-60, -60, 360, 460)

# --- regions, in page units (300 x 400) ---
HEAD = above((-60, 203), (45, 201), (80, 205), (118, 207), (150, 213), (160, 226), (180, 229), (200, 219), (222, 206), (250, 200), (360, 198))
POM = poly((50, 36), (80, 26), (114, 28), (134, 46), (131, 63), (118, 71), (97, 78), (73, 84), (54, 77))
ARM_L = poly((-60, 228), (20, 214), (45, 206), (70, 204), (92, 211), (116, 204), (124, 192), (140, 182), (153, 185), (151, 205), (148, 225), (149, 262), (141, 292), (116, 306), (80, 316), (40, 320), (-60, 316))
ARM_R = poly((203, 200), (360, 196), (360, 334), (241, 334), (237, 322), (226, 317), (203, 302), (224, 214))
# The right arm is only the clipboard, the hand and their outlines, so it can lift for a wave
# without taking the vest's edge with it.
ARM_R = unary_union([L['props'].intersection(box(195, 190, 360, 460)),
                     L['fur'].intersection(box(228, 255, 360, 460))]).buffer(4.5)
ARMS = ARM_L.union(ARM_R)
HEM = above((-60, 318), (40, 321), (100, 332), (150, 336), (200, 330), (240, 318), (360, 316))
LEGS = EVERY.difference(HEM).buffer(.5).difference(ARMS)
SPLIT = 148
TORSO = EVERY.difference(HEAD).difference(ARMS).intersection(HEM)

# face parts: separate linework islands
def island(pt):
    from shapely.geometry import Point
    return next(c for c in lw.geoms if c.distance(Point(pt)) < 0.01)
BROW_L, BROW_R, SMILE = island((130, 116)), island((172, 108)), island((158, 172))

# eyes: lid + pupil, cut from the lens interior (the rim stays put)
def lens(pt):
    from shapely.geometry import Point
    main = max(lw.geoms, key=lambda c: c.area)
    ring = next(r for r in main.interiors if Polygon(r).contains(Point(pt)))
    return Polygon(ring).convex_hull  # the lens opening, lid and pupil included
LENS_L, LENS_R = lens((125, 150)), lens((185, 142))
EYE_L = LENS_L.intersection(poly((116, 136), (149, 128), (150, 147), (116, 147)))
EYE_R = LENS_R.intersection(poly((164, 126), (199, 119), (200, 140), (164, 140)))
PUP_L = LENS_L.intersection(below((110, 143.4), (122, 142.6), (137.8, 138.5), (150, 136.4)))
PUP_R = LENS_R.intersection(below((160, 131.2), (168, 130.6), (176, 131.2), (186, 129.8), (200, 127.6)))
FACE_CUTS = unary_union([BROW_L.buffer(.4), BROW_R.buffer(.4), SMILE.buffer(.4), EYE_L, EYE_R])

def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')
def d_of(g):
    g = g.simplify(0.06, preserve_topology=True)
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < 0.05: continue
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)[:-1]
            out.append('M' + ' '.join(f(x) + ' ' + f(y) for x, y in c) + 'Z')
    return ''.join(out)
def paint(region, layers=ORDER):
    s = ''
    for k, col in layers:
        g = L[k].intersection(region)
        if not g.is_empty:
            d = d_of(g)
            if d: s += f'<path fill="{col}" d="{d}"/>'
    return s
def fill(region, col):
    g = sil.intersection(region)
    return f'<path fill="{col}" d="{d_of(g)}"/>' if not g.is_empty else ''
def grp(cls, inner, extra=''): return f'<g class="{cls}"{extra}>{inner}</g>'

# --- assemble, back to front ---
VEST_ZONE = L['vest'].buffer(3)
def tone(region, inset=0):  # gap filler in the colour that surrounds it: vest violet or fur
    g = sil.buffer(-inset).intersection(region)
    return (f'<path fill="{FUR}" d="{d_of(g.difference(VEST_ZONE))}"/>'
            f'<path fill="{VIOLET}" d="{d_of(g.intersection(VEST_ZONE))}"/>')
legs = (fill(box(130, 322, 166, 354), FUR) + tone(below((-60, 296), (360, 296)).difference(LEGS))
        + grp('lr-leg lr-legL', paint(LEGS.intersection(box(-60, -60, SPLIT, 460))))
        + grp('lr-leg lr-legR', paint(LEGS.intersection(box(SPLIT, -60, 360, 460)))))

neck = tone(EVERY.difference(ARMS).intersection(HEAD.buffer(14)).difference(HEAD.buffer(-14)))
torso = paint(TORSO)

head_base = HEAD.buffer(.5).difference(ARMS).difference(POM).difference(FACE_CUTS)
eye = lambda side, ez, pz: grp(f'lr-eye lr-eye{side}',
    paint(ez.difference(translate(pz, 0, .8)), [('linework', NAVY)])
    + f'<g clip-path="url(#lr-pz{side})">' + grp('lr-pupil', paint(ez.intersection(pz), [('linework', NAVY)])) + '</g>')
talk = ('<g class="lr-talk" opacity="0">'
        f'<path fill="{FUR}" d="M133 163.5 H186 V178 H133Z"/>'
        f'<path fill="{NAVY}" d="M138.5 167.5 Q160 175 181 165.5 Q177 181.5 160 182.5 Q143 181.5 138.5 167.5Z"/>'
        f'<path fill="{CORAL}" d="M150.5 178.6 Q160 173.6 169.5 178.2 Q164 181.4 160 181.5 Q154 181.3 150.5 178.6Z"/></g>')
head = grp('lr-head',
    f'<path fill="{FUR}" d="{d_of(FACE_CUTS.buffer(.8).intersection(sil.buffer(-1)))}"/>'
    + paint(head_base)
    + fill(POM.intersection(below((40, 58), (140, 50))), CORAL)
    + grp('lr-pom', paint(POM.buffer(.5)))
    + eye('L', EYE_L, PUP_L) + eye('R', EYE_R, PUP_R)
    + grp('lr-browL', paint(BROW_L, [('linework', NAVY)]))
    + grp('lr-browR', paint(BROW_R, [('linework', NAVY)]))
    + grp('lr-smile', paint(SMILE, [('linework', NAVY)]))
    + talk)

inner = sil.buffer(-4.5)
under_l = fill(ARM_L.intersection(inner).intersection(box(-60, -60, 52, 460)), FUR) + fill(ARM_L.intersection(inner).intersection(box(52, -60, 360, 460)), VIOLET)
# Behind the clipboard, seen only while he waves: the vest's edge carries on, then his furry
# side, outlined like the rest of him, down to the hem.
SIDE = Polygon([(195, 186), (238, 192), (249, 222), (253, 262), (252, 300), (248, 321), (195, 321)])
EDGE = Polygon([(204, 186), (218, 186), (206, 321), (194, 321)])
LINE = LineString([(246, 212), (249, 222), (253, 262), (252, 300), (248, 321)]).buffer(1.9)
HEM_R = LineString([(194, 320), (250, 318)]).buffer(1.9)
BEHIND = ARM_R.buffer(.4)
under_r = (f'<path fill="{VIOLET}" d="{d_of(BEHIND.intersection(box(150, 150, 210, 330)).difference(EDGE).intersection(sil))}"/>'
           f'<path fill="{FUR}" d="{d_of(BEHIND.intersection(SIDE).difference(box(150, 150, 210, 330).difference(EDGE)).union(BEHIND.intersection(sil).difference(SIDE).difference(box(-60, -60, 360, 318))))}"/>'
           f'<path fill="{NAVY}" d="{d_of(BEHIND.intersection(unary_union([EDGE, LINE, HEM_R])))}"/>')
arms = under_l + under_r + grp('lr-armR', paint(ARM_R.buffer(.5))) + grp('lr-armL', paint(ARM_L.buffer(.5)))

defs = (f'<defs><clipPath id="lr-pzL"><path d="{d_of(PUP_L)}"/></clipPath>'
        f'<clipPath id="lr-pzR"><path d="{d_of(PUP_R)}"/></clipPath></defs>')
shadow = f'<ellipse class="lr-shadow" cx="{f(916.01*S)}" cy="{f(2307.72*S+TY)}" rx="{f(902.09*S)}" ry="{f(59.35*S)}" fill="{SHADOW}"/>'
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" class="larry-art"><title>Larry</title>{defs}{shadow}'
       f'<g class="lr-legs">{legs}</g><g class="lr-upper">{neck}{torso}{head}{arms}</g></svg>')
open(OUT, 'w').write(svg)
print(OUT, len(svg), 'bytes')
