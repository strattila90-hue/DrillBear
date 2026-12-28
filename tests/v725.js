'use strict';
/* v7.25 (docs/TERV_v725.md, hibrid látványterv): rácsos futómű-váz a játékban (js/tbm.js truss), sík színes Műhely-rajz, 7 kártya egy sorban */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const noGC=(b,w)=>{b=b.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');const m=b.match(/=>|\bnew\b|\[\]|\{\s*\}|`|\bfunction\b|\+\s*'|'\s*\+|\.map\(|\.filter\(|\.forEach\(|\.slice\(|\.concat\(|\.push\(/);ok(!m,'zero-GC: '+w+(m?' → '+m[0]:''))};
/* rögzítő rajzfelület: a téglalapok (fillRect) és minden számpár */
const rec=()=>{const P=[],RC=[];let px=null;const fn=function(){for(let i=0;i+1<arguments.length;i+=2){const a=arguments[i],b=arguments[i+1];if(typeof a==='number'&&typeof b==='number')P.push([a,b])}return px};
 const grad={addColorStop(){}};px=new Proxy({globalAlpha:1,lineWidth:1},{get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient')return()=>grad;if(k==='fillRect')return(x,y,w,h)=>{RC.push([x,y,w,h]);P.push([x,y],[x+w,y+h])};return fn},set(o,k,v){o[k]=v;return true}});return{px,P,RC}};
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));

group('Z136) v7.25: rácsos futómű-váz a játékban, sík színes Műhely-rajz, 7 kártya egy sorban');
t('futómű-váz: egy darabban köti össze a két lánctalpat, a lábak (a középső is) a felső övre ülnek, a test alá fér; behúzva nincs váz',()=>{
 const g=boot(),sb=g.sb,TBM=sb.TBM,G=sb.GMDATA,U=sb.TRK.units();ok(TBM&&TBM.truss&&G&&G.LEG_X,'betölt');ok(U.length>=2,'két lánctalp-egység');
 const r=rec(),L=TBM.LIFT,bot=TBM.truss(r.px,G,U,L);ok(Number.isFinite(bot),'a lábak alsó vége véges');
 const xs=r.P.map(p=>p[0]),ys=r.P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs);
 ok(x0<=U[0][1]&&x1>=U[U.length-1][0],'a váz átér a két egység közötti résen');ok(x0>=U[0][0]-1&&x1<=U[U.length-1][1]+1,'nem lóg ki a lánctalpak mögül');
 ok(Math.min(...ys)>=G.BODY_BOT-.06,'a váz a test alatt marad');ok(Math.max(...ys)<=G.TRK_TOP+L+.45,'a lánctalp felett');
 /* a felső öv (a leghosszabb, a legfelső sávban fekvő téglalap) az összes láb x-ét lefedi */
 const lg=r.RC.filter(q=>q[2]>5),yt=Math.min(...lg.map(q=>q[1])),top=lg.filter(q=>Math.abs(q[1]-yt)<.06);ok(top.length,'felső öv');
 for(const lx of G.LEG_X)ok(top.some(q=>q[0]<=lx&&q[0]+q[2]>=lx),'láb a felső övön: '+lx);
 ok(G.LEG_X.some(lx=>lx>U[0][1]&&lx<U[1][0]),'a középső láb a rés felett van, a váz tartja');ok(bot>G.BODY_BOT&&bot<G.TRK_TOP+L,'a láb vége a test és a lánctalp között');
 /* behúzva (kis kiemelés): csak a sárvédő, nincs váz, a lábak a régi helyükre esnek vissza */
 const r2=rec();ok(!Number.isFinite(TBM.truss(r2.px,G,U,.1)),'behúzva nincs váz');
 const r3=rec();TBM.legs(r3.px,{ts:0},L);ok(r3.P.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])),'véges rajz');TBM.legs(r3.px,{ts:0},0);TBM.legs(r3.px,{ts:0},NaN);
 noGC(TBM.truss.toString(),'TBM.truss')});
