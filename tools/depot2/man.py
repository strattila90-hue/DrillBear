"""A Depó emberei: mozgatható figura a festett munkásból (tools/depot2/worker.webp), részekre vágva (v8.14).
Futtatás a gyökérből: python3 tools/depot2/man.py [próbakép.png]  ->  tools/depot2/out/man.png (atlasz; a játék lapjára a life_pack.py teszi), a helyek a data/depotyard.js MAN sorában (a program kiírja).
Sorok: 0 fehér sisakos szerelő, 1 barna sisakos kezelő, 2 ezüstkabátos kohász, 3 kék ruhás munkás. Az utolsó oszlop a hegesztőpajzsos fej."""
import os,sys,colorsys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');K=2;SS=4
W=Image.open(os.path.join(R,'tools/depot2/worker.webp')).convert('RGBA')
# részek: név, körvonal (a forráskép képpontjaiban), forgáspont, a rész másik csuklója
P={
 'torso':([(12,24),(17,21),(27,21),(32,25),(35,31),(35.5,41),(34,57),(33,62),(24,64),(12,64),(9.5,60),(11,50),(12.5,40)],(21,58),(21,26)),
 'arm':([(12,24.5),(8,27),(4,34),(1.2,41),(1.2,46.6),(5,48),(9.6,47.4),(12.8,40),(14.4,32),(14.2,26)],(9.6,30.5),(5.6,45.5)),
 'fore':([(1.4,45.2),(9.4,45.2),(9.6,53),(9.8,60),(11.6,66),(9.5,70),(5,69),(2,62),(1,55)],(5.4,47),(6.6,62.5)),
 'thigh':([(22.4,56),(34.6,56),(35.2,70),(34.8,86.5),(31,89.6),(25,89.4),(21.6,86.5),(22.4,72)],(28.6,60),(28.9,86)),
 'shin':([(23.6,84),(34.4,84),(33.6,92),(35,97),(41.4,99),(41.4,105),(24,104.4),(23.2,95)],(28.9,86),(28.6,103.6)),
 'legs':([(9,56),(34.6,56),(35.6,70),(35.4,88),(33.6,92),(35,97),(41.4,99),(41.4,105),(23,105),(23,72),(21,70),(19.4,90),(17,96),(17,108),(5.6,108),(5.6,84),(8,68)],(21,58),(21,107)),
 'head':([(9,0),(36,0),(36,10),(34,14),(30.4,15),(29,22),(26.5,24.8),(18,23.4),(15.4,18),(14,14.6),(9,14)],(22,23.4),(22,0)),
}
def hsv(a):
    f=a[...,:3].astype(float)/255;mx=f.max(-1);mn=f.min(-1);d=mx-mn;h=np.zeros_like(mx);m=d>1e-6;r,g,b=f[...,0],f[...,1],f[...,2]
    i=m&(mx==r);h[i]=((g-b)[i]/d[i])%6;i=m&(mx==g)&(mx!=r);h[i]=(b-r)[i]/d[i]+2;i=m&(mx==b)&(mx!=r)&(mx!=g);h[i]=(r-g)[i]/d[i]+4
    return h/6,np.where(mx>0,d/np.maximum(mx,1e-6),0),mx
def skin(k):
    a=np.array(W);H,S,V=hsv(a);L=V;yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];al=a[...,3]>0
    face=(yy>=12)&(yy<25)&(H<.12)&(S>.3)&(V>.5)
    # a lámpa fényudvara a géptől független: a figura csak a sisakot kapja
    halo=(yy<24)&(xx>31.5)&(a[...,3]<150);a[halo,3]=0
    if k!=1:
        m=al&(yy<15)&(S>.28)&(H<.14)&~((yy>=13)&(xx>15)&(xx<30)&face);v=np.clip(V**.72*255*.98+18,0,246);a[m,:3]=np.stack([v,v*.985,v*.95],-1)[m].astype('uint8')
    if k==2:                                     # ezüstkabát: a ruha hővisszaverő fém színű
        m=al&(yy>22)&~((yy>45)&(yy<54)&(S>.35)&(V>.6));v=np.clip((V*1.28+.12)*235,0,250);a[m,:3]=np.stack([v*.93,v*.98,v*1.02],-1)[m].clip(0,255).astype('uint8')
    if k==3:                                     # kék munkaruha, világos ing
        m=al&(yy>33)&(yy<92)&(xx>8)&(xx<36)&~((xx<12)&(yy<70));v=V*255;a[m,:3]=np.stack([v*.62,v*.83,v*1.16],-1)[m].clip(0,255).astype('uint8')
    return Image.fromarray(a)
