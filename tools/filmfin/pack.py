"""Zárófilm (v8.00): a képlapok összerakása – a színpad Linával (fs), a két kezelő és a pikkely (fd), Max mozdulatai és a hangár falának kis képei (fx).
Futtatás: lásd tools/filmfin/base.py; a „max” kapcsolóval csak az fx készül. A kiírt helyek a data/filmfin.js AT listájába kerülnek."""
import sys,os,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
import max as M
S=sys.argv[1].rstrip('/')+'/';OUT='assets/story/fin/'
# ---- Lina: képpontosítás, színpadi fény; a színpadkép ----
a=np.array(Image.open(S+'lina4.png').convert('RGBA')).astype(float);a[...,:3]*=np.array([.97,.87,.78])*.95;a[...,:3]*=a[...,3:]/255
b=a.reshape(330,4,300,4,4).mean((1,3));al=b[...,3];c=b[...,:3]/np.maximum(al,1)[...,None]*255
LN=Image.fromarray(np.dstack([np.clip(c,0,255),np.where(al>118,255,0)]).astype(np.uint8))
if 'max' not in sys.argv:
  st=Image.open(S+'stage.png').convert('RGBA');st.alpha_composite(LN,(670,410));st.convert('RGB').save(OUT+'fs.webp',quality=74,method=6)
def sheet(o,name,w,q):# polcos elrendezés; o: név → (kép, eltolás x, y)
    x=y=h=0;P={}
    for n,(i,_,_) in sorted(o.items(),key=lambda e:-e[1][0].height):
        if x+i.width>w:x=0;y+=h+2;h=0
        P[n]=(x,y);x+=i.width+2;h=max(h,i.height)
    t=Image.new('RGBA',(w,y+h),(0,0,0,0))
    for n,(i,_,_) in o.items():t.paste(i,P[n])
    t.save(OUT+name+'.webp',quality=q,alpha_quality=100,method=6)
    print('  '+', '.join(f"{n}:['{name}',{P[n][0]},{P[n][1]},{i.width},{i.height},{dx},{dy}]" for n,(i,dx,dy) in o.items())+',');print(name,t.size,os.path.getsize(OUT+name+'.webp'))
def crop(i,dx=0,dy=0):b=i.getbbox();return i.crop(b),b[0]+dx,b[1]+dy
old=S+'fd0.webp'
if not os.path.exists(old):Image.open(OUT+'fd.webp').save(old,lossless=True)
f1=Image.open(old).convert('RGBA').crop((0,0,154,288))
if 'max' not in sys.argv:sheet({'f1':(f1,0,0),'ln':crop(LN,-166,-322),'sc':(Image.open(S+'scale_hi.png').convert('RGBA'),0,0)},'fd',560,86)
o={}
rd=Image.new('RGBA',(M.W,M.H),(0,0,0,0));rd.alpha_composite(M.R,(M.PAD,0));si=Image.new('RGBA',(M.W,M.H),(0,0,0,0));si.alpha_composite(M.S,(M.PAD-4,2))
o['rd'],o['xb'],o['si']=crop(rd),crop(M.base),crop(si)
for k,f in enumerate(M.FR):o['o%d'%k]=crop(M.frame(*f))
o['bk']=crop(M.frame('k'))# a letett könyv
# a fal képei: a négy tervlap és az oklevél lemeze kicsiben
for n in(1,2,3,4):
    i=Image.open(f'assets/sheets/s{n}.webp').convert('RGBA');w=300 if n in(1,3) else 250;o['bp%d'%n]=(i.resize((w,round(i.height*w/i.width)),Image.LANCZOS),0,0)
i=Image.open('assets/cert/lit.webp').convert('RGBA');o['ct']=(i.resize((170,round(i.height*170/i.width)),Image.LANCZOS),0,0)
sheet(o,'fx',1200,84)
