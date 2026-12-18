'use strict';
/* v7.09: ásványzsebek – data/ores.js (24 ásvány, 3 atlasz), core/terrain/pockets.js (determinisztikus zsebmező),
   js/orebind.js (gyűjtés, kibányászott zsebek a mentésben, rajz: Pixi-sprite-készlet / Canvas2D drawImage). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z86) v7.09: ásványzsebek – atlaszok, rétegek, determinisztikus zsebmező, gyűjtés, mentés, rajz (noGC)');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/catch\(\w*\)\{\}/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
t('adat és katalógus: 24 ásvány, mind a saját LY-sorában (név, ár), a 11 régi ár és hozam változatlan, a 13 új 0 kg/m (csak zsebből); atlasz-cellák egyediek',()=>{
 const g=boot(),sb=g.sb,OD=sb.ORESDATA,LY=g.T.LY;eq(OD.ORES.length,24);eq(OD.ATLAS.length,3);
 const cells=new Set(),ids=new Set();let neu=0;
 for(const o of OD.ORES){ids.add(o[0]);ok(o[3].length>=1&&o[3].every(l=>l>=0&&l<LY.length),o[0]+' rétege');const row=LY[o[3][0]][5].find(x=>x[0]===o[1]);ok(row&&row[2]>0,o[1]+': a katalógusban, árral');
  ok(o[4]>=0&&o[4]<3&&o[5]>=0&&o[5]<4&&o[6]>=0&&o[6]<2);cells.add(o[4]*8+o[6]*4+o[5]);if(row&&row[1]===0)neu++;ok(row[1]===0||!(o[1] in OD.MI),'MI csak az újakhoz')}
 eq(cells.size,24,'minden atlasz-cella egyszer');eq(ids.size,24);eq(neu,13,'13 új, 0 kg/m');eq(Object.keys(OD.MI).length,13);
 const old={'Kősó':[2,21],'Ezüst':[3,3e5],'Arany':[3,3e7],'Gyémánt':[5,4e7]};for(const n in old){const r=LY[old[n][0]][5].find(x=>x[0]===n);ok(r&&r[1]>0,n+' hozama megmaradt')}
 for(const l of LY){let z=false;for(const x of l[5]){if(x[1]===0)z=true;else ok(!z,l[0]+': a 0 kg/m-es zseb-ásványok a sor végén')}}
 const MI=require('vm').runInContext('MI',sb);for(const k in OD.MI)ok(MI[k]&&MI[k][0],k+' MI');
 for(const k in OD.MI)ok(sb.KN.get(k),k+' az Ásványtárban')});
t('zsebmező: determinisztikus (ugyanaz a mag -> ugyanaz), réteghez illő ásvány, korlátos méret és tömeg; DMIN alatt; más mag -> más mező',()=>{
 const g=boot(),PK=g.sb.PK,P=g.sb.ORESDATA.POCKET,G=PK.SG,LY=g.T.LY;ok(PK.ok);
 const dump=s=>{const a=[];for(let i=-15;i<15;i++)for(let j=0;j<40;j++)if(PK.cell(i,j,s))a.push(G[0].toFixed(6),G[1].toFixed(6),G[3],G[5]);return a.join(',')};
 const a=dump(7),b=dump(7),c=dump(8);eq(a,b);ok(a!==c,'más mag');ok(a.length>0);
 let n=0,tot=0,ids=new Set();for(let i=-40;i<40;i++)for(let j=0;j<60;j++){tot++;if(!PK.cell(i,j,99))continue;n++;
  ok(G[2]>=P.R_M[0]-1e-9&&G[2]<=P.R_M[1]+1e-9);ok(G[1]-G[2]>=P.DMIN_M-1e-9,'DMIN');ok(G[6]>=P.KG_MIN&&G[6]<=P.KG_MAX&&Number.isFinite(G[6]));
  const li=G[4]|0;ok(G[1]>=LY[li][1]&&G[1]<LY[li][2],'a középpont a rétegben');ok(g.sb.ORESDATA.ORES[G[3]][3].includes(li),'az ásvány ebbe a rétegbe való');
  ok(G[0]>=i*P.CELL_M&&G[0]<(i+1)*P.CELL_M);ids.add(G[5])}
 ok(n/tot>.3&&n/tot<.55,'sűrűség '+(n/tot).toFixed(2));eq(ids.size,n,'egyedi azonosítók');
 // mélyen is: minden zseb-ásványos rétegben van zseb, a felszín és a mag közepe után nincs
 for(let li=1;li<LY.length;li++){if(!PK.BY[li])continue;const j=Math.floor((LY[li][1]+LY[li][2])/2/P.CELL_M);let f=0;for(let i=0;i<40;i++)if(PK.cell(i,j,3)&&PK.cell(i,j,3)&&(G[4]|0)===li)f++;ok(f>0,LY[li][0]+' zsebei')}
 ok(!PK.cell(0,-3,1)&&!PK.cell(0,1e7,1),'a felszín fölött / a Föld középpontján túl nincs zseb');eq(PK.layer(NaN),-1);eq(PK.layer(-1),-1)});
t('ritkaság és érték: a drágább ásvány ritkább (súly ∝ ár^−RARE_EXP), a súlyok összege 1, a zseb értéke a réteg hozamához igazodik',()=>{
 const g=boot(),PK=g.sb.PK,P=g.sb.ORESDATA.POCKET;
 for(let li=0;li<PK.NL;li++){const B=PK.BY[li];if(!B)continue;eq(B.cw[B.cw.length-1],1);let prev=0;
  for(let q=0;q<B.ix.length;q++){const w=B.cw[q]-prev;prev=B.cw[q];ok(w>0);for(let r=0;r<B.ix.length;r++){const w2=B.cw[r]-(r?B.cw[r-1]:0);if(PK.PR[B.ix[r]]>PK.PR[B.ix[q]])ok(w2<w+1e-12,'drágább -> ritkább')}
   ok(B.kg[q]>=P.KG_MIN&&B.kg[q]<=P.KG_MAX)}}
 // egy közepes zseb értéke rétegenként nő (a mélyebb réteg értékesebb), Ft-ban
 const val=li=>{const B=PK.BY[li];let v=0;for(let q=0;q<B.ix.length;q++)v+=(B.cw[q]-(q?B.cw[q-1]:0))*B.kg[q]*PK.PR[B.ix[q]];return v};ok(val(3)>val(1)&&val(10)>val(3))});
t('gyűjtés: a fúrás szakasza a zseb közelében a raktérbe teszi (helyig), egyszer; a meglévő járatban nincs; hibás bemenetre 0; régi mentés: a járatok menti zsebek kibányászottak',()=>{
 const g=boot({seed:5}),sb=g.sb,S=g.T.S,ORB=sb.ORB,PK=sb.PK,G=PK.SG,P=sb.ORESDATA.POCKET;S.cg={};S.cq={};
 let fi=-1,fj=-1;for(let i=0;i<30&&fi<0;i++)for(let j=1;j<20;j++)if(PK.cell(i,j,ORB.seed())&&(G[4]|0)===1){fi=i;fj=j;break}ok(fi>=0);
 PK.cell(fi,fj,ORB.seed());const x=G[0],d=G[1],id=G[5]|0,nm=PK.NAME[G[3]|0],kg=G[6];
 eq(ORB.drill(x+P.R_M[1]+P.TUN_R_M+.5,d-5,x+P.R_M[1]+P.TUN_R_M+.5,d+5),0,'messze: semmi');
 const got=ORB.drill(x,d-3,x,d-1.5);ok(got>0,'a zseb fölött');near(S.cg[nm],Math.min(kg,got),1e-9);ok(ORB.mined(id));ok(S.pk.includes(id));
 eq(ORB.drill(x,d-3,x,d+3),0,'másodszor nem');
 for(const v of [NaN,Infinity,-Infinity])eq(ORB.drill(v,1,2,3),0);eq(ORB.drill(0,0,1e7,1e7),0,'óriás lépés: nincs bejárás');
 // raktér: ami nem fér, elvész
 let fi2=-1,fj2=-1;for(let i=fi+1;i<60&&fi2<0;i++)for(let j=1;j<20;j++)if(PK.cell(i,j,ORB.seed())&&G[6]>1){fi2=i;fj2=j;break}
 PK.cell(fi2,fj2,ORB.seed());const x2=G[0],d2=G[1],k2=G[6];S.cg={'Homok':g.T.cap()-.5};const got2=ORB.drill(x2,d2-3,x2,d2);near(got2,Math.min(.5,k2),1e-9,'csak a szabad hely');
 // régi mentés (S.pkm nélkül): a járatok menti zsebek kibányászottak
 const g2=boot({seed:5}),S2=g2.T.S,O2=g2.sb.ORB;S2.tn=[[x,d-3,x,d+3,1]];S2.pk=undefined;S2.pkm=undefined;O2.ref=null;O2.sync();eq(S2.pkm,1);ok(O2.mined(id),'átállás');
 // hibás mentés -> üres, a túl hosszú lista levágva
 S2.pk=[1,'x',2.5,null,3];O2.sync();eq(S2.pk.join(),'1,3');S2.pk=new Array(P.MINED_MAX+10).fill(0).map((_,i)=>i);O2.sync();eq(S2.pk.length,P.MINED_MAX);ok(!O2.mined(0)&&O2.mined(P.MINED_MAX+9));
 O2.mark(-5);eq(S2.pk.length,P.MINED_MAX,'FIFO');ok(O2.mined(-5)&&!O2.mined(10))});
t('step(): a 0 kg/m-es ásvány nem ad háttérhozamot, az érctelér csak hozamos ásványt választ; a lépés hívja az ORB.drill-t (csak friss kőzetben)',()=>{
 const h=rd('index.html');ok(h.includes("c.L[5].forEach(x=>{if(!(x[1]>0))return;"));ok(/VEINB\.drill\(x0,d0,S\.x,S\.depth,dist,c\.L\);[^\n]*if\(!inL&&window\.ORB\)ORB\.drill\(x0,d0,S\.x,S\.depth\);/.test(h));
 const v=rd('js/veinbind.js');ok(/while\(ny<M\.length&&M\[ny\]\[1\]>0\)ny\+\+;if\(!ny\)return 0;/.test(v));ok(v.includes('Math.min(ny-1,'));
 const l=rd('js/lab.js');ok(l.includes('l[5].filter(x=>x[1]>0)')&&l.includes('l[5].filter(c=>c[1]>0)'));
 // valódi fúrás: a gép lefelé fúr, a háttérhozamban nincs zseb-ásvány
 const g=boot({seed:5}),S=g.T.S,OD=g.sb.ORESDATA;g.engineOn();S.depth=420;S.x=0;S.max=420;S.cg={};S.fuel=1e5;S.st='D';
 const errs=g.frames(240,50);eq(errs.join('|'),'');ok(S.depth>420,'fúrt');const nw=new Set(Object.keys(OD.MI));
 const sumNew=Object.keys(S.cg).filter(k=>nw.has(k)).reduce((a,k)=>a+S.cg[k],0),pk=(S.pk||[]).length;ok(pk>0||sumNew===0,'új ásvány csak zsebből')});
t('rajz: látható zsebek előre lefoglalt tömbökben (noGC), korlátos darabszám; Pixi-sprite-készlet a telérek után, Dioráma módban Canvas2D; ikon az Ásványtárban',()=>{
 const g=boot(),sb=g.sb,ORB=sb.ORB,P=sb.ORESDATA.POCKET;
 const n=ORB.vis(-200,200,0,400);ok(n>0&&n<=P.VIS_MAX);for(let q=0;q<n;q++){ok(Number.isFinite(ORB.VX[q])&&ORB.VS[q]>0&&ORB.VO[q]>=0&&ORB.VO[q]<24)}
 eq(ORB.vis(0,0,0,10),0);eq(ORB.vis(NaN,1,0,1),0);eq(ORB.vis(-1e6,1e6,0,1e6),0,'túl nagy ablak: semmi');
 noGC(ORB.vis.toString(),'ORB.vis');noGC(ORB.c2d.toString(),'ORB.c2d');noGC(sb.PK.cell.toString(),'PK.cell');noGC(sb.PK.dseg.toString(),'PK.dseg');noGC(sb.GW.pockets.toString(),'GW.pockets');
 const w=rd('js/gfxworld.js');ok(w.indexOf('GW.veins(LY,Wd,Hd,top);')<w.indexOf('GW.pockets(Wd,Hd,top,hd);'));ok(w.includes('!hd&&O.pixi('));
 const h=rd('index.html');ok(h.includes('if(window.ORB&&(!gwOn||wbx)&&!wchB)try{ORB.c2d(x,cx,cy,rx,ry,K,w,h)}'),'v7.15: a B-darabkészletnél a sütött kép adja');
 // Canvas2D: a betöltött atlaszból rajzol (cellánként 256 px)
 const calls=[];ORB.ld=3;ORB.img=[{a:0},{a:1},{a:2}];const x={drawImage:(...a)=>calls.push(a)};const k=ORB.c2d(x,180,200,0,100,15,360,420);eq(calls.length,k);
 for(const c of calls){ok(c[1]%256===0&&c[2]%256===0&&c[3]===256&&c[4]===256);ok(c[7]>0&&c[7]===c[8])}
 ORB.ld=0;eq(ORB.c2d(x,180,200,0,100,15,360,420),0,'kép nélkül nem rajzol');
 ok(/background:url\(assets\/ores\/ores_upper\.webp\) 0\.000% 0%\/400% 200%/.test(ORB.icon('Kvarc',40)));eq(ORB.icon('Kavics'),'')});
t('v7.10 finomítások: minden zseb-ásvány részaránya legalább W_MIN (arany, gyémánt, platina ~1,5%), a felső rétegekben kisebb zseb; a részarányok összege 1',()=>{
 const g=boot(),PK=g.sb.PK,P=g.sb.ORESDATA.POCKET,G=PK.SG;ok(P.W_MIN>=.01&&P.W_MIN<=.02);ok(P.KG_MAX_TOP<P.KG_MAX);
 for(let li=0;li<PK.NL;li++){const B=PK.BY[li];if(!B)continue;let s=0;for(let q=0;q<B.ix.length;q++){const w=B.cw[q]-(q?B.cw[q-1]:0);s+=w;if(B.ix.length*P.W_MIN<1)ok(w>=P.W_MIN-1e-12,PK.NAME[B.ix[q]]+' '+w);ok(B.kg[q]<=B.km+1e-9)}near(s,1,1e-9);
  eq(B.km,li<=P.TOP_LI?P.KG_MAX_TOP:P.KG_MAX)}
 const share=(li,nm)=>{const B=PK.BY[li];for(let q=0;q<B.ix.length;q++)if(PK.NAME[B.ix[q]]===nm)return B.cw[q]-(q?B.cw[q-1]:0);return 0};
 for(const [li,nm] of [[3,'Arany'],[4,'Platina'],[5,'Gyémánt']]){const w=share(li,nm);ok(w>=.01&&w<=.02,nm+' '+w)}
 // a cella tömege is a réteg korlátjáig
 for(let i=0;i<40;i++)for(let j=0;j<20;j++)if(PK.cell(i,j,4)&&(G[4]|0)<=P.TOP_LI)ok(G[6]<=P.KG_MAX_TOP+1e-9);
 // wts: határ, szélsőérték
 const o=PK.wts([1,1e-6,1e-6],.1);near(o[1],.1,1e-12);near(o[0],.8,1e-12);const u=PK.wts([2,1,1],0);near(u[0],.5,1e-12);const v=PK.wts([1,1],.6);near(v[0]+v[1],1,1e-12)});
t('v7.10 fényudvar: a sötétség fölött, „lighter” keveréssel, a kis (távoli) zsebnél erősebb; a rajzállapot visszaáll; foglalásmentes',()=>{
 const g=boot(),sb=g.sb,ORB=sb.ORB,P=sb.ORESDATA.POCKET,calls=[];let ga=1,op='source-over';
 const x={get globalAlpha(){return ga},set globalAlpha(v){ga=v},get globalCompositeOperation(){return op},set globalCompositeOperation(v){op=v},drawImage:(...a)=>calls.push([a[3],ga,op])};
 ORB.gsp={w:64};const near1=ORB.glow(x,180,200,0,100,4,360,420),far=calls.slice();calls.length=0;ok(near1>0,'van látható zseb');
 ok(far.every(c=>c[2]==='lighter'&&c[0]>=P.GLOW_MIN_PX-1e-9));eq(ga,1);eq(op,'source-over','visszaáll');
 const k=ORB.glow(x,180,200,0,100,60,360,420);if(k>0){const aFar=Math.max(...far.map(c=>c[1])),aNear=Math.max(...calls.map(c=>c[1]));ok(aFar>=aNear,'távolról erősebb');ok(aNear>=P.GLOW_A*P.GLOW_FLOOR-1e-9)}
 eq(ORB.glow(x,180,200,0,100,0,360,420),0);eq(ORB.glow(null,1,1,0,0,4,10,10),0);
 const b=ORB.glow.toString().replace(/\/\*[\s\S]*?\*\//g,'');ok(!/=>|\bnew\b|\[\]|`|\.push\(|\.map\(/.test(b),'zero-GC');
 const h=rd('index.html');ok(/FPM\(8\);[^\n]*if\(window\.ORB&&ORB\.ok\(\)\)try\{ORB\.glow\(x,cx,cy,rx,ry,K,w,h\)\}/.test(h),'a fények után');ok(h.indexOf("x.drawImage(dk,0,0,w,h)")<h.indexOf('ORB.glow(x,'))});
t('listák és szövegek: index.html és sw.js (3 szkript + 3 atlasz), sorrend; angol nevek és üzenetminták; az atlaszok léteznek (WEBP)',()=>{
 const h=rd('index.html'),s=rd('sw.js');
 const o=['data/catalog.js','data/ores.js','core/terrain/pockets.js','js/veinbind.js','js/orebind.js'].map(f=>h.indexOf('<script src="'+f+'"></script>'));ok(o.every(i=>i>0));ok(o.every((v,i)=>!i||v>o[i-1]),'sorrend');
 for(const f of ['data/ores.js','core/terrain/pockets.js','js/orebind.js','assets/ores/ores_upper.webp','assets/ores/ores_mid.webp','assets/ores/ores_deep.webp'])ok(s.includes("'"+f+"'"),f);
 for(const f of ['ores_upper','ores_mid','ores_deep']){const b=fs.readFileSync(__dirname+'/../assets/ores/'+f+'.webp');eq(b.toString('ascii',0,4),'RIFF');eq(b.toString('ascii',8,12),'WEBP');ok(b.length<260000)}
 const e=rd('js/i18n_en.js'),e2=rd('js/i18n_en2.js'),g=boot(),OD=g.sb.ORESDATA;
 for(const k in OD.MI){ok(e.includes(JSON.stringify(k)+':'),k);ok(e.includes(JSON.stringify(OD.MI[k][2])+':')||/^(ékkő|réz|alumínium)$/.test(OD.MI[k][2])||e.includes(JSON.stringify(OD.MI[k][2])),OD.MI[k][2])}
 ok(e.includes('"csak ásványzsebben":'));ok(e2.includes("[/\\{i:pick\\} Ásványzseb: /,'{i:pick} Mineral pocket: ']"));ok(e2.includes('a zsebből elveszett/'))});
};
