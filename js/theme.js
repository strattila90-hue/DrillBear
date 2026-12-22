/* DrillUp – grafikai téma: „Dioráma” (HD-2D), v6.00. v7.14 (tulajdonosi döntés): a Klasszikus téma megszűnt, nincs témaválasztó;
   a régi 'du_theme' kulcs induláskor egyszer törlődik (a mentés nem változik).
   • A lap gyökerén data-theme="…" – a ui.css [data-theme="hd2d"] szabályai ebből dolgoznak (a klasszikus stílus érintetlen).
   • Dioráma módban a játékvilág egy kisebb felbontású pufferbe készül (THEME.wctx), amit a js/hd2dfx.js élesen (pixelesen) nagyít fel
     a valódi vászonra; a kijelzők, feliratok utána, teljes felbontásban kerülnek rá. Így minden meglévő rajzoló modul pixeles lesz,
     egyetlen modul átírása nélkül.
   • THEME.ly(i, c): a réteg színe (a data/theme.js LY palettája; ha nincs, a katalógus saját színe).
   Paraméterek: data/theme.js (THEMEDATA). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('theme');
const D=W.THEMEDATA;
const L=(hu,en)=>{try{return I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const valid=k=>D.KEYS.indexOf(k)>=0;
const read=()=>{try{if(W.localStorage&&W.localStorage.getItem(D.LS)!=null)W.localStorage.removeItem(D.LS)}catch(e){}return D.DEF};/* v7.14: mindig Dioráma */
const THEME={
 cur:read(),
 dpw:1,          // a világpuffer képpontsűrűsége (puffer-képpont / CSS képpont)
 buf:null,bx:null,
 hd(){return THEME.cur==='hd2d'},
 get(){return THEME.cur},
 set(k){THEME.cur=valid(k)?k:D.DEF;THEME.apply();THEME.flush()},/* v7.14: csak 'hd2d' érvényes; nem íródik a tárba */
 apply(){try{const r=typeof document!=='undefined'&&document.documentElement;if(r&&r.dataset)r.dataset.theme=THEME.cur}catch(e){}},
 // váltáskor minden témafüggő gyorsítótár ürül (a következő képkocka újrarajzolja)
 flush(){THEME.buf=null;THEME.bx=null;try{if(typeof TEXL!=='undefined'&&TEXL&&TEXL.length!=null)TEXL.length=0}catch(e){}if(W.HDFX&&HDFX.flush)HDFX.flush();if(W.HSKY&&HSKY.flush)HSKY.flush();if(W.HTEX&&HTEX.flush)HTEX.flush()},
 /* a világpuffer sűrűsége: 1/PIX_CSS, korlátok között; a kijelző sűrűségénél nem nagyobb; nagy kijelzőn a pufferméret korlátos */
 pd(dp,w,h){const d=+dp;
  /* v6.13: Auto módban és kényszerített natívnál a világ a vászon teljes sűrűségén készül (natív DPR vagy a lépcső foka) – csak a memória-biztonsági korlát marad */
  if(W.Gov&&Gov.full&&Gov.full()){let q=d>0&&isFinite(d)?d:1;const a=(+w)*(+h)*q*q;if(a>D.FULL_BUF_PX&&isFinite(a))q*=Math.sqrt(D.FULL_BUF_PX/a);return q>0&&isFinite(q)?q:1}
  let p=cl(1/D.PIX_CSS,D.PIX_MIN_DP,D.PIX_MAX_DP);if(d>0&&isFinite(d))p=Math.min(p,d);
  /* v6.11: a minőség-szabályozó (Gov) szintje szerint is korlátos – lassú gépen kisebb puffer (a lag fő oka a nagy puffer volt) */
  const gq=W.Gov&&Gov.q>=0&&Gov.q<=2?Gov.q|0:2;p=Math.min(p,D.PIX_Q[gq]);
  const a=(+w)*(+h)*p*p;if(a>D.MAX_BUF_PX&&isFinite(a))p*=Math.sqrt(D.MAX_BUF_PX/a);return p>0&&isFinite(p)?p:1},
 /* a világ rajzolási célja Dioráma módban (null = klasszikus: a valódi vászonra rajzolunk) */
 /* v7.08: ha a puffer pontosan akkora lenne, mint a kijelző vászna (cv) – Dioráma módban ez a szokásos eset –, nincs külön puffer:
    a világ közvetlenül a vászonra készül, így elmarad a képkockánkénti teljes képernyős 1:1 másolás (és a puffer memóriája) */
 sv:0,// v7.08: a vásznon nyitott világ-mentés (save) jelzője – kivétel után a következő képkocka zárja
 wctx(w,h,dp,cv){if(!THEME.hd()||!(w>0)||!(h>0)||typeof document==='undefined'||!document.createElement)return null;
  const p=THEME.pd(dp,w,h),bw=Math.max(1,Math.round(w*p)),bh=Math.max(1,Math.round(h*p));
  if(cv&&cv.width===bw&&cv.height===bh&&cv.getContext){const c=cv.getContext('2d',{alpha:false});if(c){if(THEME.buf){THEME.buf=null;THEME.bx=null}THEME.dpw=bw/w;return c}}
  try{if(!THEME.buf){THEME.buf=document.createElement('canvas');THEME.bx=null}const b=THEME.buf;if(b.width!==bw||b.height!==bh){b.width=bw;b.height=bh}
   if(!THEME.bx)THEME.bx=b.getContext('2d',{alpha:false});if(!THEME.bx)return null;THEME.dpw=bw/w;return THEME.bx}catch(e){return null}},
 /* v7.14: legalacsonyabb minőség (Gov.q = 0): élénkebb, telítettebb rétegszín (THEMEDATA.LOQ) – rétegenként gyorsítótárazva, képkockánként nincs foglalás */
 lo(){return!!(W.Gov&&Gov.q===0&&D.LOQ)},
 LYB:[],LYS:[],
 ly(i,c){const b=(THEME.hd()&&D.LY[i])||c;if(!THEME.lo())return b;if(THEME.LYB[i]===b)return THEME.LYS[i];const s=THEME.sat(b,D.LOQ.SAT,D.LOQ.LIT);THEME.LYB[i]=b;THEME.LYS[i]=s;return s},
 /* '#rrggbb' telítettsége ×f, világossága ×l (HSL-ben, korlátozva); rossz bemenetre változatlan */
 sat(hex,f,l){if(typeof hex!=='string'||!/^#[0-9a-fA-F]{6}$/.test(hex))return hex;const v=parseInt(hex.slice(1),16);let r=(v>>16&255)/255,g=(v>>8&255)/255,b=(v&255)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),L0=(mx+mn)/2,d=mx-mn;let h=0,s=0;
  if(d>1e-9){s=L0>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}
  const F=+f>0&&isFinite(f)?+f:1,Lf=+l>0&&isFinite(l)?+l:1;s=cl(s*F,0,1);const Lq=cl(L0*Lf,0,1);
  const q=Lq<.5?Lq*(1+s):Lq+s-Lq*s,p=2*Lq-q,hu=t=>{t=t<0?t+1:t>1?t-1:t;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
  const R=s>0?hu(h+1/3):Lq,G=s>0?hu(h):Lq,B=s>0?hu(h-1/3):Lq,o=x=>('0'+Math.round(cl(x,0,1)*255).toString(16)).slice(-2);return'#'+o(R)+o(G)+o(B)},
 setHTML(){return''}/* v7.14: nincs témaválasztó (csak Dioráma) */
};
W.THEME=THEME;
THEME.apply();
})(typeof window!=='undefined'?window:globalThis);
