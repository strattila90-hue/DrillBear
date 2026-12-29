'use strict';
/* Valósághű kép, 1. lépés (docs/TERV_valosaghu.md): a festett kőzet látszik, fényképes szűrő (data/theme.js, core/gfx/photo.js, render/photo.js, ui/theme/base.css) */
const vm=require('vm'),path=require('path'),fs=require('fs'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Fényképes szűrő és festett kőzet');
const g=boot(),W=g.sb,D=W.PHOTODATA,C=W.PHOC,P=W.PHO;
// rajzfelület, amely számolja a hívásokat, és jelzi a nem véges számot, a páratlan save/restore-t
const ctx=()=>{const n={gr:0,fill:0,draw:0,sv:0,bad:0,pat:0,a:[]};const c=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='createPattern'?()=>{n.pat++;return{p:1}}:k==='createRadialGradient'?(...a)=>{n.gr++;if(a.some(v=>!Number.isFinite(v)))n.bad++;return{addColorStop(){}}}:(...a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))n.bad++;
 if(k==='fillRect'){n.fill++;n.a.push(o.globalAlpha)}if(k==='drawImage')n.draw++;if(k==='save')n.sv++;if(k==='restore')n.sv--}});return{c,n}};
t('szűrő: a szint a minőségből és a felbontás lépcsőjéből; hibás bemenetre sem ad mást, mint 0, 1, 2',()=>{
 eq(C.level(2,0,2,0),2,'natív');eq(C.level(2,1,2,0),2,'2×');eq(C.level(2,2,2,0),1,'a legkisebb felbontáson csak a színezés');eq(C.level(2,0,2,1),1,'takarékos szint');eq(C.level(1,0,2,0),2);eq(C.level(0,0,2,0),0,'turbó: nincs szűrő');
 for(const a of[[NaN,NaN,NaN,NaN],[undefined],[Infinity,-1,0,-5],[-1,0,0,0]])ok([0,1,2].includes(C.level(...a)),String(a))});
t('szemcse: a váltás üteme az időből; álló képnél, 0-ra és hibás időre a 0. kocka; az eltolás a csempén belül, a szomszéd kockák nem esnek egybe',()=>{
 eq(C.tick(1000,false),D.HZ);eq(C.tick(1000,true),0,'kevesebb mozgás');for(const v of[0,-5,NaN,undefined,Infinity])eq(C.tick(v,false),0);
 for(const k of[0,1,5,1e6,-3,NaN,Infinity])for(const a of[0,1]){const s=C.shift(k,a);ok(Number.isInteger(s)&&s>=0&&s<D.TILE,k+' '+s)}
 for(let k=0;k<400;k++)ok(C.shift(k,0)!==C.shift(k+1,0)&&C.shift(k,1)!==C.shift(k+1,1))});
t('szemcse-csempe: megismételhető, a sötét és világos szemcse kiegyenlített, halvány, a világos a gyengébb; 0 és hibás méretre sem dob',()=>{const n=128,p=C.noise(n),q=C.noise(n);eq(p.length,n*n*4);ok(p.every((v,i)=>v===q[i]),'azonos');
 let w=0,b=0,aw=0,ab=0,mx=0;for(let i=0;i<p.length;i+=4){ok(p[i]===p[i+1]&&p[i]===p[i+2]&&(p[i]===0||p[i]===255));mx=Math.max(mx,p[i+3]);if(p[i]){w++;aw+=p[i+3]}else{b++;ab+=p[i+3]}}
 near(w/(w+b),.5,.04,'fele-fele');ok(mx<=D.AMP,'legerősebb '+mx);const mean=(aw+ab)/(w+b);ok(mean>2&&mean<12,'átlag '+mean);ok(aw/w<ab/b,'a világos gyengébb');
 for(const v of[0,-1,NaN])ok(C.noise(v).length>=4)});
