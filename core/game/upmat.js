/* core/game/upmat.js – a fejlesztések alapanyagának tiszta szabályai (UMTC, v8.18). Node alatt is fut. Tömeg kg, mélység m.
   A polc: {m: {ásvány: kg}, b: {modul: a valaha megépített legmagasabb szint}}. Egy szinthez egyszer kell anyag: gépvesztés után csak pénz. */
(function(W){
'use strict';
const X=W.PHX,D=W.UPMAT,KS=Object.keys(D.K),TOP=D.MAT.length-1,EPS=1e-6,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const lvl=v=>Number.isInteger(v)&&v>=0&&v<=TOP?v:0,obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},kg=v=>typeof v==='number'&&isFinite(v)&&v>0?v:0;
const top=(s,u)=>{let n=0;for(const k of KS)n=Math.max(n,s.b[k],lvl(u[k]));return n};
const C={
 // a szint ásványa, illetve az ehhez a modulhoz kellő tömeg (tized kg-ra kerekítve); ahol nem kell anyag: '' és 0
 mat(l){const a=Number.isInteger(l)?D.MAT[l]:null;return a?a[0]:''},
 need(k,l){const a=Number.isInteger(l)&&l>0?D.MAT[l]:null;return a&&has(D.K,k)?Math.round(a[1]*D.K[k]*10)/10:0},
 // az ásvány első rétege a rétegtáblából, ahol folyamatosan jön (kg/m > 0); nincs ilyen: null
 lay(LY,n){if(LY)for(const L of LY)for(const x of L[5])if(x[0]===n&&x[1]>0)return L;return null},
 // a mentett polc javítása; u: a mostani szintek
 fix(q,u){const o=obj(q),m=obj(o.m),b=obj(o.b),v=obj(u),r={m:{},b:{}};for(const a of D.MAT)if(a&&has(m,a[0])&&kg(m[a[0]]))r.m[a[0]]=m[a[0]];
  for(const k of KS)r.b[k]=Math.max(lvl(b[k]),Math.min(TOP,Number.isFinite(v[k])?Math.max(0,Math.floor(v[k])):0));return r},
 // hiányzó tömeg a szinthez; 0, ha megvan, nem kell, vagy a szint egyszer már megépült
 short(s,k,l){if(l<=s.b[k])return 0;const d=C.need(k,l)-kg(s.m[C.mat(l)]);return d>EPS?d:0},
 ok(s,k,l){return C.short(s,k,l)===0},
 // levonás és a szint megjegyzése; hiánnyal nem nyúl semmihez (false)
 pay(s,k,l){if(!C.ok(s,k,l))return false;if(!(l>s.b[k]))return true;const n=C.mat(l);if(n){const r=kg(s.m[n])-C.need(k,l);if(r>EPS)s.m[n]=r;else delete s.m[n]}s.b[k]=l;return true},
 // ennyi kell összesen: minden még meg nem épített szint a legfejlettebb alkatrész + AHEAD szintig
 goal(s,u){const g={},e=Math.min(TOP,top(s,obj(u))+D.AHEAD);for(const k of KS)for(let l=s.b[k]+1;l<=e;l++){const n=C.mat(l);if(n)g[n]=(g[n]||0)+C.need(k,l)}return g},
 // félretevés a telep készletéből (dp) a célig; a fölösleg visszakerül; igaz, ha mozgott valami
 sweep(s,u,dp){if(!dp)return false;const g=C.goal(s,u);let ch=false;for(let i=0;i<=TOP;i++){const n=C.mat(i);if(!n||n===C.mat(i-1))continue;const h=kg(s.m[n]),d=(g[n]||0)-h;
   if(d>EPS){const a=Math.min(d,kg(dp[n]));if(!(a>0))continue;s.m[n]=h+a;const r=dp[n]-a;if(r>EPS)dp[n]=r;else delete dp[n];ch=true}
   else if(d<-EPS){dp[n]=kg(dp[n])-d;if(h+d>EPS)s.m[n]=h+d;else delete s.m[n];ch=true}}return ch},
 // régi mentés: amennyit egyetlen akna az eddigi legnagyobb mélységig adott, legfeljebb a cél
 credit(s,u,max,LY){const d=X.fin(max,0),g=C.goal(s,u);for(const n in g){const L=C.lay(LY,n);if(!L)continue;const x=L[5].find(q=>q[0]===n),a=Math.min(g[n],x[1]*Math.max(0,Math.min(d,L[2])-L[1]));if(a>kg(s.m[n]))s.m[n]=a}}
};
W.UMTC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
