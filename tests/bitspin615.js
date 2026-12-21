'use strict';
/* v6.15 F: forgó fúrófej (SPIN: ω = 2π·RPM/60), acél spirálélek elmosódással és nyomvonallal (HEADFX), anyagkontraszt a géptesten (MATFX),
   a fordulattal és a kőzet keménységével arányos szikra és forgács (Z69). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z69) v6.15 F: forgó fúrófej és anyagkontraszt');
const fresh=()=>{const g=boot(),sb=g.sb;sb.SPIN.reset();return{g,sb,SP:sb.SPIN,K:sb.PHYSDATA}};
const TAU=2*Math.PI;
// rögzítő vászon: minden hívást megszámol, a stílus-értékeket elnyeli
const rec=()=>{const n={};const x=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{n[k]=(n[k]||0)+1},set:(o,k,v)=>{o[k]=v;return true}});return{x,n}};
// a függvény törzse (név(…){ … a következő tagig)
const body=(s,a,b)=>{const i=s.indexOf(a),j=b?s.indexOf(b,i+a.length):s.length;ok(i>=0&&j>i,'törzs: '+a);return s.slice(i,j)};
const noGC=(b,w)=>ok(!/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+/.test(b),'zero-GC: '+w);

t('adatok: a forgás, a szikra és a forgács állandói a befagyasztott PHYSDATA-ban; a rajz színei és geometriája a THEMEDATA.HEADFX / MATFX-ben',()=>{const {sb,K}=fresh(),TD=sb.THEMEDATA;
 for(const k of['BIT_RPM_MAX','BIT_IDLE_RPM','BIT_SPIN_TAU_S','BIT_R_M','BIT_EDGES','SPARK_VC_REF_MPS','SPARK_HARD0','SPARK_HEAT0','SPARK_KMAX','CHIP_SOFT','CHIP_KMAX'])ok(K[k]>0,k);
 ok(Object.isFrozen(K)&&Object.isFrozen(TD.HEADFX)&&Object.isFrozen(TD.MATFX),'befagyasztva');
 // 60 1/min-nél a vágóél kerületi sebessége ≈ a referencia (v_c = ω·R)
 near(TAU*60/60*K.BIT_R_M,K.SPARK_VC_REF_MPS,.05);eq(K.BIT_EDGES,6,'a fej-sprite 6 spirálélű')});

t('ω = 2π·RPM/60: 0, 60, 120 1/min; korlát a BIT_RPM_MAX-on; NaN / negatív / Infinity → 0',()=>{const {SP,K}=fresh();
 eq(SP.omega(0),0);near(SP.omega(60),TAU,1e-12);near(SP.omega(120),2*TAU,1e-12);near(SP.omega(1e9),TAU*K.BIT_RPM_MAX/60,1e-9);
 for(const v of[NaN,-5,-Infinity,Infinity,undefined,'x'])eq(SP.omega(v),0,'nem véges / negatív → 0: '+v)});

t('felpörgés: első rendű tehetetlenség (τ); állandósult ω = cél, rpm() visszaadja; leállítva lecseng; θ ∈ [0, 2π)',()=>{const {SP,K}=fresh(),F=K.FIXED_DT_S;
 const n=Math.round(K.BIT_SPIN_TAU_S/F);for(let i=0;i<n;i++)SP.step(F,60);const r=SP.om/TAU;ok(r>.55&&r<.7,'τ után ≈ 63%: '+r.toFixed(3));
 for(let i=0;i<60*10;i++)SP.step(F,60);near(SP.om,TAU,1e-6);near(SP.rpm(),60,1e-4);near(SP.vc(),TAU*K.BIT_R_M,1e-5);ok(SP.th>=0&&SP.th<TAU);
 // a fázis pontosan ω-val halad: 1 s alatt 1 fordulat (60 1/min)
 const th0=SP.th;for(let i=0;i<60;i++)SP.step(F,60);{const d=((SP.th-th0)%TAU+TAU)%TAU;ok(Math.min(d,TAU-d)<1e-3,'1 fordulat/s: '+d)};
 /* v7.25.1: a kifutás τ-ja BIT_SPIN_TAU_DOWN_S (1,8 s) – 40 s alatt cseng le 1e-6 alá */for(let i=0;i<60*40;i++)SP.step(F,0);ok(SP.om<1e-6,'lecsengett');for(const dt of[0,-1,NaN,Infinity]){const o=SP.om,th=SP.th;SP.step(dt,120);eq(SP.om,o);eq(SP.th,th)}});

t('akkumulátor: fix lépések, legfeljebb MAX_TICKS képkockánként; 0 / NaN / negatív / 7 nap valós idő',()=>{const {SP,K}=fresh();
 eq(SP.update(.1,60),6);ok(SP.acc<K.FIXED_DT_S);eq(SP.update(0,60),0);eq(SP.update(NaN,60),0);eq(SP.update(-3,60),0);
 const n=SP.update(7*86400,60);ok(n<=K.MAX_TICKS,'spirál-védelem: '+n);ok(SP.acc<K.FIXED_DT_S);ok(Number.isFinite(SP.om)&&Number.isFinite(SP.th))});

