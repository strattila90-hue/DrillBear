'use strict';
/* v6.13 / 3. szakasz: részecske-készlet, színgyorsítótár, késleltetett mentés, zero-GC rajzoló segédek (Z60). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const load=f=>{const sb={};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);vm.runInContext(rd(f),sb);return sb};
group('Z60) v6.13: zero-GC fő ciklus, késleltetett mentés');
t('részecske-készlet: újrahasznosít, alaphelyzetbe állít, helyben öregít és tömörít (mint a régi filter+slice)',()=>{const P=load('js/ppool.js').PP,a=[];
 const p1=P.du(a,1,2,3,4,.5,6,'1,2,3');eq(p1.t,'du');eq(p1.L0,.5);eq(p1.col,'1,2,3');P.s(a,'sp',0,0,0,0,2);P.ch(a,0,0,0,0,3,1,2,3,true,4,'#fff',9);eq(a.length,3);
 P.step(a,1,100);eq(a.length,2,'a lejárt kiesik');eq(a[0].t,'sp');near(a[0].l,1,1e-12);eq(P.FREE.length,1);
 const p4=P.s(a,'k',5,5,0,0,1);ok(p4===p1,'a kiesett objektum újrahasznosul');eq(p4.L0,0,'alaphelyzetbe állítva');eq(p4.col,'');eq(p4.ax,false);
 // felső korlát: a legrégebbiek esnek ki (mint .slice(-cap))
 const b=[];for(let i=0;i<10;i++)P.s(b,'s',i,0,0,0,5);P.step(b,0.1,4);eq(b.length,4);eq(b.map(p=>p.x).join(),'6,7,8,9');
 // 0-ás dt, üres tömb, 0 korlát
 const c=[];P.step(c,0,10);eq(c.length,0);P.s(c,'s',0,0,0,0,1);P.step(c,0,0);eq(c.length,0);});
t('részecske-készlet: a játék minden kibocsátója a készletet használja, nincs filter/slice a fő ciklusban',()=>{const src=rd('index.html');ok(!/pr\.push\(\{/.test(src));ok(!/pr=pr\.filter/.test(src));ok(/PP\.step\(pr,dt,PCAP\(\)\)/.test(src));
 for(const f of ['js/chamber.js','js/o2tank.js','js/power.js','js/shaft.js','js/steam.js','js/tunnels.js'])ok(!/pr\.push\(\{/.test(rd(f)),f);
 const h=rd('index.html').match(/<script src="js\/[^"]+"/g).map(s=>s.slice(13,-1));ok(h.indexOf('js/ppool.js')>h.indexOf('js/base.js'));ok(h.indexOf('js/ppool.js')<h.indexOf('js/steam.js'));
 const sw=rd('sw.js');for(const f of ['js/ppool.js','js/colcache.js','js/autosave.js'])ok(sw.includes("'"+f+"'"),f)});
t('színgyorsítótár: ugyanarra a színre ugyanaz a szöveg, levágás 0–255 közé, alfa kerekítés',()=>{const C=load('js/colcache.js').COLC;const a=C.rgb(12,8,5),b=C.rgb(12.7,8.2,5.9);eq(a,'rgb(12,8,5)');ok(a===b);eq(C.rgb(300,-4,NaN),'rgb(255,0,0)');
 eq(C.a(.12345),.123);eq(C.a(2),1);eq(C.a(-1),0);eq(C.a(NaN),0);for(let i=0;i<9000;i++)C.rgb(i&255,i>>8,1);ok(C.size()<=8192,'korlátos méret')});
t('mix(): a gyorsítótáras változat bitre azonos a régivel (hibás bemenetre is)',()=>{const g=boot(),mix=vm.runInContext('mix',g.sb),old=vm.runInContext('mixOld',g.sb);
 let s=3;const R=()=>{s=(s*16807)%2147483647;return s/2147483647},H=()=>'#'+Math.floor(R()*16777216).toString(16).padStart(6,'0');
 for(let i=0;i<3000;i++){const a=H(),b=H(),t=[R(),R()*2-.5,0,1][i%4];eq(mix(a,b,t),old(a,b,t))}for(const [a,b] of [['#fff','#000000'],['rgb(1,2,3)','#112233']])eq(mix(a,b,.3),old(a,b,.3))});
t('késleltetett mentés: 2 mp-cel a megállás után, mozgás közben legfeljebb 30 mp-enként, legalább 5 mp-es szünettel',()=>{const A=load('js/autosave.js').ASV,C=A.C;eq(C.IDLE_MS,2000);ok(C.MAX_MS>=C.MIN_MS);
 ok(!A.due(1e4,1e4-1000,0),'friss mentés után nem');ok(A.due(1e5,1e5-C.MIN_MS,1e5-C.IDLE_MS),'állás után 2 mp-cel igen');ok(!A.due(1e5,1e5-C.MIN_MS,1e5-500),'mozgás közben még nem');
 ok(A.due(1e5,1e5-C.MAX_MS,1e5),'folyamatos mozgásnál 30 mp-enként igen');ok(!A.due(NaN,0,0)&&!A.due(1e5,NaN,0),'NaN: nincs mentés-vihar');
 A.px=NaN;ok(A.sense(1,2,50));eq(A.lastMove,50);ok(!A.sense(1,2,60));eq(A.lastMove,50);
 let n=0;A.fn=()=>{n++};A.now();eq(n,1);A.fn=()=>{throw new Error('x')};A.now();ok(true,'a hiba nem jut ki');
 const src=rd('index.html');ok(/ASV\.start\(save\)/.test(src));ok(!/setInterval\(tick,250\);setInterval\(save,5e3\)/.test(src),'nincs feltétel nélküli 5 mp-es mentés')});
t('zero-GC rajzoló segédek: lw() gyűrűpufferből, chunk() és a kőzetbontás előre lefoglalt tömbökkel; a HUD-pénz csak változáskor',()=>{const src=rd('index.html'),gr=rd('js/grind.js');
 ok(/o=LWR\[LWI=\(LWI\+1\)&LWM\]/.test(src));ok(/const ZFP=\[0,0\]/.test(src)&&/ZM\.fp=ZFP/.test(src),'a kamera-fókusz másolat, nem a puffer');ok(/const CHK=new Float64Array/.test(src));ok(!/pts\.push\(\[px\+Math\.cos/.test(src));
 ok(!/rgba\(12,8,5,\$\{/.test(gr)&&/const CO=new Float64Array\(4\)/.test(gr)&&/CK=new Float64Array/.test(gr));ok(/hd\._t!==v/.test(src));
 const g=boot(),SP=vm.runInContext('SPCOL',g.sb);ok(SP(.3)===SP(.3));eq(SP(0),'rgb(255,200,120)');eq(SP(-1),'rgb(255,200,120)');eq(SP(1e9),'rgb(255,360,420)','felső korlát: l legfeljebb 2 s')});
t('műszeroszlop: a láthatóság újramérése csak geometria-változáskor (nincs félmásodpercenkénti kényszerített elrendezés)',()=>{const s=rd('js/gauges.js');ok(/if\(g\._fk!==fk\)\{g\._fk=fk;/.test(s))});
};
