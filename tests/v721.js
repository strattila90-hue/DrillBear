'use strict';
/* v7.21 (docs/TERV_v721_domb_darabok.md, kapuőri jóváhagyás tulajdonos döntéseivel):
   P1 – a domb-kapu a mélységet is nézi: a bázistól 330 m-nél távolabb, mélyben (a domb teljesen a kép fölött) sík rajz, így a sütött
   darabok (A/B), a TCH és a vágás nélküli réteg-rajz ott is fut; a felszín közelében, dombon semmi nem változik.
   P2 – HAZA a vulkánnál, (a) változat: a vulkán túloldaláról megfelelő páncél és fúrófej nélkül a HAZA nem indul, HU/EN üzenetet ad
   (fúrj le, és menj el a vulkán alatt); a HAZA-állapotkép legfeljebb 10 mp-enként íródik. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z121) v7.21 P1: domb-kapu mélységgel – mélyben a bázistól távol is sík rajz és sütött darabok, a felszín közelében dombon nincs változás');

t('HILL.seen: a felszín legmélyebb lehetséges helye Ys + e0·K; DEEP_M ráhagyás; hibás bemenetnél és negatív e0-nál biztonságos',()=>{
 const H=boot().sb.HILL;eq(H.DEEP_M,2);const K=10,L=-240;
 H.e0=0;ok(H.seen(-100,K,L),'a felszín a kép teteje közelében: látszik');ok(!H.seen(-261,K,L),'Ys + 2·K < −240: nem látszik');ok(H.seen(-260,K,L),'határ: −260 + 20 = −240');
 H.e0=180;ok(H.seen(-1000,K,L),'magas viszonyítási szint (a gép a dombtetőről fúrt le): a terep 1800 px-szel lejjebb is lehet');ok(!H.seen(-2100,K,L));
 H.e0=-5;ok(!H.seen(-261,K,L),'negatív e0 nem emeli a határt');H.e0=NaN;ok(!H.seen(-261,K,L),'NaN e0 = 0');
 H.e0=0;for(const b of[[NaN,K,L],[Infinity,K,L],[-500,0,L],[-500,-1,L],[-500,NaN,L],[-500,K,NaN]])eq(H.seen(...b),true,'hibás bemenet: '+b);
 let mn=1e9;for(let x=-1600;x<=1600;x+=.25)mn=Math.min(mn,H.E(x));ok(mn>=0,'a terep csak emel: min '+mn)});

t('drawF: a hill kapcsoló a HILL.seen-t a WCHDATA.SURF_PX határral kapja; a sütött darabok, a TCH, a HSLAB és az akna ugyanerre a kapcsolóra figyel',()=>{
 const h=rd('index.html');ok(/const hill=!!\(window\.HILL&&HILL\.vis\(rx-cx\/K,rx\+\(w-cx\)\/K\)&&HILL\.seen\(Ys,K,window\.WCHDATA\?WCHDATA\.SURF_PX:-240\)\)/.test(h));
 ok(/const wchOn=!!\(gwOn&&wbx&&!hill&&!turbo&&window\.WCH&&\(wchP\?WGL\.ok:WCH\.frame\(/.test(h),'sütött darabok');ok(/if\(wbx&&!hill&&!turbo&&!gwOn&&window\.TCH\)/.test(h),'TCH');
 ok(/if\(wbx&&!hill&&!wchB&&window\.HSLAB\)/.test(h),'HSLAB');ok(/if\(wbx&&window\.HSHAFT&&!hill\)/.test(h),'akna')});

// a drawF hill-ága a domb-pontokat HILL.E-vel számolja (képpont-oszloponként); ezt számoljuk egy képkockán
const hillRig=(x,d)=>{const g=boot(),sb=g.sb,S=g.T.S;S.x=x;S.depth=d;S.st='idle';const H=sb.HILL;H.e0=0;S.e0=0;H._fz=d>=.5;g.frames(3);
 const E0=H.E;let n=0;H.E=function(m){n++;return E0.call(H,m)};g.frames(1);H.E=E0;return{n,g,sb,S}};

t('x 955 m, 300 m mélyen (a domb a kép fölött): nincs domb-ág; 2 m-en (a felszín a képen) a domb-ág fut – mint eddig',()=>{
 const deep=hillRig(955,300),sh=hillRig(955,2),base=hillRig(0,300);
 ok(sh.n>=40,'felszín közelében, dombon: domb-pontok '+sh.n);ok(deep.n<sh.n/4,'mélyben: '+deep.n+' (felszín közelében '+sh.n+')');ok(deep.n<=base.n+12,'mélyben a bázistól távol is úgy, mint a bázisnál: '+deep.n+' / '+base.n)});

t('felszín közelében, dombon ugyanaz a rajzút: a régi kapuval (csak HILL.vis) és az újjal ugyanannyi domb-pont (a képi összevetés: tools/perf/hillgate.js)',()=>{
 for(const[x,d]of[[955,0],[955,2],[955,25],[600,12],[-700,20],[1100,8]]){
  const run=old=>{const g=boot(),sb=g.sb,S=g.T.S;S.x=x;S.depth=d;S.st='idle';const H=sb.HILL;H.e0=H.E(x);S.e0=H.e0;H._fz=d>=.5;if(old)H.seen=()=>true;
   g.frames(3);const E0=H.E;let n=0;H.E=function(m){n++;return E0.call(H,m)};g.frames(1);H.E=E0;return n};
  const a=run(false),b=run(true);ok(b>=40,'domb-ág x '+x+', '+d+' m: '+b);eq(a,b,'x '+x+', '+d+' m')}});

group('Z122) v7.21 P2: HAZA a vulkán túloldaláról felszerelés nélkül nem indul, HU/EN üzenet; nincs H <-> idle hurok; a HAZA-állapotkép legfeljebb 10 mp-enként');
const volRig=(x,tr,gear)=>{const g=boot(),sb=g.sb,S=g.T.S,V=sb.VOL;S.x=x;S.depth=0;S.st='idle';S.mode='';S.tr=tr;S.fuel=1e5;V.gearOk=()=>!!gear;V.msgT=0;g.toasts.length=0;return{g,sb,S,V}};
const HMSG='{i:volcano} A HAZA nem indul: a vulkán forró zónája elzárja a felszíni utat. Fúrj le, és menj el a vulkán alatt!',HTST='{i:volcano} HAZA: fúrj le, és menj el a vulkán alatt!';

t('VOL.blockH: a visszaút utolsó szakasza a forró zónába vezet (mindkét vulkánnál) – igen; felszerelés, ellenkező irány, mélyben, rövid szakasz, üres út – nem',()=>{
 let r=volRig(1040.5,[['R',800]],false);eq(r.V.blockH()&&r.V.blockH().id,'R','túloldal, balra haza');
 r=volRig(1300,[['R',600]],false);eq(r.V.blockH()&&r.V.blockH().id,'R','távolabbról is, ha a szakasz átvezet');
 r=volRig(-1041,[['L',900]],false);eq(r.V.blockH()&&r.V.blockH().id,'L','Lávapajzs');
 r=volRig(1040.5,[['R',800]],true);eq(r.V.blockH(),null,'jó páncél és fúrófej');
 r=volRig(1040.5,[['L',50]],false);eq(r.V.blockH(),null,'a HAZA jobbra, a vulkántól el');
 r=volRig(1300,[['R',100]],false);eq(r.V.blockH(),null,'a szakasz nem éri el a zónát (1200–1300 m)');
 r=volRig(1040.5,[['R',800],['U',30]],false);eq(r.V.blockH(),null,'először lefelé, a saját aknájában');
 r=volRig(1040.5,[['R',800]],false);r.S.depth=30;eq(r.V.blockH(),null,'mélyben');
 r=volRig(1040.5,[],false);eq(r.V.blockH(),null,'üres visszaút');r=volRig(1040.5,[['R',NaN]],false);eq(r.V.blockH(),null,'hibás hossz')});

t('HAZA gomb a túloldalon: nem indul, a gép áll, magyar üzenet a naplóban és felugró jelzés; angol fordítás mindkét szöveghez',()=>{
 const{g,S}=volRig(1040.5,[['R',800]],false);g.T.go('H');eq(S.st,'idle');eq(S.x,1040.5);ok(S.log[0].endsWith(HMSG),S.log[0]);ok(g.toasts.some(m=>m.indexOf('fúrj le')>=0),'toast');
 const I=boot({store:{du_lang:'en'}}).sb.I18N;for(const k of[HMSG,HTST]){const e=I.tr(k);ok(e!==k&&!/[áéíóöőúűü]/.test(e),e)}
 const b=volRig(1040.5,[['R',800]],true);b.g.T.go('H');eq(b.S.st,'H','jó felszereléssel indul')});

t('nincs H <-> idle hurok: ha a HAZA útközben (pl. a föld alól feljőve) ér a zónába, a gép megáll, a HAZA-üzenet jön, és újabb HAZA nem indul',()=>{
 const{g,S,V}=volRig(1041,[['R',800]],false);g.engineOn();S.st='H';let ch=0,p=S.st;for(let i=0;i<400;i++){g.frames(1);if(S.st!==p){ch++;p=S.st}if(i%20===10){g.T.go('H')}}
 ok(S.x>=1040.4,'a zónán kívül: '+S.x);eq(S.st,'idle');ok(ch<=1,'állapotváltás '+ch);ok(S.log.some(l=>l.endsWith(HMSG)),'HAZA-üzenet');ok(!S.log.some(l=>/Túl forró/.test(l)),'nem a „Túl forró” üzenet')});

t('napló: a HAZA-állapotkép legfeljebb 10 mp-enként (HSNAP_MS), a H állapotváltás-sor továbbra is minden alkalommal',()=>{
 const g=boot(),sb=g.sb,S=g.T.S,DL=sb.DLOG;ok(/HSNAP_MS:10000/.test(rd('js/dlog.js')));let n=0;const sn=DL.snap;DL.snap=function(tag,t){if(/HAZA/.test(tag))n++;return sn.call(DL,tag,t)};
 const t0=5e6;let h=0;for(let i=0;i<40;i++){S.st=i%2?'idle':'H';if(S.st==='H')h++;DL.poll(t0+i*500)}DL.snap=sn;eq(h,20);ok(n>=2&&n<=3,'20 mp alatt 20 HAZA-indulás, állapotkép: '+n)});
};
