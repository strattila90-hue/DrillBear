# A gépindítás füstje, gőze, izzása és szikrái a kész kockákra: fx(jelenet, kocka, kép 0…1) → kép. A fényréteg: mech.py <jelenet>_g, a füst: smoke.py, a helyek: out/pt_<jelenet>.json
import json,os,numpy as np
import scipy.ndimage as ndi
from PIL import Image,ImageDraw,ImageFilter
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','');W,H=1280,544;_c={}
ss=lambda t,a,b:(lambda u:u*u*(3-2*u))(min(1,max(0,(t-a)/(b-a))))
def ld(k,f):
  if k not in _c:_c[k]=f()
  return _c[k]
# a fény erőssége: pislákol, mint a tűz; az eseményeknél megugrik (mp a jelenet elejétől)
fl=lambda t,s:1+.13*np.sin(t*11+s)+.09*np.sin(t*23.7+2*s)+.06*np.sin(t*41+3*s)
def heat(sh,t):
  hit=lambda a,g=1,d=3.2:g*np.exp(-(t-a)*d) if t>=a else 0
  return dict(gear=lambda:.15+.95*ss(t,.15,1.1),joint=lambda:.35+hit(1.05,.8)+hit(2.3,.9),roof=lambda:.95*(1-ss(t,1.75,2.0)*.75)+hit(1.92,.3),legs=lambda:.55+.35*ss(t,.3,1.6)+hit(2.08,.4),head=lambda:ss(t,.7,3.4)**1.6)[sh]()*fl(t,len(sh))
# füstlapok: név, horgony, léptek (m a lap teljes szélességén), a horgony helye a lapon, eltolás időben, erősség
S=dict(gear=[('gear','a',3.6,(.5,0),0,.8)],joint=[('jetL','a',2.6,(.93,.31),0,1.3),('jetR','b',2.6,(.07,.31),0,1.3)],roof=[('chim','chim',4.6,(.4,.03),0,1.7),('chim','cowl',2.1,(.4,.05),9,1.1),('roof','m',4.2,(.5,.26),0,1.7)],legs=[('legs','c',14.5,(.46,.09),0,1.5)],head=[('head','tip',6.4,(.5,.3),0,.45)])
def sparks(sh):# valódi ballisztika a képsíkban (m, m/s): x0, y0, vx, vy, születés, élettartam, méret
  r=np.random.default_rng(len(sh)*13+1);A=[]
  if sh=='head':
    for i in range(520):
      t0=1.5+2.7*r.random()**.7;a=r.uniform(0,6.28);v=r.uniform(3,10)*min(1,(t0-1)/2);q=r.uniform(.15,1.9);A.append(('tip',np.cos(a)*q,np.sin(a)*q,-np.sin(a)*v+np.cos(a)*v*.5,np.cos(a)*v+np.sin(a)*v*.5,t0,r.uniform(.25,.8),r.uniform(.6,1.6),1))
  if sh=='roof':
    for i in range(110):A.append(('chim',r.uniform(-.12,.12),0,r.uniform(-.5,.9),r.uniform(1.6,4),r.uniform(-1,1.4),r.uniform(.5,1.4),r.uniform(.6,1.4),.12))
    for i in range(70):x0=r.uniform(-1.2,1.2);A.append(('m',x0,x0*.26,r.uniform(-2.5,2.5),r.uniform(1,4.5),1.92+r.uniform(0,.06),r.uniform(.2,.6),r.uniform(.6,1.4),1))
  if sh=='gear':
    for i in range(80):A.append(('a',r.uniform(-.8,.8),r.uniform(-.1,.1),r.uniform(-.2,.2),r.uniform(.5,1.3),r.uniform(-.6,2.3),r.uniform(.6,1.4),r.uniform(.4,1),.06))
  if sh=='joint':
    for a,k in((1.05,'a'),(2.3,'b')):
      for i in range(75):A.append((k,r.uniform(-.1,.1),r.uniform(-.1,.1),r.uniform(-3.5,3.5),r.uniform(-.5,3.5),a+r.uniform(0,.05),r.uniform(.2,.7),r.uniform(.6,1.3),1))
  if sh=='legs':
    for a,x0 in((2.08,-1),(3.33,1)):
      for i in range(110):A.append(('c',x0+r.uniform(-2.6,2.6),r.uniform(.3,.8),r.uniform(-3,3),r.uniform(-.5,3.4),a+r.uniform(0,.05),r.uniform(.2,.6),r.uniform(.6,1.4),1))
  return A
