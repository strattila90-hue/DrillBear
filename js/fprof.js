/* Drill Up – képkocka-profilozó a Diagnosztikához (v7.05, a zuhanáskori akadás eszközön mért bontása).
   Csak a (c) tartós játék / gyors mérés ALATT aktív (DIAG.begin -> FPR.start, DIAG.finish -> FPR.stop); máskor nincs bekötve.
   Méri képkockánként, két helyzetre bontva (0: egyéb, 1: zuhanás – NET.falling):
   • a képkockák közti valós időt (fps, akadás > HITCH_MS) és a JS-munkát (sim + drawF + 'frame'-hallgatók);
   • a „GPU / böngésző / várakozás” becslést = képkocka-köz − JS (a 30 fps-es korlát várakozását is tartalmazza – a jelentés jelzi);
   • alrendszerenként a SAJÁT (exkluzív) időt: a beágyazott hívások ideje a szülőből levonódik, így az összeg = JS-idő.
     Mért egységek: sim, drawF (maradék), GW.draw (Pixi-világ + beillesztés), GMACH.render, a 'world.back' / 'world.front' / 'frame'
     hallgatói modulonként (a base.js on() a regisztráló modul nevét jegyzi), az utófeldolgozó és fénymodulok, a részecskék (drawF jelölő).
   Képkockánként nincs foglalás: a burkolók a mérés indulásakor EGYSZER készülnek; az idők előre lefoglalt Float64Array-ekbe kerülnek,
   a rendezés és a szöveg csak a mérés végén. A burkolók a mérés végén visszacserélődnek az eredeti függvényekre. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('fprof');
const C=Object.freeze({
 MAXS:256,      // legfeljebb ennyi mért egység (a 'frame' / 'world.*' hallgatók száma ~130)
 DEPTH:32,      // a hívási verem mélysége
 HITCH_MS:50,   // akadás
 FL_DT:10000,   // v8.23: öblítő módban ennyi: a sok kivárás miatt egy képkocka 1 mp-nél is hosszabb lehet, és így 0 képkocka maradt
 MAX_DT:1000,   // ennél hosszabb köz nem minta (háttér, menü)
 TOP:14,        // a jelentésben helyzetenként ennyi legdrágább egység (v7.08: 10-ről 14-re, a drawF-szakaszok miatt)
 MIN_MS:.05     // ennél kisebb átlagos saját idő nem kerül a listába
});
// mért metódusok: [objektum neve, metódus]; a globális függvények külön (sim, drawF, chunk)
const METH=Object.freeze([['GW','draw'],['GMACH','render'],['CIN','post'],['HF','post'],['HF','lights'],['HDFX','post'],['T3','draw'],['GRD','world'],['STRA','draw'],['VL','light'],
 ['HWS','draw'],['HSLAB','draw'],['HROCK','draw'],['MM2','draw'],['TCH','draw'],['HILL','frame'],['GSURF','draw'],['GMACH','draw'],
 ['GSURF','sky'],['SKB','sky'],['GBASE','pre'],['GBASE','ground'],['GSITE','hook'],['SBK','ground'],['SBK','yard'],
 ['WCH','frame'],['WCH','draw'],['WCH','paint'],['WGL','frame'],['WGL','blur'],['MBK','draw'],['MBK','bake']]);/* v7.89: a sütött gép rajza és sütése *//* v7.16: a felszín és a depó menetei külön (F1–F5 mérése) */
/* v7.19 K0 D1: a sütött darabok (js/wchunk.js) külön – eddig a „kőzetrétegek” szakaszban látszottak; WCH.draw = a látható darabok másolása, WCH.paint = a sütés (a draw-ból levonódik) */
const GLOB=Object.freeze(['sim','drawF','chunk']);
/* v7.08: szakaszjelölők – 0. csatorna: a drawF felső szintje (index.html FPM(k)), 1. csatorna: a HDFX.post lépései (js/hd2dfx.js).
   Egy szakasz a következő jelölőig (vagy a függvény végéig) tart; a benne hívott mért egységek saját ideje levonódik belőle. */
