"""A tools/bay/render.py képeiből egyetlen lap: assets/scene/bay.webp. A szín a gépéhez igazodik (matt, sötét, meleg acél; a króm kék tükröződése nélkül).
Futtatás: python3 tools/bay/pack.py – a kiírt sorok a data/bay.js SPR-jébe kerülnek (kézzel ne írd át)."""
import os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..')
# név: eredeti képpont/m, a lapon lévő képpont/m, a kép bal szélének és tetejének helye (a tárgy 0 pontjához, lefelé pozitív)
S={'cyl':(110,76,-.5,-.55),'rod1':(110,76,0,-.45),'rod2':(110,76,0,-.48),'brk':(110,76,-.95,-.72),'bar':(90,70,-4.4,-6.75),'strap':(90,70,-.6,-4.62),
   'trol':(110,64,-1.25,-.6),'hook':(110,64,-.65,-1.8),'rope':(110,64,-.08,-2),'mark':(110,64,-1.5,-.3),'post':(110,64,-.3,-1.34)}
def tone(a):
    c=a[...,:3];L=(c@np.array([.3,.59,.11]))[...,None];bl=np.clip((c[...,2:3]-c[...,:1])*6,0,1);c=c*(1-bl)+(L*np.array([1.04,1.,.95]))*bl   # kék ég a krómon: semleges acél
    L=(c@np.array([.3,.59,.11]))[...,None];c=L+(c-L)*.72;c=np.where(c>.55,.55+.3*np.tanh((c-.55)/.45),c);o=a.copy();o[...,:3]=np.clip(c*.9+.018,0,1);return o
W=640;x=y=h=0;im=[];out=[]
for n,(p,q,ox,oy) in S.items():
    a=np.asarray(Image.open(f'{H}/out/{n}.png').convert('RGBA'),float)/255;a=tone(a);a[...,:3]=np.clip(a[...,:3]*(1.3 if n[:3]=='rod' else 1),0,1);i=Image.fromarray((a*255).round().astype('uint8'));w,g=i.width/p,i.height/p
    # előszorzott kicsinyítés: a szélen nincs sötét perem
    b=np.asarray(i,float)/255;b[...,:3]*=b[...,3:];b=Image.merge('RGBA',[Image.fromarray((b[...,k]*255).round().astype('uint8')) for k in range(4)]).resize((round(w*q),round(g*q)),Image.LANCZOS)
    b=np.asarray(b,float)/255;b=b.copy();b[...,:3]=np.clip(b[...,:3]/np.maximum(b[...,3:],1e-3),0,1);i=Image.fromarray((b*255).round().astype('uint8'))
    if x+i.width+2>W:x=0;y+=h+2;h=0
    im.append((i,x,y));out.append(f"{n}:F([{x},{y},{i.width},{i.height},{ox},{oy},{w:.4g},{g:.4g}])");x+=i.width+2;h=max(h,i.height)
A=Image.new('RGBA',(W,y+h));[A.paste(i,(a,b)) for i,a,b in im];A.save(f'{R}/assets/scene/bay.webp',quality=88,method=6,alpha_quality=95);print(A.size,os.path.getsize(f'{R}/assets/scene/bay.webp'));print(',\n  '.join(out))
