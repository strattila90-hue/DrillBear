'use strict';
/* v8.09: Depó – a festmény kitölti a lapot, egyetlen váltó fő gomb, a fejlesztések egy gomb alatt (ui/screens/depot2.js, render/depot2/scene.js) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8');
group('v8.09) Depó: nagy kép, egy gomb');
const G=()=>{const g=boot({dp2:1}),S=g.T.S;S.st='idle';S.depth=0;S.x=0;S.tr=[];S.tw=null;S.cg={};S.dp={};S.fin={};vm.runInContext('tab=3',g.sb);return g};
t('kivágás: minden kijelzőn kitölti a helyét, a gép, a garat és a sín látszik; keskenyen a kamera eléri a silót és a mozdonyt, szélesen minden egyszerre',()=>{const X=G().sb,D=X.DEPOT2,C=D.CAM;for(const[w,h]of[[320,430],[360,560],[412,680],[430,790],[800,960],[1024,640],[1366,592],[1920,860],[2560,1200],[820,240]]){const o=X.D2S.fit(w,h,{}),vw=w/o.s,vh=h/o.s,n=w+'x'+h;
  ok(vw>=C.W-1e-6,'szélesség '+n);ok(vw<=C.W_MAX+1e-6,n);const top=-o.cy,bot=top+vh;ok(top<=-6.9,'a siló teteje '+n+' '+top);ok(bot>=11.2&&bot<=C.BOT+1e-6,'a sín '+n+' '+bot);ok(o.cx<=-14.4,'a fej '+n);ok(o.pan>=0&&o.load>=0&&o.load<=o.pan&&o.tilt>=0&&o.tilt<=o.pan,n);
  near(Math.max(C.RIGHT,o.cx+vw),o.cx+o.pan+vw,1e-6,'a jobb szél elérhető '+n);const l=o.cx+o.load;ok(l<=D.SCENE.SILO_X-3&&l+vw>=D.SCENE.SILO_X+3,'siló vagontöltéskor '+n);if(vw>=C.RIGHT-C.X)eq(o.pan,0,n);ok(o.gk>=C.GK[0]&&o.gk<=C.GK[1])}
 for(const b of[0,-5,NaN,Infinity])for(const v of Object.values(X.D2S.fit(b===Infinity?1:b,b===Infinity?1:b,{})))ok(Number.isFinite(v),String(b))});
t('húzás: a kép az ujjal mozog, a szélén megáll; apró remegés nem számít húzásnak',()=>{const X=G().sb,Q=X.D2S;Q.fit(412,680,Q);Q.cam=0;Q.grab(300);Q.drag(297);ok(!Q.dragged());eq(Q.cam,0);Q.drag(200);ok(Q.dragged());near(Q.cam,100/Q.s,1e-9);Q.drag(-9999);near(Q.cam,Q.pan,1e-9);Q.drag(9999);eq(Q.cam,0);Q.drop();Q.drag(0);eq(Q.cam,0,'elengedve nem mozog')});
t('a kamera a munkát követi: gép, garat, siló, mozdony',()=>{const g=G(),X=g.sb,Q=X.D2S,F=X.DLF;Q.fit(412,680,Q);eq(Q.aim(),0);F.L.rp=1;eq(Q.aim(),Q.tilt);F.L.rp=0;F.load=true;eq(Q.aim(),Q.load);F.load=false;F.full=true;eq(Q.aim(),Q.pan)});
t('Fejlesztés gomb: annyit mutat, ahányra futja; bázison kívül semmit; a vásárlás a lapról egy szintet lép és a pénz pontosan annyival kevesebb',()=>{const g=G(),X=g.sb,S=g.T.S,U=X.D2U,DEP=X.DEP;S.bd={s:0,b:0,v:0,m:0};S.cash=0;eq(U.can(),0);const p=DEP.pAt('s',1);S.cash=1e15;eq(U.can(),4);U.buy('s');eq(S.bd.s,1);eq(S.cash,1e15-p);S.depth=80;eq(U.can(),0);U.buy('s');eq(S.bd.s,1,'bázison kívül nem vehető');S.depth=0;S.cash=0;U.buy('b');eq(S.bd.b,0,'pénz nélkül nem vehető');
 ok(U.lv('s').includes('{i:arr}'));S.bd.s=19;eq(U.lv('s'),'MAX')});
t('a lap nyitható, csukható; a Vissza gomb is becsukja; a lüktetés „kevesebb mozgás” mellett áll',()=>{const U=G().sb.D2U;eq(U.open,false);U.sheet();eq(U.open,true);U.sheet(false);eq(U.open,false);ok(/D2U\.open[^\n]*D2U\.sheet\(false\)/.test(rd('js/backnav.js')));const c=rd('ui/screens/depot2.css');ok(/@keyframes d2pulse/.test(c));ok(/prefers-reduced-motion:reduce\)\{[^\n]*d2up\.can:before\{animation:none/.test(c))});
t('kiadás: VER 8.40, drillup-v388',()=>{ok(/VER='8\.52'/.test(rd('index.html')));ok(rd('sw.js').includes("V='drillup-v388'"))});
};
