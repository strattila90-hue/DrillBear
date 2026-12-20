/* core/terrain/pockets.js – determinisztikus ásványzseb-mező (v7.09). CLAUDE.md 2.1 core/terrain, 3.
   A világ (x vízszintes, d mélység; m) POCKET.CELL_M méretű cellákra oszlik; minden cellában POCKET.P eséllyel egy zseb van:
   középpont (x, d) a cella belsejében, sugár r ∈ R_M, ásvány a középpont rétegének zseb-ásványaiból (ORES_BY_LAYER) súlyozott
   választással (ritkaság: ár^−RARE_EXP). A cella tartalma a világ magjából és a cella egész koordinátáiból hash-sel adódik: ugyanaz
   a mag mindig ugyanazt a mezőt adja, nem kell menteni (csak a kibányászott zsebek azonosítóit, js/orebind.js).
   A zseb tömege (kg) = M_EQ méternyi fúrás rétegbeli hozama (Ft) × (ár / mértani középár)^VAL_EXP / ár, [KG_MIN, KG_MAX] közé
   szorítva, a zseb méretével (r/R_max)² arányban. Tiszta: DOM nélkül, Node alatt is fut; a cell() / dseg() nem foglal memóriát. */
(function(W){
'use strict';
const SG=new Float64Array(7);   // az utolsó cell(): x, d, r, ásvány-index, réteg, azonosító, kg
function hs(i,j,s,k,salt){let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(s|0,0x85ebca77)^Math.imul(k+11|0,0xc2b2ae3d)^salt;
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/4294967296}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
let ODM=null,HI=0,HJ=0,HS=0,HK=0,HA=0;
const NX=[1,-1,0,0,1,-1,1,-1],ND=[0,0,1,-1,1,1,-1,-1],D2R=Math.PI/180;
// a cella következő hash-értéke (0…1) – modul-szintű számláló, nincs closure
function rn(){return hs(HI,HJ,HS,HK++,HA)}
function lerp(r,u){return r[0]+(r[1]-r[0])*u}
// tükrözés a [o, o+w) sávba (a csoport a cellában marad: a csomópontok cellánként egyediek)
function refl(v,o,w){let t=(v-o)%(2*w);if(t<0)t+=2*w;if(t>=w)t=2*w-t;return o+Math.min(t,w*(1-1e-9))}
function snap(v,o,w,g){let r=Math.round(v/g)*g;if(r>=o+w-1e-9)r-=g;if(r<o-1e-9)r+=g;return r}
function free(c,n,x,d){const b=c*PK.MP;for(let p=0;p<n;p++)if(Math.abs(PK.PX[b+p]-x)<1e-6&&Math.abs(PK.PD[b+p]-d)<1e-6)return false;return true}
function pick(B,u){let q=0;while(q<B.cw.length-1&&u>B.cw[q])q++;return q}
function pick3(w,u){const s=w[0]+w[1]+w[2];u*=s;return u<w[0]?0:u<w[0]+w[1]?1:2}
// egy szakasz a szakasz-tömbökbe: kezdőpont (x, d), szög, hossz, vastagság; a súly a kép területe (L·t + π/4·t²)
function put(e,x,d,a,L,t){const u=Math.cos(a),v=Math.sin(a);PK.SX[e]=x+u*L*.5;PK.SD[e]=d+v*L*.5;PK.SA[e]=a;PK.SU[e]=u;PK.SV[e]=v;PK.SH[e]=L*.5;PK.ST[e]=t;PK.SW[e]=L*t+.785*t*t}
// A5 repedés: a horgony két oldalán 1–3 törött szakasz, a végek felé vékonyodik; esetleg oldalág
function crack(e0,x,d,sc){const P=PK.P,A0=rn()*Math.PI,T=lerp(P.CR_T_M,rn())*sc,nf=P.SEG_N_SIDE[0]+Math.floor(rn()*(P.SEG_N_SIDE[1]-P.SEG_N_SIDE[0]+1)),nb=P.SEG_N_SIDE[0]+Math.floor(rn()*(P.SEG_N_SIDE[1]-P.SEG_N_SIDE[0]+1)),tm=Math.max(1,P.SEG_N_SIDE[1]-1);
 let n=0,bx=x,bd=d,ba=A0;
 for(let sd=0;sd<2;sd++){let px=x,pd=d,a=A0+sd*Math.PI;const m=sd?nb:nf;for(let k=0;k<m;k++){if(k)a+=(rn()-.5)*2*P.CR_BEND_DEG*D2R;const L=lerp(P.CR_L_M,rn())*sc,t=T*(1-P.CR_TAPER*Math.min(1,k/tm));
  put(e0+n,px,pd,a,L,t);n++;px+=Math.cos(a)*L;pd+=Math.sin(a)*L;if(!sd&&!k){bx=px;bd=pd;ba=a}}}
 if(rn()<P.CR_BR_P){let a=ba+(rn()<.5?-1:1)*lerp(P.CR_BR_DEG,rn())*D2R,px=bx,pd=bd;const m=1+Math.floor(rn()*2);for(let k=0;k<m&&n<P.SEG_MAX;k++){if(k)a+=(rn()-.5)*2*P.CR_BEND_DEG*D2R;const L=lerp(P.CR_L_M,rn())*sc;put(e0+n,px,pd,a,L,T*.6);n++;px+=Math.cos(a)*L;pd+=Math.sin(a)*L}}
 return n}
// A5 karmolás: 2–4 párhuzamos, enyhén megtört csík (réteges ásványnál közel vízszintes)
function scratch(e0,x,d,sc,flat){const P=PK.P,A0=flat?(rn()-.5)*2*P.SC_FLAT_DEG*D2R:rn()*Math.PI,m=P.SC_N[0]+Math.floor(rn()*(P.SC_N[1]-P.SC_N[0]+1)),g=lerp(P.SC_GAP_M,rn())*sc,cu=Math.cos(A0),cv=Math.sin(A0);let n=0;
 for(let r=0;r<m&&n+2<=P.SEG_MAX;r++){const off=(r-(m-1)/2)*g,al=(rn()-.5)*1.5*g,a=A0+(rn()-.5)*2*P.SC_SKEW_DEG*D2R,L=lerp(P.SC_L_M,rn())*sc,t=lerp(P.SC_T_M,rn())*sc*(r===0||r===m-1?.8:1),k1=(rn()-.5)*2*P.SC_KINK_DEG*D2R;
  const mx=x+cu*al-cv*off,md=d+cv*al+cu*off,a1=a+k1,a2=a-k1,sx=mx-Math.cos(a1)*L*.5,sy=md-Math.sin(a1)*L*.5;
  put(e0+n,sx,sy,a1,L*.5,t);n++;put(e0+n,mx,md,a2,L*.5,t);n++}
 return n}
// A5 fészek: 3–5 egymásba csúszó folt a horgony körül
function nest(e0,x,d,sc){const P=PK.P,m=P.NE_N[0]+Math.floor(rn()*(P.NE_N[1]-P.NE_N[0]+1));let n=0;
 for(let r=0;r<m;r++){const rr=r?P.NE_R_M*sc*Math.sqrt(rn()):0,an=6.283185307179586*rn(),a=rn()*Math.PI,L=lerp(P.NE_L_M,rn())*sc,t=lerp(P.NE_T_M,rn())*sc,
  ox=x+rr*Math.cos(an)-Math.cos(a)*L*.5,od=d+rr*Math.sin(an)-Math.sin(a)*L*.5;put(e0+n,ox,od,a,L,t);n++}
 return n}
const PK={SG,ok:false,P:null,cs:0,CN:0,MP:0,SM:0,SC:null,KI:null,KJ:null,KS:null,KV:null,KC:null,KU:null,KT:0,PX:null,PD:null,PZ:null,PO:null,PL:null,PI:null,PKG:null,PN:null,PSH:null,PB:null,
 SX:null,SD:null,SA:null,SU:null,SV:null,SH:null,ST:null,SW:null,
 NL:0,LB0:null,LB1:null,PR:null,NAME:[],
 BY:[],// rétegenként: {ix: Int16Array (ásvány-indexek), cw: Float64Array (kumulált súly 0…1), kg: Float64Array (alaptömeg)}
 /* táblák a katalógusból (LY) és az adatból (ORESDATA) – egyszer, betöltéskor; hibás adatnál ok = false (nincs zseb) */
 init(LY,OD0){PK.ok=false;const OD=OD0;if(!LY||!LY.length||!OD||!OD.ORES)return false;const P=OD.POCKET,O=OD.ORES,n=LY.length;PK.P=P;PK.NL=n;
  PK.LB0=new Float64Array(n);PK.LB1=new Float64Array(n);for(let i=0;i<n;i++){PK.LB0[i]=+LY[i][1];PK.LB1[i]=+LY[i][2]}
  PK.PR=new Float64Array(O.length);PK.NAME.length=0;
  for(let k=0;k<O.length;k++){const o=O[k],row=LY[o[3][0]];let pr=0;if(row)for(const m of row[5])if(m[0]===o[1])pr=+m[2];if(!(pr>0))return false;PK.PR[k]=pr;PK.NAME.push(o[1])}
  const bk=x=>x[2]<100?.05:1;PK.BY.length=0;
  for(let li=0;li<n;li++){const ix=[];for(let k=0;k<O.length;k++)if(O[k][3].indexOf(li)>=0)ix.push(k);
   if(!ix.length){PK.BY.push(null);continue}
   const ftm=LY[li][5].reduce((a,x)=>a+x[1]*bk(x)*x[2],0);let lg=0,pmin=Infinity;for(const k of ix){lg+=Math.log(PK.PR[k]);pmin=Math.min(pmin,PK.PR[k])}const ref=Math.exp(lg/ix.length);
   const w=PK.wts(ix.map(k=>Math.pow(PK.PR[k]/pmin,-P.RARE_EXP)),P.W_MIN||0),cw=new Float64Array(ix.length),kg=new Float64Array(ix.length),km=PK.kmax(li);let acc=0;
   for(let q=0;q<ix.length;q++){acc+=w[q];cw[q]=q===ix.length-1?1:acc;const p=PK.PR[ix[q]],v=ftm*P.M_EQ*Math.pow(p/ref,P.VAL_EXP);kg[q]=cl(v/p,P.KG_MIN,km)}
   PK.BY.push({ix:Int16Array.from(ix),cw,kg,km})}
  ODM=OD0;PK.SC=new Uint8Array(O.length);for(let k=0;k<O.length;k++){const c=OD.SHAPE_OF?OD.SHAPE_OF[O[k][0]]:'v';PK.SC[k]=c==='b'?1:c==='n'?2:0}
  let cn=1;while(cn<(P.CACHE|0||512))cn*=2;PK.CN=cn;PK.MP=P.CLU_MAX|0;PK.SM=P.SEG_MAX|0;const np=cn*PK.MP,ne=np*PK.SM;
  PK.KI=new Int32Array(cn);PK.KJ=new Int32Array(cn);PK.KS=new Int32Array(cn);PK.KV=new Uint8Array(cn);PK.KC=new Uint8Array(cn);PK.KU=new Float64Array(cn);PK.KT=0;
  PK.PX=new Float64Array(np);PK.PD=new Float64Array(np);PK.PZ=new Float64Array(np);PK.PO=new Int16Array(np);PK.PL=new Int16Array(np);PK.PI=new Int32Array(np);
  PK.PKG=new Float64Array(np);PK.PN=new Uint8Array(np);PK.PSH=new Uint8Array(np);PK.PB=new Float64Array(np*4);
  PK.SX=new Float64Array(ne);PK.SD=new Float64Array(ne);PK.SA=new Float64Array(ne);PK.SU=new Float64Array(ne);PK.SV=new Float64Array(ne);PK.SH=new Float64Array(ne);PK.ST=new Float64Array(ne);PK.SW=new Float64Array(ne);
  PK.ok=true;return true},
 // v7.10: a réteg legnagyobb zsebtömege (a felső rétegekben kisebb)
 kmax(li){const P=PK.P;return P.KG_MAX_TOP>0&&li<=(P.TOP_LI|0)?Math.min(P.KG_MAX,P.KG_MAX_TOP):P.KG_MAX},
 /* v7.10: részarányok (összeg 1) alsó határral: a határ alá esők pontosan wmin-t kapnak, a többi arányosan osztozik a maradékon */
 wts(w,wmin){const n=w.length,o=new Float64Array(n),fl=new Uint8Array(n);if(!(wmin>0)||wmin*n>=1){const s=w.reduce((a,b)=>a+b,0);for(let i=0;i<n;i++)o[i]=w[i]/s;return o}
  for(let it=0;it<n;it++){let rest=1,s=0;for(let i=0;i<n;i++)if(fl[i])rest-=wmin;else s+=w[i];let ch=false;for(let i=0;i<n;i++){o[i]=fl[i]?wmin:w[i]/s*rest;if(!fl[i]&&o[i]<wmin){fl[i]=1;ch=true}}if(!ch)break}return o},
 // a mélység rétege (−1: a felszín fölött / a Föld középpontján túl)
 layer(d){if(!(d>=0))return -1;for(let i=0;i<PK.NL;i++)if(d<PK.LB1[i])return i;return -1},
 /* v7.20: az (i, j) cella zsebei (0…CLU_MAX) a gyorsítótár egy helyére (slot). A visszatérési érték a zsebek száma; PK.cs = a hely,
    az SG az első zsebet kapja (x, d, méret-változó, ásvány, réteg, azonosító, kg). A tömbök: zsebenként q = hely·MP + p,
    szakaszonként q·SM + k (lásd fill). Gyorsítótár-találatnál nincs számolás; hiánynál sincs foglalás (csak a kizárás-hívás). */
 cell(i,j,s){if(!PK.ok)return 0;i=+i;j=+j;if(!Number.isFinite(i+j))return 0;const c=PK.slot(i|0,j|0,s|0);PK.cs=c;const n=PK.KC[c];if(n)PK.get(c,0);return n},
 get(c,p){const q=c*PK.MP+p;SG[0]=PK.PX[q];SG[1]=PK.PD[q];SG[2]=PK.PZ[q];SG[3]=PK.PO[q];SG[4]=PK.PL[q];SG[5]=PK.PI[q];SG[6]=PK.PKG[q];return q},
 /* kétutas csoport-asszociatív gyorsítótár: a (i, j, s) cella két helyre kerülhet; hiánykor a régebben használt íródik felül */
 slot(i,j,s){let h=Math.imul(i,0x2c1b3c6d)^Math.imul(j,0x297a2d39)^Math.imul(s,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;
  const a=(h&((PK.CN>>1)-1))<<1,b=a+1,u=++PK.KT;
  if(PK.KV[a]&&PK.KI[a]===i&&PK.KJ[a]===j&&PK.KS[a]===s){PK.KU[a]=u;return a}if(PK.KV[b]&&PK.KI[b]===i&&PK.KJ[b]===j&&PK.KS[b]===s){PK.KU[b]=u;return b}
  const c=!PK.KV[a]?a:!PK.KV[b]?b:PK.KU[a]<=PK.KU[b]?a:b;PK.fill(c,i,j,s);PK.KI[c]=i;PK.KJ[c]=j;PK.KS[c]=s;PK.KV[c]=1;PK.KU[c]=u;return c},
 flush(){if(PK.KV)PK.KV.fill(0)},
 // A7: kizárás (barlang levegője, láva) – a js/orebind.js adja; core-ban nincs DOM- / játékállapot-függés
 excl:null,setExcl(f){PK.excl=typeof f==='function'?f:null;PK.flush()},
 // A1: az ércvidék szorzója (0…REG_MAX, várható értéke REG_MAX/2 = 1): lágy értékzaj, kétszeres simítással
 reg(x,d,s){const P=PK.P,R=P.REG_M,gx=x/R,gd=d/R,I=Math.floor(gx),J=Math.floor(gd),sa=(P.SALT|0)^0x3c6ef372;let fx=gx-I,fd=gd-J;fx=fx*fx*(3-2*fx);fd=fd*fd*(3-2*fd);
  const a=hs(I,J,s,90,sa),b=hs(I+1,J,s,90,sa),c=hs(I,J+1,s,90,sa),e=hs(I+1,J+1,s,90,sa);let v=(a+(b-a)*fx)*(1-fd)+(c+(e-c)*fx)*fd;
  v=v*v*(3-2*v);v=v*v*(3-2*v);return P.REG_MAX*v},
 // a cella kitöltése (gyorsítótár-hiánykor): A1–A5, A7
 fill(c,i,j,s){const P=PK.P,cs=P.CELL_M,MP=PK.MP;PK.KC[c]=0;HI=i;HJ=j;HS=s;HK=0;HA=P.SALT|0;
  const m=PK.reg((i+.5)*cs,(j+.5)*cs,s),cc=1+(P.CLU_MAX-1)*m/P.REG_MAX;let ek=1;for(let n=1;n<=Math.floor(cc);n++)ek+=(cc-n)/cc;
  if(rn()>=P.P*m/ek)return;
  const k=Math.min(P.CLU_MAX,1+Math.floor(rn()*cc)),cx=(i+rn())*cs,cd=(j+rn())*cs,sig=lerp(P.CLU_SIG_M,rn()),gc=W.GRIDDATA&&W.GRIDDATA.CELL_M>0?W.GRIDDATA.CELL_M:0;
  const lil=PK.layer(cd),LB=lil>=0?PK.BY[lil]:null,ul=rn();
  for(let p=0;p<k;p++){const u1=rn(),u2=rn(),rr=p?Math.min(2.5*sig,sig*Math.sqrt(-2*Math.log(Math.max(u1,1e-9)))):0,an=6.283185307179586*u2;
   let x=refl(cx+rr*Math.cos(an),i*cs,cs),d=refl(cd+rr*Math.sin(an),j*cs,cs);
   if(gc){x=snap(x,i*cs,cs,gc);d=snap(d,j*cs,cs,gc)}
   const z=lerp(P.R_M,rn()),ua=rn(),ub=rn(),us=rn(),n0=PK.KC[c],q=c*MP+n0;
   if(gc){let ok=free(c,n0,x,d);if(!ok){for(let t=0;t<8&&!ok;t++){const x2=x+NX[t]*gc,d2=d+ND[t]*gc;if(x2>=i*cs-1e-9&&x2<(i+1)*cs-1e-9&&d2>=j*cs-1e-9&&d2<(j+1)*cs-1e-9&&free(c,n0,x2,d2)){x=x2;d=d2;ok=true}}}if(!ok)continue}
   const li=PK.layer(d),B=li>=0?PK.BY[li]:null;if(!B)continue;
   let qq;if(LB&&li===lil&&ua<P.ASSOC)qq=pick(LB,ul);else qq=pick(B,ub);const o=B.ix[qq],kr=z/P.R_M[1];
   const sh=pick3(ODM.SHAPE_W[PK.SC[o]===1?'b':PK.SC[o]===2?'n':'v'],us),sc=z/P.R_REF,sb=q*PK.SM;
   const ns=sh===0?crack(sb,x,d,sc):sh===1?scratch(sb,x,d,sc,PK.SC[o]===1):nest(sb,x,d,sc);
   // a kép kiterjedése (szakaszonként a kapszula CUT_TK·t sugárral) és a tömeg-részarányok
   let x0=x,x1=x,d0=d,d1=d,wt=0;for(let e=sb;e<sb+ns;e++){const hx=Math.abs(PK.SU[e])*PK.SH[e],hd=Math.abs(PK.SV[e])*PK.SH[e],rq=PK.ST[e]*P.CUT_TK;
    x0=Math.min(x0,PK.SX[e]-hx-rq);x1=Math.max(x1,PK.SX[e]+hx+rq);d0=Math.min(d0,PK.SD[e]-hd-rq);d1=Math.max(d1,PK.SD[e]+hd+rq);wt+=PK.SW[e]}
   if(!(d0>=P.DMIN_M)||!(wt>0))continue;
   if(PK.excl&&PK.excl(x,d))continue;
   for(let e=sb;e<sb+ns;e++)PK.SW[e]/=wt;
   PK.PX[q]=x;PK.PD[q]=d;PK.PZ[q]=z;PK.PO[q]=o;PK.PL[q]=li;PK.PSH[q]=sh;PK.PN[q]=ns;
   PK.PI[q]=(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(s+1,83492791)^Math.imul(p+1,0x9e3779b1))|0;
   PK.PKG[q]=cl(B.kg[qq]*kr*kr,P.KG_MIN,B.km);const b4=q*4;PK.PB[b4]=x0;PK.PB[b4+1]=x1;PK.PB[b4+2]=d0;PK.PB[b4+3]=d1;PK.KC[c]=n0+1}},
 /* két szakasz távolsága (0, ha metszik egymást), m – foglalás nélkül */
 dss(ax,ad,bx,bd,cx,cd,ex,ed){const o1=(bx-ax)*(cd-ad)-(bd-ad)*(cx-ax),o2=(bx-ax)*(ed-ad)-(bd-ad)*(ex-ax),o3=(ex-cx)*(ad-cd)-(ed-cd)*(ax-cx),o4=(ex-cx)*(bd-cd)-(ed-cd)*(bx-cx);
  if(((o1>0&&o2<0)||(o1<0&&o2>0))&&((o3>0&&o4<0)||(o3<0&&o4>0)))return 0;const D=PK.dseg;
  return Math.min(D(ax,ad,cx,cd,ex,ed),D(bx,bd,cx,cd,ex,ed),D(cx,cd,ax,ad,bx,bd),D(ex,ed,ax,ad,bx,bd))},
 // a (px, pd) pont távolsága az (x0, d0)–(x1, d1) szakasztól, m
 dseg(px,pd,x0,d0,x1,d1){const ux=x1-x0,ud=d1-d0,L2=ux*ux+ud*ud;let t=L2>1e-12?((px-x0)*ux+(pd-d0)*ud)/L2:0;t=t<0?0:t>1?1:t;const ex=px-x0-t*ux,ed=pd-d0-t*ud;return Math.sqrt(ex*ex+ed*ed)}
};
W.PK=PK;
if(W.LY&&W.ORESDATA)PK.init(W.LY,W.ORESDATA);else{try{if(typeof LY!=='undefined'&&W.ORESDATA)PK.init(LY,W.ORESDATA)}catch(e){}}
})(typeof window!=='undefined'?window:globalThis);
