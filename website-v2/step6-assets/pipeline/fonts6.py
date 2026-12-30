import sys,os
from fontTools.ttLib import TTFont
from fontTools import subset
S='/home/user/bachelor-lift-watch/website-v2/step5-refinement/shared/fonts/';O=sys.argv[1]
f0=TTFont(S+'Lato-Black.woff2');print([str(n) for n in f0['name'].names if n.nameID in(0,13)][:3]);print(len(f0.getGlyphOrder()),sorted({r.FeatureTag for r in f0['GSUB'].table.FeatureList.FeatureRecord}))
U=list(range(0x20,0x7f))+[0xa0,0xa9,0xb7,0xd7,0xe9,0x2018,0x2019,0x201c,0x201d,0x2013,0x2014,0x2026,0x2212]
for a,b,feat in(('Lato-Black','900',1),('Lato-Bold','700',1),('Lato-Regular','400',1),('Lato-BlackItalic','900i',0),('Lato-Italic','400i',0)):
    f=TTFont(S+a+'.woff2');o=subset.Options();o.layout_features=['kern','liga','tnum','mark','ccmp'];o.hinting=False;o.name_IDs=['*'];o.notdef_outline=True;o.flavor='woff2'
    s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f)
    for n in list(f['name'].names):
        if n.nameID in(1,3,4,6,16):f['name'].setName({1:'Ledger Sans',3:'LedgerSans-'+b,4:'Ledger Sans '+b,6:'LedgerSans-'+b,16:'Ledger Sans'}[n.nameID],n.nameID,n.platformID,n.platEncID,n.langID)
        elif n.nameID in(7,10,11,12,18,25):f['name'].names.remove(n)
    f.flavor='woff2';f.save(f'{O}/lato-{b}.woff2');print(a,os.path.getsize(f'{O}/lato-{b}.woff2'))
