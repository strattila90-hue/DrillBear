'use strict';
/* DensityCore: a motor vékony kerete (core/engine/mcore.js, data/mcore.js). */
const fs=require('fs'),vm=require('vm'),R=require('path').join(__dirname,'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
module.exports=({group,t,eq,ok,boot})=>{
group('MC) DensityCore: vékony keret');
const FILES=['data/mcore.js','core/engine/mcore.js'];
// üres környezet: se DOM, se a játék többi része
const bare=(o={})=>{const s=vm.createContext(Object.assign({},o));for(const f of FILES)vm.runInContext(rd(f),s,{filename:f});return s};
t('név és saját verzió; a felület nem írható át',()=>{const M=boot().sb.MCORE;eq(M.NAME,'DensityCore');ok(/^\d+\.\d+\.\d+$/.test(M.VERSION));ok(Object.isFrozen(M))});
t('feliratkozás, küldés, leiratkozás: a régi és az új hívás ugyanazt a listát használja',()=>{const g=boot(),W=g.sb,M=W.MCORE;let a=0,b=0,p=null;const f=(x,y)=>{a++;p=[x,y]},h=()=>{b++};
 eq(M.on('mc.t',f),true);W.on('mc.t',h);eq(W.HK['mc.t'].length,2);eq(M.emit('mc.t',3,4),true);eq(a,1);eq(b,1);eq(p[0],3);eq(p[1],4);g.T.EV('mc.t');eq(a,2);eq(b,2);
 M.off('mc.t',f);g.T.EV('mc.t');eq(a,2);eq(b,3);W.off('mc.t',h);eq(M.emit('mc.t'),true);eq(b,3)});
t('a meglévő részeket adja, nem másolatot; a később cseréltet is',()=>{const W=boot().sb,M=W.MCORE;eq(M.quality(),W.Gov);eq(M.gfx(),W.GFX);eq(M.save(),W.Save);ok(M.quality()&&M.gfx()&&M.save());for(const n of['events','quality','gfx','save'])eq(M.has(n),true,n);eq(M.has('toString'),false);eq(M.has('nincs'),false);const G=W.Gov={};eq(M.quality(),G)});
t('hang: az első érintésig null, utána a játék hangrendszere',()=>{const g=boot(),M=g.sb.MCORE;eq(M.audio(),null);eq(M.has('audio'),false);vm.runInContext('aInit()',g.sb);ok(M.audio());eq(vm.runInContext('MCORE.audio()===AC',g.sb),true);eq(M.has('audio'),true)});
t('hibázó hallgató: a többi lefut, a hiba a DBG-be kerül',()=>{const g=boot(),M=g.sb.MCORE;let n=0;M.on('mc.h',()=>{n++});M.on('mc.h',()=>{throw new Error('próba')});M.on('mc.h',()=>{n+=10});eq(M.emit('mc.h'),true);eq(n,11);ok(/mc\.h: próba/.test(g.T.DBG.err))});
t('DOM és a játék többi része nélkül is betöltődik; minden hívás hatástalan, kivétel nélkül',()=>{const M=bare().MCORE,f=()=>{};eq(M.NAME,'DensityCore');eq(M.on('x',f),false);eq(M.off('x',f),false);eq(M.emit('x'),false);for(const k of['quality','gfx','save','audio'])eq(M[k](),null,k);for(const n of['events','quality','gfx','save','audio',undefined])eq(M.has(n),false,String(n))});
t('hibás bekötés, nem függvény hallgató, hibázó hangforrás: nem ront el semmit',()=>{let n=0;const s=bare({on:()=>{n++},off(){}}),M=s.MCORE;M.link();M.link(null);M.link({emit:5,audio:'x'});eq(M.emit('x'),false);eq(M.on('x',null),false);eq(M.on('x',{}),false);eq(n,0);M.link({emit(){n+=5},audio(){throw new Error('x')}});eq(M.emit('x'),true);eq(n,5);eq(M.audio(),null)});
t('a js/base.js nélkül is elindul a játék',()=>{const g=boot({skip:['js/base.js']}),M=g.sb.MCORE;eq(M.save(),null);eq(M.quality(),null);eq(M.has('events'),false);eq(M.on('x',()=>{}),false)});
t('az MCORE nélkül is elindul a játék',()=>{const g=boot({skip:FILES});ok(!g.sb.MCORE);g.T.go('R');eq(g.T.S.st,'R')});
t('a motor nem nyúl DOM-hoz; a fájlok szerepelnek a listákban, sorrendben',()=>{ok(!/document|localStorage|navigator|requestAnimationFrame|canvas/i.test(rd(FILES[1])));const h=rd('index.html'),s=rd('sw.js');let p=h.indexOf('<script src="js/base.js"');for(const f of FILES){const i=h.indexOf('<script src="'+f+'"');ok(i>p,f);p=i;ok(s.includes("'"+f+"'"),f)}ok(rd('.github/workflows/mobile.yml').includes("'core/**'"))});
t('logó: induláskor beágyazva (külön letöltés nélkül), a főmenü alján kicsiben; a kép a forrással azonos és a gyorsítótárban van',()=>{
 const b=rd('ui/theme/boot.css'),m=/url\("data:image\/svg\+xml,([^"]+)"\)/.exec(b);ok(m,'beágyazott logó');eq(decodeURIComponent(m[1]).replace(/'/g,'"'),rd('docs/densitycore/logo-on-dark.svg').trim().replace(/'/g,'"'));ok(/bootHide 0s 9s/.test(b)&&/bootShow 0s 9s/.test(b));
 eq(rd('assets/logo/densitycore.svg'),rd('docs/densitycore/mark.svg'));ok(rd('sw.js').includes("'assets/logo/densitycore.svg'"));ok(!/Gradient|mask/.test(rd('docs/densitycore/mark.svg')));eq(new Set(rd('docs/densitycore/mark.svg').match(/#[0-9A-F]{6}/g)).size,1,'egyszínű');
 ok(/class="m3eng" translate="no"><span>DensityCore<\/span>/.test(boot().sb.MM2.html()));ok(/\.m3eng::before\{[^}]*densitycore\.svg/.test(rd('ui/screens/mainmenu.css')))});
};
