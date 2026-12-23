/* core/physics/tapping.js – v7.31: csapolás az öntödében (tulajdonos). CLAUDE.md 2.1, 3.
   Tiszta, determinisztikus, allokációmentes: nincs DOM, vászon, hang vagy játékállapot. Idő s, hossz m, sebesség m/s, hő °C.
   Az állapot a játékidőből (t) számolódik, nem lépésenként: háttérből visszatérve sem ugrik, és nincs felzárkóztatás.
   Ciklus (TAPDATA.PH_S): 0 nyitás – a csapolónyílást kifúrják, a vége felé megindul a fém
                          1 folyás  – teljes folyam, a csatorna megtelik, az üstök sorban megtelnek
                          2 zárás   – a nyílást agyaggal betömik, a folyam elapad, a csatorna kiürül
                          3 hűlés   – a csatornában maradt fém kérgesedik és sötétedik
   Hő (Newton-hűlés): T(kor, d) = T_k + (T0 − T_k)·e^(−kor/τ(d)), τ(d) = τ_mag·(1 − d) + τ_szél·d; d = 0 a folyam magja, 1 a széle.
   Egy pont kora a csatornában: folyás alatt x / v (a nyílástól megtett út ideje), a folyam elapadása után ehhez jön a zárás óta eltelt idő.
   Kéreg: c = 1 − e^(−kor/τ_kéreg); a repedések a kéreg és a mag hője között (CRACK_K).
   Szikrák: ballisztikus pálya a nyílásból, z(τ) = z0 + v_z·τ − g·τ²/2; füst: emelkedő, táguló folt. Az eredmények a kapott Float32Array-be. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('tapping');
const D=W.TAPDATA;if(!D)return;
const fin=(v,d)=>Number.isFinite(v)?v:d;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const hs=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)};
const P=D.PH_S,CYC=P[0]+P[1]+P[2]+P[3];
const TAP={CYC,
 // fázis: p (0..3), k (0..1 a fázison belül), u (0..1 a cikluson belül), open (a nyílás 0..1), flow (a folyam erőssége 0..1),
 // since (a folyam elapadása óta eltelt idő, s; folyás alatt 0), n (a ciklus sorszáma)
 p:0,k:0,u:0,open:0,flow:0,since:0,n:0,
 at(t){t=Math.max(0,fin(+t,0));const n=Math.floor(t/CYC);let r=t-n*CYC;TAP.n=n;TAP.u=cl(r/CYC,0,1);TAP.since=0;
  if(r<P[0]){const k=r/P[0];TAP.p=0;TAP.k=k;TAP.open=k;TAP.flow=cl((k-(1-D.OPEN_RAMP))/D.OPEN_RAMP,0,1)}
  else if((r-=P[0])<P[1]){TAP.p=1;TAP.k=r/P[1];TAP.open=1;TAP.flow=1}
  else if((r-=P[1])<P[2]){const k=r/P[2];TAP.p=2;TAP.k=k;TAP.open=1-k;TAP.flow=(1-k)*(1-k);TAP.since=r}
  else{r-=P[2];TAP.p=3;TAP.k=r/P[3];TAP.open=0;TAP.flow=0;TAP.since=P[2]+r}
  TAP.k=cl(fin(TAP.k,0),0,1);TAP.open=cl(fin(TAP.open,0),0,1);TAP.flow=cl(fin(TAP.flow,0),0,1);return TAP.p},
 // a fém kora (s) a nyílástól x méterre, az utolsó at() hívás szerint
 age(x){return Math.max(0,fin(+x,0))/Math.max(D.FLOW_V_MS,1e-6)+TAP.since},
 // hő (°C): kor (s), d = 0 mag … 1 szél
 temp(age,d){age=Math.max(0,fin(+age,0));d=cl(fin(+d,0),0,1);const tau=Math.max(D.TAU_CORE_S*(1-d)+D.TAU_EDGE_S*d,1e-6);
  return D.T_AMB_C+(D.T_TAP_C-D.T_AMB_C)*Math.exp(-age/tau)},
 // a felszín kérgesedése 0..1
 crust(age){age=Math.max(0,fin(+age,0));return 1-Math.exp(-age/Math.max(D.TAU_CRUST_S,1e-6))},
 // a repedések hője: a kéreg (szél) és a mag között
 crack(age){return TAP.temp(age,1)+(TAP.temp(age,0)-TAP.temp(age,1))*D.CRACK_K},
 // hő -> színindex (TAPDATA.COL): 0 fehér-sárga … COL.length−1 sötét vörös
 col(T){T=fin(+T,0);const C=D.COL_T;for(let i=0;i<C.length;i++)if(T>=C[i])return i;return C.length-1},
 // a salak különválása a csatorna x/len hányadánál: 0 (keveredik) … 1 (a gát után teljesen külön)
 slag(f){f=cl(fin(+f,0),0,1);return cl((f-D.SLAG_AT)/Math.max(1-D.SLAG_AT,1e-6)*3,0,1)},
 // szint -> fokozat (0..2) és méretek: L.r, L.h (olvasztó), L.len (csatorna), L.n (üstök)
 L:{tier:0,r:0,h:0,len:0,n:0},
 layout(lv){lv=Math.max(0,fin(+lv,0)|0);const A=D.TIER_AT,T=D.TIERS;let i=0;for(let j=0;j<A.length;j++)if(lv>=A[j])i=j;const L=TAP.L;
  L.tier=i;L.r=T.R[i];L.h=T.H[i];L.len=T.LEN[i];L.n=T.N[i];return L},
 // az i. üst telítettsége (0..1) a ciklusban: folyás alatt sorban telnek (a csatorna végéhez legközelebbi először), hűléskor telik marad
 fill(i,n){n=Math.max(1,fin(+n,1)|0);i=cl(fin(+i,0)|0,0,n-1);const p=TAP.p;if(p===0)return 0;if(p>=2)return 1;return cl(TAP.k*n-i,0,1)},
 // melyik üstbe folyik most (−1: egyikbe sem)
 active(n){n=Math.max(1,fin(+n,1)|0);if(TAP.p===1)return Math.min(n-1,Math.floor(TAP.k*n));if(TAP.p===2&&TAP.flow>.05)return n-1;if(TAP.p===0&&TAP.flow>.05)return 0;return -1},
 // i. szikra t-kor a nyílásnál (x0, y0, z0): o[0..3] = x, y, z, élet (1 friss … 0 kihunyt; 0 = nem látszik). A nyílás a +y felé néz.
 spark(i,t,x0,y0,z0,o){t=Math.max(0,fin(+t,0));const L0=D.SPARK_LIFE_S[0],L1=D.SPARK_LIFE_S[1],life=L0+(L1-L0)*hs(i+1),ph=hs(i+2)*life,c=(t+ph)/life,m=Math.floor(c),tau=(c-m)*life;
  const st=t-tau;TAP.at(st);const on=Math.max(TAP.flow*(.35+.65*TAP.open),TAP.p===0?TAP.open*.4:0);/* nyitáskor a lándzsa már szikrázik */TAP.at(t);if(!(hs(i*7+m*13)<on)){o[0]=x0;o[1]=y0;o[2]=z0;o[3]=0;return o}
  const v=D.SPARK_V[0]+(D.SPARK_V[1]-D.SPARK_V[0])*hs(i+3+m*5),a=(hs(i+4+m*3)-.5)*2.2,el=.15+hs(i+5+m)*.9,vh=v*Math.cos(el),vz=v*Math.sin(el);
  o[0]=x0+Math.sin(a)*vh*tau;o[1]=y0+Math.cos(a)*vh*tau;o[2]=Math.max(0,z0+vz*tau-D.G_MS2*tau*tau*.5);o[3]=cl(1-tau/life,0,1);return o},
 // i. füstfolt t-kor a pont fölött: o = x, y, z, élet (1..0), sugár (m); erősség a folyammal
 smoke(i,t,x0,y0,z0,o){t=Math.max(0,fin(+t,0));const Ls=D.SMOKE_LIFE_S,c=(t/Ls+hs(i+9)),m=Math.floor(c),u=c-m,dr=(hs(i+11+m)-.5)*1.4;
  o[0]=x0+dr*u+u*.6;o[1]=y0+(hs(i+13+m)-.5)*1.2*u;o[2]=z0+D.SMOKE_RISE_MS*Ls*u;o[3]=cl(1-u,0,1);o[4]=D.SMOKE_R[0]+(D.SMOKE_R[1]-D.SMOKE_R[0])*u;return o}
};
W.TAP=TAP;
})(typeof window!=='undefined'?window:globalThis);
