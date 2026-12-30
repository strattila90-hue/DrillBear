# a hangulatfilm hangja: orgona a játék saját akkordjaival (data/score.js dock), szívverés
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'))
import numpy as np,wave
from scipy.signal import fftconvolve,butter,sosfilt
R=44100;D=26;t=np.arange(R*D)/R;L=np.zeros_like(t);hz=lambda m:440*2**((m-69)/12)
CH=[[36,48,60,63,67],[36,48,60,63,68],[39,51,58,63,67,79],[35,47,59,62,67,83]];b=6.5
for i,c in enumerate(CH):
  s=i*b;e=np.clip((t-s+.4)/1.6,0,1)*np.clip((s+b+.9-t)/1.3,0,1);g=(.35+.22*i)
  for m in c:
    for h,a in((1,1),(2,.55),(3,.18),(4,.25),(6,.08),(8,.07)):
      if i<1 and h>3:continue
      L+=e*g*a*np.sin(2*np.pi*hz(m)*h*t*(1+.0004*(m%3-1))+m+h)*(.03 if m<50 else .022)
  for k in range(int(b/.40625)*2):# finom orgonafutam
    ts=s+k*.203125;m=c[2:][[0,1,2,1][k%4]%len(c[2:])]+12;j=int(ts*R);n=min(int(.5*R),len(t)-j)
    if n>0 and i>0:q=np.arange(n)/R;L[j:j+n]+=.013*(1+i*.5)*np.sin(2*np.pi*hz(m)*q)*np.minimum(q/.02,1)*np.exp(-q*6)
rng=np.random.default_rng(1)
for i in range(4):
  for k in range(4):
    for o,a in((.12,1),(.42,.7)):
      j=int((i*b+k*1.6+o)*R);n=min(int(.5*R),len(t)-j);q=np.arange(n)/R;L[j:j+n]+=a*(.16+.07*i)*np.sin(2*np.pi*(46*q+5*(1-np.exp(-q*30))/30*8))*np.exp(-q*11)*np.minimum(q/.006,1)
out=[]
for sd in(1,2):
  r=np.random.default_rng(sd);q=np.arange(int(3.2*R))/R;ir=r.normal(0,1,len(q))*np.exp(-q*2.1);ir=sosfilt(butter(2,3200,fs=R,output='sos'),ir);ir/=np.sqrt((ir**2).sum());out.append(L+.55*fftconvolve(L,ir)[:len(L)])
o=np.stack(out,1);o*=np.minimum(1,np.minimum(t/.5,(D-t)/1.2))[:,None];o=np.tanh(o/abs(o).max()*1.3)*.8
w=wave.open('s.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(np.int16(o*32767).tobytes());w.close()
