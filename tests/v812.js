/* v8.12 – a FEL gomb sosem visz haza (tulajdonosi döntés): csörlőt és hazautat kizárólag a HAZA indít. */
module.exports=({group,t,eq,near,ok,boot})=>{
group('v8.12 – FEL és HAZA');
const mk=(o,pre)=>{const g=boot(),S=g.T.S;g.engineOn();S.set.auto=0;for(const k in S.u)S.u[k]=5;S.hp=100;S.fuel=g.T.tank();Object.assign(S,o);S.max=S.depth;if(pre)pre(g);return g};
const A={shallow:{x:60,depth:10,tn:[[60,0,60,10]],tr:[['R',60],['D',10]]},mid:{x:60,depth:60,tn:[[60,0,60,120]],tr:[['R',60],['D',60]]},deep:{x:60,depth:200,tn:[[60,0,60,200]],tr:[['R',60],['D',200]]}};
const cp=o=>JSON.parse(JSON.stringify(o));
t('FEL sekély akna alján, akna közepén, mély akna alján, kanyar közben: nincs csörlő, nincs hazaút, a gép felfelé halad',()=>{
 for(const k in A){const g=mk(cp(A[k])),S=g.T.S,d0=S.depth;g.T.go('U');ok(!g.sb.WIN.on()&&S.st!=='H',k);let up=false;for(let i=0;i<150&&!up;i++)/* a mély akna alján előbb megfordul (teljes U) */{eq(g.frames(5,33),[]);ok(!g.sb.WIN.seq,k+': csörlő');up=S.depth<d0-1}ok(up,k+' '+S.depth)}
 for(const w of[12,40,70]){const g=mk({x:0,depth:100,tr:[['D',100]],tn:[[0,0,0,100]]}),S=g.T.S;g.T.go('D');g.frames(20,33);g.T.go('R');g.frames(w,33);g.T.go('U');for(let i=0;i<20;i++){eq(g.frames(5,33),[]);ok(!g.sb.WIN.on()&&S.st!=='H','kanyar '+w)}}});
t('az aknában felérve a gép az akna szájánál jön ki, nem a bázison; a HAZA ugyanonnan a csörlőt indítja',()=>{const g=mk(cp(A.shallow)),S=g.T.S;g.T.go('U');for(let i=0;i<120&&!(S.depth<=0&&S.st==='idle');i++)eq(g.frames(5,33),[]);
 eq(S.depth,0);ok(Math.abs(S.x-60)<20,'x='+S.x);const h=mk(cp(A.mid));h.T.go('H');ok(h.sb.WIN.on())});
t('a pálya szélén túl a FEL a felszín alatt megáll, nem dobja át a gépet; nagy lépésnél és rossz számnál is véges',()=>{const g=mk({x:1400,depth:30,tn:[[1400,0,1400,30]],tr:[['D',30],['R',1400]]}),S=g.T.S;g.T.go('U');for(let i=0;i<60;i++)eq(g.frames(5,33),[]);
 near(S.depth,4,.01);eq(S.x,1400);eq(S.st,'idle');const V=g.sb.VOL;S.depth=30;eq(V.upCap(5),5);eq(V.upCap(1e9),26);S.depth=2;eq(V.upCap(1),0);S.x=0;eq(V.upCap(1),1)});
t('felfelé kifogyva a gép ott marad (a karok megfogják), a FEL a HAZA gombra utal, a HAZA üres tankkal is működik',()=>{const g=mk(cp(A.mid)),S=g.T.S;g.T.go('U');g.frames(20,33);S.fuel=0;g.frames(60,33);const d=S.depth;ok(d>1&&d<60,'d='+d);g.frames(60,33);near(S.depth,d,1e-6);eq(g.sb.NET.falling,false);eq(S.st,'idle');
 S.fuel=0;g.sb.SPG.need=()=>false;/* a porszemcse-generátor nélkül; vele magától újraindul */g.toasts.length=0;g.T.go('U');ok(g.toasts.some(m=>/HAZA/.test(m)),g.toasts.join());eq(S.st,'idle');g.T.go('H');ok(g.sb.WIN.on())});
};