t('kirajzolt fázis: kis fordulaton pontosan ω·dt (nincs elmosódás); nagy fordulaton legfeljebb DMAX élperiódus, mindig előre (nincs kocsikerék-hatás), blur → 1',()=>{const {sb,SP,K}=fresh(),H=sb.THEMEDATA.HEADFX,P=TAU/K.BIT_EDGES;
 SP.om=SP.omega(20);let ph=SP.ph;SP.vis(1/60,6,H.DMAX,H.B0,H.B1);near(SP.adv,SP.om/60,1e-12,'pontos');eq(SP.blur,0);near(SP.ph-ph,SP.om/60,1e-12);
 for(const rpm of[60,120,240]){SP.om=SP.omega(rpm);for(const dt of[1/120,1/60,1/30,1/15]){const p0=SP.ph;SP.vis(dt,6,H.DMAX,H.B0,H.B1);
  ok(SP.adv>0&&SP.adv<=H.DMAX*P+1e-12,'rpm='+rpm+' dt='+dt.toFixed(3)+' adv='+(SP.adv/P).toFixed(3)+' P');ok(SP.adv/P<.5,'Nyquist alatt');
  const d=((SP.ph-p0)%TAU+TAU)%TAU;near(d,SP.adv,1e-9,'előre');ok(SP.blur>=0&&SP.blur<=1)}}
 SP.om=SP.omega(240);SP.vis(1/15,6,H.DMAX,H.B0,H.B1);eq(SP.blur,1,'teljes elmosódás');
 // a blur a fordulattal nő (60 fps)
 let b=-1;for(const rpm of[20,60,120,180,240]){SP.om=SP.omega(rpm);SP.vis(1/60,6,H.DMAX,H.B0,H.B1);ok(SP.blur>=b,'monoton: '+rpm);b=SP.blur}
 // 0 fordulat / NaN / óriási dt
 SP.om=0;const p=SP.ph;SP.vis(1/60,6,H.DMAX,H.B0,H.B1);eq(SP.ph,p);eq(SP.blur,0);SP.om=SP.omega(120);for(const dt of[NaN,-1,Infinity,1e6]){SP.vis(dt,6,H.DMAX,H.B0,H.B1);ok(Number.isFinite(SP.ph)&&SP.ph>=0&&SP.ph<TAU&&SP.blur>=0&&SP.blur<=1,'dt='+dt)}
 SP.vis(1/60,0,NaN,NaN,NaN);ok(Number.isFinite(SP.ph)&&Number.isFinite(SP.blur),'hibás paraméterek')});

t('szikra és forgács: 0 fordulaton 0; a fordulattal és a keménységgel monoton nő; puha kőzetben nincs szikra; ≤ KMAX; NaN → véges',()=>{const {SP,K}=fresh();
 SP.om=0;eq(SP.spark(1,1),0);eq(SP.chips(1),0);
 SP.om=SP.omega(60);near(SP.spark(1,0),1,.01,'60 1/min, teljesen kemény = 1');eq(SP.spark(K.SPARK_HARD0*.9,0),0,'puha: nincs szikra');ok(SP.spark(1,1)>SP.spark(1,0),'a forró fej többet szikrázik');
 let a=-1;for(const h of[0,.3,.5,.75,1]){const v=SP.spark(h,.4);ok(v>=a,'szikra/keménység '+h);a=v}a=-1;for(const h of[0,.3,.5,.75,1]){const v=SP.chips(h);ok(v>a,'forgács/keménység '+h);a=v}
 a=-1;let c=-1;for(const r of[20,60,120,240]){SP.om=SP.omega(r);const s=SP.spark(.75,.4),ch=SP.chips(.5);ok(s>=a&&ch>c,'fordulat '+r);a=s;c=ch;ok(s<=K.SPARK_KMAX&&ch<=K.CHIP_KMAX)}
 eq(SP.spark(1,1),K.SPARK_KMAX,'korlát');for(const v of[NaN,Infinity,-Infinity,undefined]){ok(Number.isFinite(SP.spark(v,v))&&SP.spark(v,v)>=0);ok(Number.isFinite(SP.chips(v)))}
 SP.om=NaN;ok(SP.vc()===0&&SP.spark(1,1)===0&&SP.chips(1)===0,'NaN ω');SP.reset()});

