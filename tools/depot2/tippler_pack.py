"""A tippler.py képeiből a kész, tónusozott, kontúros képek: o_<név>.png az out/ mappában. A siló ablaka átlátszó."""
from pack import tone,line
from PIL import Image
import os
import numpy as np
def key(im):   # a siló ablakának bíbor jelölése (mint a pack2.py-ban)
    a=np.array(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2];k=(r>150)&(b>150)&(g<r*.86)&(g<b*.86)&(abs(r-b)<70);ys,xs=np.where(k);return int(np.percentile(xs,.5)),int(np.percentile(ys,.5)),int(np.percentile(xs,99.5))+1,int(np.percentile(ys,99.5))+1
for f in sorted(os.listdir('.')):
    n=f[:-4]
    if not f.endswith('.png') or n[:2] in('o_','x_') or n.rstrip('01234') not in('ring','stand','mast','deck','crush','silo','siloR','belt'):continue
    i=Image.open(f).convert('RGBA');w=key(i) if n[:4]=='silo' and n[4]!='R' else None;i=line(tone(i,.82,1.04,1.12))
    if w:i.paste((0,0,0,0),(w[0]-1,w[1]-4,w[2]+1,w[3]+4));print(n,[round(v/56,2) for v in w])
    i.save('o_'+n+'.png')
