/* Drill Up – (e) GPU-bontás (v7.09 (d), v7.10 (e)): a játéknézet rajzolóelemeinek GPU-/böngészőoldali költsége a tulajdonos telefonján.
   A JS-időmérő (js/fprof.js) a GPU munkáját nem látja; ezért itt kísérlet fut: szakaszonként egy-egy rajzelem ideiglenesen ki van kapcsolva,
   és a játék ténylegesen kirajzolt képkockáinak köze (draw(), a 60 fps-es ütemező után) és saját JS-ideje mérődik.
   • v7.10 (e): minden kikapcsolt szakasz két alapszakasz (minden be) között fut, és a nyeresége a két SZOMSZÉD alap átlagához mérődik –
     így a telefon melegedése / órajel-váltása (a (d) mérésben −50 ms-os sodródás) nem torzít. Ha egy szakaszban a JS-idő kiugrik
     (a túlterhelt GPU a rajzhívásokat a JS-ben várakoztatja), a szakasz „nem értékelhető” jelölést kap.
   • Elemek (GPUB.off(kulcs) a bekötési helyeken, ill. GPUB.cx(x, s) a drawF szakaszjelölőinél – a szakasz rajzhívásai egy néma vászonra mennek,
     a játéklogika közben fut): makett-homály, kőtömbök, kőzetrétegek, ég, felszín + alagutak, kibocsátás + részecskék, gép, fények,
     műszerfal-vásznak, v7.23.2 (Zuhanás 120, 1a): a kőzet-szakasz 2D munkája három részre bontva (rétegzettség + kőtömbök, izzó repedések,
     B-készlet + díszek), v7.19 K0: Pixi-világ, sütött darabok, felbontás 1,5× és 1×.
   • A mérés alatt az automatikus minőségállítás (Gov) nem lép; a végén minden visszaáll.
   • Szakaszonként az első WARM_MS (pl. a felbontásváltás utáni átméretezés) nem minta.
   Képkockánként nincs foglalás: előre lefoglalt típusos tömbök; a néma vászon egyszer készül, a metódusnevek vizsgálata gyorsítótárazott;
   a statisztika és a szöveg csak a végén. Indítás és kijelzés: js/diag.js ('gpu' mód, a Diagnosztika ablakából). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gpub');
const C=Object.freeze({
 STAGE_MS:4000,   // egy szakasz hossza
 WARM_MS:800,     // a szakasz elején ennyi nem minta
 CAPS:1024,       // szakaszonkénti minta-tár (120 Hz-en 8,5 mp)
 MAX_DT:250,      // ennél hosszabb képkocka-köz nem minta (háttér, alvás)
 HITCH_MS:50,
 JSX_K:1.8,       // JS-kiugrás: a szakasz JS-ideje > JSX_K × az alapszakaszok JS-mediánja + JSX_MS
 JSX_MS:3
});
// a kikapcsolható elemek: [kulcs, magyar, angol, drawF-szakaszok bitmaszkja (index.html FPM(s) – GPUB.cx), felbontás-korlát]
const EL=Object.freeze([
 ['tilt','makett-homály ki','tilt-shift off',0,0],
 ['hrock','Dioráma kőtömbök ki','Diorama rock blocks off',0,0],
 ['rock','kőzetrétegek ki (kitöltés, textúra, díszítés)','rock layers off (fill, texture, decor)',1<<2,0],
 ['sky','ég és háttér ki','sky and background off',1<<1,0],
 ['surf','felszín és alagutak ki','surface and tunnels off',(1<<3)|(1<<4),0],
 ['emit','kibocsátás, részecskék, fúrófront ki','emitters, particles, bit face off',1<<5,0],
 ['mach','gép ki','machine off',(1<<6)|(1<<11),0],
 ['light','fények + sötétség ki','lights + darkness off',0,0],
 ['dash','műszerfal-vásznak ki','dashboard canvases off',0,0],
 /* v7.23.2 (docs/TERV_zuhanas120.md 1a): a kőzet-szakasz (drawF 2.) Pixi-kőzet fölötti 2D munkája részenként – teljesen ki, élő tartalékrajz nélkül.
    strat: az A-készlet (rétegzettség STRA + kőtömbök HROCK; sütött darab vagy élő rajz); glow: az izzó repedések (HTEX: sorba vétel, kirajzolás, kivágás);
    deco: a B-készlet (párkány, zsebek, beágyazott részletek, járatok) és tartalékai (HSLAB.cut, ORB.c2d, élő járatrajz; a HGND csak a fényhelyeket gyűjti) */
 ['strat','rétegzettség + kőtömbök ki (sütött A-készlet vagy élő rajz)','strata + rock blocks off (baked set A or live drawing)',0,0],
 ['glow','izzó repedések ki','glowing cracks off',0,0],
 ['deco','B-készlet (párkány, zsebek, részletek, járatok) + díszek ki','set B (ledge, pockets, details, tunnels) + decor off',0,0],
 /* v7.19 K0 D4: a Pixi-világ (render + beillesztés a világpufferbe) és a sütött darabok (js/wchunk.js) külön szakaszban.
    A 'pix' alatt a Canvas2D rajzolja a kőzetet, és a sütött darabok sem futnak (a darabok a Pixi-kőzetre kerülnek) – a 'wch' alatt a Pixi fut, a darabok helyett élő rajz */
 ['pix','Pixi-világ ki (render + beillesztés; a 2D rajzol, darabok nélkül)','Pixi world off (render + composite; 2D draws, no chunks)',0,0],
 ['wch','sütött darabok ki (élő rajz)','baked chunks off (live drawing)',0,0],
 ['dpr15','felbontás 1,5×','resolution 1.5×',0,1.5],
 ['dpr1','felbontás 1×','resolution 1×',0,1]].map(Object.freeze));
