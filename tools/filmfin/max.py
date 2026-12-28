"""Max mozdulatsora a zárójelenetben (v8.01): a festett képekből (read, sit) kivágott, mozgatható darabok – törzs kar nélkül (base),
felkar, alkar a kézzel –, és fölé a kar-könyv képkockák (FR). A tools/filmfin/pack.py hívja."""
import numpy as np, math, sys
from PIL import Image,ImageDraw,ImageFilter
P=sys.argv[1].rstrip('/')+'/'
R=Image.open(P+'read.png').convert('RGBA');S=Image.open(P+'sit.png').convert('RGBA')
INK=(24,13,8,255);PAD=150;W,H=460,400;Q=4;X=PAD
def cut(im,p):
    m=Image.new('L',(im.width*4,im.height*4),0);ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255);m=np.array(m.resize(im.size,Image.BOX))>127
    a=np.array(im);a[~m]=0;return Image.fromarray(a)
def lay(im,dx=0,dy=0):o=Image.new('RGBA',(W,H),(0,0,0,0));o.paste(im,(PAD+dx,dy));return o
# ---- darabok ----
SX,SY=-28,-16 # a sit törzse ennyivel tolva esik a read gallérjára
UP=[(97,104),(103,118),(106,135),(106,155),(100,162),(92,170),(90,181),(70,186),(52,186),(46,178),(46,168),(50,155),(58,135),(62,118),(72,106),(85,101)]
CU=[(48,164),(60,163),(74,163),(84,168),(90,176),(91,182),(80,186),(66,196),(64,212),(52,207),(45,195),(45,172)]
FO=[(62,190),(68,179),(78,175),(90,181),(113,182),(113,209),(100,209),(72,210),(62,205)]
HA=[(111,181),(118,172),(124,167),(132,174),(149,173),(151,181),(158,184),(158,193),(152,198),(149,205),(140,210),(111,209)]
up,cu,fo,ha=[cut(R,p) for p in(UP,CU,FO,HA)]
FAR=[(203,112),(216,125),(224,150),(236,175),(247,190),(247,212),(240,214),(239,236),(236,270),(200,270),(201,240),(210,222),(208,214),(203,200),(202,150)]
FF=[(208,200),(216,192),(234,192),(242,200),(240,215),(237,236),(236,270),(200,270),(201,240),(210,222)]
fing=cut(R,[(272,156),(296,156),(296,201),(272,201)])
# ---- alap: a read lábai, széke, feje, válla; a könyv helyén a sit mellénye, távoli karja (alkar nélkül); a közeli kar alatt a törzs oldala ----
r=np.array(R);m=Image.new('L',R.size,0);d=ImageDraw.Draw(m)
d.polygon([(138,125),(150,112),(170,124),(196,128),(200,118),(232,132),(270,100),(306,98),(298,205),(262,218),(236,234),(214,246),(196,246),(160,234),(118,225),(112,209),(62,212),(44,196),(44,160),(60,120),(70,104),(92,100),(100,108),(106,130),(108,160),(118,166),(138,150)],fill=255)
r[np.array(m)>0]=0;B=Image.fromarray(r)
u=Image.new('RGBA',(R.width*Q,R.height*Q),(0,0,0,0));ud=ImageDraw.Draw(u);T=lambda p:[(x*Q,y*Q) for x,y in p]
OL=[(107,96,62),(88,78,50),(66,57,37),(48,39,25)];DE=[(70,98,130),(54,78,106),(40,58,84),(28,40,60)]
ud.polygon(T([(73,122),(80,110),(96,102),(120,112),(188,120),(198,205),(195,238),(120,232),(72,214)]),fill=INK)
ud.polygon(T([(76,124),(82,113),(96,105),(120,114),(120,212),(76,212)]),fill=OL[1]+(255,));ud.polygon(T([(76,124),(80,116),(84,150),(82,190),(76,200)]),fill=OL[2]+(255,));ud.polygon(T([(94,108),(106,112),(108,150),(100,168),(96,140)]),fill=OL[0]+(255,))
for l in([(88,140),(94,158),(104,166)],[(84,160),(92,172),(102,176)]):ud.line(T(l),fill=OL[3]+(255,),width=5,joint='curve')
ud.polygon(T([(76,184),(92,178),(108,160),(122,152),(192,160),(196,206),(193,236),(170,236),(118,226),(76,214)]),fill=DE[1]+(255,));ud.line(T([(76,184),(92,178),(108,160),(118,153)]),fill=INK,width=7,joint='curve')
ud.polygon(T([(76,198),(120,200),(196,204),(195,226),(193,236),(160,236),(118,227),(76,214)]),fill=DE[2]+(255,));ud.polygon(T([(76,186),(84,184),(84,214),(76,214)]),fill=DE[2]+(255,))
ud.line(T([(90,184),(96,200),(94,214)]),fill=DE[3]+(255,),width=5);ud.line(T([(120,206),(160,214),(192,214)]),fill=DE[3]+(255,),width=6)
def down(im):
    a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255;h,w=a.shape[0]//Q,a.shape[1]//Q;b=a.reshape(h,Q,w,Q,4).mean((1,3));al=b[...,3:];c=np.clip(b[...,:3]/np.maximum(al,1)*255,0,255);return Image.fromarray(np.dstack([c,np.where(al[...,0]>120,255,0)]).astype(np.uint8))
