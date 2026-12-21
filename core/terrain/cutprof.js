/* Drill Up – v7.26: a lemezkar kimart cellái (docs/TERV_v726_lemezkar.md 3. és 11. F3). Tiszta adatszerkezet, Node alatt is fut.
   Koordináták: x (m, jobbra +), y = mélység (m, lefelé +). Fordulónként egy rekord: egy tengelyhez igazított doboz (x0, y0, w × h cella,
   CELL_M oldalú cellák) bitrácsa. Egy cella csak akkor kimart, ha a lemez téglalapja egy adott pillanatban TELJESEN lefedte (mind a négy
   sarka benne volt) – így kőzet csak ott tűnik el, ahol a lánc ténylegesen végigment, előre kiszámolt járatrész nincs.
   • Készlet: CUT_MAX rekord, előre lefoglalt bitrácsokkal (első használatkor, egyszer); képkockánként nincs foglalás.
   • Betelés: a legrégebbi rekord esik ki, de a gép KEEP_M-en belüli rekordja soha. Öregedés: a járatokkal azonos szabály (TNL), csak a
     bázison törlődik. Mentés: [x0 cm, y0 cm, w, h, idő (s), futamhosszak base36-ban, '.'-tal] – sorfolytonos, 0-val kezdődő váltakozó futamok. */
