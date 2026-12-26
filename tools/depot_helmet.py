"""A Depó munkásainak sisakja fehér, mint a szerelőcsarnok képén (v7.80; egységes assetek: szerelő = fehér, kezelő = barna, lámpás sisak).
Futtatás a gyökérből: python3 tools/depot_helmet.py – az eredeti (sárga sisakos) képből dolgozik a git-előzményből, így többször is futtatható."""
import io,subprocess,numpy as np
from PIL import Image
F='assets/gfx/iso_worker.png'
im=Image.open(io.BytesIO(subprocess.check_output(['git','show','a8fc461:'+F]))).convert('RGBA');a=np.array(im);H,W=a.shape[:2];ch=H//2
n=0
for r in range(2):
    c=a[r*ch:(r+1)*ch];Y=np.where((c[...,3]>0).any(1))[0];t=Y[0];top=c[t:t+int((Y[-1]-t)*.17)];p=top[...,:3].astype(float);R,G,B=p[...,0],p[...,1],p[...,2]
    m=(top[...,3]>0)&(R>90)&(G>R*.58)&(B<G*.72);v=np.clip(R/255,0,1)**1.15*232;top[m,:3]=np.stack([v,v*.975,v*.93],-1)[m].astype('uint8');n+=m.sum()
print('átszínezve:',n);Image.fromarray(a).save(F,optimize=True)
