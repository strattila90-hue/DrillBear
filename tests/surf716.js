'use strict';
/* v7.16 F1–F5: a felszín és a depó teljesítményterve (előre kisütött ég, noGC ég/domb, öblítő mérés). */
const vm=require('vm');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z108) v7.16 F: kisütött égsáv, foglalásmentes ég/domb, öblítő mérés');
t('domb-tömb: ugyanakkora méretnél ugyanaz a Float32Array-nézet (nincs foglalás), méretváltáskor új; felső korlát',()=>{
 const g=boot(),K=g.sb.SKB;const a=K.hpN(70),b=K.hpN(70);ok(a===b,'azonos nézet');ok(a.constructor.name==='Float32Array');eq(a.length,70);
 const c=K.hpN(71);ok(c!==a);eq(c.length,71);eq(K.hpN(1e6).length,2048);eq(K.hpN(-5).length,0);ok(K.tp.length===0)});
t('ég színátmenete: azonos napszak-lépcsőnél nem készül új színátmenet és szín (gyorsítótár), új lépcsőnél igen',()=>{
 const g=boot(),K=g.sb.SKB;let n=0;const x={fillRect(){},drawImage(){},set fillStyle(v){}};const mix=(a,b,t2)=>{n++;return a};
 ok(K.grad(x,300,360,640,.5,.4,null,mix));const n1=n;ok(n1>0);K.grad(x,280,360,640,.5,.4,null,mix);K.grad(x,250,360,640,.501,.4,null,mix);eq(n,n1,'nincs új mix');
 K.grad(x,250,360,640,.9,.4,null,mix);ok(n>n1,'új lépcső');
 const c1=K.bgCol(K.BG0,.3,mix);const c2=K.bgCol(K.BG0,.3,mix);ok(c1===c2&&c1.length===2);
 const z1=K.zoneCol(.3,.5,mix),z2=K.zoneCol(.3,.5,mix);eq(z1,z2)});
t('sütött ég Pixi nélkül: nem dob, nem rajzol (a régi út marad), a képkockák hibátlanok felszínen és dombon',()=>{
 const g=boot(),K=g.sb.SKB;eq(K.sky({x:{},w:360,h:640,Ys:300,rx:0,K:10,day:1,zo:1,dt:.016},false),false);
 g.engineOn();eq(g.frames(30),[]);g.T.S.x=420;eq(g.frames(60),[],'domb');g.T.S.x=-450;eq(g.frames(60),[]);g.T.S.x=0;eq(g.frames(30),[])});
t('a world.sky esemény objektuma képkockánként ugyanaz (nincs objektum-literál)',()=>{
 const g=boot(),K=g.sb.SKB;ok(K.SKV&&typeof K.SKV==='object');let seen=null,same=true;g.sb.HK=g.sb.HK||{};
 const h=V=>{if(seen&&seen!==V)same=false;seen=V};vm.runInContext('on',g.sb)('world.sky',h);g.engineOn();g.frames(20);ok(seen===K.SKV,'SKV');ok(same,'ugyanaz')});
t('öblítő mérés: bekapcsolva minden egység határán 1 képpont visszaolvasás, kikapcsolva egy sem',()=>{
 const g=boot(),F=g.sb.FPR;let n=0;F.fx={getImageData(){n++}};F.fl=true;F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;eq(n,2);
 F.fl=false;n=0;F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;eq(n,0);
 F.fl=true;F.fx={getImageData(){throw new Error('x')}};F.on=true;F.enter(F.slot('teszt'));F.leave();F.on=false;ok(F.fx===null,'hibánál kikapcsol');F.fl=false});
t('a felszín menetei külön mért egységek; a sütött ég az sw.js és az index.html listáján',()=>{
 const fs=require('fs'),R=__dirname+'/../';const f=fs.readFileSync(R+'js/fprof.js','utf8');ok(/\['SKB','sky'\]/.test(f)&&/\['GBASE','ground'\]/.test(f)&&/\['GSITE','hook'\]/.test(f));
 ok(fs.readFileSync(R+'sw.js','utf8').includes("'render/skybake.js'"));ok(fs.readFileSync(R+'index.html','utf8').includes('<script src="render/skybake.js"></script>'))});
t('Diagnosztika (f) öblítő bontás: módként indítható, a mérés alatt öblít, a végén kikapcsol; HU és EN felirat',()=>{
 const g=boot(),D=g.sb.DIAG,F=g.sb.FPR;ok(D.mname('flush','hu').includes('Öblítő'));ok(D.mname('flush','en').includes('Flushed'));
 const fs=require('fs'),src=fs.readFileSync(__dirname+'/../js/diag.js','utf8');ok(/data-m="flush"/.test(src)&&/flush:60000/.test(src));
 F.fl=true;F.fx={getImageData(){}};D.cancel();ok(F.fl===true||F.fl===false);vm.runInContext("DIAG.arm('flush')",g.sb);D.cancel();ok(F.fl===false&&F.fx===null,'leállításkor kikapcsol')});
t('fúrófej: nincs repedés (a sérülés-rajzban nincs izzó repedés és hiányzó darab), csiszolt fém térhatás: árnyalás (MULTIPLY) + fényél (ADD) a kúp alakjára sütve, egyszer, újrahasznált vásznakkal',()=>{
 const fs=require('fs'),dm=fs.readFileSync(__dirname+'/../js/damage.js','utf8'),gm=fs.readFileSync(__dirname+'/../js/gfxmach.js','utf8');
 ok(!/repedt|crk/.test(dm),'damage.js: nincs fej-repedés');ok(/cs\.blendMode=P\.BLEND_MODES\.MULTIPLY/.test(gm)&&/gl\.blendMode=P\.BLEND_MODES\.ADD/.test(gm)&&/GMACH\.shade\(\)/.test(gm));
 const g=boot(),D=g.sb.GMDATA,G=g.sb.GMACH;for(const k of['HEAD_SHADE','HEAD_GLOSS']){const a=D[k];ok(Array.isArray(a)&&a.length>2,k);for(let i=0;i<a.length;i++){ok(a[i][1]>=0&&a[i][1]<=1,k+' érték');ok(a[i][0]>=0&&a[i][0]<=1&&(!i||a[i][0]>a[i-1][0]),k+' növekvő')}}
 ok(D.HEAD_BASE_SH[1]>0&&D.HEAD_BASE_SH[1]<1&&D.HEAD_TIP_GL[1]>=0&&D.HEAD_TIP_GL[1]<=1);
 eq(G.shade(),false,'Pixi nélkül nem sül, nem dob');
 const tx=s=>({src:s,baseTexture:{n:0,update(){this.n++}}});G.P={Texture:{from:tx}};G.T.cone={src:{width:192,height:192},tex:null};let ok1=false;try{ok1=G.shade()}catch(e){ok1='hiba: '+e.message}
 if(ok1===true){const t0=G.ht[0],c0=G.hc[0];ok(t0&&G.ht[1]);G.shade();ok(G.ht[0]===t0&&G.hc[0]===c0,'újrasütéskor ugyanaz a textúra/vászon');eq(t0.baseTexture.n,1,'frissítés')}else ok(ok1===false,String(ok1))});
};
