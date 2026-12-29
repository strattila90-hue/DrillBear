/* Drill Up – megfordulás lent (U-kanyar, v5.98). Az akna alján a [up]-ra (v8.12: a [up] sosem hívja a csörlőt): a gép két egymás utáni negyedívben
   (le -> oldalra -> fel, az ARC íveivel) megfordul, és orral felfelé, új aknában fúr tovább. Az ív oldala a bázis felé esik.
   Feltétel: lefelé fúrt aknában áll (a visszaút teteje „D”), elég mélyen van az ívhez (UT_MIN_M), és nem zuhan.
   Ha nem lehet, a gép a járatában halad felfelé. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('uturn');
const L=(hu,en)=>{try{return W.I18N&&I18N.lang!=='hu'?en:hu}catch(e){return hu}};
const UT_MARGIN_M=3;   // az ív teteje és a felszín közti biztonsági távolság (m)
const UO={};           // újrahasznosított kimenet (UPD.climb)
const WARN_MS=5000;    // a figyelmeztetések ritkítása (ms)
const UT={told:0,wT:0,
 // felfelé fúrás: a kőzet mellett a gépet is emelni kell (core/physics/updrill.js) – a lefelé fúráshoz mért sebességszorzó
 climb(c){const e=c.L[3]*UNIT.MJ*(1+c.P*UNIT.GPA/PHYSDATA.PRESS_HARDEN_PA)*PHYSDATA.FACE_AREA_M2,chem=c.d[2]*(c.f?c.f.e:0)*UNIT.MJ;
  UPD.climb(UO,e,c.m*(W.FAR?Math.max(.05,FAR.weight()):1),chem);/* v7.62: a mag belsejében fogy a súly */
  if((UO.slip||UO.warn)&&Date.now()-UT.wT>WARN_MS){UT.wT=Date.now();try{toast(UO.slip?L('{i:warn} A gép túl nehéz: a feszítőtalpak nem tartják meg, felfelé nem halad – könnyíts (rakomány, üzemanyag)!','{i:warn} The machine is too heavy: the gripper pads cannot hold it, it cannot climb – lighten it (cargo, fuel)!'):L('{i:warn} A feszítőtalpak a tartóerő határán ('+Math.round(UO.hold*100)+'% tartalék) – felfelé lassan halad.','{i:warn} The gripper pads are at their limit ('+Math.round(UO.hold*100)+'% reserve) – climbing slowly.'))}catch(e){}}
  return UO},
 R(){if(W.GRN&&GRN.on()&&W.GRID&&!(W.ARC&&ARC.on()))return GRID.R(GRID.T_FULL);/* v7.12: rácsos teljes U */return W.ARC&&ARC.R>0?ARC.R:12},
 // milyen módon menjen felfelé a [up]: 'drill' (friss kőzet fölötte), 'uturn' (akna alja), 'climb' (kész járatban felfelé)
 mode(){try{if(typeof S==='undefined'||!(S.depth>0))return 'climb';if(W.NET&&NET.falling)return 'climb';
  const tp=S.tr.at(-1),above=W.NET?NET.ahead(S.x,S.depth,0,-1):0;
  const hw=(W.NET&&NET.hw?NET.hw:0)+.1,below=W.NET?NET.ahead(S.x,S.depth,0,1):0;
  if(tp&&tp[0]==='D'&&below<=hw&&above>hw)return S.depth>UT.R()+UT_MARGIN_M?'uturn':'climb'; // az akna alja: alatta kőzet, fölötte a saját akna
  if(above>hw)return 'climb';                      // a gép fölött kész járat (a saját végének lekerekítése nem az): abban halad
  return 'drill'}catch(e){return 'climb'}},
 start(){if(!W.ARC||!ARC.legs)return false;const side=W.PAD&&S.x>PAD.X?'L':'R',R=UT.R(),legs=ARC.legs('D',side,R,ARC.N);
  ARC.pl={legs,i:0,rem:legs[0][1],tgt:side,cur:'D',next:'U',R};S.ahd='U';S.st=legs[0][0];
  if(!UT.told){UT.told=1;try{msg(L('{i:uturn} Megfordulás: a gép '+R+' m sugarú U-kanyarban megfordul, és felfelé fúr tovább.','{i:uturn} Turning around: the machine makes a U-turn with a '+R+' m radius and drills on upwards.'),true)}catch(e){}}
  return true}};
W.UT=UT;
})(typeof window!=='undefined'?window:globalThis);
