"""A life.py képeiből a játék WebP-képei: tónus és sötét kontúr (pack.py), izzó felületek színe, szerszámok egy lapon.
Futtatás (a man.py és a life.py után): python3 tools/depot2/life_pack.py  ->  assets/depot2/life.webp (minden kis kép egy lapon), ft.webp.
A helyeket beírja a data/depotyard.js SHEET sorába; a szerszámlapét kiírja (TOOL)."""
import os,re,sys
from PIL import Image,ImageChops
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);O=os.path.join(H,'out','');A=os.path.join(H,'..','..','assets','depot2','')
from pack import tone,line
os.chdir(os.path.join(H,'..','..'))
N='hammer ram pit spray mast arm stage plat hoist heap bask0 bask1 funnel chute hatch lid scart sack plf plu plo bil chess seat lunch wash cat bird0 bird1 bird2'.split()
def hot(im,lo=(255,120,22),hi=(255,226,140)):      # az izzó felület fehér helyett narancs–sárga
    p=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=p[x,y]
            if a and r>225 and g>150 and b>110:
                u=y/im.height;p[x,y]=tuple(int(h+(l-h)*u) for h,l in zip(hi,lo))+(a,)
    return im
B={}
def enc(im,n):B[n]=im
for n in N:
    im=Image.open(O+n+'.png').convert('RGBA')
    if n in('hatch','bil','pit'):im=hot(im)
    if n=='plo':enc(line(tone(im,.66,.72,1.2),3),n);continue    # kopott lemez: sötét rozsda, ne tűnjön izzónak
    enc(line(tone(im,.95 if n in('hatch','bil','cat','wash') else .84,1.05,1.12),3),n)
T='grind torch shovel rod pole lever oil'.split();im=[line(tone(Image.open(O+'t_%s.png'%t).convert('RGBA'),.84,1.05,1.12)) for t in T]
W=max(i.width for i in im);Y=0;S=Image.new('RGBA',(W,sum(i.height+2 for i in im)),(0,0,0,0));out=[]
for t,i in zip(T,im):S.paste(i,(0,Y));out.append('%s:F([%d,%d,%d])'%(t,Y,i.width,i.height));Y+=i.height+2
enc(S,'tools');print(','.join(out));P=Image.open('assets/gfx/base_parts.png').convert('RGBA').crop((2,869,46,977));enc(P,'hook');enc(Image.open(O+'man.png').convert('RGBA'),'man')
# a forduló targonca lapja: felső sor üres, alsó sor tele kokszkosárral
if os.path.exists(O+'ft1_12.png'):
    F=Image.new('RGBA',(13*308,424),(0,0,0,0));[F.paste(line(tone(Image.open(O+'ft%d_%02d.png'%(n,k)).convert('RGBA'),.82,1.04,1.12)),(k*308,n*212)) for n in(0,1) for k in range(13)];F.save(A+'ft.webp','WEBP',quality=84,method=6)
# polcos elrendezés: magasság szerint sorban, 2 képpont hézaggal
W,x,y,h,R=1180,0,0,0,{}
for n in sorted(B,key=lambda n:-B[n].height):
    w,q=B[n].size
    if x+w>W:x=0;y+=h+2;h=0
    R[n]=(x,y,w,q);x+=w+2;h=max(h,q)
G=Image.new('RGBA',(W,y+h),(0,0,0,0))
for n in B:G.paste(B[n],R[n][:2])
G.save(A+'life.webp','WEBP',quality=84,method=6)
D='data/depotyard.js';s=open(D,encoding='utf8').read();t=' SHEET:F({'+','.join('%s:F([%d,%d,%d,%d])'%((n,)+R[n]) for n in sorted(R))+'}),'
s,k=re.subn(r'^ SHEET:F\(\{.*\}\),$',lambda m:t,s,flags=re.M);assert k==1;open(D,'w',encoding='utf8').write(s)
print('%d kép, %dx%d, %.0f KB'%(len(B),W,y+h,os.path.getsize(A+'life.webp')/1024))