def cut(im,pts):
    k=K*SS;m=Image.new('L',(im.width*k,im.height*k),0);ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in pts],fill=255)
    u=im.resize((im.width*K,im.height*K),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,110,1));m=m.resize(u.size,Image.LANCZOS)
    o=Image.new('RGBA',u.size,(0,0,0,0));o.paste(u,(0,0));o.putalpha(Image.fromarray(np.minimum(np.array(u.getchannel('A')),np.array(m))))
    # sötét körvonal a vágás mentén is, mint a festett képeken
    al=o.getchannel('A');e=al.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6));q=Image.new('RGBA',o.size,(24,15,10,0));q.putalpha(e);q.alpha_composite(o);return q
def mask(h):                                     # hegesztőpajzs a fejen
    q=h.copy();s=4;L=Image.new('RGBA',(h.width*s,h.height*s),(0,0,0,0));d=ImageDraw.Draw(L);f=lambda P:[(x*K*s,y*K*s) for x,y in P]
    d.polygon(f([(17,9.5),(32.5,10),(33.5,17),(30.5,25.5),(23,26),(17.5,19)]),fill=(20,14,10,255));d.polygon(f([(17.8,10.3),(31.8,10.8),(32.7,16.8),(29.9,24.7),(23.4,25.2),(18.3,18.7)]),fill=(70,74,80,255));d.polygon(f([(18.6,10.8),(24,11),(24.6,24.4),(23.6,24.6),(19,18.4)]),fill=(100,105,112,255))
    d.rectangle([*f([(24.2,13.2)])[0],*f([(31.6,17.4)])[0]],fill=(16,14,14,255));d.rectangle([*f([(24.8,13.8)])[0],*f([(31,16.8)])[0]],fill=(26,64,60,255));d.line(f([(25.4,16.2),(28,14.1)]),fill=(120,200,190,255),width=4)
    q.alpha_composite(L.resize(h.size,Image.LANCZOS));return q
ORD=['torso','arm','fore','thigh','shin','legs','head','mask'];B={};X=0;PAD=2;cells=[]
rows=[]
for k in range(4):
    s=skin(k);r={}
    for n in ORD:r[n]=mask(cut(s,P['head'][0])) if n=='mask' else cut(s,P[n][0])
    rows.append(r)
for n in ORD:
    b=None
    for r in rows:
        q=r[n].getbbox();b=q if b is None else (min(b[0],q[0]),min(b[1],q[1]),max(b[2],q[2]),max(b[3],q[3]))
    B[n]=(b,X);X+=b[2]-b[0]+PAD
HH=max(b[3]-b[1] for b,_ in B.values())+PAD
A=Image.new('RGBA',(X,HH*4),(0,0,0,0))
for k,r in enumerate(rows):
    for n in ORD:b,x=B[n];A.paste(r[n].crop(b),(x,k*HH))
os.makedirs(os.path.join(R,'tools/depot2/out'),exist_ok=True);A.save(os.path.join(R,'tools/depot2/out/man.png'))
print('H:%d,'%HH);out=[]
for n in ORD:
    b,x=B[n];p=P['head' if n=='mask' else n];f=lambda v:round(v,2)
    out.append("%s:F([%d,%d,%d,%s,%s,%s,%s])"%(n,x,b[2]-b[0],b[3]-b[1],f(p[1][0]*K-b[0]),f(p[1][1]*K-b[1]),f(p[2][0]*K-b[0]),f(p[2][1]*K-b[1])))
print(',\n'.join(out));print(A.size)
if len(sys.argv)>1:q=Image.new('RGBA',A.size,(110,115,120,255));q.alpha_composite(A);q.resize((A.width*2,A.height*2)).save(sys.argv[1])
