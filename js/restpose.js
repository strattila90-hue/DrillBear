/* DrillBear – v7.48: a gép helyzete betöltés után. Eddig mindig vízszintesen, jobbra nézve jelent meg, akkor is, ha egy aknában állt meg.
   RPOSE.of(S): a mentett visszaútból (S.tr: [irány, hossz m] szakaszok) a gép hosszának megfelelő utolsó darab iránya; a gép orra a járat vége felé néz.
   Kimenet: {v:[x,y] egységvektor (y lefelé), ang, yaw, hf, d}: szög (rad), oldal (0 vagy PI), vízszintes nézés (±1), fő irány betűje; null = felszín vagy ismeretlen út.
   Csak olvas, DOM nélkül fut. */
(function(W){
'use strict';
const LEN_M=12,MIN_D_M=1,AX=.12,VEC={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};/* a gép hossza; ennél sekélyebben a felszíni tartás él; ennél kisebb oldalarány (kb. 7 fok) egyenesnek számít */
const of=S=>{if(!S||!(+S.depth>=MIN_D_M)||!Array.isArray(S.tr))return null;let x=0,y=0,left=LEN_M;
 for(let k=S.tr.length-1;k>=0&&left>1e-9;k--){const t=S.tr[k],q=Array.isArray(t)?VEC[t[0]]:null,l=q?+t[1]:NaN;if(!Number.isFinite(l)||l<0)break;const u=Math.min(l,left);x+=q[0]*u;y+=q[1]*u;left-=u}
 const m=Math.hypot(x,y);if(!(m>.05)){x=0;y=1}else{x/=m;y/=m}/* nincs használható út: a mélyben az akna a legvalószínűbb */
 if(Math.abs(x)<AX){x=0;y=y<0?-1:1}else if(Math.abs(y)<AX){y=0;x=x<0?-1:1}
 const f=x<0?-1:1;return{v:[x,y],ang:Math.atan2(y*f,x*f),yaw:f<0?Math.PI:0,hf:f,d:Math.abs(y)>=Math.abs(x)?(y<0?'U':'D'):x<0?'L':'R'}};
W.RPOSE={of};
})(typeof window!=='undefined'?window:globalThis);
