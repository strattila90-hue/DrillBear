/* core/game/doom.js – a pusztulás jelenetének tiszta, allokációmentes képletei (számok: data/doom.js). Hibás bemenetre is véges értéket ad. */
(function(W){
'use strict';
const D=W.DOOMDATA,X=W.PHX,P=D.POD;
const h01=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+3.1)*43758.5453;return v-Math.floor(v)};
const ss=u=>{u=X.clamp(X.fin(u,0),0,1);return u*u*(3-2*u)};
const DOOMC={h01,ss,
 // gyűrődés: o[3i] magasság-szorzó, o[3i+1] kitérés (m), o[3i+2] korom 0..1; u = 0 ép … 1 végső. A horpadások egymás után jönnek.
 crumple(o,n,u,seed){u=X.clamp(X.fin(u,0),0,1);seed=X.fin(seed,0);
  for(let i=0;i<n;i++){const a=i/Math.max(1,n);let c=0;
   for(let k=0;k<5;k++){const q=(k+.2+.6*h01(k,seed+1))/5,w=.05+.05*h01(k,seed+2),z=(a-q)/w,s=ss((u-k%3*.16)/.62);c+=s*(.55+.45*h01(k,seed+3))*Math.exp(-z*z)}
   c=X.clamp(c+.22*u*h01(i>>1,seed+4),0,1);
   o[i*3]=1-(1-D.CR_MIN)*c;o[i*3+1]=(h01(i>>2,seed+5)-.5)*1.1*c;o[i*3+2]=X.clamp(.25*u+.75*c,0,1)}return o},
 // a hossz rövidülése
 len(u){return 1-D.CR_LEN*ss(u)},
 // a villanás fényessége t mp-cel a robbanás után; pontosan egy csúcs
 flash(t,low){t=X.fin(t,-1);if(t<=0)return 0;const e=D.HOLD_S,s=D.SOUND_S;let v=t<D.RISE_S?t/D.RISE_S:t<e?1:t<s?1-(1-D.SIL_A)*ss((t-e)/(s-e)):D.SIL_A*Math.exp(-(t-s)/D.FADE_S*2.2);if(v<.004)v=0;return low?v*D.LOW_K:v},
 // a sziluett láthatósága
 sil(t){t=X.fin(t,-1);return ss((t-D.HOLD_S)/.3)*(1-ss((t-D.SOUND_S)/.35))},
 // hely s méterrel a gép orra mögött a megtett úton; o: x, y, dx, dy (a felfelé mutató irány). Az út vége után egyenesen felfelé.
 back(o,tr,x,d,s){x=X.fin(x,0);d=X.fin(d,0);s=Math.max(0,X.fin(s,0));let dx=0,dy=-1;
  if(Array.isArray(tr))for(let k=tr.length-1;k>=0&&s>0;k--){const t=tr[k],l=t?X.fin(+t[1],0):0,m=t&&t[0];if(!(l>0))continue;
   const nx=m==='R'?-1:m==='L'?1:0,ny=m==='D'?-1:m==='U'?1:0;if(!nx&&!ny)continue;dx=nx;dy=ny;const g=Math.min(s,l);x+=dx*g;d+=dy*g;s-=g}
  if(s>0){dx=0;dy=-1;d-=s}o.x=x;o.y=d;o.dx=dx;o.dy=dy;return o},
 // a drón útja az indulás után
 pod(t){t=Math.max(0,X.fin(t,0));const a=P.VMAX/P.ACC;return t<a?.5*P.ACC*t*t:.5*P.ACC*a*a+P.VMAX*(t-a)},
 // eső kő helye 0..1 az útján
 drop(t,h){t=X.fin(t,-1);if(t<=0)return 0;return X.clamp(.5*D.G*t*t/Math.max(1e-3,X.fin(h,1)),0,1)},
 // a mentett roncs ellenőrzése; hibásnál null
 ok(w){return w&&typeof w==='object'&&Number.isFinite(w.a)&&Number.isFinite(w.s)&&w.s>.2&&w.s<4?w:null},
 // a roncs ürege; o: x, d, rx, ry
 pocket(o,x,d,w,roof){const c=Math.cos(w.a),s=Math.sin(w.a),v=Math.abs(s)>.7;o.rx=(v?D.POCK_W:D.POCK_L)*w.s;o.ry=(v?D.POCK_L:D.POCK_W)*w.s;o.x=x-c*D.POCK_C*w.s;o.d=Math.max(o.ry+roof,d-s*D.POCK_C*w.s);return o}
};
W.DOOMC=Object.freeze(DOOMC);
})(typeof window!=='undefined'?window:globalThis);