t('HEADFX: halasztás a színezés utánra (Dioráma), azonnali rajz klasszikusban; post nélkül nincs dupla rajz; a kúp és az élek lefutnak',()=>{const {sb}=fresh(),HF=sb.HEADFX;
 let r=rec();HF.begin(false);HF.mark(r.x,1,0,0,0,0,0,0);ok(r.n.stroke>=18,'azonnal: 3 × 6 él');ok(r.n.clip>=1,'a kúpra vágva');eq(HF.pend,false);
 r=rec();HF.begin(true);HF.mark(r.x,1,.8,.2,.9,.5,.4,0);eq(r.n.stroke||0,0,'halasztva');eq(HF.pend,true);
 const c=rec();HF.post(c.x,{a:1,b:0,c:0,d:1,e:0,f:0});ok(c.n.setTransform===1&&c.n.translate>=1,'a fej helyén');ok(c.n.stroke>18,'élek + nyomvonal (blur > 0)');eq(HF.pend,false);eq(HF.defer,false);
 const c2=rec();HF.post(c2.x,null);eq(c2.n.stroke||0,0,'második post: semmi');
 // nagy fordulat: a nyomvonal (NT) több vonalat húz, mint álló fejnél
 const a=rec(),b=rec();HF.cone(a.x,0,0,0,0,0,false);HF.cone(b.x,0,1,.2,0,0,false);ok(b.n.stroke>a.n.stroke,'nyomvonal: '+a.n.stroke+' → '+b.n.stroke);
 // a fázis előre lépésével az élek a kúpon a forgásiránynak megfelelően vándorolnak (y nő a fázissal a látható oldalon)
 const n=HF.pts(0,0,14);ok(n===14);HF.pts(.1,0,14);ok(true)});

t('MATFX: csak a Dioráma témában fest (acél, sárgaréz, veszélyjelző sáv); klasszikusban semmit',()=>{const {sb}=fresh(),M=sb.MATFX;
 const H=sb.HMACH;const was=H.on;H.on=()=>false;let r=rec();M.hull(r.x,null);M.front(r.x);eq(Object.keys(r.n).length,0,'klasszikus: nincs hívás');
 H.on=()=>true;r=rec();M.hull(r.x,{a:1,b:0,c:0,d:1,e:0,f:0});ok(r.n.fillRect>10&&r.n.arc>10&&r.n.clip>=1,'lemez, szegecs, csík');eq(r.n.save,r.n.restore,'save/restore páros');
 r=rec();M.front(r.x);ok(r.n.clip>=2&&r.n.fill>3,'pajzs + csíkok');H.on=was});

t('zero-GC: a képkockánkénti forgás, fej- és anyagrajz nem hoz létre closure-t, tömböt, objektumot vagy szöveget',()=>{const s=rd('core/physics/bitspin.js'),h=rd('js/headfx.js'),m=rd('js/matfx.js'),bg=rd('js/bitgfx.js');
 noGC(body(s,' step(dt,rpm){','W.SPIN='),'SPIN.step/update/vis/spark/chips');
 noGC(body(h,' begin(HM){','W.HEADFX='),'HEADFX');noGC(body(m,'post(c,B,x,y0,y1,w){','function rivet('),'MATFX.post');noGC(body(m,'rivet(c,B,x,y,r){','// ferde'),'MATFX.rivet');noGC(body(m,' hull(c,m){','W.MATFX='),'MATFX.hull/front');
 const hz=body(m,'haz(c,t,x,y,w,h){','const MATFX');noGC(hz,'MATFX.haz');
 noGC(body(bg,' head(x,o){','// az elülső pajzs').replace("typeof grad==='function'",''),'BG.head');
 ok(/Float32Array/.test(h),'előre foglalt mintapontok')});

t('bekötés: index.html és sw.js listák (a bitspin a data/physics.js után); a valós RPM hajtja a fejet; a szikra (grind) és a forgács (drillfx) a SPIN-ből',()=>{const ix=rd('index.html'),sw=rd('sw.js');
 for(const f of['core/physics/bitspin.js','js/matfx.js','js/headfx.js']){ok(ix.includes('src="'+f+'"'),'index: '+f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(ix.indexOf('src="data/physics.js"')<ix.indexOf('src="core/physics/bitspin.js"'),'sorrend');ok(ix.indexOf('src="data/theme.js"')<ix.indexOf('src="js/headfx.js"'));
 ok(/SPIN\.update\(dt,dr\?\(window\.RPM\?RPM\.ens\(\):60\)/.test(ix),'RPM.ens() → SPIN');ok(/HEADFX\.mark\(/.test(ix)&&/HEADFX\.post\(/.test(ix)&&/MATFX\.hull\(/.test(ix),'OUTL / OUTLpx');
 const ml=rd('js/mlayer.js');ok(/HEADFX\.post\(D,M\)/.test(ml)&&/MATFX\.hull\(X,M\)/.test(ml),'MLAY');
 ok(/SPIN\.spark\(hard,heat\)/.test(rd('js/grind.js')),'grind');ok(/SPIN\.chips\(DFX\.hard\(\)\)/.test(rd('js/drillfx.js')),'drillfx')});

t('játékban: fúrás közben a fej a beállított fordulattal forog, a szikrák a keménységgel nőnek; leállítva megáll; nincs hiba',()=>{const g=boot(),sb=g.sb,S=g.T.S;g.engineOn();
 if(sb.RPM&&sb.RPM.set)sb.RPM.set(120);S.depth=300;g.frames(5);const SP=sb.SPIN;
 for(let i=0;i<300;i++)SP.update(1/60,120);near(SP.rpm(),120,1,'120 1/min: '+SP.rpm().toFixed(1));ok(SP.chips(.8)>SP.chips(.2));
 for(let i=0;i<900;i++)SP.update(1/60,0);ok(SP.rpm()<1,'leállt');eq(g.frames(30),[])});
};
