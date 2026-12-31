'use strict';
/* v7.91 – a látható vászon megtartása a nézet újraépítésekor (js/keepcv.js): nincs fekete villanás álló gépnél és a Depóban */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok})=>{
group('v7.91) vászon megtartása a view() alatt');
// egyszerű DOM-utánzat: vászon attribútumokkal, szülő replaceChild-dal, getElementById
const mk=()=>{const doc={els:[],getElementById(id){return doc.els.find(e=>e.id===id&&e.isConnected)||null}};
 const el=(id,attrs)=>{const e={tagName:'CANVAS',id,width:300,height:150,isConnected:false,_a:Object.assign({id},attrs||{}),parentNode:null,
   get attributes(){return Object.keys(e._a).map(name=>({name,value:e._a[name]}))},hasAttribute(k){return k in e._a},getAttribute(k){return k in e._a?e._a[k]:null},
   setAttribute(k,v){e._a[k]=String(v)},removeAttribute(k){delete e._a[k]}};doc.els.push(e);return e};
 const par={replaceChild(n,o){o.isConnected=false;o.parentNode=null;n.isConnected=true;n.parentNode=par}};
 const ins=e=>{e.isConnected=true;e.parentNode=par;return e};
 // a view(): a régi tartalom kikerül, az új jelölés új vásznat ad
 const rebuild=(ids,attrs)=>{for(const e of doc.els)e.isConnected=false;return ids.map(id=>ins(el(id,attrs)))};
 return{doc,el,ins,rebuild}};
const load=(clock)=>{const w={performance:{now:()=>clock.t}};w.window=w;vm.createContext(w);vm.runInContext(rd('js/keepcv.js'),w);return w.VKC};
t('v7.91 a view() után a régi vászon kerül vissza: a kép mérete megmarad, az új jelölés attribútumai átkerülnek',()=>{const c={t:0},K=load(c),D=mk();
 const [o]=D.rebuild(['cv'],{onclick:'x()',role:'img'});o.width=1708;o.height=763;o._a.old='1';
 eq(K.take(D.doc),1);const [n]=D.rebuild(['cv'],{onclick:'y()',role:'img'});eq(K.put(D.doc),1);
 const v=D.doc.getElementById('cv');ok(v===o,'a régi elem');ok(!n.isConnected);eq([v.width,v.height],[1708,763]);eq(v.getAttribute('onclick'),'y()');ok(!v.hasAttribute('old'));eq(K.st.kept,1)});
t('v7.91 fülváltás: a Depó vászna félreteszve vár, visszatéréskor a régi kép jön; KEEP_MS után felszabadul',()=>{const c={t:0},K=load(c),D=mk();
 const [d]=D.rebuild(['dpc']);d.width=1343;K.take(D.doc);D.rebuild(['cv']);eq(K.put(D.doc),0);c.t=K.C.KEEP_MS-1;K.sweep(c.t);ok(K.bag.dpc===d);
 K.take(D.doc);D.rebuild(['dpc']);eq(K.put(D.doc),1);ok(D.doc.getElementById('dpc')===d);eq(d.width,1343);
 K.take(D.doc);D.rebuild(['cv']);K.put(D.doc);c.t+=K.C.KEEP_MS+1;K.sweep(c.t);ok(!K.bag.dpc);eq(d.width,0);eq(K.st.drop,1)});
t('v7.91 szándékos újraépítés (view(true)): az új vászon marad; a dokumentumban lévő vászon nem ürül ki',()=>{const c={t:0},K=load(c),D=mk();
 const [o]=D.rebuild(['cv']);o.width=900;K.take(D.doc);ok(K.bag.cv===o);K.forget();ok(!K.bag.cv);eq(o.width,900,'a még látható elem nem ürül');
 const [n]=D.rebuild(['cv']);eq(K.put(D.doc),0);ok(D.doc.getElementById('cv')===n);
 K.take(D.doc);c.t=1e9;K.sweep(c.t);eq(n.width,300,'csatolt vászon nem ürül');eq(K.take(null),0);eq(K.put({}),0)});
t('v7.91 MOB.kick: nyugalmi 30 fps mellett is az újraépítés utáni első képkocka kirajzolódik',()=>{const w={performance:{now:()=>0}};w.window=w;w.S={st:'idle',set:{fps:60}};vm.createContext(w);vm.runInContext(rd('js/mobfit.js'),w);const M=w.MOB;
 let ts=10000;ok(M.due(ts));for(let i=0;i<4;i++)M.due(ts+=16.7);ok(M.rs,'nyugalmi mód');
 let ok1=0;for(let i=0;i<20;i++)if(M.due(ts+=16.7))ok1++;ok(ok1>=9&&ok1<=11,'30 fps '+ok1);
 let skip=false;for(let i=0;i<4&&!skip;i++)skip=!M.due(ts+=16.7);ok(skip,'van kihagyott képkocka');M.kick();ok(M.due(ts+=16.7),'kick után rajzol');ok(!M.kk)});
t('v7.91 bekötés: view() a VKC-n át, a diagnosztikai újraépítés view(true); betöltés, gyorsítótár, verzió',()=>{const ix=rd('index.html'),sw=rd('sw.js'),dg=rd('js/diag.js');
 ok(/function view\(fresh\)\{[^}]*KC\.forget\(\);else KC\.take\(\)\}/.test(ix));ok(/const h=vs\[tab\]\(\);\$\('#v'\)\.innerHTML=[^;]*:h\}if\(KC&&!fresh\)KC\.put\(\);if\(window\.MOB&&MOB\.kick\)MOB\.kick\(\);/.test(ix));
 ok(dg.includes('view(true)'));ok(ix.indexOf('js/mobfit.js')<ix.indexOf('js/keepcv.js'));ok(sw.includes("'js/keepcv.js'"));ok(/VER='8\.54'/.test(ix));ok(sw.includes("V='drillup-v390'"));
 ok(!/on\('frame'|requestAnimationFrame/.test(rd('js/keepcv.js')))});
};
