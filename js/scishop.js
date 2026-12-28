/* Drill Up – a Tudományos központ boltja: labor, szeizmográf, szonda és térképkijelző egy kártyán (az épületre vagy a táblájára koppintva,
   js/surface.js showCard). A vásárlást a LAB / SZ / SMAP meglévő függvényei végzik; itt csak a lista készül. Kinézet: ui/screens/science.css. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('scishop');
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,CL=()=>LAB.COST,CS=()=>SZ.COST;
const SHOP={
 // egy sor: ikon, név, állapot, leírás, gomb (c: ár, 0 = nincs vétel; ok: teljesül-e a feltétel)
 row(ic,n,st,ds,c,ok,act,lb){const can=ok&&S.cash>=c&&base();return`<div class="shR"><span class="shI">${ic}</span><span class="shN"><b>${n}</b><em>${st}</em><small>${ds}</small></span>${c?`<button type="button" class="du-btn ${can?'du-btn--primary':'du-btn--secondary'} du-btn--compact${can?' ntf':''}" ${can?'':'disabled'} onclick="SHOP.do('${act}')"><span>${lb}</span><span>${ft(c)}</span></button>`:`<i class="shO">{i:check}</i>`}</div>`},
 html(){const g=GEO.ens(),l=g.lab.lv,z=g.sz.lv,m=SMAP.own(),n=g.sz.stock+g.sz.sens.length,B=L('Beszerzés','Buy'),U=L('Fejlesztés','Upgrade'),lv=k=>k+'/3';
  return`<div class="srh"><b>{i:micro} Tudományos központ</b><button class="du-btn du-btn--secondary du-btn--icon du-btn--compact srx" aria-label="Bezár" onclick="SRF.close()">{i:close}</button></div>`
  +SHOP.row('{i:micro}',L('Labor','Lab'),lv(l),[L('Kőzet, hő, nyomás, szilárdság','Rock, heat, pressure, strength'),L('Ásványok és sűrűség; szonda 1,5 km','Minerals and density; probe 1.5 km'),L('Olaj- és gázjelzés; szonda 2 km','Oil and gas detection; probe 2 km'),L('Teljes elemzés','Full analysis')][l],l<3?CL()[l+1]:0,true,'lab',l?U:B)
  +SHOP.row('{i:dish}',L('Szeizmográf','Seismograph'),lv(z),[L('Rengésjelzés 2 km-ig','Quake warning up to 2 km'),L('Rengésjelzés 4 km-ig','Quake warning up to 4 km'),L('Rengésjelzés 6 km-ig','Quake warning up to 6 km'),L('Rengésjelzés 6 km-ig','Quake warning up to 6 km')][z],z<3?CS()[z+1]:0,true,'sz',z?U:B)
  +SHOP.row('{i:pin}',L('Szonda','Probe'),n+'/8',z?L('Felderíti a környékét a térképen','Reveals its surroundings on the map'):L('Előbb szeizmográf kell','Needs a seismograph first'),n<8?SZ.SCOST:0,z>0,'sn',B)
  +SHOP.row('{i:map}',L('Térképkijelző','Map display'),m?L('megvan','owned'):'',m?L('A pult Tudomány oldalán kapcsolod be','Switch it on on the Science page of the dashboard'):l?L('Barlangok, tavak, olaj- és gázmezők','Caves, lakes, oil and gas fields'):L('Előbb a labor kell','Needs the lab first'),m?0:MAPDATA.COST,l>0,'mp',B)},
 do(a){if(a==='lab')LAB.buy();else if(a==='sz')SZ.buy();else if(a==='sn')SZ.buySensor();else if(a==='mp')SMAP.buy();try{save()}catch(e){}SRF.showCard('lab')},
 // van-e első vétel, amire most telik (a labor szintjét a SRF.todo nézi)
 cost(){try{const g=GEO.ens(),a=g.sz.lv<1&&S.cash>=CS()[1]?CS()[1]:0,b=g.lab.lv>0&&!SMAP.own()&&S.cash>=MAPDATA.COST?MAPDATA.COST:0;return a&&b?Math.min(a,b):a||b}catch(e){return 0}},
 todo(){return SHOP.cost()>0}
};
W.SHOP=SHOP;
})(typeof window!=='undefined'?window:globalThis);
