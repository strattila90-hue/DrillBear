'use strict';
/* v7.50: szünet (js/pause.js) – háttér, Szünet gomb, más lap; a kihagyott idő nem fut le utólag */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const dr=()=>{const g=boot(),S=g.T.S;for(const k in S.u)S.u[k]=9;S.u.f=9;S.hf=9;S.hw=0;g.engineOn();S.fuel=1e9;S.set.cut=0;S.set.auto=0;S.set.sc=60;S.hp=100;S.depth=S.max=400;S.tr=[['D',400]];S.tn=[[0,0,0,400,1]];S.st='D';S.t=g.now();return g};
const run=(g,n)=>{for(let i=0;i<n;i++){g.advance(16.7);g.T.S.fuel=1e9;g.T.sim()}};
group('v750) szünet: háttér, gomb, más lap; kihagyott idő');
t('a Szünet gomb megállítja a gépet, a folytatás ugyanonnan indul (az irány megmarad)',()=>{const g=dr(),S=g.T.S,P=g.sb.PAU;run(g,60);const a=S.depth;ok(a>400,'fúr');P.set(1);run(g,120);eq(S.depth,a);eq(S.st,'D');P.set(0);run(g,60);ok(S.depth>a,'folytatja')});
t('háttérben nem halad, nem fogy az üzemanyag, a hang leáll; visszatéréskor folytatja',()=>{const g=dr(),S=g.T.S,P=g.sb.PAU;run(g,30);const a=S.depth;g.sb.document.hidden=true;for(let i=0;i<40;i++){g.advance(250);g.T.sim()}eq(S.depth,a);S.fuel=5e5;g.advance(36e5);g.T.sim();eq(S.fuel,5e5);ok(P.held);g.sb.document.hidden=false;run(g,1);ok(S.depth-a<5,'nincs utólagos haladás: '+(S.depth-a));run(g,60);ok(S.depth>a);ok(!P.held)});
t('más lapon (Depó) és adatlap alatt áll, visszaváltva folytatja; a Depó közben dolgozik (tick)',()=>{const g=dr(),S=g.T.S;run(g,30);let a=S.depth;for(const f of[()=>{g.T.tab=3},()=>{g.T.tab=0;g.T.sheetT='info'}]){f();run(g,60);eq(S.depth,a)}g.T.sheetT='';run(g,60);ok(S.depth>a);ok(/EV\('tick'\)/.test(rd('index.html').match(/^function tick\(\).*$/m)[0]))});
t('bezárt játék / alvó kijelző: 1 mp-nél hosszabb kimaradás nem játékidő; 7 nap, negatív óra és hibás S.t sem mozdít; rövid akadás pótlódik',()=>{const g=dr(),S=g.T.S;run(g,60);for(const ms of[1100,36e5,7*864e5,-5e3]){const a=S.depth;g.advance(ms);g.T.sim();eq(S.depth,a,'ms '+ms)}let a=S.depth;S.t=NaN;g.T.sim();eq(S.depth,a);ok(Number.isFinite(S.t));g.advance(400);g.T.sim();ok(S.depth>a,'rövid akadás')});
t('a csörlő a szünet alatt áll, és ott folytatja, ahol abbahagyta',()=>{const g=dr(),S=g.T.S,W=g.sb.WIN;S.depth=2000;S.st='idle';ok(W.start());run(g,60);const p=W.seq.p,d=S.depth;ok(p>0&&p<1);g.sb.PAU.set(1);g.advance(6e4);run(g,3);eq(S.depth,d);g.sb.PAU.set(0);run(g,1);ok(W.seq,'még tart');ok(W.seq.p-p<.02,'nem ugrik: '+(W.seq.p-p))});
t('irányparancs feloldja a szünetet; állj nem; ismételt gombnyomás vált',()=>{const g=dr(),P=g.sb.PAU;P.toggle();ok(P.user);g.T.go('idle');ok(P.user);g.T.go('D');ok(!P.user);P.toggle();P.toggle();ok(!P.user)});
t('szünetben a kép néhány képkocka után áll; méretváltáskor újra rajzol',()=>{const g=dr(),P=g.sb.PAU;P.set(1);let n=0;while(!P.still()&&n<50)n++;ok(n>0&&n<10,'n '+n);g.cv.clientWidth++;ok(!P.still());g.cv.clientWidth--;P.set(0);ok(!P.still())});
t('menü alatt a gép áll; induláskor a menü alapállásba teszi, játék közben nem',()=>{const g=dr(),S=g.T.S;g.sb.showMM();eq(S.st,'idle');g.sb.hideMM();ok(g.sb.PAU.live);S.st='D';g.sb.showMM();eq(S.st,'D')});
t('a sandbox készletei más lapon is teljesek; a listákban szerepel',()=>{const g=dr(),S=g.T.S;S.sbx=1;S.cash=0;g.T.tab=1;g.advance(20);g.T.sim();ok(S.cash>0,'pénz');ok(/js\/pause\.js/.test(rd('sw.js'))&&/js\/pause\.js/.test(rd('index.html')))});
group('v750) gyors fúrás és forduló: kevesebb sütés, közös részecske-menet');
t('forduló: a szemcsék a következő képkocka világ-menetébe kerülnek, egyszer; elavult vagy idegen kérésre nem rajzol',()=>{const g=boot(),X=g.sb.GFXP;let n=0,cl=null;const app={renderer:{render(s,o){n++;cl=o.clear}}},old=[X.stage,X.app];X.stage={visible:false};X.app=app;
 X.fc=10;X.pendF=9;X.pendW=true;ok(X.mergeW(app));eq(n,1);eq(cl,false);ok(!X.mergeW(app),'csak egyszer');X.pendW=true;X.pendF=7;ok(!X.mergeW(app),'régi');X.pendW=true;X.pendF=9;ok(!X.mergeW({}),'más alkalmazás');eq(n,1);ok(!X.pendW);X.stage=old[0];X.app=old[1];
 ok(/if\(W\.GFXP&&GFXP\.pendW\)GFXP\.mergeW\(G\.app\)/.test(rd('js/gfxworld.js')))});
t('gyors fúrás: 0,65 m/képkocka mellett a megváltozott darabok legfeljebb minden 5. képkockában sülnek; a járatvég elmaradása kisebb a gép hosszánál',()=>{const g=boot(),D=g.sb.WCHDATA,px=.65*10*2;ok(D.RE_PX/px>=5,'képkocka '+D.RE_PX/px);eq(D.RE_N,1);ok(D.RE_PX/20<g.sb.PHYSDATA.SURF_LIFT_M/2,'m '+D.RE_PX/20)});
};
