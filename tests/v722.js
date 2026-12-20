'use strict';
/* v7.22 mérőkör (kapuőri jóváhagyás: „Mehet az M1–M3 mérőkör a blockH javítással”):
   M1 – a 2D-vászon környezetének elvesztése / visszaállása (contextlost / contextrestored) a naplóban, forrással és számlálóval;
   M2 – a vászon-gyorsítás próba második változata kifejezett willReadFrequently:false vásznakon;
   M3 – az állapotképben forrásonként az előző állapotkép óta létrehozott vásznak;
   blockH – a felszíni út a nyom végétől az első függőleges bejegyzésig tartó összes vízszintes szakasz. */
module.exports=({group,t,eq,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z123) v7.22 M1–M3: 2D-környezetvesztés, willReadFrequently:false próba, új vásznak forrásonként – csak napló, HU/EN');

t('M1: contextlost / contextrestored – sor forrással és számlálóval, az első CX_LOG után csak számlálás; a bekötött vászon a dokumentum-szinten nem számít kétszer',()=>{
 const sb=boot().sb,DL=sb.DLOG,X=DL.CX,R=DL.CVR;eq(X.lost,0);eq(X.rest,0);
 X.doc({type:'contextlost',target:{id:'cv'}});X.doc({type:'contextrestored',target:{id:'cv'}});
 let h=DL.text(false),e=DL.text(true);ok(/2D-vászon környezete elveszett \(#cv\): 1\. vesztés, eddig 0 visszaállítás/.test(h),h.slice(-300));
 ok(/2D-vászon környezete visszaállt \(#cv\): 1\. visszaállítás, eddig 1 vesztés/.test(h));ok(/2D canvas context lost \(#cv\): loss #1/.test(e));
 // létrehozáskor bekötött vászon: közös figyelő, forrás a nyilvántartásból; a dokumentum elfogó szakasza ugyanazt nem számolja újra
 const L=[],c={addEventListener(k,f){L.push([k,f])}};const w=R.id('wchunk.js');R.cx(c,w);eq(L.length,2);eq(L[0][1],X.ev,'közös figyelő (nincs vásznanként új függvény)');
 X.ev({type:'contextlost',target:c});X.doc({type:'contextlost',target:c});eq(X.lost,2,'nem kétszer');ok(/elveszett \(wchunk\.js\): 2\. vesztés/.test(DL.text(false)));
 R.cx(null,0);R.cx({},0);/* figyelő nélküli objektum: nem dob */
 const n0=X.n;for(let i=0;i<80;i++)X.ev({type:'contextlost',target:null});eq(X.lost,82,'a számláló mindig nő');ok(X.n<=40&&X.n>=n0,'a külön sorok száma korlátos: '+X.n);
 ok(/CX_LOG:32/.test(rd('js/dlog.js')))});

t('M1: állapotképben a vesztés / visszaállítás száma és a játéktér vásznának állapota; vászon nélkül „nincs”',()=>{
 const g=boot(),sb=g.sb,DL=sb.DLOG;DL.CX.lost=3;DL.CX.rest=2;DL.snap('',5e6);
 ok(/2D-környezet: 3 vesztés, 2 visszaállítás; a játéktér vászna: nincs \/ none/.test(DL.text(false)),DL.text(false).slice(-500));ok(/2D context: 3 losses, 2 restores/.test(DL.text(true)));
 sb.document.getElementById=id=>id==='cv'?{getContext:()=>({isContextLost:()=>true})}:null;DL.snap('',6e6);ok(/a játéktér vászna: elveszett \/ lost/.test(DL.text(false)));
 sb.document.getElementById=()=>{throw new Error('x')};DL.snap('',7e6);ok(/a játéktér vászna: nem mérhető/.test(DL.text(false)),'hiba esetén sem dob')});

t('M2: a próba második változata kifejezett willReadFrequently:false 2D-környezettel; alapnál és jelzésnél is sor, az alap megmarad',()=>{
 const g=boot(),sb=g.sb,DL=sb.DLOG,ce=sb.document.createElement,opts=[];
 sb.document.createElement=function(){const c=ce.apply(this,arguments),gc=c.getContext;c.getContext=function(k,o){opts.push(o);return gc.call(this,k,o)};return c};
 const r=DL.cvpRun('base');ok(r&&r.dw>=0&&isFinite(r.dw),'mérhető: '+JSON.stringify(r));eq(opts.filter(o=>o&&o.willReadFrequently===false).length,3,'forrás, cél, nyelő');
 eq(opts.filter(o=>!o).length,4,'az eredeti változat beállítás nélkül, mint eddig');eq(DL.Q.bw,r.dw,'alap');
 let h=DL.text(false);ok(/kifejezett willReadFrequently:false vásznon: 2D rajz/.test(h),h.slice(-400));
 DL.cvpRun('rg');h=DL.text(false);const m=h.match(/kifejezett willReadFrequently:false vásznon: 2D rajz [^\n]*\(indításkori alap ([-\d.,]+) ms\)/g);ok(m&&m.length===2,String(m));
 ok(/on an explicit willReadFrequently:false canvas: 2D drawing/.test(DL.text(true)));
 sb.document.createElement=ce});

t('M3: új vásznak forrásonként – a legtöbbet létrehozó CVM_TOP forrás, utána nullázás; nincs új tömb (helyben)',()=>{
 const sb=boot().sb,DL=sb.DLOG,R=DL.CVR,a=R.id('pad.js'),b=R.id('skybake.js'),c=R.id('wchunk.js'),d=R.id('fx.js');
 const mk=R.mk;R.mk[a]=18;R.mk[b]=7;R.mk[c]=2;R.mk[d]=11;DL.cvnew();ok(R.mk===mk,'ugyanaz a tömb');
 const h=DL.text(false);ok(/új vásznak forrása pad\.js: 18 db az előző állapotkép óta/.test(h),h.slice(-400));ok(/forrása fx\.js: 11 db/.test(h));ok(/forrása skybake\.js: 7 db/.test(h));
 ok(!/forrása wchunk\.js/.test(h),'csak a legnagyobb 3');let s=0;for(let i=0;i<mk.length;i++)s+=mk[i];eq(s,0,'nullázva');
 const n=h.split('\n').length;DL.cvnew();eq(DL.text(false).split('\n').length,n,'üres időszakban nincs sor');ok(/new canvas source pad\.js: 18 since the previous snapshot/.test(DL.text(true)));
 const src=rd('js/dlog.js');ok(/CVR\.src\.push\(w\);CVR\.mk\[w\]\+\+;CVR\.cx\(e,w\)/.test(src),'createElement-horog');ok(/CVR\.src\.push\(w\);CVR\.mk\[w\]\+\+;CVR\.cx\(c,w\)/.test(src),'OffscreenCanvas');
 ok(/DLOG\.cvtop\(\);DLOG\.cvnew\(\)/.test(src),'állapotképben')});

group('Z124) v7.22 blockH: a felszíni út összes vízszintes szakasza (a nyom végétől az első függőleges bejegyzésig)');
const volRig=(x,tr,gear)=>{const g=boot(),sb=g.sb,S=g.T.S,V=sb.VOL;S.x=x;S.depth=0;S.st='idle';S.mode='';S.tr=tr;S.fuel=1e5;V.gearOk=()=>!!gear;V.msgT=0;g.toasts.length=0;return{g,sb,S,V}};

t('több vízszintes szakasz: ha bármelyik a forró zónán át vezet, zár; függőleges bejegyzésnél a vizsgálat megáll',()=>{
 let r=volRig(1150,[['R',1200],['L',50]],false);eq(r.V.blockH()&&r.V.blockH().id,'R','a pálya szélén (2026-12-20-i napló, x ≈ 1150)');
 r=volRig(1100,[['R',900],['R',150],['L',50]],false);eq(r.V.blockH()&&r.V.blockH().id,'R','három szakasz, az első vezet át');
 r=volRig(-1100,[['L',1050],['R',100],['L',150]],false);eq(r.V.blockH()&&r.V.blockH().id,'L','bal oldal');
 r=volRig(1120,[['R',1000],['D',30],['R',100],['L',50],['R',30]],false);eq(r.V.blockH(),null,'a függőleges szakasz előtti rész nem számít (lefelé, a saját aknájában)');
 r=volRig(1150,[['R',1200],['L',50]],true);eq(r.V.blockH(),null,'jó felszerelés');
 r=volRig(300,[['R',200],['R',100]],false);eq(r.V.blockH(),null,'a vulkántól távol');
 r=volRig(1100,[['R',1100],['L',NaN]],false);eq(r.V.blockH()&&r.V.blockH().id,'R','hibás hossz = 0');
 r=volRig(NaN,[['R',1100]],false);eq(r.V.blockH(),null,'hibás x')});

t('a pálya szélén (x 1150, nyom [R 1200, L 50]): a HAZA nem indul, a vulkán-üzenet jön; nincs H <-> idle villogás',()=>{
 const r=volRig(1150,[['R',1200],['L',50]],false),{g,S}=r;g.engineOn();g.frames(2);g.toasts.length=0;let h=0;
 for(let k=0;k<3;k++){g.T.go('H');if(S.st==='H')h++;g.frames(1)}eq(h,0,'egyszer sem lett H');eq(S.x,1150);
 ok(g.toasts.some(x=>/HAZA nem indul/.test(x)),'HAZA-üzenet');ok(!g.toasts.some(x=>/pálya széle/.test(x)),'nem a pálya-széle üzenet')});
};