base=lay(down(u))
tors=cut(S,[(144,128),(152,124),(168,140),(180,124),(188,110),(200,108),(203,150),(200,190),(196,206),(188,220),(172,219),(158,217),(142,206),(134,196),(132,170),(136,158),(148,150)])
far=cut(S,FAR);fsl=np.array(far);mm=np.array(Image.fromarray(np.array(cut(S,FF))[...,3]))>0;fsl[mm]=0;ffo=cut(S,FF)
base.alpha_composite(lay(tors,SX,SY));base.alpha_composite(lay(Image.fromarray(fsl),SX,SY));base.alpha_composite(lay(B))
# ---- mozgatás: forgatás a csukló / könyök körül négyszeres felbontásban ----
def put(im,src,piv,dst,a,mir=1,sx=1,flat=None):# src-beli piv pont a dst-re kerül; a: szög (rad), mir: -1 tükrözve, sx: rövidülés a darab hossza mentén
    c,s=math.cos(a),math.sin(a);e=src.resize((src.width*Q,src.height*Q),Image.NEAREST)
    # kimenet -> bemenet: (x-dst) visszaforgatva, majd tükrözve, nyújtva
    k=mir/sx;A=(k*c,k*s,(piv[0]-k*(c*dst[0]+s*dst[1]))*Q,-s,c,(piv[1]+s*dst[0]-c*dst[1])*Q)
    im.alpha_composite(e.transform(im.size,Image.AFFINE,A,Image.BILINEAR))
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

SH0,EL,WR,TIP=(86,122),(68,190),(112,195),(155,190) # váll, könyök, csukló, ujjhegy a read képén
L1=math.hypot(EL[0]-SH0[0],EL[1]-SH0[1]);A1=math.atan2(EL[1]-SH0[1],EL[0]-SH0[0])
def arm(im,el,v):# el: könyök; v: az alkar iránya és látszó hossza (1: teljes)
    a=math.atan2(el[1]-SH0[1],el[0]-SH0[0])-A1;put(im,up,SH0,(SH0[0]+X,SH0[1]),a);E=(el[0]+X,el[1])
    n=math.hypot(*v);t=math.atan2(v[1],v[0]);mr=1 if math.cos(t)>=-.02 else -1;g=t if mr>0 else t-math.pi;f=(WR[0]-EL[0]);w=(E[0]+math.cos(t)*f*n,E[1]+math.sin(t)*f*n)
    put(im,cu,EL,E,g*.55,mr);put(im,fo,EL,E,g,mr,max(.3,n));put(im,ha,(WR[0],WR[1]-3),w,g,mr);return w,t
def rot(im,l,c,a):
    im.alpha_composite(l.rotate(-math.degrees(a),Image.BICUBIC,center=(c[0]*Q,c[1]*Q)) if a else l)
def farhand(im,a):put(im,ffo,(226,196),(226+SX+X,196+SY),a)
new=lambda:Image.new('RGBA',(W*Q,H*Q),(0,0,0,0))
def frame(kind,*a):
    im=new()
    if kind=='o':# csukódó könyv: a festett kar mozdulatlan, a távoli kéz ujjai a tábla szélén
        k,=a;w=lerp(9,80,k);sx=X+138+w+9;t=new();l,r=openbook(ImageDraw.Draw(t),sx,146,k);im.alpha_composite(t);put(im,fing,(284,178),(r[0]-3,r[1]),0);arm(im,EL,(1,0))
    elif kind=='b':# el: könyök, v: alkar, c: a könyv közepe, u: mennyire fekszik, g: dőlése, fh: a távoli kéz 1 fogja … 0 a combon
        el,v,c,u,g,fh=a;t=new();F=box(ImageDraw.Draw(t),c[0]+X,c[1],u);fh>.8 or farhand(im,.55*fh);rot(im,t,(c[0]+X,c[1]),g)
        if fh>.8:put(im,fing,(284,178),((F[1][0]+F[2][0])/2+8,(F[1][1]+F[2][1])/2+2),0)
        arm(im,el,v)
    elif kind=='k':box(ImageDraw.Draw(im),BX,BY,1)
    else:el,v=a;farhand(im,0);arm(im,el,v)
    return down(im)
BX,BY=X-66,217 # a letett könyv közepe
b=lambda *a:('b',)+a
# 'o': nyitott könyv nyitottsága; 'b': csukott könyv a kézben; 'h': csak a kar
FR=[('o',.66),('o',.42),('o',.2),b(EL,(1,0),(172,190),0,0,1),b(EL,(.98,.04),(170,193),0,.02,1),
 b((68,190),(.9,.2),(156,199),.03,.12,.6),b((69,191),(.72,.4),(135,212),.08,.3,.3),b((70,191),(.42,.6),(106,228),.18,.5,.1),b((70,191),(.1,.66),(74,238),.34,.45,0),b((68,190),(-.3,.62),(34,238),.55,.2,0),
 b((65,189),(-.62,.5),(-2,230),.78,0,0),b((61,188),(-.86,.3),(-36,216),.95,0,0),b((58,187),(-.97,.16),(-60,207),1,0,0),b((57,188),(-.97,.24),(-66,212),1,0,0),b((56,189),(-.96,.3),(-66,217),1,0,0),
 ('h',(58,188),(-.93,.14)),('h',(62,189),(-.8,.2)),('h',(66,190),(-.5,.5)),('h',(69,191),(.1,.66)),('h',(69,190),(.62,.5)),('h',(68,190),(.84,.46))]
