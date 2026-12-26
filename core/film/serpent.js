/* DrillBear™ – Gro'Mor testének térbeli csavarvonala a belső mag körül (v7.81). Tiszta számítás, DOM nélkül.
   SERP.at(p, o): p 0 a farok hegye, 1 a nyak; o = [x, y, mélység (+: elöl), félvastagság], Föld-sugárban, y lefelé. */
(function(W){
'use strict';
const D=W.GROMOR,num=v=>Number.isFinite(v)?v:0,cl=v=>v<0?0:v>1?1:v;
const SERP={
 at(p,o){p=cl(num(p));const a=D.A1-(1-p)*D.TURNS*Math.PI*2,r=D.RHO0+(D.RHO1-D.RHO0)*p,z=Math.cos(a);o[0]=r*Math.sin(a);o[1]=r*D.TILT*z+(p-.5)*D.DRIFT;o[2]=z;o[3]=D.TH*(.12+.88*Math.pow(cl(p/.45),.8));return o},
 // hányszor éri körbe a valódi hosszával az adott sugarú (km) gömböt
 wraps(km){return D.LEN_KM/Math.max(2*Math.PI*Math.max(num(km),0),1e-6)}
};
W.SERP=SERP;if(typeof module!=='undefined')module.exports=SERP;
})(typeof window!=='undefined'?window:globalThis);
