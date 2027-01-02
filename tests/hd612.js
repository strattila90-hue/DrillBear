'use strict';
/* v6.12: irány-gombblokk (▲ / ▼ / ◀ ▶), lánctalp a felszínen behúzott féknél is, kisebb felbontás és automatikus 30 fps lassú telefonon (Z58). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z58) v6.12: irány-gombblokk, lánctalp, teljesítmény');
const drv=g=>{const S=g.T.S;g.engineOn();S.fuel=900;S.depth=0;S.x=0;S.set.erect=0;return S};
t('irány-gombblokk: ▲ teljes szélességben, alatta ▼, alul ◀ ▶ (dombornyomott gombok); angolul is',()=>{const g=boot(),J=g.sb.JOY,u=J.ui();ok(/class="joy kpad" id="joy"/.test(u));
 const o=[...u.matchAll(/data-d="(\w)"/g)].map(m=>m[1]).join('');eq(o,'UDLR');ok(/<b>\{i:up\}<\/b><span>FEL<\/span>/.test(u));
 const c=require('./css').legacy();ok(/grid-template-areas:"u u" "d d" "l r"/.test(c));ok(/\.joy\.kpad \.kpB\.dn\{transform:translateY\(3px\)/.test(c));ok(!/goBtn/.test(c+rd('js/joy.js')))});
t('koppintás: indul és megy tovább; v7.95: ellentétes nyíl az 1. fokozatról megállít (v8.69: fékezve), újra nyomva a másik irányba indul',()=>{const g=boot(),J=g.sb.JOY,S=drv(g);
 J.press('R');J.release();eq(S.st,'R');g.frames(20);ok(S.x>0);eq(J.act(),'R');J.press('L');J.release();ok(J.br,'fékez');g.frames(70);eq(S.st,'idle');eq(J.act(),null);J.press('L');J.release();eq(S.st,'L');eq(J.act(),'L')});
t('nyomva tartva csak addig halad, amíg nyomod; a felszínen a ▲ nem indít',()=>{const g=boot(),J=g.sb.JOY,S=drv(g);J.press('R');J.t0-=J.HOLD_MS+50;J.release();eq(S.st,'idle');
 J.press('U');eq(S.st,'idle');eq(J.pd,null);J.release();eq(S.st,'idle')});
t('felszíni ▼: közeli aknához mágnesesen a tengelyére siklik (v6.13: oldalmenet nélkül), a szája fölött indul lefelé; messzebbi aknánál helyben fúr',()=>{const g=boot(),J=g.sb.JOY,S=drv(g);S.tn=[[2.5,0,2.5,40,(g.sb.__now||Date.now())]];J.press('D');J.release();ok(J.gl&&J.gl.x===2.5);eq(S.st,'D');eq(J.act(),'D');
 g.frames(400);eq(S.x,2.5,'a tengelyen');eq(J.gl,null);eq(S.st,'D','a szájánál lefelé');
 const h=boot(),K=h.sb.JOY,T=drv(h);T.tn=[[30,0,30,40,0]];K.press('D');K.release();eq(K.snapX,null);eq(T.st,'D')});
t('gombállapot csak változáskor íródik a DOM-ba; a képkockánkénti sync zero-GC',()=>{const g=boot(),J=g.sb.JOY;drv(g);let n=0;const mk=d=>({getAttribute:()=>d,setAttribute(){n++},classList:{toggle(){n++}}}),bs=[mk('U'),mk('D'),mk('L'),mk('R')],el={querySelectorAll:()=>bs};
 J.el=()=>el;J.sk=-1;J.sync();ok(n>0);const n0=n;J.sync();J.sync();eq(n,n0,'változatlan: nincs írás');J.press('R');J.sync();ok(n>n0);
 const s=rd('js/joy.js'),a=s.indexOf(' sync(){'),z=s.indexOf('W.JOY=JOY',a);ok(a>0&&z>a);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(a,z)),'sync zero-GC')});
t('lánctalp: a felszínen a behúzott zuhanófék nem húzza be a futóművet (a föld alatt igen)',()=>{const h=rd('index.html');ok(/dep\+=\(\(\(ry>2\.5\|\|\(window\.NET&&NET\.bk>\.05&&ry>\.6\)(?:\|\|window\.MX&&MX\.gear\(\))?\)\?1:0\)-dep\)/.test(h));/* v8.20: a páncél zárása is behúzza (MX.gear), a zuhanófék egymaga nem */const M=boot().sb.MX;M.cl=0;ok(!M.gear(),'álló, nyitott gép a felszínen: kint a futómű')});
t('teljesítmény: kisebb világpuffer (0,75 / 1 / 1,15×); lassú telefonon automatikus 30 fps, a szabályozó a munkaidőt méri',()=>{const g=boot(),D=g.sb.THEMEDATA,M=g.sb.MOB,G=g.sb.Gov,S=g.T.S;eq(D.PIX_Q.join(),'0.75,1,1.15');ok(D.MAX_BUF_PX<=8e5);
 S.set.fps=undefined;G.mode='a';G.lr=0;eq(M.fps(),60);G.lr=1;eq(M.fps(),30);ok(M.half());S.set.fps=60;eq(M.fps(),60,'kézi 60 fps marad');S.set.fps=undefined;G.mode=1;eq(M.fps(),60,'kézi minőségnél nincs');
 ok(/if\(hf0&&pf0&&window\.Gov&&!\(window\.MOB&&MOB\.sv\)[^)]*\)Gov\.tick\(Math\.max\(8,\(pf0\.now\(\)-t00\)\*1\.3\)\)/.test(rd('index.html')))});
t('verzió: VER 7.26.1, sw gyorsítótár v251 (v7.25.2: Tesztüzem, Nyugodt kép és Élethű effektek törlése)',()=>{ok(/VER='8\.76'/.test(rd('index.html')));ok(/V='drillup-v412'/.test(rd('sw.js')))});
};
