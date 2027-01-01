#!/usr/bin/env python3
# Gro'Mor új, kristályos alakja a játékban, a tulajdonos mintaképéből (tools/film3/gromor_minta.jpg, maszk: gromor_maszk.py):
#  fej   → data/gmhead.js (a lézerszkenner pontfelhője, orrával lefelé = a haladás iránya; szeme nincs)
#  kepek → assets/story/ep/gk.webp (fej és nyak átlátszó háttérrel), gv.webp (a mag és a test a fej nélkül)
# Futtatás a tools/film3 maszkjával: python3 tools/gromor_kristaly.py <nézőkép mappa>
import sys,os,numpy as np,cv2
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R+'/tools/film3')
import gromor_maszk as GM
S=sys.argv[1];a=cv2.imread(R+'/tools/film3/gromor_minta.jpg');m=GM.maszk();H,W=m.shape
# a fej és a nyak külön rétege: a nyaki ív és a szarvak; a nyak alja lágyan átmegy a testbe
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);lap=m*(xx>1290)*(xx<2400)*(1-np.clip((yy-930)/170,0,1))
lap*=1-np.clip((xx-np.interp(yy,[720,860,1100],[1668,1700,1850]))/26,0,1)*np.clip((yy-700)/24,0,1)# a hátsó hurok a háttéré
n,lab,st,_=cv2.connectedComponentsWithStats((lap>.15).astype(np.uint8));k=lab[640,2200];lap=lap*(lab==k)
# ---- pontfelhő: a fej és a szarvak, orral lefelé forgatva
P0=np.array((1990.,600.));a0=np.arctan2(665-560,2345-1990);rot=np.pi/2-a0;k=184/1130
M=np.array([[np.cos(rot)*k,-np.sin(rot)*k,0],[np.sin(rot)*k,np.cos(rot)*k,0]]);ZW,ZH=120,184;c=M[:,:2]@P0;M[:,2]=np.array((52,118))-c
fm=lap*(1-np.clip((1760-xx)/30,0,1)*(yy>np.interp(xx,[1300,1760],[330,520])))
g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),2.2)
f=cv2.warpAffine(g,M,(ZW,ZH),flags=cv2.INTER_AREA);q=cv2.warpAffine(fm.astype(np.float32),M,(ZW,ZH),flags=cv2.INTER_AREA)
AX=58;h_=np.hstack([f[:,AX:AX+56][:,::-1],f[:,AX:AX+56]]);q_=np.hstack([q[:,AX:AX+56][:,::-1],q[:,AX:AX+56]]);f,q,ZW=h_,q_,112# felülnézet: a szarvas oldal a két oldalra tükrözve
ed=np.hypot(cv2.Sobel(f,cv2.CV_32F,1,0),cv2.Sobel(f,cv2.CV_32F,0,1));ed/=np.percentile(ed[q>.4],96);ri=(q>.3)&(cv2.erode((q>.3).astype(np.uint8),np.ones((3,3)))==0)
# ugyanez kicsiben, tónusokkal: a könyv borítójára és a Föld-metszetre (data/gromor.js HEAD, 27 × 36)
qs=cv2.resize(q,(23,36),interpolation=cv2.INTER_AREA);fs=cv2.resize(f*q,(23,36),interpolation=cv2.INTER_AREA)/np.maximum(qs,.05);tv=np.where(qs>.2,np.clip(2+(fs/235)**1.2*7,2,9),0).astype(int)
HD=["".join(map(str,[0,0]+list(r)+[0,0])) for r in tv]
import re;gp=R+'/data/gromor.js';G_=open(gp).read();G_=re.sub(r"HEAD:\[.*?\],HEYE",lambda _:"HEAD:[\n"+",\n".join("  '%s'"%r for r in HD)+"],HEYE",G_,count=1,flags=re.S);open(gp,'w').write(G_);print("\n".join(HD))
rg=np.random.default_rng(3);pr=np.where(q>.3,.12+.55*np.clip(ed,0,1),0);pr[ri]=.95;O=''
ys,xs=np.nonzero(rg.random(pr.shape)<pr);v=np.zeros((ZH,ZW),np.uint8)
for y,x in zip(ys,xs):
  b=8 if ri[y,x] else int(np.clip(1+f[y,x]/255*6+2*min(1,ed[y,x]),1,8));O+=chr(48+x//10)+chr(48+x%10)+chr(48+y//10)+chr(48+y%10)+str(b);v[y,x]=90+b*20
print('pontok',len(ys));cv2.imwrite(S+'/fejpont.png',cv2.resize(v,None,fx=5,fy=5,interpolation=cv2.INTER_NEAREST))
O=O.replace('\\','\\\\')
open(R+'/data/gmhead.js','w').write("""/* Gro'Mor kristályos feje pontfelhőként, a lézerszkennerhez: a tulajdonos mintaképéből, felülnézetben, orrával lefelé; szeme nincs. Készíti: tools/gromor_kristaly.py.
   Pontonként 5 jel: x tízes, x egyes, y tízes, y egyes ('0' + érték), fényesség 1–8. CX, CY: a nyak csatlakozása. */
(function(W){
'use strict';
W.GMHEAD={W:%d,H:%d,CX:56,CY:100,P:"%s"}
})(typeof window!=='undefined'?window:globalThis);
"""%(ZW,ZH,O))
# ---- rétegek a 6. átvezetőhöz: 1390 képpont magas
s=1390/H;sz=(round(W*s),1390);x0,x1=round(1290*s),round(2400*s)
bg=cv2.resize(a,sz,interpolation=cv2.INTER_AREA);ml=cv2.resize(lap.astype(np.float32),sz)
d=8;sb=cv2.resize(bg,None,fx=1/d,fy=1/d,interpolation=cv2.INTER_AREA);sm=cv2.dilate((cv2.resize(ml,(sb.shape[1],sb.shape[0]))>.02).astype(np.uint8),np.ones((5,5)))
ip=cv2.inpaint(sb,sm,9,cv2.INPAINT_TELEA);ip=cv2.resize(cv2.GaussianBlur(ip,(0,0),1.2),sz,interpolation=cv2.INTER_CUBIC);w=cv2.GaussianBlur(cv2.dilate((ml>.02).astype(np.float32),np.ones((9,9))),(0,0),5)
w=w*(1-np.clip((np.mgrid[0:sz[1],0:sz[0]][0]/s-860)/90,0,1))# a nyak töve a háttérben is megmarad
bg2=np.uint8(np.clip(bg*(1-w[...,None])+ip*w[...,None],0,255));cv2.imwrite(R+'/assets/story/ep/gv.webp',bg2,[cv2.IMWRITE_WEBP_QUALITY,74])
ma=np.clip((ml-.12)/.8,0,1);sp=np.dstack([bg,np.uint8(ma*255)])[:round(1120*s),x0:x1];cv2.imwrite(R+'/assets/story/ep/gk.webp',sp,[cv2.IMWRITE_WEBP_QUALITY,82]);print('gv',bg2.shape,'gk',sp.shape,'x0',x0)
t=bg2.copy();o=sp[...,3:]/255.;t[:sp.shape[0],x0:x1]=t[:sp.shape[0],x0:x1]*(1-o)+sp[...,:3]*o;cv2.imwrite(S+'/gv.jpg',np.hstack([cv2.resize(bg2,None,fx=.5,fy=.5),cv2.resize(t,None,fx=.5,fy=.5)]))
