"""Max és Lina a zárófilmben (v7.84): a díjátadó színpada a két kezelővel (fs), a kiszálló alakok elölről és hátulról, meg a kristály (fd).
Futtatás a gyökérből, a tools/film_fin.py, ep_crew.py és ep_paint.py után: python3 tools/film_duo.py <díjátadó.jpg> (2576×1449). Helyek: data/filmfin.js DU"""
import sys,re,numpy as np,cv2
from PIL import Image,ImageDraw
S=.55;OUT='assets/story/fin/';rng=np.random.RandomState(5)
A=cv2.cvtColor(cv2.imread(sys.argv[1]),cv2.COLOR_BGR2RGB);H0,W0=A.shape[:2]
src=open('data/scenes.js').read();SH={k:Image.open(f'assets/story/ep/{k}.webp').convert('RGBA') for k in('ep','kt')}
def spr(n):
    m=re.search(r"\b"+n+r":\['(\w+)',([\d,]+)\]",src);a=[int(v) for v in m[2].split(',')];return SH[m[1]].crop((a[0],a[1],a[0]+a[2],a[1]+a[3]))
def rs(a):return cv2.resize(a,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)
def poly(p,h=H0,w=W0):m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255);return m
def pixel(im,q):# durvább képpontháló, éles széllel
    a=np.array(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;h,w=a.shape[0]//q*q,a.shape[1]//q*q;b=cv2.resize(a[:h,:w],(w//q,h//q),interpolation=cv2.INTER_AREA);al=b[...,3:];c=np.clip(b[...,:3]/np.maximum(al,1)*255,0,255);o=np.dstack([c,np.where(al[...,0]>120,255,0)]).astype(np.uint8);return Image.fromarray(np.kron(o,np.ones((q,q,1),np.uint8)))
def light(im,k,rim=0):# színpadi, esti fény: meleg szorzó, fölül világos perem
    a=np.array(im).astype(float);a[...,:3]*=k
    if rim:
        o=a[...,3]>0;e=o&~np.roll(o,rim,0);a[e,:3]=a[e,:3]*.45+np.array([255,170,90])*.55
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def scale(im,k,f=Image.LANCZOS):
    a=np.array(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;w,h=round(im.width*k),round(im.height*k);b=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_NEAREST);b[...,:3]=b[...,:3]/np.maximum(b[...,3:],1)*255;return Image.fromarray(np.clip(b,0,255).astype(np.uint8))
# ---- fejek: ugyanaz a két arc, mint az átvezetőkben; a nyak alsó éle a gallér mögé kerül ----
def head(n,pts):
    im=spr(n);m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(pts,fill=255);a=np.array(im);a[np.array(m)==0]=0;return Image.fromarray(a)
HM=head('max',[(0,0),(226,0),(226,88),(112,92),(104,108),(92,100),(84,84),(0,84)]);HL=head('l1',[(0,0),(226,0),(226,88),(122,90),(112,108),(100,98),(80,92),(56,106),(30,100),(0,60)])
def recolor(im,cut,xr=1e9,bib=None):# Lina ruhája: krémszínű ing a deréknál (cut) feljebb, világosabb overall; xr-től jobbra (oklevél) nem nyúl hozzá
    a=np.array(im).astype(float);med=cv2.medianBlur(np.clip(a[...,:3],0,255).astype(np.uint8),5).astype(float);r,g,b=[med[...,i] for i in range(3)];R,Gg,Bb=a[...,0],a[...,1],a[...,2];l=(a[...,:3]@[.3,.59,.11])[...,None];yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    skin=(R>120)&(R-Bb>45)&(R-Gg>30);red=(R>85)&(R>Gg*1.8)&(R>Bb*1.8);gold=(R>150)&(Gg>95)&(Bb<110);fr=~skin&~red&~gold&(xx<xr);sh=(g>=b+7)&(yy<cut)&fr&(l[...,0]>20)
    if bib:sh&=~((xx>=bib[0])&(xx<=bib[2])&(yy>=bib[1]))
    ov=~sh&fr&(l[...,0]>26)&(yy<a.shape[0]*.9)
    c=a.copy();c[sh,:3]=(l*[2.0,1.78,1.42])[sh];c[ov,:3]=(l*[1.36,1.46,1.52])[ov];c[...,:3]=np.where(sh[...,None],np.minimum(c[...,:3],[226,202,164]),c[...,:3]);return Image.fromarray(np.clip(c,0,255).astype(np.uint8))
# ---- színpad: az eredeti négy alak helyén függöny és szőnyeg ----
B=rs(A).astype(float);h,w=B.shape[:2];C=B.copy();yy,xx=np.mgrid[0:h,0:w]
X0,X1,T,FL=346,1086,416,554
ref=np.median(B[2:22,:],0);ref[682:734]=ref[[640+(i%40) for i in range(52)]];ref[424:438]=ref[438];ref[980:994]=ref[979]
gapx=np.r_[536:552,720:758,870:884,938:946] # itt látszik az eredeti függöny a fejek között
k=np.median(B[425:470][:,gapx].reshape(-1,3),0)/np.maximum(np.median(ref[434:984],0),1)
for y in range(345,FL):
    v=1.-.16*max(0,y-T)/(FL-T)
    if y>=T:C[y,430:988]=np.clip(ref[430:988]*k*v,0,255)
    for a,b in((X0,430),(988,X1)):C[y,a:b]=np.median(B[334:352,a:b],0)*v
for a,b,d in((430,450,30),(546,612,-62),(966,986,30)): # a vászon alja az öklök és a sisaklámpák helyén
    C[396:T,a:b]=B[396:T,a+d:b+d] if d<0 else np.concatenate([B[374:391,a:b],B[411:414,470:470+b-a]])[:T-396]
last=None
for y in range(FL,735):
    row=B[y];good=(row[:,0]>78)&(row[:,0]>row[:,1]*2.6)&(row[:,0]<190);g=np.where(good[X0+10:X1-10])[0]+X0+10;q=last*.985 if len(g)<30 else np.median(row[g],0);last=q
    n=1+.05*(rng.rand(w//3+1)-.5).repeat(3)[:w];z=np.clip(q[None]*n[:,None],0,255);xs=np.arange(w);f=np.clip(np.minimum(xs-330,1100-xs)/46.,0,1)
    if y>=700:f*=(row[:,0]>38)|((row.sum(1)<90)&np.isin(xs,np.r_[362:505,582:695,752:888,925:1070])&(y<735))
    C[y]=B[y]*(1-f[:,None])+z*f[:,None]
# ---- törzs a festményből ----
PB=[(1004,770),(1012,742),(1026,727),(1062,727),(1073,748),(1073,780),(1064,796),(1064,815),(1072,832),(1072,850),(1088,858),(1092,878),(1130,906),(1150,916),(1205,914),(1224,908),(1246,922),(1284,948),(1292,950),(1292,934),(1308,921),(1340,921),(1356,940),(1364,954),(1392,958),(1387,1158),(1242,1158),(1243,1200),(1258,1215),(1260,1330),(1190,1328),(1190,1240),(1160,1150),(1162,1318),(1060,1318),(1060,1290),(1090,1272),(1090,1060),(1100,1000),(1050,935),(1022,892),(1020,800)]
def body(P,flood=True):
    I=A.copy();
    for x,y,c in((1072,772,0),(1222,1018,0),(1289,1052,0),(1165,1166,0),(1234,846,0)):I[y-9:y+15,x-9:x+14]=np.median(I[y-14:y-9,x-9:x+14].reshape(-1,3),0) if (x,y)!=(1289,1052) else I[y+22:y+46,x-9:x+14]
    m=poly(P);a=I.astype(int);red=(a[...,0]>40)&(a[...,0]>a[...,1]*2.05)&(a[...,0]>a[...,2]*2.2);f=np.where((m==0)|red,0,255).astype(np.uint8)
    n,l=cv2.connectedComponents((f==0).astype(np.uint8),connectivity=4);bg=l==l[P[0][1]-90,P[0][0]-90];m[bg]=0
    ys,xs=np.where(m>0);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);q=np.dstack([I,m])[b[1]:b[3],b[0]:b[2]].astype(np.float32);q[...,:3]*=q[...,3:]/255;o=cv2.resize(q,None,fx=S,fy=S,interpolation=cv2.INTER_AREA);o[...,:3]=o[...,:3]/np.maximum(o[...,3:],1)*255;return Image.fromarray(np.clip(o,0,255).astype(np.uint8)),(b[0]*S,b[1]*S)
BM,(bx,by)=body(PB)
NK=(1168*S-bx,934*S-by) # a nyak helye a törzsön
def person(bd,hd,k,anchor,flip,tint,q=2):
    """törzs + fej; anchor: a nyak a fej képén; a nyak a gallér mögött tűnik el"""
    t=Image.new('RGBA',(bd.width+80,bd.height+80),(0,0,0,0));hh=pixel(scale(hd,k),q);hh=light(hh,tint,2)
    if flip:hh=hh.transpose(Image.FLIP_LEFT_RIGHT);ax=hh.width-anchor[0]*k
    else:ax=anchor[0]*k
    t.alpha_composite(bd,(40,60));x,y=round(40+NK[0]-ax),round(60+NK[1]-anchor[1]*k);t.alpha_composite(hh,(x,y));return t
KH=.87;TS=np.array([.98,.80,.62])
MX=person(BM,HM,KH,(104,98),True,TS);LB=recolor(BM,(1090-727)*S,1238*S-bx);LX=person(LB,HL,KH,(114,97),True,TS).transpose(Image.FLIP_LEFT_RIGHT)
stage=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).convert('RGBA')
def shadow(cx,y,rx):
    s=Image.new('RGBA',stage.size,(0,0,0,0));ImageDraw.Draw(s).ellipse([cx-rx,y-16,cx+rx,y+14],fill=(30,4,4,150));stage.alpha_composite(s)
DX=-62;fy=round(by)-60;mx=round(bx)-40+DX;lx=round(2*708-(mx+LX.width))+4;kl=.96;LY=LX.resize((round(LX.width*kl),round(LX.height*kl)),Image.NEAREST);ly=fy+LX.height-LY.height
shadow(1165*S+DX,718,84);shadow(2*708-(1165*S+DX)+4,718,84);CR=spr('cr');cr=pixel(light(scale(CR,.5),1.25),2)
hand=(lx+LY.width-(40+(1040*S-bx))*kl,ly+(60+(757*S-by))*kl) # a felemelt ököl
stage.alpha_composite(cr,(round(hand[0]-cr.width/2),round(hand[1]-cr.height+16)));stage.alpha_composite(MX,(mx,fy));stage.alpha_composite(LY,(lx,ly))
stage.convert('RGB').save(OUT+'fs.webp',quality=74,method=6)
# ---- a rét alakjai: érem és oklevél nélkül (a film_fin.py w1 törzse), hátulról a létrához ----
fg=Image.open(OUT+'fg.webp').convert('RGBA');W1=fg.crop((135,887,192,1016))
def front(hd,k,anchor,cream):
    b=np.array(W1);yy2,xx2=np.mgrid[0:b.shape[0],0:b.shape[1]];b[(yy2<43)&(xx2>20)]=0;c=b.astype(int);rd=(c[...,0]>60)&(c[...,0]>c[...,1]*1.7)&(yy2>52);b[rd,:3]=(22,13,10);b[...,:3]=np.minimum(b[...,:3],[232,184,138]);o=Image.fromarray(b);o=recolor(o,82,1e9,(24,50,51)) if cream else o;q=2;o=o.resize((o.width*q,o.height*q),Image.NEAREST);t=Image.new('RGBA',(o.width+40,o.height+30),(0,0,0,0));t.alpha_composite(o,(20,30));h2=light(scale(hd,k),[1.02,.88,.74],1).transpose(Image.FLIP_LEFT_RIGHT);t.alpha_composite(h2,(round(20+31*q-(h2.width-anchor[0]*k)),round(30+47*q-anchor[1]*k)));return t
F1=front(HM,.65,(104,98),0);F2=front(HL,.65,(114,97),1).transpose(Image.FLIP_LEFT_RIGHT)
WB=fg.crop((254,887,305,1029));WU=fg.crop((307,887,322,915))
def back(hair,li,dk,pony,cream):
    q=4;b=np.array(WB);b[:43]=0;o=Image.fromarray(b);o=recolor(o,72) if cream else o;o=o.resize((51*q,142*q),Image.NEAREST);t=Image.new('RGBA',(51*q,142*q),(0,0,0,0));d=ImageDraw.Draw(t);P=lambda *p:[(x*q,y*q) for x,y in p];ink=(24,14,10,255)
    d.polygon(P((17,34),(31,34),(33,47),(15,47)),fill=ink);d.polygon(P((18.5,34),(29.5,34),(31,46),(17,46)),fill=(150,92,66,255));t.alpha_composite(o)
    for x in(6.4,38.2):d.ellipse([x*q,21*q,(x+5)*q,31*q],fill=ink);d.ellipse([(x+1)*q,22*q,(x+4)*q,30*q],fill=(176,112,80,255))
    d.polygon(P((8,24),(8,14),(12,6),(19,2),(29,2),(37,6),(41,14),(41,25),(38,33),(32,39),(24,41),(17,39),(11,33)),fill=ink);d.polygon(P((9.4,24),(9.4,14.5),(13,7.4),(19.4,3.4),(28.6,3.4),(36,7.4),(39.6,14.5),(39.6,24.6),(36.8,32),(31.4,37.6),(24,39.4),(17.6,37.6),(12.2,32)),fill=hair+(255,))
    r2=np.random.RandomState(3)
    for i in range(70): # rövid, a fejtetőről lefelé fésült tincsek
        u=r2.uniform(-1,1);v=r2.uniform(0,1);wx=15*np.sin(min(1,v*1.3+.25)*1.57);x0=24.4+u*wx;y0=5+v*25;d.line(P((x0,y0),(x0+u*1.6,y0+3),(x0+u*(2.4 if v<.6 else -1),y0+6+2*(1-abs(u)))),fill=(li if i%3==0 else dk if i%3==1 else tuple((np.array(hair)*.86).astype(int)))+(255,),width=3,joint='curve')
    d.arc([12*q,4*q,37*q,26*q],200,300,fill=li+(255,),width=5)
    if pony:
        d.polygon(P((20,17),(29,17),(33,30),(33,48),(29,62),(24,70),(19,60),(16,46),(17,30)),fill=ink);d.polygon(P((21.4,18),(27.6,18),(31.4,30),(31.4,47),(27.8,60),(24,67),(20.4,59),(17.6,46),(18.6,30)),fill=hair+(255,));d.line(P((22.6,22),(21,34),(21,48),(23.4,61)),fill=li+(255,),width=6);d.line(P((27,22),(29,34),(28.6,48),(26,58)),fill=dk+(255,),width=5);d.rounded_rectangle([19.6*q,15*q,29.6*q,20*q],6,fill=ink);d.rounded_rectangle([20.6*q,16*q,28.6*q,19*q],4,fill=(58,130,128,255))
    return pixel(t,2)
K1=back((46,42,40),(84,78,74),(24,22,22),0,0);K2=back((112,58,30),(170,98,52),(66,32,18),1,1);def4=lambda i:i.resize((i.width//2,i.height//2),Image.NEAREST)
o={'f1':F1,'f2':F2,'k1':def4(K1),'k2':def4(K2),'u2':recolor(WU,99),'cr':CR}
x=0;hm=max(i.height for i in o.values());sheet=Image.new('RGBA',(sum(i.width+2 for i in o.values()),hm),(0,0,0,0));T=[]
for n,i in o.items():sheet.paste(i,(x,0));T.append(f"{n}:['fd',{x},0,{i.width},{i.height},0,0]");x+=i.width+2
sheet.save(OUT+'fd.webp',quality=86,alpha_quality=100,method=6)
print(', '.join(T));print('ököl/kristály',hand,'mx',mx,'lx',lx)