const SECS=Object.freeze([Object.freeze(['drawF: előkészítés / setup','drawF: ég / sky','drawF: kőzetrétegek / rock layers','drawF: alagutak / tunnels','drawF: felszín / surface',
  'drawF: tájolás + kibocsátás + fúrófront / heading + emitters + bit face','drawF: gép / machine','drawF: fények + sötétség / lights + darkness','drawF: hőtónus / heat tint',
  'drawF: utófeldolgozás-hívás / post call','drawF: kijelzők / HUD','drawF: gép rajza / machine body']),
 Object.freeze(['HDFX: részecskék + tónus + vignetta / particles + grade + vignette','HDFX: puffer-másolás / buffer copy','HDFX: bloom','HDFX: makett-homály / tilt-shift','HDFX: felgyűlt rajzmunka kivárása / pending raster wait'])]);
const SID=[new Int32Array(SECS[0].length),new Int32Array(SECS[1].length)],SK=new Int32Array(2);// SK: a csatorna nyitott szakaszának veremmélysége (0 = nincs)
const GS=new Float64Array(C.MAXS),GN=new Int32Array(C.MAXS),GH=new Uint8Array(C.MAXS),US=new Uint8Array(C.MAXS);// (f): az öblített egység ideje, képkockái, volt-e ebben a képkockában; használt egység
const EVS=Object.freeze(['world.back','world.front','frame']);
const SELF=new Float64Array(C.MAXS*2),// [helyzet*MAXS + egység] saját idő (ms) összege
 FR=new Float64Array(2),JF=new Float64Array(2),IV=new Float64Array(2),JS=new Float64Array(2),HK=new Float64Array(2),NP=new Float64Array(2),MX=new Float64Array(2),
 ST=new Float64Array(C.DEPTH),CH=new Float64Array(C.DEPTH),SL=new Int32Array(C.DEPTH);
