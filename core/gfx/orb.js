/* DrillBear v8.43 – a nap és a hold helye (ORBC): tiszta számítás a képernyő képpontjaiban, rajz nélkül.
   Az égitest a végtelenben van: nagyításkor a horizonttal együtt mozog, de sem a mérete, sem a horizont fölötti útja nem nagyítódik.
   A horizont mögül kel föl: u = 0 és 1 mellett épp a homoksík pereme alatt van. */
(function(W){
'use strict';
const num=(v,d)=>Number.isFinite(v)?v:d;
/* o = [x, y, r, a] a világ rajzának koordinátáiban: hely, sugár, a = mennyire van alacsonyan (1 a horizonton, 0 fent).
   u: a nap útja 0…1; hor: a horizont helye a rajz koordinátáiban; zo·az, atx, aty: a nagyítás; w, h: a kijelző (CSS képpont); r: sugár (CSS képpont) */
W.ORBC={place(o,u,hor,zo,az,atx,aty,w,h,r,D){
 u=Math.max(0,Math.min(1,num(u,0)));zo=num(zo,1)>1e-3?num(zo,1):1;az=num(az,1)>1e-3?num(az,1):1;atx=num(atx,0);aty=num(aty,0);w=Math.max(1,num(w,1));h=Math.max(1,num(h,1));r=Math.max(1,num(r,12));
 const e=Math.sin(u*Math.PI),low=Math.max(0,1-e/D.LOW),R=r*(1+D.BIG*low),hs=zo*(az*num(hor,0)+aty),A=Math.max(D.MIN,D.K*Math.min(hs,h*D.TOP));
 o[0]=(w*(.1+.8*u)/zo-atx)/az;o[1]=(hs+R-e*(A+R)-aty*zo)/(zo*az);o[2]=R/(zo*az);o[3]=low;return o}};
})(typeof window!=='undefined'?window:globalThis);
