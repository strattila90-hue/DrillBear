# Hangkép mérése: python3 hangmero.py ind.wav tól:ig … → sávonkénti arány (dB), átlagos és csúcsszint
import wave,sys,numpy as np
w=wave.open('out/'+sys.argv[1]);x=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,2)/32768;R=w.getframerate();print('\ncsúcs',round(abs(x).max(),3));B=(20,60,120,250,500,1000,2000,4000,8000,16000);print('sávok',B)
for q in sys.argv[2:]:
  a,b=map(float,q.split(':'));s=x[int(a*R):int(b*R)].mean(1);F=abs(np.fft.rfft(s))**2;f=np.fft.rfftfreq(len(s),1/R);print(q,round(10*np.log10((s**2).mean()),1),[round(float(10*np.log10(F[(f>=l)&(f<h)].sum()/F.sum())),1) for l,h in zip(B,B[1:])])
