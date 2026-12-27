"""A zárófilm képei a tulajdonos két festményéből (v7.83): rét gép nélkül (fm), a játék gépe a nyíló ajtóval, kövek, nézők és kezelők (fg), a színpad (fs).
Futtatás a gyökérből: node tools/film_mach.js <mappa> (a gép képei), majd python3 tools/film_fin.py <feltörés.jpg> <díjátadó.jpg> <mappa> (a festmények 2576×1449) – kell hozzá: pillow, numpy, opencv. Helyek: data/filmfin.js"""
import sys,json,numpy as np,cv2
from PIL import Image
S=.55;OUT='assets/story/fin/'
A=cv2.cvtColor(cv2.imread(sys.argv[1]),cv2.COLOR_BGR2RGB);H,W=A.shape[:2];rng=np.random.RandomState(7)
def poly(p,h=H,w=W):
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255);return m
MACH=poly([(655,1008),(655,905),(690,872),(682,812),(706,790),(698,716),(725,700),(742,712),(746,768),(792,758),(786,718),(812,714),(832,768),(822,722),(846,714),(872,776),(985,724),(990,708),(950,622),(922,626),(914,602),(978,578),(996,600),(966,614),(1008,710),(1118,668),(1204,640),(1222,628),(1218,598),(1362,543),(1428,524),(1456,530),(1464,558),(1482,574),(1530,554),(1562,558),(1622,580),(1650,592),(1620,628),(1602,652),(1568,784),(1562,800),(1542,800),(1556,852),(1600,876),(1616,912),(1592,938),(1540,958),(1482,990),(1500,1010),(1480,1030),(1330,1045),(1150,1050),(1000,1040),(850,1030),(690,1016)])
# hantok a gép előtt
RUB=poly([(640,1050),(690,1015),(740,1018),(800,1022),(845,1045),(880,1048),(935,1060),(975,1098),(970,1060),(1000,1036),(1040,1048),(1085,1050),(1130,1040),(1140,1080),(1190,1080),(1215,1060),(1260,1062),(1290,1080),(1300,1045),(1370,1050),(1420,1110),(1408,1128),(1350,1128),(1340,1190),(1290,1205),(1180,1205),(1040,1205),(960,1195),(900,1190),(860,1195),(830,1165),(800,1135),(700,1155),(640,1125),(645,1100)])
KO=[poly(p) for p in ([(1500,1030),(1500,1000),(1530,975),(1560,958),(1600,970),(1620,985),(1610,1010),(1565,1018),(1550,1032)],[(1580,1015),(1590,985),(1620,980),(1650,995),(1650,1015),(1620,1025)],[(1400,1080),(1420,1050),(1450,1046),(1475,1062),(1470,1085),(1430,1095)],[(1484,1130),(1500,1108),(1530,1078),(1560,1080),(1605,1110),(1608,1138),(1570,1155),(1520,1150)],[(1566,1080),(1575,1055),(1610,1050),(1635,1070),(1625,1090),(1595,1100)])]
# első sor: grabCut téglalaponként
FR=[(0,1190,105,1449),(105,1140,245,1449),(260,1262,350,1449),(415,1158,570,1449),(590,1198,712,1449),(782,1180,920,1449),(925,1178,1075,1449),(1095,1160,1228,1449),(1230,1160,1370,1449),(1425,1182,1560,1449),(1590,1155,1725,1449),(1740,1170,1862,1449),(1895,1170,2035,1449),(2080,1168,2225,1449),(2245,1172,2385,1449),(2395,1200,2535,1449)]
def cut(I,r,pad=10,it=5):
    x0,y0,x1,y1=r;X0=max(0,x0-pad);X1=min(I.shape[1],x1+pad);Y0=max(0,y0-pad);Y1=I.shape[0];c=I[Y0:Y1,X0:X1][:,:,::-1].copy();m=np.zeros(c.shape[:2],np.uint8);b=np.zeros((1,65));f=np.zeros((1,65))
    cv2.grabCut(c,m,(x0-X0,y0-Y0,x1-x0,y1-y0),b,f,it,cv2.GC_INIT_WITH_RECT);m=((m==1)|(m==3)).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(m);
    if n>1:m=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255
    o=np.zeros(I.shape[:2],np.uint8);o[Y0:Y1,X0:X1]=m;return o
