/* Drill Up – v7.27: csuklós gép – tiszta fizika (docs/TERV_v727_csuklo.md 2.–3.). Node alatt is fut, UI/DOM és S. nélkül.
   Adatok: data/joint.js (ARTDATA). Geometria: core/physics/paddle.js (PDLG: a pálya sokszögvonala, húrhelyzet).
   Koordináták: x (m, jobbra +), y = mélység (m, lefelé +). Az oldal (sd = ±1) normálisa egy rész irányához (hx, hy): (−hy·sd, hx·sd).
   • Póz: az orr a pályán (s ívhossz), a csukló a pálya azon pontja mögötte, amely LF-re van (húr), a farok a csukló mögött LR-re.
     A csuklószög a hátsó rész iránya az elülsőhöz képest (előjeles), legfeljebb JOINT_MAX_RAD.
   • Dörzspajzs: az elülső rész belső oldalán, SH_POS-ra az orr mögött; a kitolás e ∈ [0, SH_OUT]. A lehordott sáv a test síkja és a pajzs
     lapja között. A kanyar sebessége v ≤ A / h, A = GRIND_K · v_névl · k (m²/s), k = clamp(lim/σ, MIN_K, 1)·(1 − WEAR_SLOW·kopás), h a még
     álló kőzet vastagsága a pajzs előtt (m). h = 0: nincs korlát.
   Minden kimenet véges; a függvények nem foglalnak (a pontok a hívó előre lefoglalt tömbjeiben). */