const FPR={on:false,fl:false,fx:null,topN:0,/* v7.16: a jelentés hossza mérő szkriptből bővíthető *//* v7.16 öblítő mód (fl): minden egység határán a világ-vászon felgyűlt rajzmunkája kivárásra kerül (1 képpont visszaolvasás), így az egység a saját GPU-idejét is tartalmazza – csak mérésre, a játék sebességét rontja */C,SELF,FR,JF,IV,JS,HK,NP,MX,names:[],sp:0,b:0,lt:0,top:0,ns:0,PART:-1,res:null,
 fs:0,/* v8.34: (f) – képkockánként EGY egységet mér a rajzmunka kivárásával, körbeforgatva; eddig minden egység minden határán kivárt, és 5 mp-es képkockák lettek */
 undo:[],// [cél, kulcs, eredeti, burkoló] négyesek – csak start/stop (nem képkockánként)
 /* v7.19 K0: a játéktér-vászonról nem olvas vissza közvetlenül – a 2026-12-19-i telefonos naplóban az (f) ismételt getImageData-hívásai után a
    játéktér tartósan lassú maradt (a böngésző a visszaolvasott vásznat grafikus gyorsítás nélkülire teheti). Egy 1×1-es segédvászonra másol egy
    képpontot, és azt olvassa vissza: a felgyűlt rajzmunka kivárása megmarad, a visszaolvasás a segédvásznat éri */
 sx:null,
 scr(){if(!FPR.sx){const d=W.document;if(!d||!d.createElement)return null;const c=d.createElement('canvas');c.width=c.height=1;FPR.sx=c.getContext('2d',{willReadFrequently:true})}return FPR.sx},
 flush(){try{const s=FPR.scr(),v=FPR.fx&&FPR.fx.canvas;if(!s||!v){FPR.fx=null;return}s.drawImage(v,0,0,1,1,0,0,1,1);s.getImageData(0,0,1,1)}catch(e){FPR.fx=null}},
 now(){const p=W.performance;return p&&p.now?p.now():Date.now()},
 slot(nm){let i=FPR.names.indexOf(nm);if(i>=0)return i;if(FPR.ns>=C.MAXS)return C.MAXS-1;i=FPR.ns++;FPR.names[i]=nm;return i},
 // ---- képkockánként (csak aktív mérés alatt): számok, előre lefoglalt tömbök ----
 enter(i){if(!FPR.on)return;const p=FPR.sp;if(p>=C.DEPTH){FPR.sp++;return}
  if(p===0&&i===FPR.top)FPR.frame();
  if(FPR.fl&&FPR.fx&&i===FPR.fs)FPR.flush();ST[p]=FPR.now();CH[p]=0;SL[p]=i;US[i]=1;FPR.sp=p+1},
 leave(){if(!FPR.on||FPR.sp<=0)return;const p=--FPR.sp;if(p>=C.DEPTH)return;const fq=FPR.fl&&FPR.fx&&SL[p]===FPR.fs;if(fq)FPR.flush();const el=FPR.now()-ST[p];if(fq){GS[SL[p]]+=el;GH[SL[p]]=1}
  SELF[FPR.b*C.MAXS+SL[p]]+=el-CH[p];if(p>0)CH[p-1]+=el;else JS[FPR.b]+=el},
 // képkocka-határ: a sim() hívása (képkockánként egyszer, a rajzolás előtt)
 // az előző képkocka ideje az előző képkocka helyzetébe kerül (FR/IV), a most induló képkocka JS-ideje az új helyzetbe (JF/JS/SELF/NP)
 frame(){const t=FPR.now(),N=W.NET;if(FPR.lt>0){const dt=t-FPR.lt;if(dt>0&&dt<(FPR.fl?C.FL_DT:C.MAX_DT)){const b=FPR.b;FR[b]++;IV[b]+=dt;if(dt>C.HITCH_MS)HK[b]++;if(dt>MX[b])MX[b]=dt}}
  if(FPR.fl&&FPR.ns>0){const q=FPR.fs;if(GH[q]){GN[q]++;GH[q]=0}FPR.fs=(q+1)%FPR.ns;for(let g=0;g<FPR.ns&&!US[FPR.fs];g++)FPR.fs=(FPR.fs+1)%FPR.ns}
  FPR.lt=t;FPR.b=N&&N.falling?1:0;JF[FPR.b]++},
 parts(n){if(FPR.on)NP[FPR.b]+=n},
 // szakaszjelölő: lezárja a csatorna előző szakaszát (ha még ugyanazon a mélységen nyitva van), és megnyitja a k-adikat
 mark(c,k){if(!FPR.on)return;const d=SK[c];if(d>0&&FPR.sp===d)FPR.leave();FPR.enter(SID[c][k]);SK[c]=FPR.sp},
 // ---- bekötés (mérés indulásakor egyszer) ----
 // minden argumentum továbbmegy (a GW.draw 15-öt kap); az apply(this, arguments) átadás V8-ban nem készít tömböt
 // c: a függvény végén lezárandó szakasz-csatorna (drawF: 0, HDFX.post: 1; −1 = nincs)
 /* a végén a verem a belépéskori mélységre áll vissza (a nyitva maradt szakasz – vagy egy kivétel miatt bent ragadt szint – is lezárul) */
 wrap(f,i,c){const P=FPR;return function(){if(!P.on)return f.apply(this,arguments);const s0=P.sp;P.enter(i);if(c>=0)SK[c]=0;try{return f.apply(this,arguments)}finally{if(c>=0)SK[c]=0;while(P.on&&P.sp>s0+1)P.leave();P.leave()}}},
 put(o,k,nm,c){const f=o&&o[k];if(typeof f!=='function'||f.__fpr)return;const w=FPR.wrap(f,FPR.slot(nm),c==null?-1:c);w.__fpr=1;o[k]=w;FPR.undo.push([o,k,f,w])},
 install(){if(FPR.undo.length)return;
  for(let i=0;i<GLOB.length;i++)FPR.put(W,GLOB[i],GLOB[i]==='drawF'?'drawF (maradék / rest)':GLOB[i],GLOB[i]==='drawF'?0:-1);
  for(let i=0;i<METH.length;i++){const m=METH[i];FPR.put(W[m[0]],m[1],m[0]+'.'+m[1],m[0]==='HDFX'&&m[1]==='post'?1:-1)}
  for(let c=0;c<2;c++)for(let k=0;k<SECS[c].length;k++)SID[c][k]=FPR.slot(SECS[c][k]);
  const H=W.HK||{};for(let e=0;e<EVS.length;e++){const a=H[EVS[e]];if(!a)continue;for(let j=0;j<a.length;j++){const f=a[j];if(typeof f!=='function'||f.__fpr)continue;
   const w=FPR.wrap(f,FPR.slot(EVS[e]+':'+(f._m||'?')));w.__fpr=1;w._m=f._m;a[j]=w;FPR.undo.push([a,j,f,w])}}
  FPR.top=FPR.slot('sim');FPR.PART=FPR.slot('részecskék / particles')},
 uninstall(){const u=FPR.undo;for(let i=u.length-1;i>=0;i--){const q=u[i];if(Array.isArray(q[0])){const a=q[0],j=a.indexOf(q[3]);if(j>=0)a[j]=q[2]}else if(q[0][q[1]]===q[3])q[0][q[1]]=q[2]}FPR.undo=[]},
 start(){FPR.install();SELF.fill(0);FR.fill(0);JF.fill(0);IV.fill(0);JS.fill(0);HK.fill(0);NP.fill(0);MX.fill(0);SK.fill(0);GS.fill(0);GN.fill(0);GH.fill(0);US.fill(0);FPR.fs=0;FPR.sp=0;FPR.b=0;FPR.lt=0;FPR.res=null;FPR.on=true},
 stop(){if(!FPR.on&&!FPR.undo.length)return FPR.res;FPR.on=false;FPR.sp=0;SK.fill(0);FPR.res=FPR.result();FPR.uninstall();return FPR.res},
 // ---- eredmény (a mérés végén) ----
 result(){const r1=v=>Math.round(v*100)/100,out=[];let half=false;try{half=!!(W.MOB&&MOB.half&&MOB.half())}catch(e){}
  for(let b=0;b<2;b++){const n=FR[b],nj=JF[b];if(!n||!nj){out.push(null);continue}const iv=IV[b]/n,js=JS[b]/nj,top=[];
   for(let i=0;i<FPR.ns;i++){const v=SELF[b*C.MAXS+i]/nj;if(v>=C.MIN_MS)top.push({k:FPR.names[i],ms:r1(v)})}
   top.sort((p,q)=>q.ms-p.ms);
   out.push({frames:n,fps:iv>0?Math.round(10000/iv)/10:0,ivMs:r1(iv),jsMs:r1(js),waitMs:r1(Math.max(0,iv-js)),hitch:HK[b],maxMs:Math.round(MX[b]),parts:Math.round(NP[b]/nj),top:top.slice(0,FPR.topN||C.TOP)})}
  let gpu=null;if(FPR.fl){gpu=[];for(let i=0;i<FPR.ns;i++)if(GN[i]>0&&i!==FPR.top){const v=GS[i]/GN[i];if(v>=C.MIN_MS)gpu.push({k:FPR.names[i],ms:r1(v),n:GN[i]})}gpu.sort((p,q)=>q.ms-p.ms);gpu=gpu.slice(0,FPR.topN||C.TOP)}
  return{other:out[0],fall:out[1],half,gpu}},
 // a jelentés sorai (DIAG.text-ből)
 lines(r,T){const o=[];if(!r)return o;const one=(nm,q)=>{if(!q){o.push(nm+': '+T('nem volt ilyen képkocka','no such frames'));return}
   o.push(nm+': '+q.fps+' fps · '+T('képkocka-köz','frame interval')+' '+q.ivMs+' ms = JS '+q.jsMs+' ms + '+T('GPU / böngésző / várakozás','GPU / browser / wait')+' '+q.waitMs+' ms · max '+q.maxMs+' ms · '+T('akadás','hitches')+' (>'+C.HITCH_MS+' ms): '+q.hitch+' · '+T('részecske','particles')+' ≈ '+q.parts+' · '+q.frames+' '+T('képkocka','frames'));
   if(q.top.length)o.push('  '+T('JS saját idő / képkocka','JS self time / frame')+': '+q.top.map(e=>e.k+' '+e.ms).join(' · '))};
  one(T('Zuhanás','Falling'),r.fall);one(T('Egyéb játék','Other play'),r.other);
  if(r.gpu)o.push('  '+T('Egységenként a rajzmunkával és a benne lévő egységekkel együtt (ms; képkockánként egy egység, zárójelben a minták)','Per unit including its drawing work and nested units (ms; one unit per frame, samples in brackets)')+': '+(r.gpu.length?r.gpu.map(e=>e.k+' '+e.ms+' ('+e.n+')').join(' · '):'–'));
  o.push(T('Olvasat: a vászon első olvasása a képkockában (pl. makett-homály) a böngésző addig felgyűlt rajzmunkáját is kivárja – a nagy tétel ott jelenik meg, nem feltétlenül ott keletkezik.','Reading: the first canvas read in a frame (e.g. tilt-shift) also waits for the browser’s queued drawing work – a large item shows up there, not necessarily where it originates.'));
  if(r.half)o.push(T('Megjegyzés: a mérés végén az Auto mód 30 fps-es tartaléka aktív volt – a „várakozás” a korlát kivárását is tartalmazza.','Note: the Auto 30 fps fallback was active at the end – “wait” includes waiting for the cap.'));
  return o}
};
W.FPR=FPR;
})(typeof window!=='undefined'?window:globalThis);
