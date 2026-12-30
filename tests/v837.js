'use strict';
/* v8.37: a telefonos műszerek a játékkép szélén (TUB): Nyomás–Hő és Raktár–Fej egy-egy közös csőben, fekvő gázpalack */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),C=require('../core/gfx/tubes.js'),D=require('../data/tubes.js');
group('v8.37) Csőműszerek a kép szélén');
t('csak álló telefonon él; hibás vagy 0 méretnél nem',()=>{eq([[412,892],[360,640],[640,360],[1366,768],[800,1200],[360,500],[0,0],[NaN,900],[undefined,undefined]].map(a=>C.on(a[0],a[1])),[true,true,false,false,false,false,false,false,false])});
t('a szint lágyan, túllövés nélkül követi az értéket, lépésköztől függetlenül végesen; hibás bemenetnél sem romlik el',()=>{let a=0;for(let i=0;i<200;i++){const n=C.ease(a,.7,1/30);ok(n>=a&&n<=.7);a=n}eq(a,.7);eq(C.ease(NaN,.4,.1),.4);eq(C.ease(.2,.9,1e9),.9);eq(C.ease(.2,.9,0),.2);eq(C.ease(.2,.9,-5),.2);
 for(const v of[NaN,Infinity,-Infinity,undefined,null,'x',-3,9]){const n=C.ease(.5,v,v);ok(Number.isFinite(n)&&n>=0&&n<=1,String(v)+' '+n)}});
t('a jelek a két cső között maradnak; szűk képen középre kerülnek',()=>{eq(C.keep(5,412,20),D.INSET+20);eq(C.keep(410,412,20),412-D.INSET-20);eq(C.keep(200,412,20),200);eq(C.keep(5,100,20),50);
 const g=boot(),T=g.sb.TUB;T.on=false;eq(T.keep(5,412,20),5);eq(T.ins(),0);T.on=true;eq(T.keep(5,412,20),D.INSET+20);eq(T.ins(),D.INSET);
 for(const f of['js/dread.js','render/dayquake.js','render/orefind.js','render/bldsign.js'])ok(/TUB\.(keep|ins)\(/.test(rd(f)),f)});
t('a négy érték párban, a gáz külön gombon; a pult iránygombjai, kapcsolói és a fékkar a helyükön',()=>{const g=boot(),h=g.sb.TUB.html(),d=require('vm').runInContext('vDrill()',g.sb);const i=k=>h.indexOf('tbV_'+k);ok(i('pres')>0&&i('pres')<i('temp')&&i('temp')<i('cargo')&&i('cargo')<i('bit'));ok(/id="tbG"/.test(h));eq((h.match(/class="tbT/g)||[]).length,2);
 for(const s of['c-brk','kpad','id="swM"','id="swG"','id="hydSlot"','id="dWb"','id="dRpm"'])ok(d.includes(s),s);const c=rd('ui/screens/tubes.css');ok(/html\.tub \.cdk \.c-ins\{display:none!important\}/.test(c));ok(!/hbRow|c-brk|kpad|c-en\b/.test(c),'mást nem rejt el')});
t('koppintás: a palack leereszt, a cső a nagy órát nyitja, a Vissza bezárja; képkockánként nincs új objektum',()=>{const s=rd('render/tubes.js');ok(/closest\('#tbG,#tuV'\)\)\{GTK\.tap\(\)/.test(s));ok(/TUB\.close\(\)/.test(rd('js/backnav.js')));ok(/du-btn--icon xb/.test(s),'közös bezáró gomb');
 for(const n of['tube','bottle','card']){const i=s.indexOf('\n '+n+'('),b=s.slice(i,s.indexOf('\n '+(n==='tube'?'bottle(':n==='bottle'?'card(':'text('),i+5));ok(b.length>100&&!/createElement|Gradient|new |=\{|=\[/.test(b),n)}});
t('nyomáscsökkentés: a bal cső alsó felén gomb, bármikor nyomható; a hang 2–3-szoros; a sugár ereje véges és lecseng',()=>{const g=boot(),W=g.sb,S=g.T.S,K=W.GTK,G=W.GTKDATA,h=W.TUB.html();ok(h.indexOf('id="tuV"')>h.indexOf('id="tb0"')&&h.indexOf('id="tuV"')<h.indexOf('id="tb1"'));ok(G.GAIN>=2&&G.GAIN<=3);
 S.gt={p:0};eq(K.tap(),true);let a=K.jet();ok(a>0&&a<=1);for(let i=0;i<120;i++){K.step(1/60);const j=K.jet();ok(Number.isFinite(j)&&j>=0&&j<=a+1e-9);a=j}eq(K.on,false);eq(K.sh(),0);eq(K.tap(),true);K.step(NaN);ok(Number.isFinite(K.jet()));
 const s=rd('render/gastank.js'),i=s.indexOf('\n plume('),b=s.slice(i,s.indexOf('\n /*',i+5));ok(b.length>200&&!/createElement|Gradient|new |=\{|=\[/.test(b))});
t('tömörítés: a jobb cső alján gomb, menet közben is; a hely a mérce szerint csökken, a kg marad; üresen nem csinál semmit',()=>{const g=boot(),W=g.sb,S=g.T.S,h=W.TUB.html();ok(h.indexOf('id="tuP"')>h.indexOf('id="tb1"')&&h.indexOf('id="tuV"')<h.indexOf('id="tb1"'));S.st='D';S.depth=500;S.cg={'Homok':200};S.cq={};S.fin={};const v=W.GAU.DEF.find(d=>d.k==='cargo').v,a=v();eq(W.DEP.compress(),true);near(v()/a,.65,1e-6);eq(S.cg.Homok,200);eq(W.DEP.compress(),false);S.cg={};S.cq={};eq(W.DEP.compress(),false);eq(W.DEP.fresh(),0)});
t('lista: az új fájlok betöltődnek és a gyorsítótárba kerülnek',()=>{const h=rd('index.html'),w=rd('sw.js');for(const f of['data/tubes.js','core/gfx/tubes.js','render/tubes.js','ui/screens/tubes.css']){ok(h.includes('"'+f+'"'),f);ok(w.includes("'"+f+"'"),f)}});
};