(function(W){
'use strict';
const fin=Number.isFinite,cl=(v,a,b)=>v<a?a:v>b?b:v;
const G=()=>W.PDLG||(typeof require==='function'?require('./paddle.js'):null);
const ART={
 /* póz: o = Float64Array(12): [orr x, y, csukló x, y, farok x, y, elöl irány x, y, hátul irány x, y, csuklószög, csukló ívhossza]; tmp ≥ 2 */
 pose(P,Lc,n,s,D,o,tmp){const g=G();if(!g||!(n>=2)||!fin(s)){ART.zero(o);return o}
  g.at(P,Lc,n,s,tmp);const nx=tmp[0],ny=tmp[1];g.tail(P,Lc,n,s,nx,ny,D.LF_M,tmp);const jx=tmp[0],jy=tmp[1];
  g.locate(P,Lc,n,jx,jy,tmp);const sj=fin(tmp[0])?tmp[0]:s-D.LF_M;g.tail(P,Lc,n,sj,jx,jy,D.LR_M,tmp);const tx=tmp[0],ty=tmp[1];
  let fx=nx-jx,fy=ny-jy,fl=Math.hypot(fx,fy),rx=jx-tx,ry=jy-ty,rl=Math.hypot(rx,ry);
  if(fl>1e-9){fx/=fl;fy/=fl}else{fx=1;fy=0}if(rl>1e-9){rx/=rl;ry/=rl}else{rx=fx;ry=fy}
  let ja=Math.atan2(fx*ry-fy*rx,fx*rx+fy*ry);const m=D.JOINT_MAX_RAD;
  if(ja>m||ja<-m){ja=ja>0?m:-m;const c=Math.cos(ja),sn=Math.sin(ja);rx=fx*c-fy*sn;ry=fx*sn+fy*c}/* a korlát: a hátsó rész iránya elforgatva */
  o[0]=nx;o[1]=ny;o[2]=jx;o[3]=jy;o[4]=jx-rx*D.LR_M;o[5]=jy-ry*D.LR_M;o[6]=fx;o[7]=fy;o[8]=rx;o[9]=ry;o[10]=ja;o[11]=sj;
  for(let i=0;i<12;i++)if(!fin(o[i]))o[i]=0;return o},
 zero(o){for(let i=0;i<12;i++)o[i]=0;o[6]=o[8]=1;return o},
 /* a belső oldal: ahol a csukló a két rész között a kanyar közepe felé hajlik (+1: a bal normál (−hy, hx) felé); egyenesben 0 */
 side(o){const ja=o[10];return ja>1e-4?-1:ja<-1e-4?1:0},
 /* a test próbapontjai: mindkét rész két hosszanti éle (BODY_N+1 pont) + a fej csúcsa. Visszaad: pontszám */
 body(o,D,Q){const N=D.BODY_N,b=D.HALF_W_M;let k=0;
  for(let p=0;p<2;p++){const ax=p?o[2]:o[0],ay=p?o[3]:o[1],hx=p?o[8]:o[6],hy=p?o[9]:o[7],L=p?D.LR_M:D.LF_M;
   for(let sd=-1;sd<=1;sd+=2){const px=-hy*sd,py=hx*sd;for(let i=0;i<=N;i++){const a=-L*i/N;Q[k++]=ax+hx*a+px*b;Q[k++]=ay+hy*a+py*b}}}
  Q[k++]=o[0]+o[6]*D.HEAD_M;Q[k++]=o[1]+o[7]*D.HEAD_M;return k>>1},
 clear(env,x,y,m){return env.free(x,y)&&(m<=0||(env.free(x+m,y)&&env.free(x-m,y)&&env.free(x,y+m)&&env.free(x,y-m)))},
 bodyOK(env,o,Q){const D=env.D,k=ART.body(o,D,Q),m=D.CLR_M-1e-6;for(let j=0;j<k-1;j++)if(!ART.clear(env,Q[j*2],Q[j*2+1],m))return false;return env.free(Q[(k-1)*2],Q[(k-1)*2+1])},
 /* a dörzsölt sáv négy sarka (Q: 8 szám): a lap külső síkjától (b1 = HALF_W − SH_IN + e) befelé SH_T-vel (a test éle alatt kezdődik); sd az oldal, e a kitolás */
 band(o,sd,e,D,Q){const hx=o[6],hy=o[7],px=-hy*sd,py=hx*sd,c=-D.SH_POS_M,h=D.SH_L_M/2,b1=D.HALF_W_M-D.SH_IN_M+cl(fin(e)?e:0,0,D.SH_OUT_M),b0=Math.min(b1,D.HALF_W_M)-D.SH_T_M;
  const a0=c+h,a1=c-h,nx=o[0],ny=o[1];Q[0]=nx+hx*a0+px*b0;Q[1]=ny+hy*a0+py*b0;Q[2]=nx+hx*a0+px*b1;Q[3]=ny+hy*a0+py*b1;Q[4]=nx+hx*a1+px*b1;Q[5]=ny+hy*a1+py*b1;Q[6]=nx+hx*a1+px*b0;Q[7]=ny+hy*a1+py*b0;return Q},
 /* a még álló kőzet átlagos vastagsága a pajzs lapja előtt (m): DEPTH_N ponton a lap külső síkjától a test síkja felé lépkedve az első szabad pontig */
 depth(env,o,sd,e,D){if(!sd)return 0;const hx=o[6],hy=o[7],px=-hy*sd,py=hx*sd,c=-D.SH_POS_M,N=D.DEPTH_N,st=D.DEPTH_STEP_M,b1=D.HALF_W_M-D.SH_IN_M+cl(fin(e)?e:0,0,D.SH_OUT_M),b0=D.HALF_W_M-D.SH_T_M;
  let sum=0;for(let i=0;i<N;i++){const a=c+D.SH_L_M*(i/(N-1)-.5),x0=o[0]+hx*a,y0=o[1]+hy*a;let h=0;for(let b=b1;b>b0;b-=st){if(env.free(x0+px*b,y0+py*b))break;h+=st}sum+=h}
  return sum/N},
 k(lim,sig,minK){const mk=fin(minK)?cl(minK,0,1):.15;if(!(sig>0)||!fin(sig))return 1;if(!(lim>0)||!fin(lim))return mk;return cl(lim/sig,mk,1)},
 // dörzsölési teljesítmény (m²/s): A = GRIND_K · v · k · (1 − WEAR_SLOW · kopás)
 rate(D,v,lim,sig,wear){if(!(fin(v)&&v>0))return 0;const w=cl(fin(wear)?wear:0,0,1);return D.GRIND_K_M*v*ART.k(lim,sig,D.MIN_K)*(1-D.WEAR_SLOW*w)},
 // a kanyar sebessége (m/s): v_névl, de legfeljebb A / h, és legalább V_MIN (ha egyáltalán halad)
 speed(D,v,h,lim,sig,wear){if(!(fin(v)&&v>0))return 0;if(!(fin(h)&&h>1e-6))return v;const A=ART.rate(D,v,lim,sig,wear);return cl(A/h,Math.min(v,D.V_MIN_M_S),v)},
 // kopás egy lépésben: WEAR_K · lehordott terület (h · ds, m²) · σ / 100 MPa
 wear(D,h,ds,sig){if(!(fin(h)&&h>0&&fin(ds)&&ds>0))return 0;const s=fin(sig)&&sig>0?sig:0;return D.WEAR_K*h*ds*Math.min(s,1e4)/100},
 // a pajzs kitolása a cél felé, SH_RATE sebességgel (cél: SH_OUT kanyarban, 0 egyenesben)
 ext(D,e,on,dt){const t=on?D.SH_OUT_M:0,r=D.SH_RATE_M_S*(fin(dt)&&dt>0?dt:0),c=fin(e)?e:0,d=t-c;return cl(Math.abs(d)<=r?t:c+Math.sign(d)*r,0,D.SH_OUT_M)},
 // a csuklószög egyenesedése (zuhanás, megszakítás): állandó szögsebesség, túllendülés nélkül
 relax(D,ja,dt){const a=fin(ja)?ja:0,r=D.JOINT_RATE_RAD_S*(fin(dt)&&dt>0?dt:0);return Math.abs(a)<=r?0:a-Math.sign(a)*r},
 // a húr belógása R sugarú íven c hosszú résznél (ellenőrzéshez és a tervhez): f = R − √(R² − c²/4)
 sag(R,c){if(!(R>0)||!(c>0))return 0;const q=R*R-c*c/4;return q>0?R-Math.sqrt(q):R}
};
W.ART=ART;
if(typeof module!=='undefined'&&module.exports)module.exports=ART;
})(typeof window!=='undefined'?window:globalThis);
