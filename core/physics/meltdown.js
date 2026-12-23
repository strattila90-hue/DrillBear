/* core/physics/meltdown.js – v7.25.2: a Tesztüzem olvadása és robbanása (tulajdonos 2026-12-21, docs/TERV_v7252.md). CLAUDE.md 2.1, 3.
   Tiszta, determinisztikus, allokációmentes: nincs DOM, vászon, hang vagy játékállapot. Idő s, hossz m, sebesség m/s, hő °C.
   Fázisok (t = a csúszka végpontja óta eltelt idő):
     1 fehér izzás  0 … WHITE_S       a kijelzett hő 1300 °C-ról MELT_T_C-ig nő
     2 olvadás      WHITE_S … BOOM_S  elemenként és oszloponként: m(t, u) = smooth(clamp((t − WHITE_S − kezdés − FRONT_S·(1 − u)) / időtartam, 0, 1)) · roskadás
                                      (v7.30: a hő a fejtől hátrafelé terjed; csepegő fém: gyűlés, esés v' = v + g·dt, fröccs)
     3 robbanás     BOOM_S …          a töredékek ballisztikusan repülnek: v' = v + g·dt, x' = x + v·dt, egyszer pattannak (BOUNCE),
                                      a csarnok falairól és mennyezetéről WALL_E-vel visszaverődnek,
                                      a talajon csúsznak (a = −μ·g), megállnak (REST_V alatt)
     4 nyugalom     minden töredék áll
   Hűlés a robbanás után: T = T_AMB + (MELT_T − T_AMB) · e^(−(t − BOOM_S)/τ).
   Töredék-állapot (Float32Array, töredékenként 8 érték): x, y, vx, vy, φ, ω, pattant (0/1), nyugszik (0/1). y lefelé nő, a talaj y = gy.
   Minden kimenet véges és korlátozott; NaN / ∞ bemenet nem jut ki. */
