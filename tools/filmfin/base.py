"""Zárófilm (v8.00): Max széken, a kivágott pikkely, az üres színpad és Lina törzse a régi díjátadó-képből (tools/film_duo.py fs.webp kimenete).
Futtatás a gyökérből, ebben a sorrendben, ugyanazzal a munkamappával:
  python3 tools/filmfin/base.py <mappa> ; node tools/filmfin/lina.js <mappa> ; python3 tools/filmfin/pack.py <mappa>"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1].rstrip('/')+'/';R='assets/'
rng=np.random.default_rng(3);INK=(24,13,8,255)
fa=Image.open(R+'story/fa.webp').convert('RGBA')
def cut(im,polys,k=3):
    m=Image.new('L',im.size,255);d=ImageDraw.Draw(m)
    for p in polys:d.polygon([(x/k,y/k) for x,y in p],fill=0)
    a=np.array(im);a[np.array(m)==0]=0;return Image.fromarray(a)
# ---- szék: ugyanaz a fa, mint a láda; k: képpont/egység ----
WD=[(118,78,40),(146,98,52),(92,58,30),(62,38,20)]
def beam(d,p,c,hi=None):
    d.polygon(p,fill=INK);cx=sum(x for x,_ in p)/len(p);cy=sum(y for _,y in p)/len(p)
    q=[(x+(1.4 if x<cx else -1.4),y+(1.4 if y<cy else -1.4)) for x,y in p];d.polygon(q,fill=c+(255,))
    if hi:d.line([q[0],q[1]],fill=hi+(255,),width=1)
def chair(w,h,seat,fl,x0,x1,top):
    """seat: ülőlap y; fl: padló y; x0: támla, x1: az ülőlap eleje"""
    t=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(t)
    # hátsó, távolabbi lábak és támla
    beam(d,[(x0+26,seat),(x0+33,seat),(x0+31,fl-12),(x0+25,fl-12)],WD[3]);beam(d,[(x1-9,seat),(x1-2,seat),(x1-1,fl-12),(x1-7,fl-12)],WD[3])
    beam(d,[(x0-4,top-7),(x0+3,top-9),(x0+27,seat),(x0+19,seat)],WD[2])
    for j,f in enumerate((.08,.34,.6)):
        y=top+(seat-top)*f;q=f*16;beam(d,[(x0-13+q,y+3),(x0+3+q,y-4),(x0+4+q,y+8),(x0-12+q,y+16)],WD[1 if j==0 else 0],(178,124,70))
    beam(d,[(x0-16,top),(x0-8,top-2),(x0+8,seat+4),(x0+4,fl),(x0-4,fl),(x0-1,seat+4)],WD[0],(178,124,70))
    beam(d,[(x0-2,seat+30),(x0+30,seat+22),(x0+30,seat+27),(x0-2,seat+36)],WD[2])
    # ülőlap
    beam(d,[(x0-3,seat),(x0+24,seat-9),(x1+6,seat-9),(x1-12,seat+1)],WD[1]);beam(d,[(x0-3,seat),(x1-12,seat),(x1-12,seat+9),(x0-3,seat+9)],WD[0],(178,124,70));beam(d,[(x1-13,seat),(x1+6,seat-9),(x1+6,seat-1),(x1-13,seat+9)],WD[2])
    beam(d,[(x1-22,seat+8),(x1-13,seat+8),(x1-13,fl),(x1-20,fl)],WD[0],(178,124,70));beam(d,[(x0+2,seat+34),(x1-20,seat+34),(x1-20,seat+40),(x0+2,seat+40)],WD[2]);return t
m1=fa.crop((0,422,282,817));M=cut(m1,[[(0,728),(152,735),(165,768),(200,795),(300,812),(318,830),(322,968),(328,1022),(338,1042),(338,1185),(0,1185)],[(462,786),(556,796),(560,935),(568,985),(578,1002),(578,1112),(515,1112),(500,1078),(468,1030),(470,970)]])
def onchair(M,pad,seat,fl,x0,x1,top):
    t=Image.new('RGBA',(M.width+pad,M.height+4),(0,0,0,0));t.alpha_composite(chair(t.width,t.height,seat,fl,x0,x1,top));t.alpha_composite(M,(pad,0));return t
A1=onchair(M,24,270,366,40,196,146);A1.save(S+'read.png')
m3=fa.crop((284,422,510,758)) # a kezek a térden, a könyv már nincs nála
o=lambda L:[(x-870,y-150) for x,y in L]
M3=cut(m3,[o([(870,780),(990,780),(1000,800),(1040,825),(1150,840),(1160,985),(1168,1020),(1172,1160),(870,1160)]),o([(1276,850),(1358,850),(1362,945),(1356,990),(1366,1095),(1310,1095),(1272,1030),(1276,960)])])
q=np.array(M3);yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]];bad=(xx>176)&(yy>182)&(yy<202)&(q[...,2].astype(int)<q[...,0]-8)&(xx-176>(202-yy)*.0);q[bad&(q[...,0]>40)]=0
for y in range(192,q.shape[0]-70):
    w=np.where(q[y,:,3]>0)[0]
    if len(w)and w[-1]>190:q[y,w[-1]-1:w[-1]+1]=INK
M3=Image.fromarray(q)
M3=M3.resize((round(226*1.17),round(336*1.17)),Image.NEAREST);A3=onchair(M3,30,268,366,44,196,146);A3.save(S+'sit.png')
# ---- a pikkely: törésvonalai világítanak ----
p=np.array(Image.open(R+'relics/pikkely.webp').convert('RGB')).astype(float);k=5.9;ox,oy=360-20*k,255-30.5*k
SV=[(0,0),(20,-7),(40,0),(37,19),(39,34),(35,51),(20,68),(5,52),(1,36),(3,18)]
l=p.max(2);m=Image.new('L',(720,510),0);ImageDraw.Draw(m).polygon([(ox+x*k,oy+y*k) for x,y in SV],fill=255);m=m.filter(ImageFilter.MaxFilter(13));mm=np.array(m)>0

for y in range(510):
    w=np.where(mm[y]&(l[y]>95))[0];mm[y]=False
    if len(w)>1:mm[y,w[0]:w[-1]+1]=True
mi=Image.fromarray((mm*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7));al=np.array(mi)
a=np.dstack([np.clip(p*1.25+[6,16,16],0,255),al]).astype(np.uint8);b=mi.getbbox();sc=Image.fromarray(a).crop(b);print('pikkely',sc.size)
def outline(im,c=INK,n=1):
    a=np.array(im);o=a[...,3]>120;g=np.zeros((o.shape[0]+2*n,o.shape[1]+2*n,4),np.uint8);g[n:-n,n:-n]=a*(o[...,None]);q=np.pad(o,n);e=q.copy()
    for _ in range(n):e=e|np.roll(e,1,0)|np.roll(e,-1,0)|np.roll(e,1,1)|np.roll(e,-1,1)
    g[e&~q]=c;g[q,3]=255;return Image.fromarray(g)
def pix(im,w,q):
    s=im.resize((round(w/q),round(im.height*w/im.width/q)),Image.BOX);return outline(s).resize(((s.width+2)*q,(s.height+2)*q),Image.NEAREST)
sc.save(S+'scale_hi.png');pix(sc,sc.width,2).save(S+'scale.png')
# ---- üres színpad Lina helyén ----
fs=np.array(Image.open(R+'story/fin/fs.webp').convert('RGB')).astype(float);C=fs.copy();X0,X1=704,932
C[336:414,868:X1]=fs[336:414,1416-np.arange(868,X1)];C[396:414,868:X1]=C[378:396,868:X1]
cur=np.median(fs[417:436],0);cur[868:X1]=cur[804:804+X1-868]
for y in range(414,553):C[y,X0:X1]=cur[X0:X1]*(1-.1*(y-414)/139)
for y in range(553,737):
    r=fs[y];g=r[936:985];C[y,X0:X1]=np.median(g,0)*(1+.05*(rng.random((X1-X0)//3+1).repeat(3)[:X1-X0,None]-.5))
C[728:737,X0:X1]=fs[728:737,X0:X1] if 0 else C[728:737,X0:X1]
C[406:418,864:X1]=fs[406:418,936+np.arange(X1-864)%18]
stage=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).convert('RGBA')
s=Image.new('RGBA',stage.size,(0,0,0,0));ImageDraw.Draw(s).ellipse([836-84,702,836+84,732],fill=(30,4,4,150));stage.alpha_composite(s);stage.convert('RGB').save(S+'stage.png')
# ---- Lina: törzs és láb a színpadképről, karok újrarajzolva; a pikkely előtte, két kézzel ----
f=Image.fromarray(np.clip(fs,0,255).astype(np.uint8)).convert('RGBA').crop((700,430,940,735))
# maszk a különbségből, kézzel szűkítve (nincs felemelt kar, nincs oklevél)
df=np.abs(fs-C)[430:735,700:940].max(2)>13;pm=Image.new('L',f.size,0);d=ImageDraw.Draw(pm);z=lambda L:[((x/3+480-700),(y/3+320-430)) for x,y in L]
d.polygon(z([(895,440),(960,365),(1080,360),(1155,410),(1150,540),(1120,585),(1165,610),(1172,820),(1172,1130),(1228,1175),(1228,1212),(1080,1212),(1075,1130),(1060,980),(1020,1130),(1030,1235),(915,1235),(915,1140),(945,900),(945,640),(900,560)]),fill=255)
ma=(np.array(pm)>0);mf=Image.fromarray(((ma&df)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5));a=np.array(f);a[...,3]=np.where(ma,np.array(mf),0);a[...,3]=np.where(ma&(np.arange(305)[:,None]>150)&(np.arange(305)[:,None]<205),255,a[...,3]);L0=Image.fromarray(a);L0.save(S+'lina0.png')
# Lina törzse a régi fej nélkül: ehhez rajzolja a tools/filmfin/lina.js az új fejet és a két kart
a=np.array(L0);a[:135]=0;t=Image.new('RGBA',(300,330),(0,0,0,0));t.alpha_composite(Image.fromarray(a),(30,20));t.save(S+'body.png')
