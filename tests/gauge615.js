'use strict';
/* v6.15 D: réz-üveg mélységskála – gyorsítótárazott háttér, átfedésmentes feliratok, foglalásmentes képkocka, Nyugodt kép (Z66). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z66) v6.15 D: réz-üveg mélységskála');
const D=sb=>sb.THEMEDATA.DSCALE;
// rajz-környezet utánzata: minden hívást elnyel, a globalAlpha-t és a drawImage-et naplózza
const mkCtx=(w,log)=>{const o={canvas:{width:w,height:w}};return new Proxy(o,{get(t,k){if(k in t)return t[k];
  if(k==='measureText')return()=>({width:50});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});
  return(...a)=>{if(log&&k==='drawImage')log.di.push(t.globalAlpha)}},set(t,k,v){t[k]=v;return true}})};
const setup=(o={})=>{const g=boot('rm' in o?{rm:o.rm}:{}),sb=g.sb,st={n:0};
 sb.OffscreenCanvas=function(w,h){st.n++;this.width=w;this.height=h;const c=mkCtx(w);this.getContext=()=>c};
 vm.runInContext('S.depth='+(o.d||0)+';S.max='+(o.max||0)+';try{ry='+(o.d||0)+'}catch(e){}',sb);
 const log={di:[]},V={x:mkCtx(o.w||400,log),w:o.w||400,h:o.h||800,ts:0};return{g,sb,GG:sb.GG,V,log,st}};
const run=(sb,js)=>vm.runInContext(js,sb);

t('GG.pos: 0 m → a cső teteje, 6371 km → az alja, NaN/negatív → 0; monoton; ugyanazt az objektumot adja',()=>{const {GG}=setup();
 const a=GG.pos(0,500);eq(a.i,0);near(a.p,0,1e-12);const r=a;const b=GG.pos(6371e3,500);ok(b===r,'újrahasznosított eredmény');eq(b.i,10);near(b.p,1,1e-9);
 const n=GG.pos(NaN,500);eq(n.i,0);near(n.p,0,1e-12);near(GG.pos(-50,500).p,0,1e-12);near(GG.pos(1e9,500).p,1,1e-9,'a Föld középpontján túl: korlát');
 let last=-1;for(let d=0;d<=6371e3;d+=d<1e4?37:d<1e6?997:9973){const p=GG.pos(d,500).p;ok(p>=last-1e-12,'monoton d='+d);last=p}
 ok(GG.lay(500)===GG.lay(500),'a réteg-létra magasságonként egyszer számol')});

t('feliratok: egymástól legalább LBL_GAP, a rekordzászlótól legalább FLAG_GAP, a cső alján belül – kis telefonon is (600 px)',()=>{const {GG,sb}=setup(),d=D(sb);let cases=0;
 for(const h of[480,560,600,640,740,915,1200])for(const w of[320,360,412,1600]){const g=GG.geo({w,h},d);if(!(g.H>=d.MIN_H))continue;
  for(let rec=-1;rec<=6371e3;rec=rec<0?1:rec*1.37){const fy=rec>0.5?Math.round(g.y0+GG.pos(rec,g.H).p*g.H):-1,out=GG._lb,k=GG.labels(g,d,fy,out);cases++;
   for(let j=0;j<k;j+=2){const y=out[j];ok(y<=g.y1-2+1e-9,'a cső alján belül');if(fy>=0)ok(Math.abs(y-3-fy)>=d.FLAG_GAP,'zászló '+h+'/'+rec.toFixed(0));if(j)ok(y-out[j-2]>=d.LBL_GAP,'térköz '+h)}
   if(h===600&&fy<0)ok(k/2>=6,'600 px magasan legalább 6 felirat: '+k/2)}}
 ok(cases>200,'esetek: '+cases)});

t('olvashatóság: a feliratok legalább 9 px-esek, félkövérek, sötét körvonallal; a felirat-oszlop nem lóg a csőre',()=>{const {sb,GG}=setup(),d=D(sb),s=rd('js/gauge.js');
 ok(d.LBL_PX>=9);const m=s.match(/LBL_FONT='bold (\d+)px/);ok(m&&+m[1]>=d.LBL_PX,'betűméret');ok(/strokeText\(t,xr,out\[j\]\);c\.fillText\(t,xr,out\[j\]\)/.test(s),'körvonal + kitöltés');
 const g=GG.geo({w:360,h:640},d);ok(g.px0+d.LBL_W<=g.bx-d.FRAME,'a feliratok a keret bal oldalán')});

t('háttér-gyorsítótár: csak méret-, lépték- vagy rekordváltáskor épül újra; a rekord legfeljebb FLAG_HZ-szer; Node alatt is fut',()=>{const {GG,sb,V,st}=setup({d:300,max:1200}),C=GG.C,d=D(sb);
 for(let f=0;f<300;f++){V.ts=f*1000/60;run(sb,'S.depth='+(300+f)+';try{ry=S.depth}catch(e){}');GG.draw(V)}eq(C.builds,1,'5 mp fúrás: egyetlen háttér');ok(C.ok,'van gyorsítótár');
 const cvs=st.n;for(let f=300;f<420;f++){V.ts=f*1000/60;run(sb,'S.max='+(1300+f*50));GG.draw(V)}ok(C.builds>=2&&C.builds<=2+2*d.FLAG_HZ,'új rekord 2 mp-ig: '+C.builds+' építés');
 const b=C.builds;V.w=360;V.ts+=16;GG.draw(V);eq(C.builds,b+1,'átméretezés: újraépítés');ok(st.n>cvs,'új vászonméret');
 const b2=C.builds;for(let f=0;f<60;f++){V.ts+=16;GG.draw(V)}eq(C.builds,b2,'nyugalomban nincs építés')});

t('„kevesebb mozgás” (a telefon beállítása): a kapszula ragyogása állandó; kikapcsolva lüktet',()=>{const {GG,sb,V,log}=setup({d:3e5,max:0,rm:false});
 const alphas=on=>{sb.__rmq.matches=on;const r=new Set();for(let f=0;f<90;f++){V.ts=f*37;log.di.length=0;GG.draw(V);for(const a of log.di)if(a!==undefined&&a!==1)r.add(a.toFixed(4))}return r};
 const c=alphas(true);eq(c.size,1,'egyetlen ragyogás-érték');ok(c.has('0.7000'));ok(alphas(false).size>5,'lüktet')});

t('szélső értékek: 0 m, 6371 km, NaN mélység és kis vászon – nincs kivétel, a kis vásznon nem rajzol',()=>{const {GG,sb,V}=setup();
 for(const d of[0,6371e3,'NaN','Infinity',-5]){run(sb,'S.depth='+d+';S.max='+d+';try{ry=S.depth}catch(e){}');V.ts+=500;GG.draw(V)}ok(GG.C.ok);
 const b=GG.C.builds;V.h=150;GG.draw(V);eq(GG.C.builds,b,'túl alacsony nézet: kimarad');V.h=800});

t('zero-GC: a képkocka-rajz és a kártya nem foglal (nincs closure, new, tömb- vagy objektum-literál); a paraméterek a data/theme.js-ben',()=>{const s=rd('js/gauge.js');
 for(const nm of[' draw(V){',' card(x,V,D,d,i,my,ts){',' pos(d,H){',' geo(V,D){']){const i=s.indexOf(nm);ok(i>0,nm);let k=s.indexOf('{',i+nm.length-1),dep=0,j=k;for(;j<s.length;j++){if(s[j]==='{')dep++;else if(s[j]==='}'){dep--;if(!dep)break}}
  const b=s.slice(k+1,j);ok(!/=>|\bnew\b|function/.test(b),nm+': closure/new');ok(!/[=(,]\s*\[/.test(b),nm+': tömb-literál');ok(!/[=(,:?]\s*\{/.test(b),nm+': objektum-literál')}
 const d=rd('data/theme.js');ok(/DSCALE:Object\.freeze\(\{/.test(d));for(const k of['TW','RIGHT','STRIP_W','FRAME','CAP_H','TOP','BOTTOM','MINH','MIN_H','LBL_PX','LBL_GAP','FLAG_GAP','LBL_W','RIV_STEP','CAP_W','CAP_HT','GLOW_HZ','CARD_HZ','FLAG_HZ','CARD_GAP','BRASS','LAYERS'])ok(new RegExp('\\b'+k+':').test(d),k);
 const {sb}=setup();eq(D(sb).LAYERS.length,run(sb,'LY.length'),'minden rétegnek van textúrája')});
};
