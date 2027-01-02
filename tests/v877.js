'use strict';
/* v8.77 – telefonos nézet akkor is, ha a böngésző gépnek mondja magát („Asztali webhely”): js/phoneview.js, core/gfx/phoneview.js. Böngészőben: tools/perf/phoneview.js. */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
module.exports=({group,t,eq,ok,near,boot})=>{
group('v8.77) telefonos nézet az „Asztali webhely” módban');
const G=boot().sb,C=G.PHVC,D=G.PHVD;
// a tulajdonos telefonja: 412×892-es kijelző; a böngésző gépes módban 980 széles lapot ad, 0,42-szeresre kicsinyítve
const TEL={iw:412,ih:780,sw:412,sh:892,sc:1,tp:5,co:true},ASZ=Object.assign({},TEL,{iw:980,ih:1855,sc:.4204});
const w=(o,x)=>Object.assign({},o,x);

t('felismerés: telefon gépes módban igen; rendes telefon, fekvő telefon, táblagép, érintős laptop, egér nélküli nagy kijelző nem',()=>{
 eq(C.need(ASZ),true);eq(C.need(w(ASZ,{sc:1})),true,'a kicsinyítés ismerete nélkül is');eq(C.need(w(ASZ,{iw:980,ih:360,sw:892,sh:412,sc:.91})),true,'fekve megnyitva');
 eq(C.need(TEL),false);eq(C.need(w(TEL,{iw:892,ih:360,sw:892,sh:412})),false,'fekvő telefon');eq(C.need(w(TEL,{iw:840,ih:360,sw:892,sh:412})),false,'kivágásos fekvő telefon');
 eq(C.need(w(TEL,{iw:515,ih:975})),false,'80%-os oldalnagyítás');eq(C.need({iw:980,ih:1400,sw:800,sh:1280,sc:.82,tp:5,co:true}),false,'táblagép');
 eq(C.need({iw:1366,ih:768,sw:1366,sh:768,sc:1,tp:10,co:false}),false,'érintős laptop');eq(C.need({iw:1920,ih:1080,sw:1920,sh:1080,sc:1,tp:0,co:false}),false,'asztali gép');
 eq(C.need(w(ASZ,{co:false})),false);eq(C.need(w(ASZ,{tp:0})),false)});

t('hiányzó vagy hibás adat: 0, NaN, üres – nem vált, és a méret véges marad',()=>{for(const o of[null,undefined,{},w(ASZ,{iw:0}),w(ASZ,{iw:NaN}),w(ASZ,{sw:0,sh:0,sc:1}),w(ASZ,{sw:NaN,sh:NaN,sc:NaN})])eq(C.need(o),false);
 for(const o of[null,{},w(ASZ,{iw:0}),w(ASZ,{sw:0,sc:0}),w(ASZ,{iw:1e9}),w(ASZ,{ih:NaN})]){const f=C.fit(o);ok([f.k,f.w,f.h].every(Number.isFinite)&&f.k>=1&&f.k<=D.K_MAX&&f.w>=0&&f.h>=0,JSON.stringify(f))}});

t('a keret mérete a telefon valódi kijelzőjéé, és pontosan kitölti a lapot; elforgatva is',()=>{const f=C.fit(ASZ);near(f.w,412,1e-6);near(f.h,1855*412/980,1e-6);near(f.w*f.k,980,1e-6);near(f.h*f.k,1855,1e-6);
 ok(G.TUBC.on(f.w,f.h),'a csőműszeres, telefonos elrendezés jár');ok(!G.VMODE.wide(f.w,f.h));
 const l=C.fit(w(ASZ,{iw:980,ih:360,sw:892,sh:412,sc:1}));near(l.w,892,1e-6);const r=C.fit(TEL);near(r.k,1,1e-9);near(r.w,412,1e-9)});

t('ha a böngésző a kijelző méretét is letagadja, a kicsinyítésből számol',()=>{const o=w(ASZ,{sw:980,sh:2122});eq(C.need(o),true);near(C.fit(o).w,412,.5);eq(C.need(w(o,{sc:1})),false,'ha semmi nem árulja el, marad a régi')});

// a lap (tel: a tel.html) betöltése hamis ablakban
const load=(o,x,tel)=>{const log=[],on={},fr={style:{},focus(){}},L={pathname:'/DrillBear/',search:'',hash:'',replace:u=>log.push(u)};
 const sb={console,innerWidth:o.iw,innerHeight:o.ih,devicePixelRatio:1.1,screen:{width:o.sw,height:o.sh},visualViewport:{scale:o.sc,addEventListener(){}},navigator:{maxTouchPoints:o.tp},matchMedia:()=>({matches:o.co}),CSS:{supports:()=>true},
  location:L,history:{replaceState:(a,b,u)=>log.push('cím '+u)},addEventListener:(n,f)=>{on[n]=f},document:{documentElement:{hasAttribute:n=>n==='data-tel'&&!!tel}}};
 sb.window=sb;sb.self=sb;sb.top=sb;sb.parent=sb;if(x)Object.defineProperties(sb,Object.getOwnPropertyDescriptors(x(sb)));vm.createContext(sb);for(const f of['data/phoneview.js','core/gfx/phoneview.js','js/phoneview.js'])vm.runInContext(rd(f),sb,{filename:f});if(tel)sb.PHV.shell(fr);return{sb,log,on,f:fr}};
const at=(search,hash)=>s=>({location:Object.assign({},s.location,{search,hash})}),SH=(o,x)=>load(o||ASZ,x||at('?tel=1',''),true);

t('gépes módban a lap átlép a keretes oldalra, a címhez tartozó adatokkal együtt; rendes telefonon semmihez nem nyúl',()=>{eq(load(ASZ).log,['tel.html?tel=1']);eq(load(ASZ,at('?a=1&b=2','#c')).log,['tel.html?tel=1&a=1&b=2#c']);const c=load(TEL);eq(c.log.length,0);eq(c.sb.PHV.on,false)});

t('a keretes oldal telefonméretű keretben nyitja a játékot, a címsorban az eredeti cím marad; jel nélkül megnyitva a játékra visz, így nem kerülhet körbe',()=>{const a=SH(ASZ,at('?tel=1&a=1','#c'));eq(a.f.src,'./?tel=1&a=1#c');eq(a.log,['cím ./?a=1#c']);near(parseFloat(a.f.style.width),412,.01);near(+a.f.style.zoom,980/412,1e-3);eq(SH().log,['cím ./']);
 for(const o of[TEL,ASZ]){const b=SH(o,at('?a=1',''));eq(b.log,['./?a=1']);eq(b.f.src,undefined)}});

t('elforgatáskor a keret követi a kijelzőt',()=>{const a=SH();Object.assign(a.sb,{innerWidth:980,innerHeight:360});a.sb.screen={width:892,height:412};a.sb.visualViewport.scale=.91;a.on.resize();near(parseFloat(a.f.style.width),892,.01)});

t('a keretben a játék nem nyit újabb keretet; régi böngészőnél (a nagyítás nem jut a keretbe) átvált, és a kép ott is éles',()=>{const a=SH(),kid=iw=>load(w(TEL,{iw}),()=>({top:a.sb,parent:a.sb}));
 const k=kid(412);eq(k.log.length,0);eq(a.sb.PHV.tr,false);near(k.sb.devicePixelRatio,1.1*.4204*980/412,1e-6);a.sb.visualViewport.scale=1;near(k.sb.devicePixelRatio,1.1*980/412,1e-6);a.sb.visualViewport.scale=.4204;eq(k.sb.PHV.inside(),true);eq(a.sb.PHV.inside(),false);
 const z=kid(980);eq(a.sb.PHV.tr,true);ok(/scale\(2\.37/.test(a.f.style.transform));eq(a.f.style.zoom,'');near(z.sb.devicePixelRatio,1.1*.4204*980/412,1e-6)});

t('idegen oldal keretében (itch.io) semmit nem tesz, és nem dob hibát',()=>{const a=load(ASZ,()=>({top:{},get parent(){throw new Error('más eredet')}}));eq(a.log.length,0);eq(a.sb.PHV.inside(),false)});

t('bekötés: a js/cv2d.js után, minden más szkript előtt fut; a tárolt példány listájában is benne van',()=>{const h=rd('index.html'),i=h.indexOf('js/phoneview.js'),a=rd('sw.js').match(/A=\[([^\]]*)\]/)[1];ok(i>h.indexOf('name="viewport"')&&i>h.indexOf('js/cv2d.js')&&i<h.indexOf('js/compat.js')&&i<h.indexOf('js/base.js'));
 const q=rd('tel.html');ok(a.includes("'tel.html'"));ok(/<html[^>]* data-tel>/.test(q)&&!/PHV\.shell/.test(h));
 for(const f of['data/phoneview.js','core/gfx/phoneview.js','js/phoneview.js']){ok(a.includes("'"+f+"'"),f);eq(h.split('"'+f+'"').length-1,1);eq(q.split('"'+f+'"').length-1,1)}});
};
