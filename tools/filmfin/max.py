"""Max mozdulatsora a zárójelenetben (v8.00): alap kar nélkül (base), és fölé a kar-könyv képkockák (FR). A tools/filmfin/pack.py hívja."""
import numpy as np, math, sys
from PIL import Image,ImageDraw
P=sys.argv[1].rstrip('/')+'/'
R=Image.open(P+'read.png').convert('RGBA');S=Image.open(P+'sit.png').convert('RGBA')
INK=(24,13,8,255);PAD=150;W,H=460,400
SH=[(118,108,68),(142,131,86),(80,70,44)];SK=[(232,168,124),(246,190,146),(190,122,84)];DN=(62,86,120)
# ---- alap: a read lábai, széke, feje; a könyv és a kar helyén a sit mellénye ----
r=np.array(R);m=Image.new('L',R.size,0);d=ImageDraw.Draw(m)
d.polygon([(136,122),(150,112),(196,126),(200,118),(232,132),(270,100),(306,98),(298,205),(262,218),(236,236),(212,250),(196,248),(118,232),(112,212),(62,210),(44,196),(44,160),(60,120),(74,104),(94,99),(100,112),(110,142),(114,172),(140,130)],fill=255)
r[np.array(m)>0]=0;B=Image.fromarray(r)
u=Image.new('RGBA',R.size,(0,0,0,0));ud=ImageDraw.Draw(u)
ud.polygon([(76,112),(92,100),(140,116),(186,112),(200,122),(206,150),(204,230),(176,246),(80,240),(76,200)],fill=INK)
ud.polygon([(80,114),(93,103),(140,118),(185,114),(196,124),(202,150),(200,228),(174,242),(84,236),(80,200)],fill=SH[2]+(255,))
ud.polygon([(80,190),(140,190),(150,206),(182,202),(199,186),(201,232),(174,240),(84,232)],fill=(50,72,102,255));ud.polygon([(80,216),(200,216),(201,232),(174,240),(84,232)],fill=(38,54,80,255));ud.line([(134,186),(150,208),(182,204),(197,188)],fill=(28,36,54,255),width=2)
s=np.array(S);sm=Image.new('L',S.size,0);ImageDraw.Draw(sm).polygon([(121,103),(200,113),(196,190),(180,203),(150,208),(140,200),(132,186),(133,155)],fill=255);s[np.array(sm)==0]=0;bib=Image.fromarray(s)
u.alpha_composite(bib,(0,0),(5,0));B0=Image.new('RGBA',R.size,(0,0,0,0));B0.alpha_composite(u);B0.alpha_composite(B)
base=Image.new('RGBA',(W,H),(0,0,0,0));base.alpha_composite(B0,(PAD,0))
Q=4
def tube(d,pts,r0,r1,c,o=0,dx=0,dy=0,q=1):
    n=24
    for i in range(n+1):
        t=i/n;x=pts[0][0]+(pts[1][0]-pts[0][0])*t;y=pts[0][1]+(pts[1][1]-pts[0][1])*t;r=(r0+(r1-r0)*t);x+=dx*r;y+=dy*r;r=r*q+o;d.ellipse([(x-r)*Q,(y-r)*Q,(x+r)*Q,(y+r)*Q],fill=c)
def ik(a,h,l1,l2,s):
    dx,dy=h[0]-a[0],h[1]-a[1];D=max(20,min(math.hypot(dx,dy),(l1+l2)*.995));an=math.atan2(dy,dx);c=math.acos(max(-1,min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))))
    return(a[0]+math.cos(an+s*c)*l1,a[1]+math.sin(an+s*c)*l1)
def arm(d,a,h,l1,l2,s):
    e=ik(a,h,l1,l2,s) if s else max(ik(a,h,l1,l2,1),ik(a,h,l1,l2,-1),key=lambda p:p[1]);k=math.atan2(h[1]-e[1],h[0]-e[0]);f=(e[0]+math.cos(k)*20,e[1]+math.sin(k)*20)
    tube(d,(e,h),12,8.5,INK,2);tube(d,(e,h),12,8.5,SK[2]+(255,));tube(d,(e,h),12,8.5,SK[0]+(255,),0,-.08,-.18,.82);tube(d,(e,h),12,8.5,SK[1]+(255,),0,-.15,-.4,.45)
    tube(d,(a,e),19,17,INK,2);tube(d,(e,f),17,15.5,INK,2);tube(d,(a,e),19,17,SH[2]+(255,));tube(d,(e,f),17,15.5,SH[2]+(255,));tube(d,(a,e),19,17,SH[0]+(255,),0,-.12,-.1,.84);tube(d,(e,f),17,15.5,SH[0]+(255,),0,-.1,-.14,.84);tube(d,(a,e),19,17,SH[1]+(255,),0,-.3,-.25,.4)
    # a felhajtott ujj széle
    nx,ny=-math.sin(k)*15,math.cos(k)*15
    for w,c in((3.2,SH[2]+(255,)),):
        g=(f[0]-math.cos(k)*7,f[1]-math.sin(k)*7);d.line([((g[0]+nx)*Q,(g[1]+ny)*Q),((g[0]-nx)*Q,(g[1]-ny)*Q)],fill=c,width=int(1.6*Q))
