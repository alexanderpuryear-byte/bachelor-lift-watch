"""Draws the two pictures that carry the lift down the page: the lift line over the trees, and the snow at the base.
python3 website-v2/step9-review/art/base.py   writes into release/site/img/"""
import math, random, pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / 'release/site/img'
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')

def tree(x, y, h, r):
    """one fir, from the ground up and back down. three tiers, a little uneven"""
    w = h * r.uniform(.17, .22); P = [(x - w * .12, y), (x - w * .12, y - h * .1)]
    L = [(1, .1), (.42, .36), (.72, .36), (.28, .64), (.46, .64), (0, 1)]
    P += [(x - w * a * r.uniform(.9, 1.1), y - h * b) for a, b in L]
    P += [(x + w * a * r.uniform(.9, 1.1), y - h * b) for a, b in L[::-1][1:]]
    P += [(x + w * .12, y - h * .1), (x + w * .12, y)]
    return 'M' + 'L'.join(f(a) + ' ' + f(b) for a, b in P) + 'z'

def sag(a, b, d):
    return f'M{f(a[0])} {f(a[1])}Q{f((a[0]+b[0])/2)} {f((a[1]+b[1])/2+d*2)} {f(b[0])} {f(b[1])}'
def on(a, b, d, t):
    c = ((a[0]+b[0])/2, (a[1]+b[1])/2+d*2); u = 1-t
    return u*u*a[0]+2*u*t*c[0]+t*t*b[0], u*u*a[1]+2*u*t*c[1]+t*t*b[1]
CHAIR = '<path d="M0 0V7Q0 10-4 10H-8Q-13 10-13 15V28Q-13 32-9 32H3" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
def tower(x, top, foot, s=1):
    return (f'<path d="M{x} {foot}V{f(top)}" stroke-width="{f(6*s)}"/><path d="M{f(x-26*s)} {f(top)}H{f(x+26*s)}" stroke-width="{f(4.5*s)}" stroke-linecap="round"/>'
            f'<path d="M{f(x-20*s)} {f(top+3*s)}H{f(x+20*s)}" stroke-width="{f(3*s)}" stroke-dasharray="{f(5*s)} {f(4*s)}"/>')
def line():
    """a real chairlift's geometry: towers follow the slope, the rope sags between them, chairs hang plumb"""
    T = [(-260, 20), (420, 62), (1100, 112), (1760, 152), (2660, 214)]
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 330" preserveAspectRatio="xMidYMax slice"><g stroke="#8f8bd8" fill="none">'
    for x, y in T[1:4]: s += tower(x, y, 322)
    for a, b in zip(T, T[1:]): s += f'<path d="{sag(a, b, 15)}" stroke-width="2.2"/>'
    for a, b in zip(T, T[1:]):
        for t in (.2, .5, .8):
            x, y = on(a, b, 15, t); s += f'<g transform="translate({f(x)} {f(y)})">{CHAIR}</g>'
    (OUT / 'lift-line.svg').write_text(s + '</g></svg>\n')
def snow():
    r = random.Random(4)
    H = [('#2a236f', lambda x: 92 - 46*math.sin(x/2400*math.pi*1.05+.5) - 8*math.sin(x/170)),
         ('#6964bf', lambda x: 118 + 34*math.sin(x/2400*math.pi*1.7-.4) - 5*math.sin(x/240+1)),
         ('#a9a6dc', lambda x: 172 - 30*math.sin(x/2400*math.pi*1.4+.2)),
         ('#d7d6ee', lambda x: 226 + 17*math.sin(x/2400*math.pi*2.1+2.2))]
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 260" preserveAspectRatio="xMidYMax slice">'
    for i, (c, y) in enumerate(H):
        if i in (1, 2, 3):
            """trees stand on the hill in front of which they are drawn"""
            g, col = H[i-1][1], ['', '#1d1762', '#2c2578', '#4a43a6'][i]
            spots = {1: [(40, 760, 46), (1500, 2380, 52)], 2: [(120, 520, 16), (1880, 2330, 19)], 3: [(1240, 1420, 5)]}[i]
            d = ''
            for a, b, n in spots:
                for _ in range(n):
                    x = r.triangular(a, b); d += tree(x, g(x) + 8, r.uniform(34, 74) * (.7 + .25*i), r)
            s += f'<path fill="{col}" d="{d}"/>'
        P = [(x, y(x)) for x in range(0, 2401, 60)]
        s += f'<path fill="{c}" d="M0 262V' + f(P[0][1]) + 'L' + 'L'.join(f'{a} {f(b)}' for a, b in P) + 'V262z"/>'
    (OUT / 'snow-base.svg').write_text(s + '</svg>\n')
line(); snow()
