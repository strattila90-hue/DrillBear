'use strict';
/* v6.15 A: független futómű (SUSP), rögprofil (ROCKS), bólintás a hátsó lánctalp-támasz körül, a lánc követi a görgőket (Z68). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z68) v6.15 A: független futómű és bólintás');
const fresh=()=>{const g=boot(),sb=g.sb,SU=sb.SUSP;SU.wheels(sb.UCDATA.U.flatMap(u=>Array.from(u.w)));return{g,sb,SU,K:sb.PHYSDATA}};
const run=(SU,K,n,v,on)=>{for(let i=0;i<n;i++)SU.step(K.FIXED_DT_S,typeof v==='function'?v(i):v,on)};
const allFin=SU=>{for(let i=0;i<SU.n;i++)if(!Number.isFinite(SU.Z[i])||!Number.isFinite(SU.V[i]))return false;return Number.isFinite(SU.th)&&Number.isFinite(SU.om)&&Number.isFinite(SU.pitch())};

t('adatok: a futómű, a bólintás és a kövek állandói a befagyasztott PHYSDATA-ban, a rajzé a THEMEDATA.SUSPV-ben',()=>{const {sb,K}=fresh(),TV=sb.THEMEDATA.SUSPV;
 for(const k of['SUSP_WHEEL_KG','SUSP_LOAD_N','SUSP_K_NPM','SUSP_C_NSPM','SUSP_KT_NPM','SUSP_CT_NSPM','SUSP_UP_M','SUSP_DN_M','SUSP_SUB','PITCH_HZ','PITCH_ZETA','PITCH_HCG_M','PITCH_RG_M','PITCH_UP_RAD','PITCH_CLEAR_M','PITCH_ARM_M','PITCH_VTAU_S','PITCH_ATAU_S','PITCH_AGAIN','PITCH_AMAX','ROCK_CELL_M','ROCK_P','ROCK_FREE_M','ROCK_RAMP_M'])ok(K[k]>0,k);
 ok(Object.isFrozen(K)&&Object.isFrozen(TV)&&Object.isFrozen(TV.SPR_C),'befagyasztva');ok(K.ROCK_H_M[1]<=K.SUSP_UP_M,'a legnagyobb kő is a rugóúton belül');
 // a nyugalmi rugó-előfeszítés a rugóúton belül van (a görgő nem ül az ütközőn)
 ok((K.SUSP_LOAD_N+K.SUSP_WHEEL_KG*9.81)/K.SUSP_K_NPM<K.SUSP_UP_M,'előfeszítés')});

t('sík talaj: a görgők és a test nyugalomban maradnak (z ≈ 0, bólintás 0)',()=>{const {SU,K}=fresh();run(SU,K,600,0,true);
 for(let i=0;i<SU.n;i++)ok(Math.abs(SU.Z[i])<1e-3,'z'+i+'='+SU.Z[i]);near(SU.pitch(),0,1e-6);ok(allFin(SU))});

t('kő a görgő alatt: a görgő felrugózik (≤ ütköző), a többi nem mozdul; utána csillapítva visszaáll',()=>{const {SU,K}=fresh();SU.H[1]=.3;run(SU,K,120,0,true);
 near(SU.Z[1],.3*K.SUSP_KT_NPM/(K.SUSP_KT_NPM+K.SUSP_K_NPM),.005,'egyensúly a kontaktus rugalmasságával');ok(SU.Z[1]<=K.SUSP_UP_M+1e-6);for(const i of[0,2,3,4,5])ok(Math.abs(SU.Z[i])<1e-3,'szomszéd '+i);ok(SU.comp(1)>SU.comp(0),'összenyomottabb rugó');
 SU.H[1]=0;let mn=0;for(let i=0;i<180;i++){SU.step(K.FIXED_DT_S,0,true);mn=Math.min(mn,SU.Z[1])}ok(Math.abs(SU.Z[1])<.01,'visszaállt: '+SU.Z[1]);ok(mn>=-K.SUSP_DN_M-1e-6,'nem lendül túl a kirugózás határán')});

t('ütközők: túl magas kő → pontosan UP; mély gödör → a görgő a rugó szabad hosszáig lóg (≥ −DN); comp 0…1',()=>{const {SU,K}=fresh();SU.H[0]=1;SU.H[1]=-1;run(SU,K,200,0,true);
 const F0=K.SUSP_LOAD_N+K.SUSP_WHEEL_KG*9.81;near(SU.Z[0],K.SUSP_UP_M,1e-6);near(SU.Z[1],-Math.min(K.SUSP_DN_M,F0/K.SUSP_K_NPM),1e-3);eq(SU.comp(0),1);ok(SU.comp(1)>=0&&SU.comp(1)<.5);
 SU.V[2]=-50;SU.Z[2]=-K.SUSP_DN_M+.001;SU.H[2]=-1;SU.step(K.FIXED_DT_S,0,true);ok(SU.Z[2]>=-K.SUSP_DN_M-1e-6,'az alsó ütköző is tart');ok(SU.hitV>10&&SU.hitV<=20,'becsapódási sebesség: '+SU.hitV);ok(allFin(SU))});

t('bólintás: indulásnál orr-fel, megállásnál orr-le; a határokon belül, a fúrófej nem ér a talajba; utána lecseng',()=>{const {SU,K}=fresh();let mx=0,mn=0;
 // a játék felszíni sebessége (~0,28 m/s), 0,4 s alatt felfut; 2 s menet, majd hirtelen megállás
 const v=i=>i<150?Math.min(.28,.28*i/24):0;for(let i=0;i<450;i++){SU.step(K.FIXED_DT_S,v(i),true);const p=SU.pitch();if(i<150)mx=Math.max(mx,p);else mn=Math.min(mn,p)}
 ok(mx>1*Math.PI/180,'indulás: '+(mx*57.3).toFixed(2)+'°');ok(mx<=K.PITCH_UP_RAD+1e-9,'orr-fel határ');
 ok(mn<-.8*Math.PI/180,'megállás: '+(mn*57.3).toFixed(2)+'°');ok(-mn<=SU.dnLim()+1e-9,'orr-le határ');ok(K.PITCH_ARM_M*Math.sin(-mn)<=K.PITCH_CLEAR_M+1e-9,'a fej hézaga megmarad');
 run(SU,K,600,0,true);ok(Math.abs(SU.pitch())<2e-3,'lecsengett: '+SU.pitch())});

t('extrém bemenetek: NaN / Infinity / 1e9 m/s, 0 vagy negatív dt, NaN talaj → minden véges és korlátozott',()=>{const {SU,K}=fresh();
 for(const v of[NaN,Infinity,-Infinity,1e9,-1e9]){SU.H[0]=NaN;SU.H[2]=Infinity;run(SU,K,30,v,true);ok(allFin(SU),'v='+v);ok(Math.abs(SU.pitch())<=Math.max(K.PITCH_UP_RAD,SU.dnLim())+1e-9);ok(Math.abs(SU.a)<=K.PITCH_AMAX)}
 const z=SU.Z[1];for(const dt of[0,-1,NaN])SU.step(dt,1,true);eq(SU.Z[1],z,'érvénytelen lépésköz: nincs változás');
 // kikapcsolt futómű (mélyben / függőleges gépnél): nyugalomba áll, gyorsulás-bemenet 0
 SU.H.fill(.3);run(SU,K,400,.5,false);for(let i=0;i<SU.n;i++)ok(Math.abs(SU.Z[i])<1e-3);eq(SU.a,0);ok(Math.abs(SU.pitch())<1e-3)});

t('akkumulátor: fix lépések, legfeljebb MAX_TICKS képkockánként, a maradék < 1 lépés; 0 / NaN / 7 nap valós idő',()=>{const {SU,K}=fresh();
 eq(SU.update(.1,0,true),6);ok(SU.acc<K.FIXED_DT_S);eq(SU.update(0,0,true),0);eq(SU.update(NaN,0,true),0);eq(SU.update(-5,0,true),0);
 const n=SU.update(7*86400,0,true);ok(n<=K.MAX_TICKS,'spirál-védelem: '+n);ok(SU.acc<K.FIXED_DT_S);ok(allFin(SU))});

t('rögprofil: determinisztikus, a bázis körül nincs kő, korlátos magasság, ~5–30% fedettség, NaN → 0',()=>{const {sb,K}=fresh(),R=sb.ROCKS;
 for(const x of[0,-30,25,39.9])eq(R.h(x),0,'szabad sáv: '+x);for(const x of[NaN,Infinity,-Infinity,undefined])eq(R.h(x),0);
 let cov=0,mx=0;const n=40000;for(let i=0;i<n;i++){const x=120+i*.05,h=R.h(x);if(h>0)cov++;mx=Math.max(mx,h);eq(R.h(x),h)}
 ok(mx<=K.ROCK_H_M[1]+1e-6&&mx>K.ROCK_H_M[0],'magasság: '+mx);ok(cov/n>.05&&cov/n<.3,'fedettség: '+(cov/n).toFixed(3));
 const o=new Float32Array(3);let c=0;for(let i=-400;i<400;i++)if(R.cell(i,o)){c++;ok(Math.abs(o[0])>K.ROCK_FREE_M&&o[1]>0&&o[2]>=K.ROCK_HW_M[0]-1e-6)}ok(c>100,'kövek: '+c);eq(R.cell(NaN,o),false)});

t('bekötés: a görgők helye a lánctalp-geometriából; off() a görgőknél = z, a forgóváz végén és a résben 0; TRK.units állandó',()=>{const {g,sb}=fresh(),B=sb.SUSPB,SU=sb.SUSP;B.ok=false;ok(B.init());
 eq(Array.from(SU.X).slice(0,SU.n).map(v=>+v.toFixed(3)),sb.UCDATA.U.flatMap(u=>Array.from(u.w)));ok(sb.TRK.units()===sb.TRK.units()&&Object.isFrozen(sb.TRK.units()));
 eq(SU.n,5,'három hátsó és két első görgő');const zs=[.05,.3,-.1,.2,-.15];zs.forEach((z,i)=>SU.Z[i]=z);for(let i=0;i<5;i++)near(B.off(SU.X[i]),zs[i],1e-6,'görgő '+i);
 for(const x of[-10.9,-7.15,-4.12,-2.3,-6.5,-12,0])eq(B.off(x),0,'x='+x);near(B.off((-9.9+-9.025)/2),(.05+.3)/2,1e-6,'lineáris a görgők közt');ok(g)});

t('bólintás-transzformáció: csak a fő gép rajzánál él; a forgáspont helyben marad; tükrözött gépnél ellentétes irány; 0-nál ugyanaz a mátrix',()=>{const {sb}=fresh(),B=sb.SUSPB;
 B.al=.03;B.cur=0;eq(B.alpha(),0);const m={a:20,b:0,c:0,d:20,e:300,f:100};ok(B.mrot(m)===m,'cur=0 → változatlan');B.cur=1;near(B.alpha(),.03,1e-9);
 const r=B.mrot(m),px=B.piv(),py=B.pivY(),P0=[m.a*px+m.c*py+m.e,m.b*px+m.d*py+m.f],P1=[r.a*px+r.c*py+r.e,r.b*px+r.d*py+r.f];near(P1[0],P0[0],1e-6);near(P1[1],P0[1],1e-6);near(Math.atan2(r.b,r.a),.03,1e-9);
 const mm={a:-20,b:0,c:0,d:20,e:300,f:100},rm=B.mrot(mm);near(Math.atan2(rm.b,-rm.a),.03,1e-9,'tükrözve a képen ugyanúgy orr-fel');ok(B.mrot(m)===r,'újrahasznosított objektum');
 B.al=NaN;eq(B.alpha(),0);B.cur=0;B.al=0});

t('játékban: a kövön álló görgő felrugózik, a mélyben kikapcsol; kemény ütközésre egy koccanás (ritkítva); nincs hiba',()=>{const g=boot(),sb=g.sb,S=g.T.S;g.engineOn();
 const o=new Float32Array(3);let c=0;for(let i=40;i<300;i++)if(sb.ROCKS.cell(i,o)&&o[1]>.25){c=o[0];break}ok(c>0,'kő');S.depth=0;S.x=c+9.025;
 eq(g.frames(150),[]);const SU=sb.SUSP;ok(sb.SUSPB.on,'felszínen bekapcsolva');ok(SU.Z[1]>.15,'a kövön álló görgő: '+SU.Z[1]);
 g.advance(5000);let n=0;vm.runInContext('clank=function(){__ck++}',Object.assign(sb,{__ck:0}));
 for(let k=0;k<3;k++){SU.Z[0]=sb.PHYSDATA.SUSP_UP_M-.001;SU.V[0]=15;sb.SUSPB.tick(1/60,S.x,1,0,0)}n=sb.__ck;eq(n,1,'egy koccanás HIT_MS-en belül');
 S.depth=50;g.frames(5);eq(sb.SUSPB.on,false,'a mélyben ki')});

t('VART.track: a lánc alsó szakasza a görgők pillanatnyi magasságát követi (egyik sem válik el), a görgő a lánc fölött ül',()=>{const g=boot(),sb=g.sb,SU=sb.SUSP;
 // kamu kép és vászon: a rajz lefut, a hívásokat rögzítjük
 vm.runInContext('Image=function(){this.complete=true;this.naturalWidth=64}',sb);let cvN=0;const mk=()=>({width:64,height:64,id:++cvN,getContext:()=>new Proxy({},{get:()=>()=>{}})});sb.document.createElement=()=>mk();
 sb.SUSPB.ok=false;sb.SUSPB.init();const zs=[.05,.3,-.1,.2,-.15];zs.forEach((z,i)=>SU.Z[i]=z);
 const L=[];let T=[0,0];const x=new Proxy({},{get:(o,k)=>k==='getTransform'?()=>({a:40,b:0,c:0,d:40,e:0,f:0}):k==='translate'?(a,b)=>{T=[a,b]}:k==='drawImage'?(im,...r)=>{L.push([im.id,T[0],T[1]])}:()=>{}});
 const okd=sb.VART.track(x,{dep:0,trk:.37,pv:1,ts:0});eq(okd,true,'a rajz lefutott');
 const cnt={};for(const q of L)cnt[q[0]]=(cnt[q[0]]||0)+1;const lid=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];const links=L.filter(q=>q[0]===lid);
 const cyT=1.55,r=.45;let k=0;
 for(const {xr,xf,w:WX,wy,r:WR} of sb.UCDATA.U){const wy0=cyT+wy;const bot=links.filter(q=>q[1]>xr+.05&&q[1]<xf-.05&&q[2]>cyT+.1).sort((a,b)=>a[1]-b[1]);ok(bot.length>=Math.floor((xf-xr)/.434)-1,'alsó tagok: '+bot.length);
  for(let i=0;i<WX.length;i++,k++){const wx=SU.X[k],z=SU.Z[k];const j=bot.findIndex(q=>q[1]>=wx);ok(j>0,'tag a görgő két oldalán');const a=bot[j-1],b=bot[j],cy=a[2]+(b[2]-a[2])*(wx-a[1])/(b[1]-a[1]);
   // a merev lánctagok a csúcsnál húrt vágnak (≤ ~0,1 m), de a tag (fél vastagsága 0,4·osztás) a görgőhöz ér: nincs rés
   near(cy,cyT+r-z,.1,'lánc a(z) '+k+'. görgő alatt');ok(cy-.4*.434<wy0-z+WR,'érintkezik ('+k+')');ok(cy>wy0-z,'a lánc a görgő agya alatt')
   // a görgő (kép) ugyanazon a magasságon: a lánc középvonala a görgő alja fölött < 0,1 m-rel → érintkezik
   const w=L.find(q=>q[0]!==lid&&Math.abs(q[1]-wx)<1e-6&&Math.abs(q[2]-(wy0-z))<1e-6);ok(w,'görgő a rugóút szerinti helyen ('+k+')');ok(Math.abs((wy0-z+WR)-(cyT+r-z)-.09)<1e-6)}}});

t('zero-GC: a futómű lépése, a bekötés és a lánctalp-rajz nem foglal (nincs new, [], {}, closure, push, template)',()=>{const {sb}=fresh();
 const body=f=>{const s=f.toString();return s.slice(s.indexOf('{')+1,s.lastIndexOf('}'))};
 const fns={'SUSP.step':sb.SUSP.step,'SUSP.update':sb.SUSP.update,'SUSP.pitch':sb.SUSP.pitch,'SUSPB.tick':sb.SUSPB.tick,'SUSPB.off':sb.SUSPB.off,'SUSPB.alpha':sb.SUSPB.alpha,'SUSPB.rotS':sb.SUSPB.rotS,'SUSPB.mrot':sb.SUSPB.mrot,'SUSPB.rocks':sb.SUSPB.rocks,'ROCKS.h':sb.ROCKS.h,'ROCKS.cell':sb.ROCKS.cell,'VART.track':sb.VART.track};
 for(const n in fns){const b=body(fns[n]);ok(!/\bnew\s|=\s*\[|\(\s*\[|=>|function\s*\(|\.push\(|\.map\(|\.forEach\(|\.filter\(|`|\.slice\(|\.concat\(|=\s*\{[^}]|\.\.\./.test(b),n+': '+(b.match(/\bnew\s|=\s*\[|\(\s*\[|=>|function\s*\(|\.push\(|\.map\(|\.forEach\(|\.filter\(|`|\.slice\(|\.concat\(|=\s*\{[^}]|\.\.\./)||[''])[0])}
 // a fizika Node alatt DOM nélkül fut (core/)
 for(const f of['core/physics/susp.js','core/terrain/rocks.js'])ok(!/document|canvas|AudioContext|localStorage/.test(rd(f).replace(/\/\*[\s\S]*?\*\//g,'')),f)});

t('betöltés és bekötés: index.html + sw.js listák, a tick a HILL.tilt mellett, a forgatás mindhárom rajzúton, a lánctalp ellenforgat',()=>{const h=rd('index.html'),sw=rd('sw.js'),ml=rd('js/mlayer.js');
 const i=f=>h.indexOf('<script src="'+f+'"></script>');for(const f of['core/terrain/rocks.js','core/physics/susp.js','js/suspbind.js']){ok(i(f)>0,f);ok(sw.includes("'"+f+"'"),'sw: '+f)}
 ok(i('data/physics.js')<i('core/terrain/rocks.js')&&i('core/terrain/rocks.js')<i('core/physics/susp.js')&&i('core/physics/susp.js')<i('js/suspbind.js')&&i('js/tracks.js')<i('js/suspbind.js'),'sorrend');
 ok(/HILL\.tilt\(dt,S\.x,fc,ry,ang\);if\(window\.SUSPB\)SUSPB\.tick\(dt,S\.x,fc,ry,ang\)/.test(h),'tick');ok(/SUSPB\.cur=1;try\{if\(window\.SAFE\)SAFE\(x,\(\)=>OUTL\(x,c=>mach\(c,mo\)\)/.test(h),'cur a fő gép körül');
 eq((h.match(/SUSPB\.rotS\(x,m\)/g)||[]).length,2,'OUTL + OUTLpx');ok(/SUSPB\.rotS\(x,m\)/.test(ml),'MLAY');ok(!/function OUTL\(x,draw\)\{if\(window\.Gov&&Gov\.q===0\)/.test(h),'v7.14: a Gov.q=0 gyorsút (rotM) megszűnt – a q=0 is a teljes úton (rotS) forog');
 eq((h.match(/HM\.post\(x,window\.SUSPB\?SUSPB\.mrot\(m\):m,/g)||[]).length,2);ok(/HM\.post\(x,W\.SUSPB\?SUSPB\.mrot\(m\):m,/.test(ml));
 ok(/function trackDraw\(x,o\)\{const a=window\.SUSPB\?SUSPB\.alpha\(\):0;[\s\S]{0,140}x\.rotate\(-a\)/.test(h),'a lánctalp ellenforgat')});
};
