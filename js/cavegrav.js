/* js/cavegrav.js – v7.13 C: gravitáció a barlangokban (CAVG). A geometria a core/terrain/cavefloor.js (CFL), az esés maga a
   meglévő zuhanás-fizika (js/tunnels.js NET: zuhanófék, fékasszisztens, becsapódási sérülés) – itt csak azt döntjük el, hogy
   a barlangban van-e alatta szabad tér, hol a fenék, és hogy a gép a fenéken halad-e.
   • Iránytól függetlenül esik (D, L, R, álló, felfelé is), ha a fenék fölött CAVE_FALL_MIN_M-nél nagyobb a rés; kisebb résnél a fenékre ereszkedik.
   • A fenéken halad: vízszintes mozgásnál a fenék a járható lejtésig szabad tér, a gép követi a fenék ívét.
   • Tóban (lake) a víztükör alatt lassan süllyed (LAKE_VT_MS); a víz a becsapódást is felfogja.
   • A felúton (HAZA, vagy visszafelé a saját útján) a csörlő tartja – ott nincs gravitáció, hogy haza lehessen jutni.
   • Lefelé fúráskor és íves forduló alatt a fenékre nem húz vissza: a fenékről le lehet fúrni (v7.19 J3).
   • A Pokol bejárata (lávató, js/lavalake.js) kimarad: ott a láva saját szabályai érvényesek.
   noGC: a barlang-keresés (CAV.near, foglal) ritkítva fut (elmozdulás vagy idő szerint), képkockánként csak számolás van. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('cavegrav');
const P=()=>W.PHYSDATA,F=()=>W.CFL;
const LOOK_M=1,LOOK_S=.4;// újrakeresés: ennyi elmozdulás vagy idő után
const CAVG={cur:null,cid:0,ct:'',lx:NaN,ld:NaN,lt:0,t:0,fall:0,sink:0,told:0,acc:0/* J1: még be nem írt függőleges út (m, + lefelé) */,
 hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return(h>>>0)%100000||1},
 // a gép körüli barlang (ritkítva frissül); null, ha nincs
 look(x,d,force){const c=CAVG.cur,f=F();
  if(c&&!force){const g=f.gap(c,x,d,.3);if(g===g&&g>-.3)return c}
  if(!force&&Math.abs(x-CAVG.lx)<LOOK_M&&Math.abs(d-CAVG.ld)<LOOK_M&&Date.now()-CAVG.lt<LOOK_S*1e3){if(c)CAVG.drop();return null}
  CAVG.lx=x;CAVG.ld=d;CAVG.lt=Date.now();let best=null;
  if(W.CAV&&CAV.near&&d>3){try{const L=CAV.near(x-1,x+1,d-1,d+1);for(let i=0;i<L.length;i++){const k=L[i];if(k.t==='hell')continue;const g=f.gap(k,x,d,.3);if(g===g&&g>-.3){best=k;break}}}catch(e){}}
  if(!best){CAVG.drop();return null}CAVG.cur=best;CAVG.cid=CAVG.hash(best.id);CAVG.ct=best.t;return best},
 drop(){CAVG.cur=null;CAVG.cid=0;CAVG.ct=''},
 // képkockánként (NET.physics elején): idő és a napló-állapot
 tick(dt){CAVG.t+=+dt||0;const n=W.NET,on=typeof S!=='undefined'&&n&&n.falling&&CAVG.cur;CAVG.fall=on?1:0;CAVG.sink=on&&CAVG.wet(S.x,S.depth)?1:0},
 // v7.49 J4: földet érés után a napló-állapot azonnal törlődik (álló gépnél a tick már nem fut le újra)
 land(){CAVG.fall=CAVG.sink=0},
 /* v7.49 J1: a fenék ívét követő lépések gyűjtője: a verembe csak CAVE_TRAIL_MIN_M nettó út után kerül egy elem (képkockánként egy helyett).
    flush: hazaindulás, mentés, irányparancs, fúrás, a barlang elhagyása előtt a maradékot is beírja, hogy a visszaút pontosan a felszínig érjen */
 note(dd){if(!Number.isFinite(dd))return;CAVG.acc+=dd;if(Math.abs(CAVG.acc)>=P().CAVE_TRAIL_MIN_M)CAVG.flush()},
 flush(){const a=CAVG.acc;if(a===0)return;CAVG.acc=0;if(typeof S==='undefined'||!(S.depth>3)||!W.NET||!NET.trail||!Number.isFinite(a))return;NET.trail(a>0?'D':'U',Math.abs(a))},
 inAir(x,d){const g=CAVG.gapAt(x,d);return g===g},
 // a gép a barlangban van-e (fenék fölött, a mennyezet alatt)
 gapAt(x,d){const c=CAVG.look(x,d);if(!c)return NaN;const g=F().gap(c,x,d,.3);return g>-.3?g:NaN},
 // a fenék mélysége az (x, d) pontban (NaN: nincs barlang); a gép a fenék fölött EPS-szel áll
 floorAt(x,d){const g=CAVG.gapAt(x,d);return g===g?d+Math.max(0,g-P().CAVE_FLOOR_EPS_M):NaN},
 wet(x,d){const c=CAVG.cur;if(!c||c.t!=='lake')return false;const g=F().gap(c,x,d,.3);return g===g&&d>F().lakeTop(c,P().LAKE_SURF_K)},
 // a csörlő tartja: HAZA, vagy a saját útján visszafelé felfelé
 held(){if(typeof S==='undefined')return true;if(S.st==='H'||S.bkh)return true;const tp=S.tr&&S.tr.length?S.tr[S.tr.length-1]:null;return S.st==='U'&&!!tp&&tp[0]==='D'},
 // legyen-e szabadesés (a NET.physics nem-zuhanó ágából)
 should(){if(typeof S==='undefined'||!(S.depth>3)||W.DEMO&&DEMO.at(S.depth)||CAVG.held())return false;const g=CAVG.gapAt(S.x,S.depth);return g===g&&g-P().CAVE_FLOOR_EPS_M>P().CAVE_FALL_MIN_M},
 // kis rés: a fenékre ereszkedik / felkapaszkodik (a visszaút-verembe is beírja); felfelé (nem a saját útján) nem halad
 settle(dt){if(typeof S==='undefined'||!(S.depth>3)||!W.NET){CAVG.acc=0;return false}
  if(CAVG.held()){CAVG.flush();return false}
  /* v7.19 J3 (tulajdonosi döntés): lefelé fúráskor és íves forduló alatt (felfelé eső szakaszát kivéve) nem húz vissza a fenékre – különben a fenék alá fúrt
     lyukból 4 m/s-mal visszahúzná, a NET.physics D-ben a saját lyukába ejtené, és ez képkockánként ismétlődne (esés-hurok, álló forduló, apró járatdarabok) */
  if(S.st==='D'||(W.ARC&&ARC.pl&&S.st!=='U')){CAVG.flush();return false}const g=CAVG.gapAt(S.x,S.depth);if(g!==g){CAVG.flush();return false}
  if(S.st==='U'){S.st='idle';S.mode='';const n=Date.now();if(n-CAVG.told>3000){CAVG.told=n;try{toast('{i:cave} A barlangban a gravitáció lehúz – felfelé csak a saját utadon ({i:home} HAZA) juthatsz.')}catch(e){}}}
  const e=g-P().CAVE_FLOOR_EPS_M;if(Math.abs(e)<.005||e>0&&W.DEMO&&DEMO.at(S.depth))return false;const st=P().CAVE_SNAP_V_MS*dt,dd=e>0?Math.min(e,st):Math.max(e,-st);
  S.depth+=dd;CAVG.note(dd);if(S.depth>S.max)S.max=S.depth;return true},
 // vízszintes haladás a fenéken: szabad út a járható szélig (index.html step: fa)
 ahead(x,d,dx,dd){if(dd!==0||!(d>3))return 0;const c=CAVG.look(x,d);if(!c)return 0;const g=F().gap(c,x,d,.3);if(!(g===g&&g<P().CAVE_FALL_MIN_M+P().CAVE_FLOOR_EPS_M))return 0;
  return F().walk(c,x,dx,P().CAVE_WALK_SLOPE)},
 // a zuhanás egy részlépése a vízben: a sebesség a lassú végsebességhez tart
 water(v,h){return F().sink(v,h,P().LAKE_VT_MS,P().LAKE_TAU_S)},
 reset(){CAVG.drop();CAVG.lx=CAVG.ld=NaN;CAVG.lt=0;CAVG.fall=CAVG.sink=CAVG.acc=0}
};
W.CAVG=CAVG;
if(W.on)W.on('save',()=>{try{CAVG.flush()}catch(e){}});
})(typeof window!=='undefined'?window:globalThis);
