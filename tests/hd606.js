'use strict';
/* v6.05: élethű mozdonyok – nyolc generáció a mozdony mind a 20 szintjén, részletes mozgás (js/hd2dloco.js, Z52). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z52) v6.05: élethű mozdonyok');
const bootI=o=>{const g=boot(o),d=g.sb.document,ce=d.createElement;d.createElement=()=>Object.assign(ce(),{toDataURL:()=>'data:image/png;base64,AAAA'});return g};
t('regisztrálva (index.html a depó előtt, sw.js); a generációk adatai érvényesek és szintre rendezettek',()=>{const h=rd('index.html'),sw=rd('sw.js');
 ok(h.indexOf('js/hd2dloco.js')>0&&h.indexOf('js/hd2dloco.js')<h.indexOf('js/hd2ddepot.js'));ok(sw.includes("'js/hd2dloco.js'"));
 const g=boot(),D=g.sb.THEMEDATA.HDEP,T=D.LOCOT,HEX=/^#[0-9a-f]{6}$/i;eq(T.length,8);eq(T[0].lm,0);ok(Object.isFrozen(T));
 for(let i=0;i<T.length;i++){const q=T[i];if(i)ok(q.lm>T[i-1].lm,'rendezett');ok(q.L>0&&q.L+5*1+.5<D.PH-D.HOME_Y,'hossz '+q.k);ok(q.R>=0&&q.R<1);for(const c of q.B)ok(HEX.test(c));for(const c of q.W)ok(HEX.test(c))}
 ok(D.LOCO_P>=8&&D.CHUFF>0&&D.SWAY>=0&&D.SMOKE.length>=5&&D.GRIME.length===D.LOCOT.length)});
t('generáció a szintből: 0..19 mind lefedve, monoton; rossz bemenetre az első',()=>{const g=boot(),H=g.sb.HLOCO,T=g.sb.THEMEDATA.HDEP.LOCOT;let p=0;const seen=new Set();
 for(let lm=0;lm<=19;lm++){const k=H.tier(lm);ok(k>=p,'monoton');p=k;seen.add(k);ok(T[k].lm<=lm);eq(H.len(lm),T[k].L)}eq(seen.size,8,'mind a 8 generáció előfordul');
 for(const x of[NaN,-5,undefined,null,'x',Infinity])ok(H.tier(x)>=0&&H.tier(x)<8,String(x));eq(H.tier(NaN),0);eq(H.tier(99),7)});
t('mozgás: az út és a kerékszög a megtett útból; NaN, 0, ugrás és szélsőséges dt mellett véges; a részecskegyűrű korlátos',()=>{const g=boot(),H=g.sb.HLOCO;H.reset();
 H.step(.016,9,0,0);for(let i=1;i<=200;i++)H.step(.016,9-i*.05,2,i*.016);near(H.S,-10,1e-6);ok(H.v<-2,'halad: '+H.v);
 for(const [dt,y] of[[NaN,5],[0,5],[1e9,5],[.016,NaN],[.016,Infinity],[.016,-1e6],[-1,3]])H.step(dt,y,5,1);
 for(const k of['S','v','a','sw','hov'])ok(Number.isFinite(H[k]),k+' '+H[k]);
 const S0=H.S;H.step(.016,H.y0+50,0,0);eq(H.S,S0,'ugrás (új út) nem pörgeti a kereket');
 for(const lm of[0,8,13,19]){for(let i=0;i<2000;i++)H.step(.05,9-i*.1,lm,i*.05)}ok(Number.isFinite(H.S)&&Math.abs(H.S)<1e6)});
t('a depó minden mozdony-szinten, itthon és induláskor, közelről is hibátlanul rajzolódik; az ikonok generációnként készülnek',()=>{
 for(const lm of[0,1,2,4,5,8,9,10,13,16,18,19])for(const go of[0,1]){const g=bootI({store:{du_theme:'hd2d',du_dcam:'1'}});g.engineOn();const S=g.T.S,sb=g.sb;S.bd={s:3,b:3,v:3,m:lm};g.T.tab=3;sb.devicePixelRatio=2;
  if(go){let f=0;sb.DEP.trainPhase=()=>({f:(f+=.01),loaded:true,away:true,p:0})}
  const cv=sb.document.querySelector('#dpc');cv.clientWidth=412;cv.clientHeight=520;cv.width=0;for(let i=0;i<8;i++)sb.DG.paint(.05);ok(!sb.HDEP.err,lm+' '+sb.HDEP.err);ok(!sb.DG.err,lm+' '+sb.DG.err);
  if(go)ok(sb.HLOCO.S<0,'elindult '+lm);ok(/^<img class="pxi"/.test(sb.HDEP.ico('l',lm)),'ikon '+lm)}});
t('zero-GC: a mozdony lépése és rajza képkockánként nem hoz létre closure-t, tömböt vagy szöveget; a részecskék Float32Array-ben',()=>{const s=rd('js/hd2dloco.js'),R=/=>|\bnew\b|`|\[\s*\]|=\[|\+'|'\+/;
 const i=s.indexOf(' step(dt'),j=s.indexOf(' reset()');ok(i>0&&j>i);ok(!R.test(s.slice(i,j)),'step/draw/fx');
 const a=s.indexOf('// ---- közös elemek'),b=s.indexOf('L.time=');ok(a>0&&b>a);ok(!R.test(s.slice(a,b)),'generációk');ok(/new Float32Array\(PN\*PF\)/.test(s));
 const d=rd('js/hd2ddepot.js');ok(/HLOCO\.step\(dt,yN,lmR,tt\)/.test(d)&&/HLOCO\.fx\(c,t,KIT\)/.test(d));ok(!/t\.LOCO_L/.test(d.slice(d.indexOf('WL=Math.min(t.WAG_L'),d.indexOf('// ---- v6.05 D2'))),'a vonat hossza generációnként')});
t('kosz és por: generációnként adott mennyiség (a gőzös a legkoszosabb), a kerekek port vernek fel; verzió: VER 6.06, sw v204',()=>{const g=boot(),D=g.sb.THEMEDATA.HDEP;for(const k of D.GRIME)ok(k>=0&&k<=1);ok(D.GRIME[0]>=D.GRIME[7]);
 const s=rd('js/hd2dloco.js');ok(/function grime\(/.test(s)&&/emit\([^;]*,4,\.9\)/.test(s));ok(/VER='6\.06'/.test(rd('index.html')));ok(/V='drillup-v204'/.test(rd('sw.js')))});
t('kocsi-részletek és fékszikra: bekötve, képkockánként nem foglal; rossz bemenetre sem dob hibát',()=>{const d=rd('js/hd2ddepot.js'),s=rd('js/hd2dloco.js');ok(/if\(W\.HLOCO&&!ICO\)HLOCO\.wag\(c,t,KIT,x,y,l,i\|0\)/.test(d));
 const i=s.indexOf('L.wag=function'),j=s.indexOf('L.time=');ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)));const a=s.indexOf('function brk('),b=s.indexOf('function rod(');ok(a>0&&b>a&&!/=>|\bnew\b|=\[/.test(s.slice(a,b)))});
};
