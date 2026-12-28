'use strict';
/* v8.02: a 30 fps-es tartalékból mindig a 60 fps-es fokozaton át vezet a kiút (js/base.js Gov) – 120 Hz-es kijelzőn nem ragad 30-on */
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.02) Kilépés a 30 fps-es tartalékból');
const mk=hz=>{const g=boot(),X=g.sb,G=X.Gov,S=g.T.S;S.set.fps=null;G.setNat(false);G.setMode('a');G.rs=G.RS.length-1;X.DLOG.P.hz=hz;return{g,X,G,S}};
// ms munkaidő T ideig; a tartalékban 33 ms-onként jön képkocka
const run=(G,ms,T)=>{let n=0,l=G.lr;for(let q=0;q<T;q+=G.lr?1000/30:ms){G.frame(ms);if(G.lr!==l){n++;l=G.lr}}return n};
t('v8.02 a jelentett eset: a tartalékba lépéskor a 120 Hz még nem ismert, a munka 8,2 ms – 60 fps-re lép vissza, és ott marad',()=>{const{X,G}=mk(0);run(G,30,7000);eq([G.lr,G.c60,X.MOB.fps()],[1,0,30]);
 X.DLOG.P.hz=120;near(G.per(true),1000/120,1e-9,'az effekt-őr mércéje nem változik');run(G,8.2,180000);eq([G.lr,G.c60,X.MOB.fps()],[0,1,60]);eq(run(G,1000/60,120000),0,'nem esik vissza')});
t('v8.02 ismert 120 Hz-nél a kilépés a régi; 60 Hz-en a c60 nem kapcsol be',()=>{const a=mk(120);run(a.G,30,14000);eq([a.G.lr,a.G.c60],[1,1]);run(a.G,8.2,180000);eq([a.G.lr,a.X.MOB.fps()],[0,60]);
 const b=mk(60);run(b.G,30,7000);eq(b.G.lr,1);run(b.G,8.2,180000);eq([b.G.lr,b.G.c60],[0,0])});
t('v8.02 valóban lassú telefon (14 ms munka) 30-on marad; hibás képidő nem mozdít semmit',()=>{for(const hz of[0,60,120]){const{X,G}=mk(hz);run(G,30,14000);eq(G.lr,1,'hz '+hz);X.DLOG.P.hz=Math.max(hz,60);run(G,14,300000);eq([G.lr,X.MOB.fps()],[1,30],'hz '+hz);
 const e=G.ema;for(const v of[0,-1,NaN,Infinity])G.frame(v);eq(G.ema,e)}});
t('v8.02 Diagnosztika: a jelentés a 60 fps-es fokozatot is kiírja, magyarul és angolul',()=>{const{X,G}=mk(120);const s=require('fs').readFileSync(__dirname+'/../js/diag.js','utf8');G.c60=1;ok(/c60:W\.Gov\?Gov\.c60\|0:0/.test(s));ok(/'60 fps '\+T\('fokozat','step'\)/.test(s))});
};
