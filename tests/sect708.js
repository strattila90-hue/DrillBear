'use strict';
/* v7.08: a (c) bontás tovább a drawF-ben és a HDFX.post-ban (tulajdonosi mérés: zuhanáskor a „drawF (maradék)” 39,32 ms, egyébként HDFX.post 13,72 ms)
   • FPR szakaszjelölők: 0. csatorna a drawF felső szintje (FPM), 1. csatorna a HDFX.post lépései; a burkoló a végén a belépési mélységre állítja a vermet.
   • Dioráma: ha a világpuffer akkora lenne, mint a vászon (a szokásos eset), nincs puffer és nincs képkockánkénti teljes képernyős másolás;
     a makett-homály forrása a halo ELŐTT készül, a kijelzők ugyanabból az állapotból indulnak (save/restore). */
const {rec}=require('./fall705');
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z85) v7.08: drawF- és HDFX.post-szakaszok a Diagnosztikában; Dioráma puffer nélkül (nincs teljes képernyős másolás)');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+b.slice(Math.max(0,m.index-30),m.index+30):''))};
t('FPR szakaszok: a drawF saját ideje szakaszokra bomlik (a beágyazott mért hívás levonódik), a HDFX.post lépései külön csatornán; az összeg = JS',()=>{
 const g=boot(),sb=g.sb,F=sb.FPR;let t0=1000;F.now=()=>t0;F.start();
 const inner=F.wrap(function(){t0+=2},F.slot('GW.draw'),-1);
 const post=F.wrap(function(){F.mark(1,0);t0+=1;F.mark(1,1);t0+=4;F.mark(1,3);t0+=6},F.slot('HDFX.post'),1);
 const df=F.wrap(function(){t0+=.5;F.mark(0,0);t0+=3;F.mark(0,2);t0+=5;inner();F.mark(0,9);post();F.mark(0,10);t0+=1},F.slot('drawF (maradék / rest)'),0);
 for(let i=0;i<5;i++){F.enter(F.top);t0+=1;F.leave();df();eq(F.sp,0,'a verem minden képkocka végén üres');t0+=10}
 const r=F.stop(),m={};for(const e of r.other.top)m[e.k]=e.ms;
 near(m['drawF: előkészítés / setup'],3,1e-9);near(m['drawF: kőzetrétegek / rock layers'],5,1e-9);near(m['GW.draw'],2,1e-9);near(m['drawF: kijelzők / HUD'],1,1e-9);
 near(m['HDFX: puffer-másolás / buffer copy'],4,1e-9);near(m['HDFX: makett-homály / tilt-shift'],6,1e-9);near(m['HDFX: részecskék + tónus + vignetta / particles + grade + vignette'],1,1e-9);
 near(m['drawF (maradék / rest)'],.5,1e-9,'csak az első jelölő előtti rész marad');ok(!('drawF: utófeldolgozás-hívás / post call' in m),'a post saját ideje 0');
 near(r.other.jsMs,23.5,1e-9);near(r.other.top.reduce((a,b)=>a+b.ms,0),23.5,1e-9,'az összeg = JS');ok(F.C.TOP>=14)});
t('FPR szakaszok: kivétel a szakasz közepén és korai visszatérés után is helyreáll a verem; mérésen kívül a jelölő semmit sem tesz; zero-GC',()=>{
 const g=boot(),sb=g.sb,F=sb.FPR;let t0=0;F.now=()=>t0;
 F.mark(0,3);eq(F.sp,0,'nem fut: nincs hatás');F.start();
 const bad=F.wrap(function(){F.mark(0,1);F.enter(F.slot('x'));t0+=2;throw new Error('hiba')},F.slot('drawF (maradék / rest)'),0);
 let th=0;try{bad()}catch(e){th=1}ok(th);eq(F.sp,0);
 const early=F.wrap(function(k){F.mark(0,0);if(k)return 1;F.mark(0,4);t0+=1;return 2},F.slot('drawF (maradék / rest)'),0);eq(early(1),1);eq(F.sp,0);eq(early(0),2);eq(F.sp,0);
 F.stop();eq(F.sp,0);noGC(F.mark.toString(),'FPR.mark');
 const h=rd('index.html'),i=h.indexOf('function FPM(k)');ok(i>0&&/function FPM\(k\)\{const F=window\.FPR;if\(F&&F\.on\)F\.mark\(0,k\)\}/.test(h));
 for(let k=0;k<=10;k++)ok(h.includes(' FPM('+k+');'),'FPM('+k+')');ok(h.indexOf('function FPM(k)')<h.indexOf('function drawF('));
 const x=rd('js/hd2dfx.js');ok(/const FM=k=>\{const F=W\.FPR;if\(F&&F\.on\)F\.mark\(1,k\)\};/.test(x));for(let k=0;k<4;k++)ok(x.includes('FM('+k+')'),'FM('+k+')')});