def fist(d,x,y,a,n=4):# ujjak az 'a' irányban ráfogva
    c,s=math.cos(a),math.sin(a);T=lambda u,v:((x+u*c-v*s)*Q,(y+u*s+v*c)*Q)
    def cap(u0,v0,u1,v1,r,col):
        for i in range(13):
            t=i/12;p=T(u0+(u1-u0)*t,v0+(v1-v0)*t);d.ellipse([p[0]-r*Q,p[1]-r*Q,p[0]+r*Q,p[1]+r*Q],fill=col)
    cap(-3,-4,-3,5,10.5,INK);cap(-3,-4,-3,5,8.7,SK[0]+(255,))
    for j in range(n):
        v=-8+j*5.6;L=(13,16,15,11)[j];cap(0,v,L,v,4.4,INK)
    for j in range(n):
        v=-8+j*5.6;L=(13,16,15,11)[j];cap(-2,v,L,v,2.7,SK[1 if j<2 else 0]+(255,))
BR=[(112,58,40),(142,80,54),(74,36,26)];PG=(232,220,188)
def quad(d,p,c,o=1.6):
    cx=sum(x for x,_ in p)/4;cy=sum(y for _,y in p)/4;q=[(x*Q,y*Q) for x,y in p];d.polygon(q,fill=c+(255,) if c else None);d.line(q+[q[0],q[1]],fill=INK,width=int(2*Q),joint='curve')
def lerp(a,b,t):return a+(b-a)*t
def openbook(d,sx,sy,k):# kívülről látszik a két tábla; k: 1 nyitva … 0 csukva
    w=lerp(9,80,k);w2=lerp(9,62,k);r=lerp(2,18,k);h=88;s0,s1=(sx-9,sy),(sx+9,sy-2)
    L=[(sx-9,sy),(sx-9-w,sy-r),(sx-9-w*1.04,sy-r+h-4),(sx-9-2,sy+h)];Rr=[(sx+9,sy-2),(sx+9+w2,sy-r*1.9),(sx+9+w2*.98,sy-r*1.9+h-6),(sx+7,sy+h-2)]
    for q,g in((L,-1),(Rr,1)):# lapok a tábla fölött
        p=[q[0],q[1],(q[1][0]-g*w*.06,q[1][1]-9),(q[0][0]+g*4,q[0][1]-8)];quad(d,p,PG)
    quad(d,L,BR[0]);quad(d,Rr,BR[0]);quad(d,[(sx-9,sy),(sx+9,sy-2),(sx+7,sy+h-2),(sx-11,sy+h)],BR[1])
    for f in(.2,.3,.84):d.line([((sx-7)*Q,(sy+h*f)*Q),((sx+7)*Q,(sy+h*f-2)*Q)],fill=(206,150,70,255),width=int(1.6*Q))
    if k>.3:# embléma a jobb táblán
        ex,ey=sx+9+w2*.5,sy-r+40
        d.ellipse([(ex-w2*.2)*Q,(ey-24)*Q,(ex+w2*.16)*Q,(ey+4)*Q],fill=(94,176,160,255));d.ellipse([(ex-w2*.26)*Q,(ey-2)*Q,(ex+w2*.18)*Q,(ey+20)*Q],fill=(220,96,40,255))
    return(L[1][0]+6,sy-r*.6+48),(Rr[1][0]-4,sy-r*1.5+46)