P=[cut(A,r) for r in FR]
ALL=np.maximum.reduce([MACH,RUB]+KO+P+[poly([(1180,1010),(1500,1000),(1700,960),(1860,1030),(1890,1090),(1800,1150),(1600,1185),(1400,1190),(1380,1100)])])
ALL=cv2.dilate(ALL,np.ones((15,15),np.uint8));ALL[1130:,:]=255 # az első sor sávja teljesen új földet kap
B=A.copy().astype(float);yy,xx=np.mgrid[0:H,0:W]
# hiányzó rész: a jó képpontok nagy léptékű színe + ugyanabból a sorból vett apró minta, puha széllel
def heal(I,area,good,sg,tex,k=1.,ft=9):
    g=good.astype(np.float32);n=cv2.GaussianBlur(g,(0,0),sg[0],sigmaY=sg[1])[...,None]+1e-6;low=cv2.GaussianBlur((I*g[...,None]).astype(np.float32),(0,0),sg[0],sigmaY=sg[1])/n;low[1212:]=low[1211:1212] if ft>9 else low[1212:];o=low.copy()
    for y in range(0,H,4):
        r=np.where(area[y:y+4].any(0))[0]
        if not len(r):continue
        s=np.where(good[y]&tex[y])[0]
        if len(s)<40:continue
        z=s[rng.randint(0,len(s),W//12+2)];x=np.arange(W);q=np.clip(z[x//12]+x%12,0,W-1);ok=good[y,q];d=np.clip(I[y:y+4,q]-low[y:y+4,q],-34,34)*k;o[y:y+4]+=d*ok[None,:,None]
    a=cv2.GaussianBlur(cv2.dilate(area.astype(np.float32),np.ones((ft,ft))),(0,0),ft/2)[...,None];return I*(1-a)+np.clip(o,0,255)*a
# égbolt: tűzijáték, füst és lebegő konfetti nélkül
gar=np.interp(np.arange(W),[0,300,500,700,850,1000,1100,1220,1400,1650,1900,W],[380,395,380,340,295,228,275,360,420,450,415,390])
sky=yy<np.minimum(gar-16,np.interp(np.arange(W),[0,78,140,205,330,480,W],[325,250,315,270,375,380,380]))
sky&=yy<np.interp(np.arange(W),[0,1300,1420,1500,1640,1700,1900,2070,2240,W],[999,325,315,285,200,265,325,245,325,325])
bad=np.zeros((H,W),bool)
for x0,y0,x1,y1 in((690,30,960,340),(1130,225,1290,365),(1465,50,1715,250),(430,190,640,400)):bad[y0:y1,x0:x1]=True
c8=cv2.medianBlur(A,41).astype(int);bad|=cv2.dilate((np.abs(A.astype(int)-c8).max(2)>30).astype(np.uint8),np.ones((9,9)))>0
B=heal(B,sky&bad,sky&~bad,(150,5),sky,.6,5)
# dombsor a fúró fénye mögött
for x in range(1190,1900):
    q=830+abs((x-1190)%160-80);k=(min(1,(x-1190)/12,(1900-x)/40)*np.clip((np.arange(538,650)-538)/14.,0,1))[:,None];B[538:650,x]=B[538:650,x]*(1-k)+A[538:650,q]*k
for x in range(900,1000):B[565:652,x]=A[565:652,830+abs((x-900)%160-80)]
# föld a gép, a hantok és az első sor helyén
dry=poly([(840,648),(1770,652),(1775,800),(1880,1000),(1900,1200),(1400,1205),(640,1205),(500,1100),(560,1050),(620,1040),(655,900),(690,850)])>0;dry|=poly([(700,712),(840,712),(840,790),(720,790)])>0
hol=(cv2.dilate(ALL,np.ones((5,5),np.uint8))>0)&(yy>650)|dry|(yy>1128);lum=A.astype(int).sum(2);R,Gc,Bl=[A[...,i].astype(int) for i in range(3)]
gnd=~hol&(yy>650)&(R>Gc+8)&(Gc>Bl+6)&(lum>70)&(lum<330)&((xx<520)&(yy>860)|(xx>1700)&(xx<1960)|(xx>850)&(xx<1000)&(yy<700))
B=heal(B,hol,gnd,(420,26),gnd,.55,11);fade=np.clip((yy-1080)/369.,0,1)[...,None];B*=1-.72*fade
gr=rng.rand(H//6+1,W//4+1);gr=np.kron(gr,np.ones((6,4)))[:H,:W];t=(hol&(yy>660)).astype(float)[...,None];B*=1+t*(np.where(gr>.93,.3,0)-np.where(gr<.08,.28,0))[...,None]
B=np.clip(B,0,255).astype(np.uint8)
# a hantokon a nézők telefonjai helyére szomszédos kövek kerülnek
for (x0,y0,x1,y1),(sx,sy) in(((896,1132,968,1206),(1290,1130)),((1040,1122,1114,1178),(1290,1132)),((1345,1130,1424,1185),(1290,1130))):A[y0:y1,x0:x1]=A[sy:sy+y1-y0,sx:sx+x1-x0].copy() if x0<1290 else A[y0:y1,x0:x1]
def rs(a):return cv2.resize(a,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)
Image.fromarray(rs(B)).save(OUT+'fm.webp',quality=66,method=6)
# darabok lapja
C0=cv2.cvtColor(cv2.imread(sys.argv[2]),cv2.COLOR_BGR2RGB)
# a fiatal kezelő körvonala (1932×1087-es képen)
YP=[(757,555),(800,547),(806,580),(792,620),(817,660),(850,682),(842,650),(833,600),(855,578),(905,574),(943,592),(942,655),(912,690),(948,712),(936,760),(930,790),(932,870),(938,900),(944,988),(895,992),(884,910),(872,870),(866,985),(800,987),(798,966),(828,950),(830,820),(836,730),(800,682),(770,625),(757,590)]
AT={};parts=[('ms%d'%i,m) for i,m in enumerate(KO)]+[('p%d'%i,m) for i,m in enumerate(P)]
sheet=Image.new('RGBA',(1400,1500));x=y=h=0
# ---- a gép: a játék saját modellje (v7.83), a film színeivel, esti fényben; mb: az ajtó 8 képkockája ugyanebből a rajzból ----
KM=.7;X0,Y0=133,50 # a film_mach.js képén a gép bal felső sarka
def tone(a):
    c=a[...,:3].astype(float);l=(c@[.3,.5,.2])[...,None];cool=np.clip((c[...,2:]-c[...,:1])/28+.75,0,1);v=l/255
    st=255*np.where(v<.62,v*.76,.471+(v-.62)*.62);steel=st*[1.03,.99,.95]*.82+c*(st/np.maximum(l,1))*.18;warm=np.clip((c-l)*1.12+l*.9,0,255)
    return np.clip((steel*cool+warm*(1-cool))*[1.0,.84,.72],0,255)
def mach(n,box,rim):
    a=np.array(Image.open(f'{sys.argv[3]}/{n}.png').convert('RGBA'));al=np.where(a[...,3]>238,255,0).astype(np.uint8);al[165:240,185:260]=0;c=tone(a) # a tető fölött lebegő sapka nem kell
    if rim: # a lemenő nap a felső éleken
        o=al>0;e=o&~np.roll(o,5,0);c=np.where(e[...,None],c*.45+np.array([255,150,70])*.55,c);yy=np.arange(a.shape[0])[:,None,None];c=c*np.clip(1.12-(yy-300)/1500.,.7,1.12)
    x0,y0,x1,y1=box;c=np.clip(c,0,255).astype(np.uint8)[y0:y1,x0:x1];al=al[y0:y1,x0:x1];pm=(c.astype(np.float32)*(al[...,None]/255.));w,h=round((x1-x0)*KM),round((y1-y0)*KM)
    A2=cv2.resize(al.astype(np.float32),(w,h),interpolation=cv2.INTER_AREA);P2=cv2.resize(pm,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(A2,1)[...,None]*255
    return Image.fromarray(np.dstack([np.clip(P2,0,255),A2]).astype(np.uint8))
DB=(570,270,772,506)
t=mach('side',(X0,Y0,X0+1520,Y0+790),1);sheet.paste(t,(0,0));AT['mx']=['fg',0,0,t.width,t.height,0,0];y=t.height+2
for i in range(8):
    t=mach('d%d'%(i+1),DB,1);sheet.paste(t,(x,y));AT['md%d'%i]=['fg',x,y,t.width,t.height,round((DB[0]-X0)*KM),round((DB[1]-Y0)*KM)];x+=t.width+2;h=t.height
x=0;y+=h+2;h=0
for n,m in parts:
    ys,xs=np.where(m>0);a,b,c,d=xs.min(),ys.min(),xs.max()+1,ys.max()+1;rg=np.dstack([A[b:d,a:c],cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(3,3),0)[b:d,a:c]]).astype(np.uint8);t=Image.fromarray(rs(rg))
    if x+t.width>1400:x=0;y+=h+2;h=0
    sheet.paste(t,(x,y));AT[n]=['fg',x,y,t.width,t.height,round(a*S),round(b*S)];x+=t.width+2;h=max(h,t.height)
for n,r,md in(('w0',(636,660,884,1310),(788,1008)),('w1',(1002,725,1246,1330),(1180,1055)),('w2',(1722,655,1970,1310),(1818,1008))):
    c=C0.copy();c[md[1]-30:md[1]+30,md[0]-28:md[0]+30]=c[md[1]+45,md[0]];a,b,d,e=r;I=c[max(0,b-20):e+20,a-20:d+20];m=np.zeros(I.shape[:2],np.uint8);cv2.grabCut(I[:,:,::-1].copy(),m,(20,20,d-a,e-b),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT);m=((m==1)|(m==3)).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    if n=='w1':m=poly([(x*4/3-a+20,y*4/3-b+20) for x,y in YP],*I.shape[:2])
    # az érem csak a díjátadón kerül a nyakukba: a piros szalag és az érem helyére az ing, kezeslábas színe
    J=I.astype(int);rd=(J[...,0]>95)&(J[...,0]>J[...,1]*1.9)&(J[...,0]>J[...,2]*1.9);yy2=np.arange(I.shape[0])[:,None]/I.shape[0];rd&=(yy2>.36)&(yy2<.62);rd=cv2.dilate(rd.astype(np.uint8),np.ones((7,7),np.uint8));I=cv2.inpaint(I,rd,9,cv2.INPAINT_TELEA)
    if n!='w1': # a sisak fölé nyúló reflektorfény
        for q in range(I.shape[1]):
            if (q<I.shape[1]*.36 and n=='w0') or (q>I.shape[1]*.64 and n=='w2'):continue
            m[:int(I.shape[0]*.135),q]=0
    I=np.clip(I*1.4+8,0,255).astype(np.uint8);k=.2;t=Image.fromarray(np.dstack([I,m])).resize((round(I.shape[1]*k),round(I.shape[0]*k)),Image.LANCZOS)
    if x+t.width>1400:x=0;y+=h+2;h=0
    sheet.paste(t,(x,y));AT[n]=['fg',x,y,t.width,t.height,0,0];x+=t.width+2;h=max(h,t.height)
# létrán, háttal: a nyitófilm sisakos alakja sötét munkaruhában (wb: törzs, wu, wf: kar)
fb=Image.open('assets/story/fb.webp').convert('RGBA')
for n,b in(('wb',(954,676,1005,818)),('wu',(400,850,415,878)),('wf',(430,850,443,882))):
    a=np.array(fb.crop(b)).astype(float);c=a[...,:3];l=(c@[.3,.5,.2])[...,None];blue=(c[...,2:]>c[...,:1]+12);skin=(c[...,:1]>150)&(c[...,:1]>c[...,2:]+45)
    a[...,:3]=np.where(blue,l*[.8,.76,.76],np.where(skin,c*[.62,.5,.44],c*[.95,.76,.6]));t=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    if x+t.width>1400:x=0;y+=h+2;h=0
    sheet.paste(t,(x,y));AT[n]=['fg',x,y,t.width,t.height,0,0];x+=t.width+2;h=max(h,t.height)
sheet=sheet.crop((0,0,1400,y+h));sheet.save(OUT+'fg.webp',quality=72,method=6)
# színpad (a három kezelő kicsiben a rétre is kell): konfetti nélkül (az mozogva hull rá)
C=cv2.cvtColor(cv2.imread(sys.argv[2]),cv2.COLOR_BGR2RGB);med=cv2.medianBlur(C,31);hsv=cv2.cvtColor(C,cv2.COLOR_RGB2HSV).astype(int);df=np.abs(C.astype(int)-med).max(2);bad=(df>42);n,l,s,_=cv2.connectedComponentsWithStats(bad.astype(np.uint8));keep=np.zeros_like(bad)
fig=np.zeros((H,W),bool);fig[655:1449,200:2430]=True;fig[70:760,995:1575]=True;fig[60:600,150:620]=True;fig[60:600,1960:2430]=True
for i in range(1,n):
    if s[i,4]<320 and s[i,2]<26 and s[i,3]<26:keep|=(l==i)
keep=cv2.dilate((keep&~fig).astype(np.uint8),np.ones((5,5),np.uint8))>0;C[keep]=med[keep]
Image.fromarray(rs(C)).save(OUT+'fs.webp',quality=68,method=6)
print(json.dumps(AT));print(rs(B).shape,sheet.size)
