"""A 3D modell (medve/) páncélhüvelyének szintenkénti anyaga: a hüvely fél palástja kiterítve, megvilágítás nélkül (a fényt a 3D számolja).
Ugyanaz a szövet, mint a játékbeli gépen (tools/machskin.py, tools/ladder.py). Futtatás a gyökérből: python3 tools/medve_skin.py  ->  medve/img/pancel<1..10>.webp"""
import sys,numpy as np
sys.dont_write_bytecode=True
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0,'tools')
import machskin as m
PPM,L,R=88,m.ZX1-m.ZX0,2.14                       # képpont/m, a hüvely hossza (m), a palást sugara (m)
W,H=round(L*PPM),round(np.pi*R*PPM)
def one(l):
    t=np.full((H,W),.56);s=np.ones((H,W,1));P=m.pats(H,W,PPM/64,31 if l<2 else 12)
    a=np.clip(m.mat(l,np.full((H,W,3),.5),t,P,s,np.ones((H,W))),0,1);a=np.dstack([a,np.ones((H,W))])
    a=m.dusk(a,l)[...,:3]
    Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8')).save(f'medve/img/pancel{l+1}.webp',quality=42,method=6)
if __name__=='__main__':
    with Pool(4) as p:p.map(one,range(10))
