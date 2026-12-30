"""three timeline chairs at 30 x 34, plus tower and states. Pivot is always (15,3), on the cable."""
L='stroke-linecap="round" stroke-linejoin="round"'
C={}
G_=f'<g class="grip"><path d="M10.5 3H19.5" stroke="var(--g)" stroke-width="4.200" {L}/></g>'
# A: from the front, an open double. post, back rail, bench, bar across two riders
C['a-front-double']=G_+f'''<g class="hang" fill="none" stroke="var(--g)" stroke-width="2.300" {L}><path d="M15 3V11"/><path d="M2.600 27V15.500Q2.600 11 7 11H23Q27.400 11 27.400 15.500V27"/></g>
<g class="riders" fill="var(--l)"><circle cx="9.700" cy="16.300" r="2.600"/><circle cx="20.300" cy="16.300" r="2.600"/><path d="M5.800 24.200Q5.800 19.900 9.700 19.900T13.600 24.200ZM16.400 24.200Q16.400 19.900 20.300 19.900T24.200 24.200Z"/></g><g class="seat" fill="none" stroke="var(--g)" stroke-width="3" {L}><path d="M1.800 27.300H28.200"/></g><g class="bar" fill="none" stroke="var(--g)" stroke-width="1.800" {L}><path d="M8 28.500L6.200 33M11.400 28.500L9.600 33M20.400 28.500L18.600 33M23.800 28.500L22 33"/></g>'''
# B: from the side, the way a chair passes. arm, seat, bar, one rider with skis
C['b-side']=G_+f'''<g class="hang" fill="none" stroke="var(--g)" stroke-width="2.300" {L}><path d="M15 3V6Q15 8.300 12.500 8.300H9Q4.800 8.300 4.800 12.500V22.500Q4.800 26.400 8.700 26.400H16"/></g><g class="riders"><circle cx="12.600" cy="14.200" r="3" fill="var(--l)"/><path d="M11 20.200V22.400H19L20.600 28.600" fill="none" stroke="var(--l)" stroke-width="3.500" {L}/><path d="M12.800 32.400L25 30.300Q27.400 29.800 28 27.900" fill="none" stroke="var(--l)" stroke-width="2" {L}/></g><g class="bar" fill="none" stroke="var(--g)" stroke-width="1.700" {L}><path d="M14.500 18.300H20.500Q23 18.300 23.300 21"/></g>'''
# C: the chair from the logo. rounded shell, two riders, safety bar
C['c-ledger']=f'''<g class="hang"><path d="M15 3V14" stroke="var(--g)" stroke-width="2.700" {L}/><path d="M10 14.500Q15 13.800 15 8.500Q15 13.800 20 14.500Z" fill="var(--g)" stroke="var(--g)" stroke-width="1" {L}/></g>'''+G_+f'''<rect class="seat" x="1.700" y="14" width="26.600" height="18.300" rx="6" fill="var(--f)" stroke="var(--g)" stroke-width="2.500"/><g class="riders" fill="var(--l)"><circle cx="9.900" cy="19.400" r="2.500"/><circle cx="20.100" cy="19.400" r="2.500"/><path d="M5.700 27Q5.700 23 9.900 23T14.100 27ZM15.900 27Q15.900 23 20.100 23T24.300 27Z"/></g><g class="bar"><path d="M5.200 28.700H24.800" stroke="var(--l)" stroke-width="1.700" {L}/></g>'''
TOWER='<path d="M14 5V60" stroke="var(--l)" stroke-width="2.200" stroke-linecap="round"/><path d="M3 5.500H25" stroke="var(--l)" stroke-width="3" stroke-linecap="round"/><g fill="var(--l)"><circle cx="5" cy="3" r="2"/><circle cx="10" cy="3" r="2"/><circle cx="18" cy="3" r="2"/><circle cx="23" cy="3" r="2"/></g>'
ST={'rest':('#FFFFFF','#3730AA',''),'hover':('#FFFFFF','#5A52D0',''),'pressed':('#16115E','#FFFFFF',''),'focus':('#FFFFFF','#3730AA','<rect x="-5" y="-3" width="40" height="43" rx="8" fill="none" stroke="#FFC85C" stroke-width="2.500"/>'),'dragging':('#16115E','#FFFFFF','<path d="M-3 21L-8 21M-6 18.500L-8.500 21L-6 23.500M33 21H38M36 18.500L38.500 21L36 23.500" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),'disabled':('#8E8BC4','#1B1666','')}
def svg(b,s,vb='-10 -4 50 46'):
    l,f,x=ST[s];shell='class="seat" x' in b;g='#8E8BC4' if s=='disabled' else '#FFFFFF';l=l if shell or s=='disabled' else '#FFFFFF'
    back='' if shell or s not in('hover','pressed','dragging') else f'<rect x="-2" y="6.500" width="34" height="30" rx="8" fill="{dict(hover="#4A42BC",pressed="#6C64DC",dragging="#6C64DC")[s]}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" style="--g:{g};--l:{l};--f:{f}">{back}{b}{x}</svg>'
if __name__=='__main__':
    for n,b in C.items():
        for s in ST:open(f'chair/{n}-{s}.svg','w').write(svg(b,s))
    open('chair/tower.svg','w').write(svg(TOWER,'rest','0 0 28 62'))
    P=lambda n,s,w:svg(C[n],s).replace('<svg ','<svg width="%d" height="%d" '%(w,w*.92),1)
    h='<body style="margin:0;background:#2A2470;color:#fff;font:700 15px Lato,sans-serif;width:1400px">'
    for n in C:h+='<div style="display:flex;align-items:center;gap:26px;padding:14px 30px">'+P(n,'rest',330)+''.join(P(n,s,120) for s in ST)+P(n,'rest',50)+'</div>'
    open('chair/sheet.html','w').write(h)
