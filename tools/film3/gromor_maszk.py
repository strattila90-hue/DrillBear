# Gro'Mor alakjának maszkja a tulajdonos mintaképén (gromor_minta.jpg): középvonal és félszélesség, a szélét a GrabCut pontosítja. maszk() → 0…1, a kép méretében
import os,numpy as np,cv2
H=os.path.dirname(os.path.abspath(__file__))
TEST=([(760,350,45),(650,300,60),(520,275,85),(400,275,85),(300,350,110),(275,450,118),(275,550,112),(350,660,120),(470,790,120),(620,930,120),(760,1060,120),(900,1180,130),(1060,1290,135),(1250,1390,120),(1450,1430,90),(1700,1440,110)],
 [(1760,1440,130),(1950,1330,170),(2060,1200,130),(2130,1100,65),(2090,980,75),(2000,890,85),(1880,840,80),(1760,830,70)],
 [(1980,1250,150),(1830,1120,100),(1700,1000,95),(1610,900,100),(1560,800,105),(1540,700,92),(1590,600,92),(1690,540,65),(1800,545,58),(1950,580,58),(2080,600,62),(2200,630,50),(2310,658,24)],
 [(1540,980,70),(1420,1060,75),(1300,1150,50)],[(2300,1060,45),(2420,1120,75),(2510,1250,70),(2490,1420,80)])
SZARV=([(1330,145,5),(1500,155,11),(1650,200,18),(1780,300,26),(1880,400,32),(1970,480,40),(2030,540,45)],[(1570,145,5),(1750,150,13),(1900,200,20),(2010,290,26),(2070,390,32),(2085,480,30),(2070,540,30)],[(1390,250,5),(1550,265,11),(1700,320,20),(1820,400,24),(1930,480,25),(2000,530,25)],[(1740,232,7),(1880,250,13),(1980,310,18),(2040,400,20),(2060,480,20)])
def cso(sh,L,k,p=0):
  m=np.zeros(sh,np.uint8)
  for P in L:
    for a,b in zip(P,P[1:]):
      for u in np.linspace(0,1,40):x,y,r=[a[i]+(b[i]-a[i])*u for i in range(3)];cv2.circle(m,(int(x),int(y)),max(1,int(r*k+p)),1,-1)
  return m
def maszk():
  a=cv2.imread(H+'/gromor_minta.jpg');sh=a.shape[:2];g=np.full(sh,cv2.GC_BGD,np.uint8)
  for L,k,p in((TEST,1.12,10),(SZARV,1.2,8)):g[cso(sh,L,k,p)>0]=cv2.GC_PR_BGD
  for L,k in((TEST,.95),(SZARV,.9)):g[cso(sh,L,k)>0]=cv2.GC_PR_FGD
  for L,k in((TEST,.68),(SZARV,.45)):g[cso(sh,L,k)>0]=cv2.GC_FGD
  q=cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);s=cv2.resize(g,(q.shape[1],q.shape[0]),interpolation=cv2.INTER_NEAREST);cv2.grabCut(q,s,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
  m=((s==1)|(s==3)).astype(np.float32);return np.clip(cv2.GaussianBlur(cv2.resize(m,(sh[1],sh[0])),(0,0),1.5),0,1)
if __name__=='__main__':
  a=cv2.imread(H+'/gromor_minta.jpg');m=maszk();cv2.imwrite(H+'/out/gm_maszk.jpg',cv2.resize(np.uint8(a*(m[...,None]*.9+.1)),None,fx=.6,fy=.6))