t('rajz: egy szemcseréteg, a vászon önmagára másolása nélkül; a minta és a képszél színátmenete egyszer készül; hibás méretre semmi; az állapot visszaáll',()=>{const o=W.Gov.rs,q=W.Gov.q,l=W.Gov.lr;W.Gov.q=2;W.Gov.rs=0;W.Gov.lr=0;const {c,n}=ctx();
 W.document.createElement=(f=>e=>{const v=f.call(W.document,e);if(e==='canvas')v.getContext=()=>ctx().c;return v})(W.document.createElement);
 for(let i=0;i<30;i++)ok(P.grain(c,800,600,2,i*40,'world'));eq(n.fill,30);eq(n.draw,0,'nincs önmagára másolás');eq(n.pat,1,'egyszer készül');eq(n.sv,0);eq(n.bad,0);ok(n.a.every(a=>a===D.GRAIN.world));
 for(const a of[[0,600,2,5,'world'],[NaN,600,2,5,'world'],[800,600,2,5,'nincs']])eq(P.grain(c,...a),false);ok(P.grain(c,800,600,NaN,NaN,'depot'));eq(n.bad,0);
 for(let i=0;i<5;i++)ok(P.edge(c,800,600));eq(n.gr,1);ok(P.edge(c,400,300));eq(n.gr,2,'méretváltáskor új');eq(P.edge(c,0,NaN),false);eq(n.sv,0);eq(n.bad,0);eq(P.soft(),D.SOFT_A);
 W.Gov.rs=W.Gov.RS.length-1;eq(P.grain(c,800,600,2,0,'world'),false,'lassú gépen nincs szemcse');eq(P.soft(),0,'és lágyítás sem');eq(P.lv,1);W.Gov.q=0;eq(P.level(),0);eq(P.edge(c,800,600),false);W.Gov.q=2;W.Gov.rs=0;P.set(false);eq(P.level(),0,'kikapcsolva');P.set(true);eq(P.level(),2);W.Gov.rs=o;W.Gov.q=q;W.Gov.lr=l;P.level()});
t('szűrő helye: a világképen, a kijelzők előtt; a színezés csak a világ vásznain; képkockánként nincs foglalás',()=>{const f=rd('js/hd2dfx.js'),d=rd('render/depot2/scene.js'),c=(rd('ui/theme/base.css').replace(/\/\*[\s\S]*?\*\//g,'').match(/html\.pho[^}]*\}/g)||[]).join('\n');
 ok(f.indexOf("PHO.grain(m,")>f.indexOf('fx.e(0);fx.end()'));ok(d.indexOf("PHO.grain(")>0&&d.indexOf("PHO.grain(")<d.indexOf('D2.gauges(dt);D2.money()'));ok(/PHO\.grain\(x,cw,ch,dp,ts,'menu'\)/.test(rd('js/mm2.js')));
 const sel=[...c.matchAll(/([^{}]+)\{[^}]*\}/g)].flatMap(m=>m[1].split(',')).map(s=>s.trim());eq(sel.sort(),['html.pho #cv','html.pho #dp2','html.pho #mc']);ok(!/blur/.test(c),'elmosás nincs: a vászonra írt feliratok élesek');
 const s=rd('render/photo.js');ok(!/=>|\bnew\b|\[\s*\]|`/.test(s.slice(s.indexOf(' grain(x'),s.indexOf('W.PHO=PHO'))))});
t('kőzet: nincs pixelkő és pixelcsiga, a kristályok, zárványok helye és száma a régi; a tömbökből hajszálrepedés maradt',()=>{const H=W.THEMEDATA.HGND,K=W.THEMEDATA.HROCK,s=rd('js/hd2dground.js');ok(!/boulder|fossil|bould|\.fos\b/.test(s));ok(!('ROCK'in H)&&!('FOS'in H));
 // [sűrűség, arány] a kristályos rétegekben változatlan
 eq([3,4,5,6,7,8].map(i=>H.RULE[i].slice(0,2)),[[.24,.4],[.18,.45],[.2,.5],[.24,.62],[.2,.55],[.22,.7]]);eq([3,4,5,6,7,8].map(i=>H.RULE[i][2]),[4,4,4,4,5,5]);eq(H.RULE[0],null,'v8.22: a talajban a festett gyökerek látszanak');eq(H.RULE[1],null);eq(H.RULE[2],null);
 ok(K.TINT>0&&K.TINT<=.1&&K.SH<=.3&&K.JA>0&&K.JA<=.5&&K.JW<=1&&K.HI<=.15)});
t('festett kőzetképek: rétegenként nagyítás, a folt-csempe nem a rétegcsempék többszöröse',()=>{const G=W.GWDATA;eq(G.LAYER_K.length,g.T.LY.length);ok(G.LAYER_K.every(k=>k>=1&&k<=2.5));ok(G.MACRO.A>0&&G.MACRO.A<=.5);
 for(const k of G.LAYER_K)for(const m of[G.MACRO.W,G.MACRO.H]){const r=m/(512/G.PPM*k);ok(Math.abs(r-Math.round(r))>.02,k+' '+r)}});
t('új fájlok: betöltési sorrend és gyorsítótár',()=>{const h=rd('index.html'),s=rd('sw.js'),i=f=>h.indexOf(f);for(const f of['core/gfx/photo.js','render/photo.js']){ok(i(f)>0,f);ok(s.includes("'"+f+"'"),f)}
 ok(i('data/theme.js')<i('core/gfx/photo.js')&&i('core/gfx/photo.js')<i('render/photo.js')&&i('render/photo.js')<i('js/hd2dfx.js'))});
};