t('Műhely-rajz: a terv színei (kazán réz, test acélkék, kabin borostyán, fej narancs, futómű zöld); generátor a testen belül hátul; csapok 1–7 egyszer',()=>{
 const g=boot(),sb=g.sb,D=sb.WSDATA,B=sb.BPD,BP=sb.BP,c=k=>hx(D.COL[k]);
 const d=c('d'),h=c('h'),cab=c('cab'),f=c('f'),l=c('l');
 ok(d[0]>d[2]&&d[0]>d[1],'kazán réz');ok(h[2]>h[0]&&h[2]>h[1],'test acélkék');ok(cab[0]>cab[2]&&cab[1]>cab[2],'kabin borostyán');ok(f[0]>f[1]&&f[1]>f[2],'fej narancs');ok(l[1]>l[0]&&l[1]>l[2],'futómű zöld');
 /* generátor: a test befoglalóján belül, hátul (a test hátsó harmadában) */
 const Bd=D.BODY,gz=D.ZONES.filter(z=>z[0]==='g');ok(gz.length,'generátor-zóna');
 for(const z of gz){const r=z.slice(1);ok(r[0]>=Bd[0]-.01&&r[2]<=Bd[0]+Bd[2]&&r[1]>=Bd[1]&&r[3]<=Bd[1]+Bd[3],'a testen belül');ok(r[2]<Bd[0]+Bd[2]/3,'hátul')}
 eq(B.zone(-12,-1),'h','a hátsó test acélkék');eq(B.zone(-13.5,1),'g');
 const ks=D.PINS.map(q=>q[0]);eq(ks.length,7);eq(new Set(ks).size,7,'csaponként egy modul');for(const k of BP.keys())ok(ks.includes(k),'csap: '+k);
 BP.sel='d';BP.all=true;const H=BP.html(),i0=H.indexOf('<svg viewBox'),sv=H.slice(i0,H.indexOf('</svg>',i0));for(let n=1;n<=7;n++)eq((sv.match(new RegExp('>'+n+'</text>','g'))||[]).length,1,'csapszám egyszer: '+n);
 eq(D.WEAR_K<.6,true,'a kopás árnyal, de a fej narancs marad')});
t('kártyák: 7 egy sorban görgetés nélkül, sík ikon, HU/EN állapotfelirat; a meghajtás kártyáján MW és szint, kitalált % nélkül',()=>{
 const g=boot(),sb=g.sb,BP=sb.BP,C=sb.WSCARDS;ok(C&&C.ICON&&C.ST,'betölt');
 for(const k of BP.keys())ok(C.ICON[k]&&/var\(--c\)/.test(C.ICON[k]),'ikon a modul színében: '+k);
 for(const k in C.ST){const s=C.ST[k];ok(s&&s[0]&&s[1],'HU/EN: '+k)}
 const js=rd('ui/screens/workshop.css')+rd('js/blueprint.js');ok(/\.bpcs\{[^}]*repeat\(7/.test(js),'7 oszlop');
 /* v7.83: ez a kártyasor a Tesztüzemben él tovább */sb.TST.on=true;BP.sel='d';const H=BP.html(),m=H.match(/<button class="du-tile bpc[^"]*" style="[^"]*" onclick="BP\.pick\('d'\)"[\s\S]*?<\/button>/);ok(m,'meghajtás-kártya');
 const v=(m[0].match(/class="bpv">([^<]*)</)||[])[1]||'';ok(/MW/.test(v),'MW: '+v);ok(!/%/.test(v),'nincs %: '+v);
 eq((H.match(/class="du-tile bpc/g)||[]).length,7,'7 kártya')});
t('bekötés: szkriptsor, sw, VER 7.26.1 és drillup-v335 (a v7.25 sorai megmaradtak)',()=>{
 ok(rd('index.html').includes('<script src="data/wscards.js"></script><script src="js/blueprint.js"></script>'));ok(rd('sw.js').includes("'data/wscards.js'"));
 ok(/VER\s*=\s*'8\.01'/.test(rd('index.html')),'VER 7.26');
ok(rd('sw.js').includes("V='drillup-v335'"),'sw v251')});
};