(function(W){
'use strict';
const fin=Number.isFinite;
const CUTP={D:null,M:0,WD:0,X0:null,Y0:null,W:null,H:null,T:null,U:null,B:null,n:0,ver:0,
 init(D){D=D||W.LKDATA;if(CUTP.D===D&&CUTP.B)return;CUTP.D=D;const M=D.CUT_MAX,WD=Math.ceil(D.BOX_MAX*D.BOX_MAX/32);CUTP.M=M;CUTP.WD=WD;
  CUTP.X0=new Float64Array(M);CUTP.Y0=new Float64Array(M);CUTP.W=new Int32Array(M);CUTP.H=new Int32Array(M);CUTP.T=new Float64Array(M);CUTP.U=new Uint8Array(M);
  CUTP.B=new Uint32Array(M*WD);CUTP.n=0;CUTP.ver++},
 reset(){if(!CUTP.B)CUTP.init();CUTP.U.fill(0);CUTP.B.fill(0);CUTP.n=0;CUTP.ver++},
 /* új rekord a (bx0, by0)–(bx1, by1) dobozra; px, py: a gép helye (a közeli rekordot a betelés nem törli). Visszaad: index, vagy −1 */
 add(bx0,by0,bx1,by1,now,px,py){if(!CUTP.B)CUTP.init();const D=CUTP.D,C=D.CELL_M;if(!(fin(bx0)&&fin(by0)&&fin(bx1)&&fin(by1))||bx1<=bx0||by1<=by0)return-1;
  let i=-1;for(let k=0;k<CUTP.M;k++)if(!CUTP.U[k]){i=k;break}
  if(i<0){let bt=Infinity;for(let k=0;k<CUTP.M;k++){if(fin(px)&&fin(py)&&CUTP.dist(k,px,py)<=D.KEEP_M)continue;if(CUTP.T[k]<bt){bt=CUTP.T[k];i=k}}if(i<0)return-1;CUTP.n--}
  const w=Math.min(D.BOX_MAX,Math.ceil((bx1-bx0)/C)),h=Math.min(D.BOX_MAX,Math.ceil((by1-by0)/C));
  CUTP.X0[i]=bx0;CUTP.Y0[i]=by0;CUTP.W[i]=w;CUTP.H[i]=h;CUTP.T[i]=fin(now)?now:0;CUTP.U[i]=1;CUTP.n++;CUTP.B.fill(0,i*CUTP.WD,(i+1)*CUTP.WD);CUTP.ver++;return i},
 del(i){if(i>=0&&i<CUTP.M&&CUTP.U[i]){CUTP.U[i]=0;CUTP.n--;CUTP.ver++}},
 // a doboz távolsága egy ponttól (0, ha benne van)
 dist(i,x,y){const C=CUTP.D.CELL_M,x0=CUTP.X0[i],y0=CUTP.Y0[i],x1=x0+CUTP.W[i]*C,y1=y0+CUTP.H[i]*C,dx=x<x0?x0-x:x>x1?x-x1:0,dy=y<y0?y0-y:y>y1?y-y1:0;return Math.hypot(dx,dy)},
 get(i,ci,cj){if(ci<0||cj<0||ci>=CUTP.W[i]||cj>=CUTP.H[i])return 0;const b=cj*CUTP.W[i]+ci;return (CUTP.B[i*CUTP.WD+(b>>>5)]>>>(b&31))&1},
 set(i,ci,cj){const b=cj*CUTP.W[i]+ci,w=i*CUTP.WD+(b>>>5),m=1<<(b&31);if(CUTP.B[w]&m)return 0;CUTP.B[w]|=m;return 1},
 // (x, y) kimart cellában van-e (bármely rekordban)
 free(x,y){if(!CUTP.B||!CUTP.n||!fin(x)||!fin(y))return false;const C=CUTP.D.CELL_M;
  for(let i=0;i<CUTP.M;i++){if(!CUTP.U[i])continue;const ci=Math.floor((x-CUTP.X0[i])/C),cj=Math.floor((y-CUTP.Y0[i])/C);if(ci>=0&&cj>=0&&ci<CUTP.W[i]&&cj<CUTP.H[i]&&CUTP.get(i,ci,cj))return true}return false},
 /* a lemez téglalapjának kimarása az i. rekordba: a test orra (nx, ny), iránya (hx, hy), a lemez oldala sd (normális: (−hy·sd, hx·sd)),
    hosszanti tartomány a0..a1 (az orrtól, m), keresztirányú b0..b1 (a tengelytől, m). Csak a teljesen lefedett cellák. Visszaad: új cellák száma */
 carve(i,nx,ny,hx,hy,sd,a0,a1,b0,b1){if(i<0||i>=CUTP.M||!CUTP.U[i]||!(b1>b0)||!(a1>a0)||!fin(nx+ny+hx+hy+a0+a1+b0+b1))return 0;
  const C=CUTP.D.CELL_M,st=C*.5,px=-hy*sd,py=hx*sd,X0=CUTP.X0[i],Y0=CUTP.Y0[i],e=1e-9;let k=0;
  for(let a=a0;a<=a1+e;a+=st)for(let b=b0;b<=b1+e;b+=st){const x=nx+hx*a+px*b,y=ny+hy*a+py*b,ci=Math.floor((x-X0)/C),cj=Math.floor((y-Y0)/C);
   if(ci<0||cj<0||ci>=CUTP.W[i]||cj>=CUTP.H[i]||CUTP.get(i,ci,cj))continue;
   let ok=1;for(let c=0;c<4&&ok;c++){const cx=X0+(ci+(c&1))*C-nx,cy=Y0+(cj+(c>>1))*C-ny,ra=cx*hx+cy*hy,rb=cx*px+cy*py;if(ra<a0-e||ra>a1+e||rb<b0-e||rb>b1+e)ok=0}
   if(ok)k+=CUTP.set(i,ci,cj)}
  if(k)CUTP.ver++;return k},
 // a kimart cellák száma (nem a főhurokban: diagnosztika, teszt)
 count(i){let k=0;for(let cj=0;cj<CUTP.H[i];cj++)for(let ci=0;ci<CUTP.W[i];ci++)k+=CUTP.get(i,ci,cj);return k},
 touch(i,now){if(i>=0&&i<CUTP.M&&CUTP.U[i]&&fin(now))CUTP.T[i]=now},
 /* öregedés (a járatokkal együtt, js/aging.js szabálya): life ms (≤ 0: soha), csak a bázison (atBase). Visszaad: törölt rekordok */
 age(life,now,atBase){if(!CUTP.B||!atBase||!(life>0)||!fin(now))return 0;let k=0;for(let i=0;i<CUTP.M;i++)if(CUTP.U[i]&&now-CUTP.T[i]>=life){CUTP.del(i);k++}return k},
 // ---- mentés ----
 enc(i){const W_=CUTP.W[i],H_=CUTP.H[i],N=W_*H_;let s='',run=0,cur=0;
  for(let b=0;b<N;b++){const v=(CUTP.B[i*CUTP.WD+(b>>>5)]>>>(b&31))&1;if(v===cur)run++;else{s+=(s?'.':'')+run.toString(36);cur=v;run=1}}
  s+=(s?'.':'')+run.toString(36);return[Math.round(CUTP.X0[i]*100),Math.round(CUTP.Y0[i]*100),W_,H_,Math.round(CUTP.T[i]/1e3),s]},
 save(){const o=[];if(!CUTP.B)return o;for(let i=0;i<CUTP.M;i++)if(CUTP.U[i])o.push(CUTP.enc(i));return o},
 // betöltés: hibás rekord kimarad; visszaad: betöltött rekordok száma
 load(a){CUTP.reset();if(!Array.isArray(a))return 0;const D=CUTP.D;let k=0;
  for(const r of a){if(k>=CUTP.M)break;if(!Array.isArray(r)||r.length<6)continue;const x0=+r[0]/100,y0=+r[1]/100,w=r[2]|0,h=r[3]|0,t=+r[4]*1e3,s=r[5];
   if(!fin(x0)||!fin(y0)||!(w>0)||!(h>0)||w>D.BOX_MAX||h>D.BOX_MAX||typeof s!=='string')continue;
   const i=CUTP.add(x0,y0,x0+w*D.CELL_M-1e-9,y0+h*D.CELL_M-1e-9,fin(t)?t:0);if(i<0)continue;if(CUTP.W[i]!==w||CUTP.H[i]!==h){CUTP.del(i);continue}
   let b=0,cur=0,bad=false;const N=w*h;for(const p of s.split('.')){const n=parseInt(p,36);if(!(n>=0)||b+n>N){bad=true;break}if(cur)for(let j=b;j<b+n;j++)CUTP.B[i*CUTP.WD+(j>>>5)]|=1<<(j&31);b+=n;cur^=1}
   if(bad||b!==N){CUTP.del(i);continue}k++}
  CUTP.ver++;return k}
};
W.CUTP=CUTP;
if(typeof module!=='undefined'&&module.exports)module.exports=CUTP;
})(typeof window!=='undefined'?window:globalThis);