def pt(P,k,i,sh):
  if sh=='joint':a=P[k][i];return [a[0]+(235 if k=='a' else -195),a[1]+40,a[2]]
  if sh!='roof' or k=='chim':return P[k][min(i,len(P[k])-1)]
  # a tető a géppel együtt süllyed
  z=ld('hz',lambda:[m[13] for m in json.load(open(O+'mech.json'))['roof']['mv']['hull']]);dz=z[i]-z[0];a,b=P['a'][i],P['b'][i];m=[(u+v)/2 for u,v in zip(a,b)]
  if k=='cowl':m=[a[0]+(a[0]-b[0])*.62-1.35*a[2]+107,a[1]+(a[1]-b[1])*.62-.62*a[2]-42,a[2]*1.1]
  if k=='m':return [664,486,m[2]]# a becsapódó szárnyak közös éle a képen
  return [m[0],m[1]-dz*m[2],m[2]]
def fx(sh,i,a):
  t=i/24;P=ld('p'+sh,lambda:json.load(open(O+'pt_'+sh+'.json')));g=np.asarray(Image.open(O+f'mech/{sh}_g/{i+1:04d}.png').convert('RGB').resize((W,H),Image.LANCZOS),float)/255
  k=heat(sh,t);r=np.clip(g[...,0]*k,0,1);hot=np.clip(g[...,1]*k,0,1);g=np.stack([r,np.minimum(hot,r*(.34+.5*hot*r)),np.minimum(g[...,2]*k,r*.12+.45*np.clip(hot-.7,0,1))],2)# a forró fém színe vöröstől sárgáig, zöldes árnyalat nélkül
  a=1-(1-a)*(1-np.clip(g,0,1))
  for nm,k,wm,an,dt,op in S[sh]:
    F=ld('s'+nm,lambda:np.load(O+'fs/'+nm+'.npy'));x,y,pm=pt(P,k,i,sh);f=ndi.gaussian_filter(F[min(i+dt,len(F)-1)].astype(np.float32),(.7,.7,0));sc=wm*pm/f.shape[1];h,w=f.shape[0]*sc,f.shape[1]*sc;x0,y0=x-an[0]*w,y-(1-an[1])*h
    L=np.stack([np.asarray(Image.fromarray(f[...,c]).transform((W,H),Image.AFFINE,(1/sc,0,-x0/sc,0,1/sc,-y0/sc),Image.BICUBIC)) for c in range(4)],2).clip(0,1)
    if nm in('chim',):L=L*np.clip((y+4-np.arange(H))/34,0,1)[:,None,None]# a kémény szája alól nem látszik
    a=a*(1-np.clip(L[...,3:]*op,0,.94))+L[...,:3]*op*1.25
  im=Image.new('RGB',(W*2,H*2));d=ImageDraw.Draw(im)
  for k,x,y,vx,vy,t0,life,sz,gr in ld('k'+sh,lambda:sparks(sh)):
    u=t-t0
    if not 0<=u<life:continue
    X,Y,pm=pt(P,k,i,sh);pos=lambda q:(2*(X+(x+vx*(1-np.exp(-1.2*q))/1.2)*pm),2*(Y-(y+vy*(1-np.exp(-1.2*q))/1.2-.5*9.81*gr*q*q)*pm));e=(1-u/life);c=(255,int(70+150*e*e),int(10+110*e**3));m=min(1,e*2.2);d.line([pos(max(0,u-.022)),pos(u)],fill=tuple(int(q*m) for q in c),width=max(2,int(sz*pm/70)))
  k=np.asarray(im.resize((W,H),Image.LANCZOS),float)/255;b=np.asarray(im.resize((W//2,H//2)).filter(ImageFilter.GaussianBlur(4)).resize((W,H),Image.BICUBIC),float)/255
  return 1-(1-np.clip(a,0,1))*(1-np.clip(k*1.25+b*1.3,0,1))
