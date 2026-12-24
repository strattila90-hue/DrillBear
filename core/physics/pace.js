/* core/physics/pace.js – v7.53: a fúrás látható tempója a fej szintjéből. Tiszta, determinisztikus, allokációmentes; SI.
     v_fej  = V0 · (V1/V0)^(f/(n−1))                      egyenletes arányú szintek
     f_kő   = A0 / (A0 + A1·min(r, R_MAX))                r = nyomószilárdság / fej-határ (a ROP ellenállás-tagja, puha kőzetre normálva)
     f_telj = clamp((P/P_ref)^EXP, LO, HI)                P_ref = a fejjel egy szinten lévő meghajtás teljesítménye
     v      = v_fej · f_kő · f_telj · mod                 mod = terhelés (WOB), motor, kopás, geomechanika szorzata
   A kopás (1/m) a ROP.rate-ből jön, a tempó nem változtatja. Üzemanyag: kg/m = ṁ / (v_fiz · max(1, v/v_fiz)). */
(function(W){
'use strict';
const K=W.PHYSDATA,X=W.PHX,D=W.PACEDATA;
function bit(f,n){const u=n>1?X.clamp(X.fin(f,0)/(n-1),0,1):0;return D.V0_MPS*Math.pow(D.V1_MPS/D.V0_MPS,u)}
function rock(r){return K.ROP_A0/(K.ROP_A0+K.ROP_A1*X.clamp(X.fin(r,K.ROP_R_MAX),0,K.ROP_R_MAX))}
function power(p,ref){return p>0&&ref>0?X.clamp(Math.pow(p/ref,D.POW_EXP),D.POW_LO,D.POW_HI):p>0?1:0}
function speed(f,n,r,p,ref,mod){return X.clamp(X.fin(bit(f,n)*rock(r)*power(p,ref)*mod,0),0,D.V1_MPS*D.POW_HI*2)}
W.PACEP=Object.freeze({bit,rock,power,speed});
})(typeof window!=='undefined'?window:globalThis);