// a szakaszok: alap, elem, alap, elem, …, alap
const BASE=Object.freeze(['base','alap (minden be)','baseline (all on)',-1]),ST=[];
for(let i=0;i<EL.length;i++){ST.push(BASE);ST.push(Object.freeze([EL[i][0],EL[i][1],EL[i][2],i]))}ST.push(BASE);Object.freeze(ST);
const NS=ST.length,DUR=NS*C.STAGE_MS;
const L=(hu,en,lang)=>{let l=lang;if(!l)try{l=W.I18N&&I18N.lang!=='hu'?'en':'hu'}catch(e){l='hu'}return l==='en'?en:hu};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
// néma rajzfelület: minden metódus semmit sem tesz és önmagát adja (színátmenet, minta, getTransform), a beállított tulajdonságokat megjegyzi
let NUL=null;const NST={width:0,a:1,b:0,c:0,d:1,e:0,f:0,globalAlpha:1,lineWidth:1},FN={};
function isFn(P,k){let f=FN[k];if(f===undefined){f=false;try{const d=P&&Object.getOwnPropertyDescriptor(P,k);f=!!(d&&typeof d.value==='function')}catch(e){f=false}FN[k]=f}return f}
function nul(){if(NUL)return NUL;try{if(typeof Proxy!=='function')return null;const P=W.CanvasRenderingContext2D&&W.CanvasRenderingContext2D.prototype;let px=null;const noop=function(){return px};
  px=new Proxy(NST,{get(o,k){if(k==='canvas')return GPUB.rx?GPUB.rx.canvas:null;if(typeof k!=='string')return undefined;if(k in o)return o[k];return (!P||isFn(P,k))?noop:undefined},set(o,k,v){o[k]=v;return true}});NUL=px}catch(e){NUL=null}return NUL}
