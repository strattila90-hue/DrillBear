# Gro'Mor feltárulása (a későbbi találkozáshoz) a tulajdonos mintaképéből (gromor_minta.jpg): python3 mely.py [kocka …] → out/mech/feltarul/
import os,sys,numpy as np,cv2;from multiprocessing import Pool
H_=os.path.dirname(os.path.abspath(__file__));O=H_+'/out/';cv2.setNumThreads(1);N=240;W,H=1280,544;S=1.288
def B(a,s):return cv2.GaussianBlur(a,(0,0),s)
_rm=cv2.remap
def rmp(m,X,Y,*a,**k):return _rm(m.astype(np.float32),X.astype(np.float32),Y.astype(np.float32),*a,**k)
def pol(P,sh,b=0):m=np.zeros(sh,np.float32);cv2.fillPoly(m,[np.int32(np.array(P)*S)],1);return B(m,b) if b else m
ss=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
def alap():
  a=cv2.imread(H_+'/gromor_minta.jpg').astype(np.float32)/255;sh=a.shape[:2]
  # a képen lévő gép helyére a film gépe kerül: fúrófej a mag felé, zárt páncél
  m=np.zeros(sh,np.uint8);cv2.fillPoly(m,[np.int32([(282,1232),(300,1180),(345,1166),(470,1163),(502,1180),(500,1240),(488,1290),(400,1326),(350,1330),(295,1308)])],1);q=cv2.inpaint(np.uint8(a*255),m*255,9,cv2.INPAINT_TELEA).astype(np.float32)/255;k=B(m.astype(np.float32),3)[...,None];n=cv2.resize(np.random.default_rng(2).normal(0,1,(sh[0]//2,sh[1]//2)).astype(np.float32),(sh[1],sh[0]));tx=a[1215:1400,520:] if 0 else None;a=a*(1-k)+(q*(1+.10*B(n,1.2)[...,None]))*k
  g=cv2.imread(O+'melygep.png',-1).astype(np.float32)/255;f=.372;g[...,:3]*=g[...,3:] ;g=cv2.resize(g,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);x0,y0=276-int(45*f),1322-int(470*f);h,w=g.shape[:2];r=a[y0:y0+h,x0:x0+w];al=g[...,3:]*ss(np.minimum(np.arange(w)[None,:],np.arange(w)[::-1][None,:])/14.)[...,None]*ss(np.arange(h)[::-1]/14.)[:,None,None];c=np.clip(g[...,:3]/np.maximum(g[...,3:],1e-3),0,1);c=c*np.float32((1.25,1.1,1.05))+.012;r[:]=r*(1-al)+c*al
  return a
def elo():
  a=alap();h,w=a.shape[:2];sh=(h,w)
  cl=pol([(0,735),(50,745),(95,790),(138,842),(165,838),(205,872),(250,895),(330,886),(458,902),(468,933),(520,938),(572,985),(575,1040),(620,1075),(645,1130),(0,1130)],sh)
  bo=pol([(120,230),(200,170),(330,145),(470,170),(590,240),(560,290),(330,290),(300,340),(370,470),(560,640),(790,830),(980,960),(1230,1040),(1420,930),(1330,800),(1180,690),(1120,540),(1200,410),(1330,370),(1500,410),(1700,450),(1825,515),(1720,532),(1500,505),(1330,480),(1330,600),(1480,590),(1640,660),(1700,780),(1700,1130),(880,1130),(640,960),(480,780),(200,560),(110,380)],sh)
  bo=np.maximum(bo,pol([(1760,800),(1900,850),(2000,980),(2000,1130),(1800,1130),(1900,1000)],sh))
  fe=pol([(1030,95),(1500,110),(1660,330),(1660,400),(1840,515),(1700,540),(1340,500),(1330,560),(1230,600),(1120,560),(1130,450),(1200,390),(1330,350),(1400,330),(1060,210)],sh,22)
  yy,xx=np.mgrid[0:h,0:w].astype(np.float32);co=ss((1060*S-np.hypot(xx-965*S,yy-1020*S)+0)/60 if 0 else (820*S-np.hypot(xx-965*S,yy-1020*S))/50)
  la0=1-np.clip((a[...,2]-a[...,0]-.30)/.18,0,1)*np.clip((a[...,2]-.45)/.15,0,1)
  z=np.maximum.reduce([.12*co,.50*bo,.62*np.clip(fe,0,1),1.0*cl]);z=B(z.astype(np.float32),16)
  L=a.max(2);bl=a[...,0];vi=np.clip((bl-B(bl,7)-.12)/.15,0,1)*np.maximum.reduce([pol(p,sh,8) for p in([(230,680),(420,670),(600,820),(590,850),(440,730),(240,720)],[(590,595),(640,600),(665,730),(640,735)],[(1325,190),(1480,190),(1575,270),(1555,350),(1480,290),(1370,290)])])# csak a villámok szálai
  folyo=B((1-np.clip(cl+bo+fe,0,1)).astype(np.float32),10)
  ve=np.clip((a[...,2]-.80)/.2,0,1)*np.clip((a[...,1]-.40)/.3,0,1)*B(bo,4)*(1-np.clip(fe,0,1)*.75)# izzó rések a kristálylapok közt
  la=np.zeros(sh,np.float32);cv2.fillPoly(la,[np.int32([(488,1196),(650,1140),(780,1215),(720,1270),(560,1280),(492,1228)])],1);cl_=cl.copy();cv2.fillPoly(cl_,[np.int32([(490,1160),(590,1135),(590,1200),(490,1225)])],1);la=np.maximum(B(la,20)*B(cl_,5)*B(la0,1.2),.16*B(pol([(210,905),(400,890),(400,1040),(210,1040)],sh),22))
  return a,z,folyo,ve,fe,cl,la,vi
D=None
def zaj(t,k,n=(18,32)):# lassan vándorló, sima zaj
  r=np.random.default_rng(k);A_,B_=r.normal(0,1,n).astype(np.float32),r.normal(0,1,n).astype(np.float32);p=r.uniform(0,6.28,n).astype(np.float32);return A_*np.sin(t*.9+p)+B_*np.cos(t*.63+p*1.7)
UT=(1.9,3.5,5.1,8.45)# szívdobbanások
def kocka(i):
  global D
  if D is None:D=elo()
  a,z,fo,ve,fe,cl,la,vi=D;h,w=a.shape[:2];t=i/24;u=ss((t-1.0)/8.2)
  cw=900*(1-u)+(w-30)*u if 0 else 900*((w-36)/900)**u;ch=cw*H/W;s_=np.log(cw/900)/np.log((w-36)/900);cx=585+(w/2-585)*((cw-900)/(w-36-900));cy=1185+(628-1185)*((cw-900)/(w-36-900));cy=min(max(cy,ch/2+4),h-ch/2-4);cx=min(max(cx,cw/2+4),w-cw/2-4)
  y,x=np.mgrid[0:H,0:W].astype(np.float32);X=cx+(x-W/2)*cw/W;Y=cy+(y-H/2)*cw/W
  dz=rmp(z,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)-.35;X=X+dz*(26-52*u)*1.0;Y=Y+dz*(-14+28*u)
  # a fej lassan emelkedik és fordul a nyak körül; a szarvak késve követik
  f=rmp(fe,X,Y,cv2.INTER_LINEAR);px,py=1190*S,560*S;th=.020*np.sin(t*.75-.9)+.006*np.sin(t*1.7);lag=.008*np.sin(t*.75-1.9)*np.clip((420*S-Y)/(300*S),0,1);q=(th+lag)*f;dx,dy=X-px,Y-py;X,Y=X+dy*q,Y-dx*q
  # áramló, forrongó vas ott, ahol sem test, sem szikla nincs
  g=rmp(fo,X,Y,cv2.INTER_LINEAR);n1=cv2.resize(zaj(t,1),(w//4,h//4),interpolation=cv2.INTER_CUBIC);n2=cv2.resize(zaj(t,2),(w//4,h//4),interpolation=cv2.INTER_CUBIC);v1=rmp(n1,X/4,Y/4,cv2.INTER_LINEAR);v2=rmp(n2,X/4,Y/4,cv2.INTER_LINEAR);X=X+g*v1*4.2;Y=Y+g*v2*4.2
  X,Y=X.astype(np.float32),Y.astype(np.float32);R=lambda m:rmp(m,X,Y,cv2.INTER_LANCZOS4 if m.ndim>2 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
  im=np.clip(R(a),0,1);be=sum(np.exp(-((t-b)/.10)**2) if t<b else np.exp(-(t-b)/.55) for b in UT[:3]);hv=np.exp(-max(0,t-UT[3])/.7)*(t>=UT[3])
  n3=cv2.resize(zaj(t*2.1,3),(W,H),interpolation=cv2.INTER_CUBIC);im*=(1+g*.07*n3)[...,None]
  w_=.5+.5*np.sin((X*.0052+Y*.0040)-t*3.1);e=R(ve);im+=(e*(.10+.55*w_**4+.35*be+.9*hv))[...,None]*np.float32((.16,.50,1))# a fény végigfut a testén
  vl=R(vi);im*=(1-vl*(.45*(np.sin(t*31)+np.sin(t*47+1)>-.2)))[...,None]
  # a sötétből dobbanásonként tárul fel; előbb csak a lámpák fénye látszik
  ex=.035+.10*ss((t-1.6)/1)+.865*ss((t-2.6)/3.0);ex=min(1.12,ex*(1+.35*be*(1-ss((t-5)/2)))+.05*be+.18*hv);l=R(la)*(1+.02*np.sin(t*40));k=np.clip(ex+l*(1-min(1,ex))*ss((t-.5)/.5)*.95,0,1.3)[...,None];im=im*k*np.float32([1-.55*(1-min(1,ex)),1-.32*(1-min(1,ex)),1])**(1-np.clip(l,0,1))[...,None]
  # parázs
  r=np.random.default_rng(7).random((120,6));P=np.zeros((H,W),np.float32)
  for c in r:
    zo=.5+1.6*c[2]**2;qx=(c[0]+t*.018*zo*(c[3]-.3)+.006*np.sin(t*(1+c[4])+c[5]*6))%1*W;qy=(c[1]-t*.045*zo)%1*H;cv2.circle(P,(int(qx*8),int(qy*8)),int(8*(.5+.7*zo*c[5])),float((.35+.65*c[4])*(.6+.4*np.sin(t*5+c[5]*40))),-1,cv2.LINE_AA,3)
  P=B(P,.7)+.5*B(P,3);im+=P[...,None]*np.float32((.10,.42,1))*min(1,ex)*.9
  return np.uint8(np.clip(im,0,1)*255)
def ir(i):d=O+'mech/feltarul/';cv2.imwrite(d+'%04d.png'%(i+1),kocka(i));return i
if __name__=='__main__':
  if sys.argv[1:]:
    L=[int(x) for x in sys.argv[1:]];c=3;M=np.zeros((((len(L)+2)//3)*272,1920,3),np.uint8)
    for j,i in enumerate(L):M[j//c*272:j//c*272+272,j%c*640:j%c*640+640]=cv2.resize(kocka(i),(640,272),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+'h.jpg',M)
  else:
    os.makedirs(O+'mech/feltarul',exist_ok=True)
    with Pool(3) as p:list(p.imap(ir,range(N)))
