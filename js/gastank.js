/* DrillBear – nyomástartó gáztartály (GTK, v8.13). Fúrás közben gyűjti a kőzetből felszabaduló gázt; a gombjára (vagy a palackra) koppintva a szelep hangos sziszegéssel lefújja.
   Tele tartállyal a fúrás 20%-kal lassabb, és a gázzseb gáza a járatban marad (js/drivehaz.js); a gépet önmagában nem pusztítja el (tulajdonosi döntés).
   Számok: data/gastank.js, képletek: core/physics/gastank.js, rajz: render/gastank.js, hang: audio/gastank.js.
   Mentés: S.gt = {p: túlnyomás, Pa}; hiányzó vagy hibás mező = üres tartály. Csak futó játékban telik, a háttérben eltelt idő nem számít. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gastank');
const D=W.GTKDATA,C=W.GTKC,L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;let ok=null;
const GTK={on:false/* a szelep nyitva */,t:0/* nyitás óta, mp */,k0:0/* a lefúvatás kezdő nyomása, 0–1 */,said:false,
 st(){const q=S.gt;if(q&&q===ok)return q;return ok=S.gt={p:C.fix(q&&q.p)}},
 live(){return typeof S!=='undefined'&&!!S},
 v(){return GTK.live()?C.frac(GTK.st().p):0},
 stage(){return GTK.live()?C.stage(GTK.st().p):0},
 // a fúrás tempójának szorzója (js/pace.js)
 k(){return GTK.live()?C.speed(GTK.st().p):1},
 // a járatban maradó gáz (js/drivehaz.js)
 gas(ppm){return GTK.live()?C.gas(ppm,GTK.st().p):ppm},
 // telik-e: csak fúrás közben, a felszín alatt
 filling(){return S.mode==='drill'&&S.st!=='idle'&&S.depth>D.DEPTH_M},
 // a gőzsugár ereje a rajzhoz és a hanghoz, 0–1
 jet(){return GTK.on?Math.max(Math.sqrt(GTK.v()),D.JET_MIN*Math.max(0,1-GTK.t/D.BURST_S)):0},
 // a kép rázkódása lefúvatáskor, képpont (index.html)
 sh(){return GTK.on?GTK.jet()*D.JET.SHAKE:0},
 step(dt){const g=GTK.st();
  if(GTK.on){g.p=C.vent(g.p,dt,D.TAU_S);GTK.t+=dt>0?dt:0;if(!(g.p>0)&&GTK.t>=D.BURST_S)GTK.on=false;return}
  if(base()){if(g.p>0)g.p=C.vent(g.p,dt,D.BASE_TAU_S);return}
  if(!GTK.filling())return;
  const a=C.stage(g.p);g.p=C.fill(g.p,dt,W.DRV?DRV.gasAt(S.x,S.depth):0);if(a<2&&C.stage(g.p)===2)GTK.filled()},
 filled(){try{if(W.GTKS)GTKS.full()}catch(e){}try{if(W.FEEL)FEEL.hap([40,50,40])}catch(e){}
  msg('{i:cloud} Megtelt a gáztartály: a fúrás 20%-kal lassabb. Koppints rá!',GTK.said);GTK.said=true},
 // a nyomáscsökkentés gombja (v8.38, tulajdonosi döntés): bármikor nyomható, üres tartálynál is rövidet fúj, és a járat gázát is kiszellőzteti
 tap(){if(!GTK.live()||W.GM&&GM.paused()||GTK.on)return false;GTK.on=true;GTK.t=0;GTK.k0=C.frac(GTK.st().p);
  try{if(W.GTKS)GTKS.vent(GTK.k0)}catch(e){}try{if(W.FEEL)FEEL.hap([25,15,180])}catch(e){}
  try{if(W.DRV)DRV.vent(true)}catch(e){}try{if(W.MOB)MOB.kick()}catch(e){}return true},
 // kiírás: [nyomás, állapot]
 bar(){return(GTK.st().p/UNIT.BAR).toFixed(1).replace('.',W.I18N?I18N.dc:',').replace(/[.,]0$/,'')+' bar'},
 word(){return GTK.on?L('lefúvat','venting'):GTK.stage()===2?L('KOPPINTS!','TAP!'):GTK.filling()?L('töltődik','filling'):GTK.v()>0?'':L('üres','empty')}
};
W.GTK=GTK;
if(W.on)on('sim',real=>{try{if(!GTK.live()||W.GM&&GM.paused())return;const dt=Math.min(real>0?real:0,D.DT_MAX_S);if(dt>0)GTK.step(dt)}catch(e){if(W.DBG)DBG.err='gáztartály: '+(e&&e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