t('THEME.wctx: azonos méretű vászonnál maga a vászon (nincs puffer, a régi felszabadul); eltérő méretnél (vagy vászon nélkül) puffer, mint eddig',()=>{
 const g=boot(),T=g.sb.THEME;T.set('hd2d');ok(T.wctx(360,420,1)!=null);ok(T.buf!=null,'vászon nélkül: puffer');
 const p=T.pd(1,360,420),own={};const cv={width:Math.round(360*p),height:Math.round(420*p),getContext:(k,o)=>(own.o=o,own)};
 eq(T.wctx(360,420,1,cv),own);eq(T.buf,null,'a puffer felszabadul');eq(T.bx,null);eq(own.o&&own.o.alpha,false,'átlátszatlan');near(T.dpw,cv.width/360,1e-12);
 cv.width+=1;const c2=T.wctx(360,420,1,cv);ok(c2!==own&&T.buf!=null,'eltérő méret: puffer');
 T.set('classic');ok(T.wctx(360,420,1,cv)!=null,'v7.14: a classic kérés is Dioráma marad')});
t('HDFX.post a vásznon: nincs önmagára másolás; a makett-homály forrása a halo előtt készül; a végén restore + ugyanaz a kiinduló állapot a kijelzőknek; pufferrel a régi út',()=>{
 const g=boot({store:{du_theme:'hd2d'}}),sb=g.sb,H=sb.HDFX,TH=sb.THEME;TH.dpw=1;sb.Gov.q=2;
 const run=same=>{const r=rec(),cv={width:300,height:300},m=new Proxy(r.x,{get:(o,k)=>k==='canvas'?cv:Reflect.get(o,k)});cv.getContext=()=>m;
  let bx=m;if(!same){const b2={width:300,height:300},q=rec();b2.getContext=()=>bx;bx=new Proxy(q.x,{get:(o,k)=>k==='canvas'?b2:Reflect.get(o,k)})}
  const t0=H.tilt0;H.tilt0=function(){r.log.push('TILT0');return t0.apply(this,arguments)};TH.sv=same?1:0;
  const V={zo:1,K:10,cx:150,cy:150,dt:.016,day:1,Ys:-1,ry:100,rx:0,ts:0,x:m};let out;try{out=H.post(cv,bx,V,[{x:60,y:60,r:20,i:1}],20)}finally{H.tilt0=t0}
  return{log:r.log,out,m}};
 sb.PHO.set(false);/* v8.21: a fényképes szűrőnek saját save–restore párja van; itt a post állapotkezelése a kérdés, a szűrővel együtt lejjebb */
 const a=run(true),L=a.log,ti=L.indexOf('TILT0'),sc=L.indexOf('globalCompositeOperation=screen');
 eq(a.out,a.m);ok(ti>=0&&sc>ti,'a homály-forrás a halo előtt');ok(!L.some(l=>/^drawImage\(obj,0,0,300,300\)$/.test(l)),'nincs önmagára másolás');
 eq(L.filter(l=>l==='restore()').length,1);const ri=L.lastIndexOf('restore()');ok(L.slice(ri).join('|').includes('globalAlpha=1')&&L.slice(ri).join('|').includes('imageSmoothingEnabled=true'));eq(sb.THEME.sv,0);
 const b=run(false),L2=b.log;ok(L2.some(l=>/^drawImage\(obj,0,0,300,300\)$/.test(l)),'pufferrel: másolás');eq(L2.filter(l=>l==='restore()').length,0);
 sb.PHO.set(true);{const L3=run(true).log,n=q=>L3.filter(l=>l===q).length;ok(!L3.some(l=>/^drawImage\(obj,0,0,300,300\)$/.test(l)),'a szűrővel sincs önmagára másolás');eq(n('restore()'),n('save()')+1,'a szűrő párja lezárt, plusz a világ állapota');
  ok(L3.slice(L3.lastIndexOf('restore()')).join('|').includes('globalAlpha=1'))}
 const s=rd('js/hd2dfx.js'),k=s.indexOf(' post('),e=s.indexOf('return bl}',k);ok(k>0&&e>k);noGC(s.slice(k,e).replace(/HDFX\.bl=document\.createElement\('canvas'\)/,'').replace(/ TR:new Float64Array\(9\),/,''),'post + tilt0');
 const ix=rd('index.html');ok(/THEME\.wctx\(W0,H0,dp,cv\)/.test(ix));ok(/if\(wbx&&wbx\.canvas===cv\)\{if\(THEME\.sv\)wbx\.restore\(\);wbx\.save\(\);THEME\.sv=1\}/.test(ix))});
t('a Dioráma képkockák hibátlanok a vásznon rajzolva (felszín, fúrás, zuhanás), és a save-verem nem nő',()=>{
 const g=boot({store:{du_theme:'hd2d'}}),sb=g.sb;g.engineOn();const S=g.T.S;let sv=0,rs=0;
 const cv=g.cv,c0=cv.getContext;const ctx=c0();cv.getContext=()=>new Proxy(ctx,{get:(o,k)=>k==='save'?()=>{sv++}:k==='restore'?()=>{rs++}:k==='canvas'?cv:Reflect.get(o,k)});
 for(const d of[0,140]){S.x=0;S.depth=d;S.tn=d?[[0,0,0,d]]:[];S.tr=d?[['D',d]]:[];eq(g.frames(20,30),[],d+' m')}
 S.depth=500;S.tn=[[0,0,0,3000]];sb.NET.idx=null;sb.NET.build();sb.NET.falling=true;sb.NET.vz=40;eq(g.frames(20,30),[],'zuhanás');
 ok(sb.THEME.buf==null,'nincs külön puffer');ok(Math.abs(sv-rs)<=1,'save '+sv+' / restore '+rs)});
};