(function(W){
'use strict';
const D=W.TSTDATA,X=W.PHX,ST=8,N=D.FRAG.length;
const cl=(v,a,b)=>X.clamp(X.fin(v,a),a,b);
const sm=k=>k*k*(3-2*k);
// determinisztikus 0…1 zaj egész indexből (nincs Math.random: a teszt és a rajz ismételhető)
function h01(i,s){let x=((i|0)*374761393+(s|0)*668265263)|0;x=(x^(x>>>13))*1274126177|0;x^=x>>>16;return(x>>>0)/4294967296}
const MELT={N,ST,
 S:new Float32Array(N*ST),
 t:-1,acc:0,gy:0,armed:0,
 // a végpont elérése: a fázisóra indul
 start(){MELT.t=0;MELT.acc=0;MELT.armed=0},
 // fázis az időből: 0 nincs, 1 fehér izzás, 2 olvadás, 3 robbanás (repülés), 4 nyugalom
 phase(t){t=X.fin(t,-1);if(t<0)return 0;if(t<D.WHITE_S)return 1;if(t<D.BOOM_S)return 2;return MELT.armed&&MELT.rest()?4:3},
 // a kijelzett hőmérséklet (°C)
 temp(t){t=X.fin(t,-1);if(t<0)return D.T_MAX;if(t<D.WHITE_S)return D.T_MAX+(D.MELT_T_C-D.T_MAX)*t/D.WHITE_S;if(t<D.BOOM_S)return D.MELT_T_C;
  return cl(D.T_AMB_C+(D.MELT_T_C-D.T_AMB_C)*Math.exp(-(t-D.BOOM_S)/Math.max(D.COOL_TAU_S,1e-6)),D.T_AMB_C,D.MELT_T_C)},
 // izzás 0…1 a robbanás után (a darabok és a tócsa kihűlése)
 heat(t){return cl((MELT.temp(t)-D.T_AMB_C)/Math.max(D.MELT_T_C-D.T_AMB_C,1e-6),0,1)},
 // elem indexe kulcsból (D.EL sorrend); ismeretlen = test
 ei(k){for(let i=0;i<D.EL.length;i++)if(D.EL[i][0]===k)return i;return 2},
 // az elem roskadása 0…roskadás (a t a fázisidő)
 // v7.30: u (0 hátul … 1 a fej csúcsa) – a hőfront a fejtől hátrafelé FRONT_S alatt ér végig; u nélkül a fej ideje
 mf(i,t,u){const e=D.EL[i|0]||D.EL[2];t=X.fin(t,-1);u=cl(X.fin(u,1),0,1);const k=cl((t-D.WHITE_S-e[1]-D.FRONT_S*(1-u))/Math.max(e[2],1e-6),0,1);return sm(k)*e[3]},
 // v7.30: egy oszlop izzása 0…1 – a front odaérésétől GLOW_S alatt (a fej azonnal kezd)
 glow(u,t){t=X.fin(t,-1);u=cl(X.fin(u,1),0,1);if(t<0)return 0;return sm(cl((t-D.FRONT_S*(1-u))/Math.max(D.GLOW_S,1e-6),0,1))},
 // ---- v7.30: csepegő fém (képpontban; a hívó adja a talajt és a nehézségi gyorsulást képpont/s²-ben) ----
 // csepp-tár: cseppenként x, y, vy, r, állapot (0 szabad, 1 gyűlik, 2 esik, 3 fröccsen), kor
 DP:new Float32Array(D.DRIP_N*6),dl:0,
 drip(x,y,r){x=X.fin(x,NaN);y=X.fin(y,NaN);if(!Number.isFinite(x)||!Number.isFinite(y))return -1;const P=MELT.DP;for(let i=0;i<D.DRIP_N;i++){const o=i*6;if(P[o+4]!==0)continue;
  P[o]=x;P[o+1]=y;P[o+2]=0;P[o+3]=cl(r,.5,D.DRIP_R1*2);P[o+4]=1;P[o+5]=0;return i}return -1},
 dripStep(dt,gy,g){dt=cl(dt,0,D.MAX_DT);if(!(dt>0))return;gy=X.fin(gy,0);g=Math.max(0,X.fin(g,0));const P=MELT.DP;
  for(let i=0;i<D.DRIP_N;i++){const o=i*6,st=P[o+4];if(st===0)continue;P[o+5]+=dt;
   if(st===1){if(P[o+5]>=D.DRIP_GROW_S){P[o+4]=2;P[o+5]=0;P[o+2]=0}}
   else if(st===2){P[o+2]+=g*dt;P[o+1]+=P[o+2]*dt;if(P[o+1]>=gy){P[o+1]=gy;P[o+4]=3;P[o+5]=0;MELT.dl++}}
   else if(P[o+5]>=D.SPLASH_S){P[o+4]=0;P[o+5]=0}
   if(!Number.isFinite(P[o+1])||!Number.isFinite(P[o+2])){P[o+4]=0;P[o+1]=gy;P[o+2]=0}}},
 // aktív cseppek száma (tesztekhez, rajzhoz)
 drips(){const P=MELT.DP;let n=0;for(let i=0;i<D.DRIP_N;i++)if(P[i*6+4]!==0)n++;return n},
 // a pont (u, v a befoglaló téglalapban) eleme – D.BANDS elsőbbségi sorrendben
 band(u,v){u=X.fin(u,0);v=X.fin(v,0);for(let i=0;i<D.BANDS.length;i++){const b=D.BANDS[i];if(u>=b[1]&&u<b[3]&&v>=b[2]&&v<b[4])return MELT.ei(b[0])}return MELT.ei('body')},
 // egy oszlop-szelet roskadása: felső szél y0, magasság h (m vagy px – arányos), talaj gy, roskadás m, oszlop-zaj n (0…1)
 // -> a kirajzolt felső szél és magasság (o[0], o[1]; a hívó adja a 2 elemű tömböt)
 slump(y0,h,gy,m,n,o){y0=X.fin(y0,0);h=Math.max(0,X.fin(h,0));gy=X.fin(gy,y0+h);m=cl(m,0,1);n=cl(n,0,1);
  const k=cl(m*(1-D.DRIP_K+D.DRIP_K*(.5+n)),0,1),nh=h*(1-D.SQUASH*k),bot=Math.max(y0+h,gy),top=y0+(bot-nh-y0)*k;
  o[0]=Math.min(top,bot-nh);o[1]=nh;return o},
 h01,
 // indulás: töredékek középpontja (cx, cy tömb, m), a robbanás középpontja (ex, ey), a talaj (gy), mag (seed)
 init(cx,cy,ex,ey,gy,seed){const S=MELT.S;MELT.acc=0;MELT.armed=1;MELT.gy=X.fin(gy,0);ex=X.fin(ex,0);ey=X.fin(ey,0);
  for(let i=0;i<N;i++){const o=i*ST,x=X.fin(cx[i],ex),y=Math.min(X.fin(cy[i],ey),MELT.gy);let dx=x-ex,dy=y-ey;const l=Math.hypot(dx,dy);
   if(l>1e-6){dx/=l;dy/=l}else{dx=h01(i,seed)-.5;dy=-1}
   if(dy>-D.UP_MIN){dy=-D.UP_MIN;const r=Math.sqrt(Math.max(0,1-dy*dy));dx=(dx>=0?1:-1)*r}
   const v=D.V0+(D.V1-D.V0)*h01(i,seed+1);
   S[o]=x;S[o+1]=y;S[o+2]=dx*v;S[o+3]=dy*v;S[o+4]=0;S[o+5]=(h01(i,seed+2)*2-1)*D.SPIN;S[o+6]=0;S[o+7]=0}},
 // egy fix lépés (s)
 step(dt){dt=cl(dt,0,D.MAX_DT);if(!(dt>0))return;const S=MELT.S,gy=MELT.gy,g=D.G;
  for(let i=0;i<N;i++){const o=i*ST;if(S[o+7])continue;
   let vy=S[o+3]+g*dt,vx=S[o+2];let x=S[o]+vx*dt,y=S[o+1]+vy*dt;S[o+4]=X.fin(S[o+4]+S[o+5]*dt,0);
   if(x<D.WALL_L){x=D.WALL_L;vx=Math.abs(vx)*D.WALL_E;S[o+5]*=-.6}else if(x>D.WALL_R){x=D.WALL_R;vx=-Math.abs(vx)*D.WALL_E;S[o+5]*=-.6}
   if(y<D.CEIL){y=D.CEIL;vy=Math.abs(vy)*D.WALL_E}
   if(y>=gy){y=gy;if(!S[o+6]&&vy>D.REST_V){vy=-vy*D.BOUNCE;vx*=.7;S[o+5]*=.6;S[o+6]=1}else{vy=0;const dv=D.MU*g*dt;vx=Math.abs(vx)<=dv?0:vx-(vx>0?dv:-dv);S[o+5]*=Math.max(0,1-4*dt);
    if(Math.abs(vx)<D.REST_V){vx=0;S[o+5]=0;S[o+7]=1}}}
   S[o]=X.fin(x,0);S[o+1]=Math.min(X.fin(y,gy),gy);S[o+2]=X.fin(vx,0);S[o+3]=X.fin(vy,0)}},
 // képkocka: fix lépésekre bontva (akkumulátor); t a fázisidő
 adv(dt){dt=cl(dt,0,D.MAX_DT);if(MELT.t<0)return;MELT.t+=dt;if(MELT.t<D.BOOM_S||!MELT.armed)return;MELT.acc+=dt;let k=0;while(MELT.acc>=D.FIXED_DT&&k<64){MELT.step(D.FIXED_DT);MELT.acc-=D.FIXED_DT;k++}if(k>=64)MELT.acc=0},
 rest(){const S=MELT.S;for(let i=0;i<N;i++)if(!S[i*ST+7])return false;return true},
 // a töredékek mozgási energiája (J/kg összegben) – a tesztek a lecsengést nézik
 ke(){const S=MELT.S;let e=0;for(let i=0;i<N;i++){const o=i*ST;e+=.5*(S[o+2]*S[o+2]+S[o+3]*S[o+3])}return e},
 reset(){MELT.t=-1;MELT.acc=0;MELT.armed=0;const A=MELT.S;A.fill(0);MELT.DP.fill(0);MELT.dl=0}
};
W.MELT=MELT;
})(typeof window!=='undefined'?window:globalThis);
