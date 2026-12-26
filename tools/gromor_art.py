"""Gro'Mor képei a tulajdonos festményéből (v7.81): háttér (gb.webp), nyak és a lény EGYETLEN feje mozgatható állkapoccsal (gm.webp).
Futtatás a gyökérből: python3 tools/gromor_art.py <festmény.jpg, 1449×2576> – helyek: data/gromor.js"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
P=Image.open(sys.argv[1]).convert('RGB');OX,OY=380,180
S=P.crop((OX,OY,1300,1460));W,H=S.size;A=np.array(S).astype(float);L=A@[.3,.5,.2]
def poly(p):
    m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon(p,fill=255);return np.array(m)>0
# fej: laza körvonal, a jobb oldalon (a nyak előtt) pontosan
HEAD=[(92,135),(104,138),(125,205),(165,262),(200,285),(204,258),(222,275),(235,285),(262,300),(268,268),(288,262),(298,232),(308,262),(328,300),(362,285),(388,258),(388,300),(420,290),(462,240),(484,195),(496,142),(504,170),(500,225),(486,275),(468,318),(482,325),(500,316),(494,345),(478,362),(520,340),(572,302),(560,335),(530,375),(495,402),(500,420),(570,422),(545,448),(505,478),(490,500),(536,510),(520,535),(490,550),(516,566),(490,590),(465,602),(486,616),(462,632),(438,645),(418,685),(396,740),(380,790),(374,822),(352,848),(300,862),(250,852),(222,825),(212,780),(196,715),(178,675),(150,645),(112,618),(125,612),(105,598),(80,562),(100,560),(62,508),(90,510),(102,490),(70,465),(28,420),(75,418),(95,425),(90,400),(55,360),(20,298),(60,325),(95,345),(82,302),(115,325),(130,322),(105,260),(90,190)]
h=poly(HEAD)
# a laza szélről a háttér lefejtése: világosabb, sima képpontok a körvonalig
def peel(m,thr,n):
    m=m.copy();m0=m.copy()
    for _ in range(n):
        e=m&~(np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1));r=e&(L>thr)
        if not r.any():break
        m&=~r
    # ami befelé túl mélyre ment (a test világos foltja), visszakerül; a csúcsok közti rés marad
    im=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    m=(np.array(im)>0)&m0;op=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)))>0
    return op
Y,X=np.mgrid[0:H,0:W]
thr=np.where(Y<330,25,34)
h0=h;h=peel(h,thr,8);h|=h0&(((X>330)&(Y<480))|((X>130)&(X<470)&(Y>255)&(Y<330))|((Y>640)&(X>185)&(X<425)))
NECK=[(170,250),(185,225),(210,215),(212,165),(240,205),(258,135),(285,170),(330,70),(340,120),(415,45),(400,110),(538,42),(505,90),(640,86),(600,125),(730,150),(690,170),(800,250),(755,250),(840,332),(800,320),(882,440),(850,440),(896,568),(862,560),(890,672),(858,650),(880,772),(850,740),(842,860),(824,914),(815,860),(790,930),(768,988),(765,940),(740,1000),(690,1112),(672,1060),(655,1165),(640,1130),(640,1250),(560,1275),(400,1275),(260,1262),(228,1180),(240,1090),(300,1000),(400,890),(480,810),(540,740),(572,650),(566,560),(540,500),(500,470),(480,300),(300,260)]
n=peel(poly(NECK),np.where(Y<330,24,np.where(Y<600,30,36)),16)|poly([(260,1262),(228,1180),(240,1090),(300,1000),(400,890),(480,810),(540,740),(572,650),(566,560),(540,500),(500,470),(480,300),(700,300),(800,500),(790,800),(700,1000),(640,1130),(640,1250),(560,1275),(400,1275)])

OUT=sys.argv[2]+'/' if len(sys.argv)>2 else 'assets/story/'
def im8(a):return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def grow(m,k):return np.array(im8(m*255.).filter(ImageFilter.MaxFilter(k)))>0
def soft(m,r):return np.array(im8(m*255.).filter(ImageFilter.GaussianBlur(r)))/255.
# sima kitöltés: durvától a finomig
def pull(a,ok):
    if min(a.shape[:2])<4 or ok.all():
        c=a[ok].mean(0) if ok.any() else 0;return np.where(ok[...,None],a,c)
    h2,w2=(a.shape[0]+1)//2,(a.shape[1]+1)//2;p=np.zeros((h2*2,w2*2,3));q=np.zeros((h2*2,w2*2));p[:a.shape[0],:a.shape[1]]=a*ok[...,None];q[:a.shape[0],:a.shape[1]]=ok
    s=q.reshape(h2,2,w2,2).sum((1,3));c=p.reshape(h2,2,w2,2,3).sum((1,3))/np.maximum(s,1)[...,None];f=pull(c,s>0)
    u=np.stack([np.array(Image.fromarray(f[...,k].astype('float32')).resize((w2*2,h2*2),Image.BICUBIC)) for k in range(3)],-1)[:a.shape[0],:a.shape[1]];return np.where(ok[...,None],a,u)
# ---- nyak: a fej helyén sötét tarkó, hogy a mozgó fej mögül semmi ne kandikáljon ki ----
hd=grow(h,9);nk=n|poly([(250,235),(500,235),(575,480),(500,470),(400,400),(300,330)]);neck=A.copy();ok=n&~hd
f=pull(neck,ok);tx=A[90:290,560:700];tx=np.tile(tx,(8,8,1))[:H,:W];f=f*.45+tx*.45;neck=np.where((nk&~ok)[...,None],f,neck)
# alul a láva fénye és a fröccsök elhalványulnak
al=soft(nk,.6)*255*np.clip((1275-Y)/60.,0,1)
neck=im8(np.dstack([neck,al])).crop((150,30,910,1280)).resize((456,750),Image.LANCZOS)
# ---- fej: felső rész és állkapocs (száj, belseje) külön ----
LIP=[(0,0),(W,0),(W,505),(536,500),(490,480),(455,485),(425,500),(392,532),(350,554),(322,545),(298,540),(272,545),(240,553),(205,535),(172,503),(148,488),(105,484),(60,500),(0,500)]
up=h&poly(LIP);lo=h&~poly([(x,y-10 if y>400 else y) for x,y in LIP])
def spr(m):return im8(np.dstack([A,soft(m,.6)*255]))
U=spr(up).crop((14,128,584,568));J=spr(lo).crop((14,470,584,872))
at=Image.new('RGBA',(1032,846));at.paste(U,(0,0));at.paste(J,(0,442));at.paste(neck,(574,0));at.save(OUT+'gm.webp',quality=86,method=6)
# ---- háttér a lény nélkül ----
B=np.array(P).astype(float);FH,FW=B.shape[:2];hole=np.zeros((FH,FW),bool);hole[OY:OY+H,OX:OX+W]=grow(h|n|poly(HEAD)|poly(NECK),21);hole[1180:1390,560:1080]=True;hole[1300:1540,560:960]=True;hole[520:720,860:1030]=True
K=np.array(im8(B@[.3,.5,.2]).filter(ImageFilter.GaussianBlur(2)));hole[250:1290,480:1000]|=grow(K<26,9)[250:1290,480:1000]
YY,XX=np.mgrid[0:FH,0:FW];SEA=1290
# füstös barlang: sima kitöltés, a festmény szemcséjével
r=pull(B[:SEA+30],~hole[:SEA+30]&((B[:SEA+30]@[.3,.5,.2])<120)&((B[:SEA+30]@[.3,.5,.2])>22));g=B[560:700,150:290]-np.array(im8(B[560:700,150:290]).filter(ImageFilter.GaussianBlur(6)));g=np.tile(g,(12,12,1))[:SEA+30,:FW]
a=soft(hole[:SEA+30],5)[...,None];B[:SEA+30]=np.where(hole[:SEA+30,...,None],r+g*.7,B[:SEA+30]*(1-a)+(r+g*.7)*a)
# lávató: a tó saját csíkjaiból, soronként eltolva
sr=B[1385:1465,290:530].copy();L2=np.zeros((FH-SEA,FW,3))
for y in range(FH-SEA):
    v=y%160;v=v if v<80 else 159-v;L2[y]=np.tile(np.concatenate([sr[v],sr[v][::-1]]),(6,1))[(y//9*131)%480:][:FW]
m=hole[SEA:].astype(float);m=soft(m,9)[...,None];B[SEA:]=B[SEA:]*(1-m)+L2*m
im8(B).resize((782,1390),Image.LANCZOS).save(OUT+'gb.webp',quality=80,method=6)
# ---- ugyanez a fej kicsiben, tónusokkal a Föld-metszethez (render/film/wyrm.js): 27×36 képpont, jelenként egy tónus (0 üres … 9 legvilágosabb) ----
hf=Image.new('RGBA',(570,744));hf.paste(J,(0,342),J);hf.paste(U,(0,0),U);q=np.array(hf.resize((27,36),Image.LANCZOS)).astype(float);l=q[...,:3]@[.4,.45,.15];v=np.clip(2+(l/255)**.62*8.6,1,9).astype(int);v[q[...,3]<110]=0
print('HEAD:',"'"+'\\\n'.join(''.join(map(str,x)) for x in v)+"'")
