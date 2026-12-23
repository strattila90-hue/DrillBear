'use strict';
/* v7.0 után: a hibakereső-szöveg és az fps-jelző nem fedheti egymást és a HUD-ot. A szöveg nem a vászonra kerül, hanem a
   js/perf.js teljesítmény-sarkába (#perfC, a #stage-ben, a lebegő gombsor fölött); az fps a nyers képkockaidőből jön
   (a vágott dt 20 fps-en telítette a kijelzőt). Megjelenést itt nem mérünk – a logikát és a szabályokat védjük. */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z77) v7.0: teljesítmény-sarok – hibakereső-szöveg és fps-jelző átfedés nélkül');
// kamu DOM a PF.show-hoz: elemek id szerint, appendChild a szülőt állítja
const dom=(withStage=true)=>{const by={};const el=(id)=>{const e={id,style:{},className:'',textContent:'',children:[],parentNode:null,isConnected:true,setAttribute(){},appendChild(c){if(c.parentNode&&c.parentNode!==e){const a=c.parentNode.children;a.splice(a.indexOf(c),1)}c.parentNode=e;e.children.push(c);const reg=x=>{if(x.id)by[x.id]=x;x.children.forEach(reg)};reg(c);return c}};if(id)by[id]=e;return e};
 const body=el('');const d={body,getElementById:id=>by[id]||null,createElement:()=>el('')};if(withStage)body.appendChild(el('stage'));return{d,by}};
const pf=(o)=>{const g=boot(o);const sb=g.sb;return{g,sb,PF:sb.PF,T:g.T}};

t('a debug-szöveg nem a vászonra kerül: a drawF a DBG.txt-be írja, 0,25 s-onként; kikapcsolva üres',()=>{const h=rd('index.html');
 ok(!/x\.fillText\(t,8,46\+i\*13\)/.test(h),'nincs vászonra rajzolt debug-blokk');ok(/DBG\.txt=L\.join\('\\n'\)/.test(h),'DBG.txt');
 const {g,T}=pf();T.S.set.dbg=1;g.frames(30,16.7);ok(/^FPS \d+ {2}16\.7 ms/.test(T.DBG.txt),'első sor: '+T.DBG.txt.split('\n')[0]);eq(T.DBG.txt.split('\n').length,9);
 T.S.set.dbg=0;g.frames(2);eq(T.DBG.txt,'')});

t('az fps a nyers képkockaidőből: 100 ms → ~10 fps (a vágott dt-ből 20 lenne), friss indításból 16,7 ms → ~60 fps; alvás (≥ 1 s) nem minta',()=>{
 const {g,T,PF}=pf();g.frames(200,100);near(T.DBG.raw,100,.01);near(PF.fps(),10,1);ok(T.DBG.fps<12,'DBG.fps: '+T.DBG.fps);
 const B=pf();B.sb.DIAG.busy=true;/* v7.20: mérés közben nincs nyugalmi 30 fps (R1) */B.g.frames(300,16.7);near(B.PF.fps(),60,2);const r=T.DBG.raw;g.frames(1,5000);eq(T.DBG.raw,r,'5 s-os szünet nem írja felül');
 ok(/typeof DBG!=='undefined'\?DBG:W\.DBG/.test(rd('js/perf.js')),'a perf.js a globális const DBG-t éri el (nem window-tulajdonság)')});

t('PF.show: a #perfC a #stage-be kerül (fps + debug-szöveg egy oszlopban); depó/más fül (nincs #stage) → body, .fx, csak az fps és a hibasor',()=>{
 const {sb,PF,T}=pf();const D0=sb.document;try{
  const {d,by}=dom(true);sb.document=d;T.S.set.fpsb=1;T.S.set.dbg=1;T.DBG.txt='FPS 30  33.3 ms\nst idle';T.DBG.err='';PF.show();
  const c=by.perfC;ok(c,'létrejött');ok(c.parentNode===by.stage,'a #stage-ben');eq(c.className,'');eq(c.style.display,'flex');eq(by.dbgP.style.display,'block');ok(/^FPS 30/.test(by.dbgP.textContent));ok(/ fps · Q\d/.test(by.fpsB.textContent));
  T.DBG.err='hiba x';PF.show();ok(/! hiba x$/.test(by.dbgP.textContent),'hibasor');
  T.S.set.dbg=0;PF.show();eq(by.dbgP.style.display,'none');eq(by.fpsB.style.display,'block');
  T.S.set.fpsb=0;PF.show();eq(c.style.display,'none','mindkettő ki → rejtve');
  const e=dom(false);sb.document=e.d;T.S.set.fpsb=1;T.S.set.dbg=1;T.DBG.err='';PF.show();const c2=e.by.perfC;ok(c2.parentNode===e.d.body,'a body-ban');eq(c2.className,'fx');eq(e.by.dbgP.style.display,'none','más fülön a (nem frissülő) világ-szöveg rejtve');
  T.DBG.err='hiba y';PF.show();eq(e.by.dbgP.textContent,'! hiba y')}finally{sb.document=D0;T.DBG.err=''}});

t('CSS: a sarok a lebegő gombsor fölött, érintést nem fog, mozis módban rejtve; a régi jobb felső fixed #fpsB szabály megszűnt',()=>{const c=require('./css').legacy();
 ok(/#perfC\{[^}]*position:absolute;[^}]*bottom:calc\(var\(--hb,0px\) \+ 80px\)[^}]*pointer-events:none/.test(c),'#perfC');ok(/body\.cin #perfC\{display:none!important\}/.test(c));
 ok(!/#fpsB\{display:none;position:fixed;right:8px/.test(c),'nincs régi fixed fpsB');ok(/#perfC\.fx\{position:fixed/.test(c));
 const u=rd('js/drillui.js').match(/#stage #tlB\{position[^}]*\}/);ok(u&&/bottom:calc\(var\(--hb,0px\) \+ 34px\)/.test(u[0])&&/height:38px/.test(u[0]),'a gombsor helye változatlan (34 px + 38 px < 80 px)')});
};
