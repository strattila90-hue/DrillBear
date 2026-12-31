# hány százaléknál jár a gépindítás számolása
import os,re,time
s=open('telepfilm.py').read();FULL=eval(re.search(r'^FULL=(dict\(.*?\))#',s,re.M).group(1))
N=dict(k1=216,k2=144,k3=144,k4=168,k5=120,k6=192,k7=120,k8=192,k9=96,k10=168,k11=192,k12=120,k13=168,k14=192,trafo=96,pult=120,start=72);W=dict(k8=2.2,k14=1.6,k7=1.5,k9=1.3)
tot=don=0;out=[]
for k,n in N.items():
  F=[f for f in range(1,n+1) if f==n or f%2 or any(a<=f<=b for a,b in FULL.get(k,()))];d=sum(os.path.exists(f'out/mech/{k}/{f:04d}.png') for f in F);w=W.get(k,1);tot+=w*len(F);don+=w*d;out.append(f'{k} {d}/{len(F)}')
print(round(100*don/tot,1),'%',' '.join(out))
