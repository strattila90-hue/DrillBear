# A fúrás menete a g14 képen (tiszta számítás; a kép és a hang közös forrása): harapás, mélység (m), fordulat (rad/s)
import numpy as np
from telepvag import C14 as C_,L
N14=dict(L)['g14'];ss=lambda u:(u:=min(1,max(0,u)))*u*(3-2*u)
RNG=np.random.default_rng(12);HAR=np.convolve(RNG.uniform(.25,1.75,520),np.hanning(13)/np.hanning(13).sum(),'same').tolist()# a fej egyenetlenül harap: hol megszorul, hol megindul
MELY=np.cumsum([0 if f<C_ else HAR[f]*(.55+.75*min(1,(f-C_)/170)) for f in range(520)]);MELY=(MELY*2.35/MELY[N14]).tolist()
def omega(f):# lassan felpörög, a talajfogáskor visszaesik, aztán a terhelés szerint ingadozik
  if f<C_:return .4+10.4*ss((f-10)/88)
  return 10.8-4.6*float(np.exp(-(f-C_)/16))-1.5*(HAR[min(519,int(f))]-1)