def box(d,cx,cy,u):# csukott könyv: u=0 szemben áll … 1 fekszik; vissza: a négy sarok
    a=lerp(-.06,0,u);w=lerp(66,84,u);h=lerp(88,17,u);k=lerp(2,17,u);th=lerp(9,15,u)
    P0=[(-w/2+k,-h/2),(w/2+k*.7,-h/2),(w/2-k*.7,h/2),(-w/2-k,h/2)];c,s=math.cos(a),math.sin(a);T=lambda x,y:(cx+x*c-y*s,cy+x*s+y*c);F=[T(*p) for p in P0]
    # vastagság: szemben állva jobbra látszik a lapél, fekve lent
    dx,dy=lerp(th,0,u),lerp(-3,th,u);G=[(x+dx,y+dy) for x,y in F]
    quad(d,G,BR[2]);
    if u<.5:quad(d,[F[1],G[1],G[2],F[2]],PG)
    else:quad(d,[F[3],F[2],G[2],G[3]],PG);quad(d,[F[1],G[1],G[2],F[2]],(188,170,132))
    quad(d,F,BR[0]);I=lambda f,g:(lerp(lerp(F[0][0],F[1][0],f),lerp(F[3][0],F[2][0],f),g),lerp(lerp(F[0][1],F[1][1],f),lerp(F[3][1],F[2][1],f),g))
    q=[I(.09,.08),I(.92,.08),I(.92,.92),I(.09,.92)];d.line([(x*Q,y*Q) for x,y in q+q[:1]],fill=(186,130,60,255),width=int(1.5*Q))
    e=lambda f0,g0,f1,g1,c:d.polygon([(x*Q,y*Q) for x,y in(lambda:[I((f0+f1)/2+(f1-f0)/2*math.cos(t*.5236),(g0+g1)/2+(g1-g0)/2*math.sin(t*.5236)) for t in range(12)])()],fill=c+(255,))
    e(.28,.2,.74,.8,(206,150,70));e(.33,.25,.69,.75,(60,30,24));e(.38,.27,.64,.52,(94,176,160));e(.36,.48,.66,.73,(220,96,40));return F
def px(im):
    a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255;q=Q*2;h,w=a.shape[0]//q,a.shape[1]//q;b=a[:h*q,:w*q].reshape(h,q,w,q,4).mean((1,3));al=b[...,3:];c=np.clip(b[...,:3]/np.maximum(al,1)*255,0,255);o=np.dstack([c,np.where(al[...,0]>120,255,0)]).astype(np.uint8);return Image.fromarray(np.kron(o,np.ones((2,2,1),np.uint8)))
X=PAD;NS,FS=(X+76,128),(X+192,130)
def frame(kind,*a):
    im=Image.new('RGBA',(W*Q,H*Q),(0,0,0,0));d=ImageDraw.Draw(im)
    if kind=='o':
        sx,sy,k=a;t=Image.new('RGBA',im.size,(0,0,0,0));l,r=openbook(ImageDraw.Draw(t),sx,sy,k);arm(d,FS,(r[0]+8,r[1]+4),66,60,0);im.alpha_composite(t);d=ImageDraw.Draw(im);fist(d,r[0]+2,r[1],math.pi,4);arm(d,NS,(l[0]-10,l[1]),68,70,1);fist(d,l[0]-4,l[1],0)
    else:
        cx,cy,u,nh,fh=a;t=Image.new('RGBA',im.size,(0,0,0,0));F=box(ImageDraw.Draw(t),cx,cy,u)
        # távoli kéz: fogja (fh=1) vagy a térden pihen
        hold=((F[1][0]+F[2][0])/2+6,(F[1][1]+F[2][1])/2+4);rest=(X+206,240);hx,hy=lerp(rest[0],hold[0],fh),lerp(rest[1],hold[1],fh)
        if fh>.02:arm(d,FS,(hx+6,hy+2),66,62,0 if fh>.8 else -1);im.alpha_composite(t);d=ImageDraw.Draw(im);fist(d,hx,hy,math.pi if fh>.5 else 1.9)
        else:arm(d,FS,(hx,hy),66,62,-1);fist(d,hx,hy+6,1.7);im.alpha_composite(t);d=ImageDraw.Draw(im)
        l=((F[0][0]+F[3][0])/2,(F[0][1]+F[3][1])/2+4) if u<.35 else ((F[1][0]+F[2][0])/2-6,(F[1][1]+F[2][1])/2-3);l=(lerp(X+128,l[0],nh),lerp(232,l[1],nh));an=0 if u<.35 else math.pi if nh>.5 else 1.2;hd=(l[0]-8,l[1]) if u<.35 else (l[0]+9,l[1]+1);arm(d,NS,hd,78,82,1 if hd[0]>NS[0]-20 else -1);fist(d,l[0],l[1],an)
    return px(im)
BX,BY=X-66,217 # a letett könyv közepe
# 'o': nyitott könyv [gerinc x, y, nyitottság]; 'b': csukott [közép x, y, lefektetés 0–1, közeli kéz rajta 0–1, távoli kéz rajta 0–1]
FR=[('o',X+196,146,.66),('o',X+190,146,.42),('o',X+182,147,.2),('b',X+172,190,0,1,1),('b',X+168,194,0,1,1),('b',X+150,195,.05,1,.8),('b',X+124,196,.14,1,.45),('b',X+94,196,.3,1,.1),('b',X+58,196,.52,1,0),('b',X+22,198,.72,1,0),('b',X-18,201,.88,1,0),('b',BX+8,BY-14,1,1,0),('b',BX,BY-7,1,1,0),('b',BX,BY,1,1,0),('b',BX,BY,1,.8,0),('b',BX,BY,1,.55,0),('b',BX,BY,1,.28,0),('b',BX,BY,1,0,0)]
