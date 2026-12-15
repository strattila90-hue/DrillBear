/* Drill Up – v6.10 Dioráma: a jármű koszolódása. A föld alatt a gép fokozatosan sáros-poros lesz, a réteg színében
   (fúrás közben gyorsan, haladáskor lassabban, álló helyzetben csak a szálló portól); a felszínen lassan tisztul,
   esőben gyorsan lemosódik (js/hd2dweather.js). A sár alulról fölfelé ül meg: a lánctalp a legsárosabb, a test alja
   közepesen, a test fröccsöket és porfátylat kap. Csak Dioráma módban; a gép rétegére (OUTL) rajzol 'source-atop'
   módon, így a körvonal és a maszk megmarad. Képkockánként nincs foglalás (a sárszín csak rétegváltáskor készül). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dmud');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HMUD;
const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const hx=(c,i)=>parseInt(c.slice(1+i*2,3+i*2),16);
const h2=v=>{const s=(v|0).toString(16);return s.length<2?'0'+s:s};
let SPL=null;// fröccsök: x, y, sugár, küszöb (Float32Array, egyszer)
function spl(t){if(SPL)return SPL;const n=t.SPLAT_N,a=new Float32Array(n*4);for(let i=0;i<n;i++){const u=hs(i*3.7+1),y=t.BODY[0]+(t.BODY[1]-t.BODY[0])*(1-u*u);
 a[i*4]=t.X[0]+(t.X[1]-t.X[0])*hs(i*7.1+2);a[i*4+1]=y;a[i*4+2]=t.SPLAT_R[0]+(t.SPLAT_R[1]-t.SPLAT_R[0])*hs(i*5.3+3);a[i*4+3]=.15+.85*hs(i*9.9+4)}SPL=a;return a}
const M={v:0,col:'#3a2a1a',dry:'#a89a80',src:'',
 // a sár színe a réteg színéből (csak ha változik)
 tint(c){const t=D();if(!t||typeof c!=='string'||c===M.src||!/^#[0-9a-f]{6}$/i.test(c))return;M.src=c;const k=t.DARK_K,b=t.DARK;
  M.col='#'+h2(hx(c,0)*(1-k)+hx(b,0)*k)+h2(hx(c,1)*(1-k)+hx(b,1)*k)+h2(hx(c,2)*(1-k)+hx(b,2)*k);const e=t.DRY,q=t.DRY_K;
  M.dry='#'+h2(hx(c,0)*(1-q)+hx(e,0)*q)+h2(hx(c,1)*(1-q)+hx(e,1)*q)+h2(hx(c,2)*(1-q)+hx(e,2)*q)},
 // dt: s; ry: a gép mélysége (m); act: mozog; dr: fúr; rain: 0..1 (eső erőssége a felszínen)
 step(dt,ry,act,dr,rain){const t=D();if(!t||!(dt>0)||!Number.isFinite(dt))return;const d=Math.min(dt,t.DT_MAX);
  if(Number.isFinite(ry)&&ry>t.UG_M)M.v+=d*(dr?t.UP[0]:act?t.UP[1]:t.UP[2]);
  else M.v-=d*t.DN*(1+(Number.isFinite(rain)?cl(rain,0,1):0)*t.RAIN_K);
  M.v=cl(M.v,0,1)},
 // c: a gép rétegének vászna, transzformációja a gép rendszere (m)
 paint(c){const t=D(),v=M.v;if(!t||!(v>t.MIN))return;const ga=c.globalAlpha,op=c.globalCompositeOperation;c.globalCompositeOperation='source-atop';c.fillStyle=M.col;
  const X0=t.X[0],XW=t.X[1]-t.X[0];
  // alulról fölfelé sűrűsödő sár (sávonként), a lánctalp a legsárosabb
  for(let i=0;i<t.BANDS.length;i++){const b=t.BANDS[i];c.globalAlpha=v*b[2];c.fillRect(X0,b[0],XW,b[1]-b[0])}
  // fröccsök a testen (száradt, világosabb sár): a koszosabb gépen több
  c.fillStyle=M.dry;const s=spl(t);for(let i=0;i<t.SPLAT_N;i++){const o=i*4;if(v<s[o+3])continue;c.globalAlpha=t.SPLAT_A*Math.min(1,(v-s[o+3])*3);const r=s[o+2];c.beginPath();c.ellipse(s[o],s[o+1],r*(1.2+s[o+3]*1.6),r,s[o+3]*1.2-.6,0,6.2832);c.fill();if(s[o+3]>.6){c.fillRect(s[o]+r*1.6,s[o+1]+r*.4,r*.7,r*.6)}}
  // lefolyó csíkok a test oldalán
  if(v>t.DRIP_V){c.fillStyle=M.col;c.globalAlpha=(v-t.DRIP_V)*t.DRIP_A;for(let i=0;i<t.DRIP_N;i++){const x=X0+XW*hs(i*4.4+7),y=t.BODY[0]+(t.BODY[1]-t.BODY[0])*(.3+.5*hs(i*2.2+5));c.fillRect(x,y,t.DRIP_W,t.BODY[1]-y)}}
  c.globalAlpha=ga;c.globalCompositeOperation=op}
};
W.HMUD=M;
})(typeof window!=='undefined'?window:globalThis);
