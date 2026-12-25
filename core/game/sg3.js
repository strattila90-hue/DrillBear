/* core/game/sg3.js – az SG-3 számításai: olajmélység, önálló fúrás, óránkénti bevétel. Tiszta, Node alatt is fut. SI; idő ms-ban, pénz Ft. */
(function(W){
'use strict';
const D=W.SG3DATA,fin=v=>W.PHX.fin(+v,0),pos=v=>Math.max(0,fin(v)),HOUR_MS=3600e3;
const O={d:0,used:0,oil:false,out:false},P={ft:0,t:0};
W.SG3C=Object.freeze({
 // az olaj mélysége a mentés magjából (egész szám); ugyanaz a mag mindig ugyanazt adja
 oil(seed){let h=(fin(seed)|0)^0x5bd1e995;h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);h=(h^h>>>15)>>>0;return Math.round(D.OIL_MIN+(D.OIL_MAX-D.OIL_MIN)*h/4294967295)},
 /* fúrás s másodpercig: d mélység, down db szár van lent, stock db a raktárban, oil az olaj mélysége, k a tempó szorzója.
    used: ennyi szár megy le a raktárból; oil: elérte; out: elfogyott a szár. Az eredmény újrahasznosított objektum. */
 drill(d,down,stock,oil,s,k){d=pos(d);down=pos(down)|0;stock=pos(stock)|0;oil=pos(oil);const L=D.PIPE_M,max=(down+stock)*L;
  let n=Math.min(d+D.ROP_MS*pos(k)*pos(s),max);n=Math.max(d,oil>d?Math.min(n,oil):d);
  O.d=n;O.used=W.PHX.clamp(Math.ceil((n-1e-9)/L)-down,0,stock);O.oil=n>=oil-1e-9;O.out=!O.oil&&n>=max-1e-9;return O},
 /* a t0 óta járó bevétel now-kor: egész Ft és az új időbélyeg (a töredék nem vész el). Visszaállított órára 0. */
 pay(t0,now){t0=fin(t0);now=fin(now);const el=now-t0,cap=D.CAP_H*HOUR_MS,q=D.HOUR_FT/HOUR_MS;
  if(!(el>0)){P.ft=0;P.t=now;return P}if(el>=cap){P.ft=Math.round(cap*q);P.t=now;return P}P.ft=Math.floor(el*q+1e-9);P.t=t0+P.ft/q;return P}
});
})(typeof window!=='undefined'?window:globalThis);