const GPUB={C,ST,EL,DUR,on:false,k:-1,el:0,lt:0,rx:null,
 N:new Int32Array(NS),SUM:new Float64Array(NS),JS:new Float64Array(NS),JN:new Int32Array(NS),HK:new Int32Array(NS),SMP:new Float32Array(NS*C.CAPS),
 // a mérés kezdete (DIAG.begin)
 start(){GPUB.N.fill(0);GPUB.SUM.fill(0);GPUB.JS.fill(0);GPUB.JN.fill(0);GPUB.HK.fill(0);GPUB.el=0;GPUB.lt=0;GPUB.k=0;GPUB.rx=null;nul();GPUB.on=true},
 // az eltelt idő (ms) a rögzítés kezdete óta – DIAG.tick hívja képkockánként; a szakaszváltásnál a képkocka-köz lánca újraindul
 at(el){if(!GPUB.on||!(el>=0))return;GPUB.el=el;const k=Math.min(NS-1,Math.floor(el/C.STAGE_MS));if(k!==GPUB.k){GPUB.k=k;GPUB.lt=0}},
 warm(){return GPUB.el-GPUB.k*C.STAGE_MS<C.WARM_MS},
 // egy kirajzolt játék-képkocka (index.html draw(), a 60 fps-es ütemező után): ts = rAF-idő
 frame(ts){if(!GPUB.on)return;const lt=GPUB.lt;GPUB.lt=ts;if(!(lt>0)||GPUB.warm())return;const dt=ts-lt,k=GPUB.k;if(!(dt>0&&dt<C.MAX_DT))return;
  const n=GPUB.N[k];if(n<C.CAPS)GPUB.SMP[k*C.CAPS+n]=dt;GPUB.N[k]=n+1;GPUB.SUM[k]+=dt;if(dt>C.HITCH_MS)GPUB.HK[k]++},
 // a képkocka saját JS-ideje (ms)
 js(ms){if(!GPUB.on||GPUB.warm()||!(ms>=0&&ms<C.MAX_DT))return;GPUB.JS[GPUB.k]+=ms;GPUB.JN[GPUB.k]++},
 // a mérés vége (DIAG.finish / cancel): minden kapcsoló visszaáll; az eredmény (nem képkockánkénti)
 stop(){const was=GPUB.on;GPUB.on=false;GPUB.k=-1;GPUB.lt=0;GPUB.rx=null;return was?GPUB.result():null},
 // a futó szakasz eleme (-1: alap vagy nem fut)
 cur(){if(!GPUB.on||GPUB.k<0||GPUB.k>=NS)return -1;return ST[GPUB.k][3]},
 // kapcsoló-lekérdezés a bekötési helyeken (kulcs, pl. 'tilt')
 off(key){const i=GPUB.cur();return i>=0&&EL[i][0]===key},
 // felbontás-korlát a futó szakaszban (0: nincs)
 dpr(){const i=GPUB.cur();return i>=0?EL[i][4]:0},
 // drawF szakaszjelölő (index.html): ha a futó elem ezt a szakaszt némítja, a néma vásznat adja, különben a valódit
 cx(x,s){if(x&&x!==NUL)GPUB.rx=x;const i=GPUB.cur(),real=GPUB.rx||x;if(i<0||!NUL)return real;return (EL[i][3]&(1<<s))?NUL:real},
 result(){const o={st:[],el:[],base:0,drift:0,bjs:0};
  for(let k=0;k<NS;k++){const n=Math.min(GPUB.N[k],C.CAPS),a=GPUB.SMP.slice(k*C.CAPS,k*C.CAPS+n).sort(),avg=GPUB.N[k]?GPUB.SUM[k]/GPUB.N[k]:0,js=GPUB.JN[k]?GPUB.JS[k]/GPUB.JN[k]:0;
   o.st.push({key:ST[k][0],e:ST[k][3],n:GPUB.N[k],avg:r2(avg),fps:avg>0?r1(1000/avg):0,p95:n?r1(a[Math.min(n-1,Math.floor(n*.95))]):0,hk:GPUB.HK[k],js:r2(js),wait:r2(Math.max(0,avg-js)),jsx:false})}
  // JS-kiugrás: az alapszakaszok JS-mediánjához képest
  const bj=o.st.filter(s=>s.e<0&&s.n>0).map(s=>s.js).sort((p,q)=>p-q),med=bj.length?bj[bj.length>>1]:0;o.bjs=r2(med);
  for(const s of o.st)s.jsx=s.n>0&&med>0&&s.js>med*C.JSX_K+C.JSX_MS;
  const bs=o.st.filter(s=>s.e<0&&s.n>0&&!s.jsx);o.base=bs.length?r2(bs.reduce((a,s)=>a+s.avg,0)/bs.length):0;
  const b0=o.st[0],b1=o.st[NS-1];o.drift=b0.n&&b1.n?r2(b1.avg-b0.avg):0;
  for(let k=1;k<NS;k+=2){const s=o.st[k],nb=[o.st[k-1],o.st[k+1]].filter(b=>b&&b.n>0&&!b.jsx),ref=nb.length?nb.reduce((a,b)=>a+b.avg,0)/nb.length:0;
   o.el.push({key:s.key,e:s.e,k,n:s.n,avg:s.avg,fps:s.fps,p95:s.p95,hk:s.hk,js:s.js,wait:s.wait,ref:r2(ref),gain:s.n&&ref?r2(ref-s.avg):0,bad:!s.n||!ref||s.jsx})}
  return o},
 name(i,lang){const s=EL[i];return s?L(s[1],s[2],lang):''},
 // a futó szakasz neve (élő kijelzés)
 sname(k,lang){const s=ST[k];return s?L(s[1],s[2],lang):''},
 // a jelentés sorai (DIAG.text)
 lines(r,lang){const T=(hu,en)=>L(hu,en,lang),out=[];if(!r||!r.el)return out;
  out.push(T('Alap (a nem kiugró alapszakaszok átlaga)','Baseline (mean of the non-spiking baseline stages)')+': '+r.base+' ms'+(r.base>0?' ('+r1(1000/r.base)+' fps)':'')+' · '+T('sodródás (utolsó − első alap)','drift (last − first baseline)')+': '+(r.drift>0?'+':'')+r.drift+' ms · '+T('alap JS-medián','baseline JS median')+': '+r.bjs+' ms');
  let bl='';for(const s of r.st)if(s.e<0)bl+=(bl?' / ':'')+(s.n?s.avg+(s.jsx?'!':''):'–');out.push(T('Alapszakaszok sorban (ms; ! = JS-kiugrás)','Baseline stages in order (ms; ! = JS spike)')+': '+bl);
  for(let i=0;i<r.el.length;i++){const s=r.el[i];out.push((i+1)+'. '+GPUB.name(s.e,lang)+': '+(s.n?s.avg+' ms ('+s.fps+' fps) · p95 '+s.p95+' ms · JS '+s.js+' + '+T('GPU / várakozás','GPU / wait')+' '+s.wait+' ms · '+T('akadás','hitches')+' '+s.hk+' · '+s.n+T(' képkocka',' frames')
   +' · '+T('szomszéd alap','neighbour baseline')+' '+s.ref+' ms · '+T('nyereség','gain')+': '+(s.gain>0?'+':'')+s.gain+' ms'+(s.bad?' · '+T('JS-kiugrás – nem értékelhető','JS spike – not usable'):''):T('nincs minta','no samples')))}
  out.push(T('Olvasat: a nyereség a két szomszédos alapszakasz átlaga és a kikapcsolt szakasz különbsége – ennyi időbe kerül az elem a képkockában.','Reading: the gain is the mean of the two neighbouring baseline stages minus the stage with the element off – what the element costs per frame.'));
  return out}
};
W.GPUB=GPUB;
})(typeof window!=='undefined'?window:globalThis);
