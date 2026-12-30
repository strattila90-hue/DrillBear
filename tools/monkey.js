/* DrillBear – majomteszt (v7.38): véletlen koppintások az összes képernyőn, több kijelzőn és nyelven.
   node tools/monkey.js [másodperc=50] [mag=1] [mappa]        (közben a http.server a 8000-es porton fut)
   Figyeli: JavaScript-hiba, DBG.err, takart vagy egymásra lógó gomb, levágott felirat, túl kicsi betű (<11 px), túl kicsi érintési felület (<36 px).
   Minden hibát egyszer ír ki (kijelző, nyelv, képernyő, elem); a mappába képet ment az első előfordulásról. */
'use strict';
const {chromium}=require('playwright'),fs=require('fs');
const SEC=+process.argv[2]||50,SEED=+process.argv[3]||1,OUT=process.argv[4]||'',URL=process.env.URL||'http://127.0.0.1:8000/';
const ALL=[[360,640,'de'],[393,852,'hu'],[412,915,'uk'],[390,844,'en'],[400,760,'sk'],[1280,800,'cs'],[375,812,'ar'],[430,932,'hi'],[360,780,'ja'],[800,1280,'zh'],[320,658,'hu'],[600,960,'en'],[360,740,'es'],[384,832,'ru']];
const CASES=process.env.CASES?process.env.CASES.split(',').map(i=>ALL[+i]):ALL;
function rng(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// fekvő telefon nincs a listában: ott a játék csak a „Fordítsd álló helyzetbe” feliratot mutatja
// az oldalon fut: a pillanatnyi képernyő hibái
function audit(){const R=[],W=innerWidth,H=innerHeight,HUN=typeof I18N!=='undefined'&&I18N.lang!=='hu',
  // nyitott ablak vagy menü esetén csak azt nézi; a szándékos fedőlapok (részletlap, bemutató, üzenet) nem számítanak takarásnak
  OV='#natDlg,#lngM,.lngPop,#tutBox,#sh,#m3w,#almP,#sciMap,#toast,#wrnB,#lecBox,#relCard,#upM,#pauOv,#wlkOv,#stoCard',ROOT=['#introSkip','#bookOv','#natDlg','#lngM','#m3w','#mm','#upM','#sciMap','#knc'].map(q=>document.querySelector(q)).find(e=>e&&(!e.checkVisibility||e.checkVisibility({checkVisibilityCSS:true}))&&e.getBoundingClientRect().height>20)||document.body,
  nm=e=>{let s=e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).filter(c=>!/^du-/.test(c)||e.className.split(' ').length<3).slice(0,2).join('.'):'');return s},
  path=e=>{const p=[];for(let n=e;n&&n!==document.body&&p.length<4;n=n.parentElement){p.unshift(nm(n));if(n.id)break}return p.join('>')};
 const vis=e=>{if(e.checkVisibility&&!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>2&&r.bottom>2&&r.left<W-2&&r.top<H-2};
 const kin=(a,b)=>a===b||a.contains(b)||b.contains(a),at=(x,y)=>x<0||y<0||x>=W||y>=H?null:document.elementFromPoint(x,y);
 const roll=e=>{for(let n=e.parentElement;n;n=n.parentElement){const o=getComputedStyle(n);if(/auto|scroll/.test(o.overflowY+o.overflowX)&&(n.scrollHeight>n.clientHeight+4||n.scrollWidth>n.clientWidth+4))return n}return null};
 const btn=[...document.querySelectorAll('button,a[href],[role=button],select,input,[role=slider]')].filter(e=>ROOT.contains(e)&&vis(e)&&!e.disabled&&getComputedStyle(e).pointerEvents!=='none');
 for(const e of btn){const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,sc=roll(e);if(sc){const q=sc.getBoundingClientRect();if(y<q.top+4||y>q.bottom-4||x<q.left+2||x>q.right-2)continue}
  if(x<0||x>W||y<0||y>H){R.push(['képernyőn kívül',path(e),Math.round(x)+','+Math.round(y)]);continue}
  const h=at(x,y),lb=e.closest('label');if(h&&!kin(h,e)&&!(lb&&lb.contains(h))){const o=h.closest(OV);if(o&&!o.contains(e))continue;R.push(['takarva',path(e),'ezzel: '+path(h)]);continue}
  // érintési felület: a gomb közepétől 18 px-re is a gombot kell találni
  const ok=(dx,dy)=>{const q=at(x+dx,y+dy);return !q||kin(q,e)||(lb&&lb.contains(q))};const w=r.width>=36||(ok(-17,0)&&ok(17,0)),v=r.height>=36||(ok(0,-17)&&ok(0,17));if(!w||!v)R.push(['kis érintési felület',path(e),Math.round(r.width)+'x'+Math.round(r.height)])}
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),rg=document.createRange(),T=[];let n;while(n=tw.nextNode()){const s=n.nodeValue.trim();if(!s)continue;const e=n.parentElement;/* zászlórajz, kapcsoló I|O fele és a végiggördülő üzenet nem felirat-hiba */if(e&&e.closest('svg,.rkK,.tlong'))continue;if(!e||!ROOT.contains(e)||/^(SCRIPT|STYLE|OPTION|NOSCRIPT|TITLE)$/.test(e.tagName)||!vis(e))continue;const c=getComputedStyle(e),fs=parseFloat(c.fontSize);if(c.color==='rgba(0, 0, 0, 0)')continue;
  rg.selectNodeContents(n);const r=rg.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;const mx=(r.left+r.right)/2,my=(r.top+r.bottom)/2,top=at(Math.min(W-1,Math.max(0,mx)),Math.min(H-1,Math.max(0,my)));if(top&&!kin(top,e)&&!e.closest('[aria-hidden]')&&c.pointerEvents!=='none')continue;
  // más nyelvű felületen maradt magyar szöveg: ő, ű vagy jellegzetes magyar szó
  if(HUN&&!e.closest('[translate=no],.lngM,#lngM,.lngPop')&&/[őűŐŰ]|(?<!\p{L})(és|vagy|nincs|hogy|gép|csak|mélység|kőzet|páncél|tartalék|üzemanyag|perc|kell|még|után)(?!\p{L})/iu.test(s))R.push(['magyarul maradt',path(e),'„'+s.slice(0,60)+'”']);
  if(fs<10.9)R.push(['kis betű',path(e),fs.toFixed(1)+'px „'+s.slice(0,24)+'”']);
  // levágás: az első vágó ős dobozán kívül lóg
  for(let p=e;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p),cx=/hidden|clip/.test(o.overflowX),cy=/hidden|clip/.test(o.overflowY);if(/auto|scroll/.test(o.overflowX+o.overflowY))break;if(cx||cy){const q=p.getBoundingClientRect();if(q.width<2||q.height<2)break;if(cx&&(r.right>q.right+2.5||r.left<q.left-2.5))R.push([o.textOverflow==='ellipsis'?'rövidített felirat':'levágott felirat',path(e),'„'+s.slice(0,30)+'” '+Math.round(Math.max(r.right-q.right,q.left-r.left))+' px']);else if(cy&&o.webkitLineClamp==='none'&&(r.bottom>q.bottom+5||r.top<q.top-5))R.push(['levágott felirat (függőleges)',path(e),'„'+s.slice(0,30)+'”']);break}}
  if(!roll(e)&&(r.right>W+3||r.left<-3)&&!e.closest('#toast'))R.push(['kilóg a képernyőről',path(e),'„'+s.slice(0,30)+'”']);
  T.push([r.left+1,r.top+r.height*.18,r.right-1,r.bottom-r.height*.18,e,s])}
 // egymásra írt feliratok
 for(let i=0;i<T.length&&i<260;i++)for(let j=i+1;j<T.length&&j<260;j++){const a=T[i],b=T[j],w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w>4&&h>3&&!kin(a[4],b[4])&&!a[4].closest('.tutHi')){const p=at((Math.max(a[0],b[0])+Math.min(a[2],b[2]))/2,(Math.max(a[1],b[1])+Math.min(a[3],b[3]))/2);const oa=p&&kin(p,a[4]),ob=p&&kin(p,b[4]);if(oa&&ob)R.push(['egymásra írt felirat',path(a[4]),'„'+a[5].slice(0,18)+'” + „'+b[5].slice(0,18)+'” '+path(b[4])])}}
 return R}
(async()=>{const b=await chromium.launch(),seen=new Map(),t0=Date.now();if(OUT)fs.mkdirSync(OUT,{recursive:true});let taps=0;
 const add=async(p,c,scr,k)=>{const id=k[0]+'|'+k[1]+(k[0]==='JS-hiba'?k[2]:'');const o=seen.get(id);if(o){o.n++;o.c.add(c);return}seen.set(id,{k,c:new Set([c]),scr,n:1});if(OUT&&seen.size<60)try{await p.screenshot({path:OUT+'/'+String(seen.size).padStart(2,'0')+'.png'})}catch(e){}};
 const run=async([w,h,lg],ix)=>{const r=rng(SEED*977+ix*31),tag=w+'x'+h+' '+lg,cx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<1200,serviceWorkers:'block'});
  await cx.route('**/*',q=>q.request().url().startsWith(URL.replace(/\/$/,''))||/^(data|blob):/.test(q.request().url())?q.continue():q.abort());
  await cx.addInitScript(l=>{try{if(!localStorage.getItem('du_mk')){localStorage.setItem('du_lang',l);localStorage.setItem('du_mk','1');localStorage.setItem('du_intro','1')}}catch(e){}window.open=()=>null},lg);
  const p=await cx.newPage(),er=[];p.on('pageerror',e=>er.push(String(e.stack||e).slice(0,260)));p.on('dialog',d=>(r()<.5?d.accept():d.dismiss()).catch(()=>{}));p.on('popup',q=>q.close().catch(()=>{}));
  const until=t0+SEC*1000;await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const scr=()=>p.evaluate(()=>(document.getElementById('mm')?'menü':'lap '+(typeof tab!=='undefined'?tab:'?'))+(document.querySelector('#m3m,.m3m')?'+ablak':'')).catch(()=>'?');
  const look=async()=>{const s=await scr();let q=[];try{await p.waitForFunction(()=>!document.getAnimations().some(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity),null,{timeout:900}).catch(()=>{});q=await p.evaluate(audit)}catch(e){}for(const k of q)await add(p,tag,s,k);let d='';try{d=await p.evaluate(()=>{const e=typeof DBG!=='undefined'&&DBG.err;if(e){DBG.err=''}return e?String(e):''})}catch(e){}if(d)await add(p,tag,s,['JS-hiba','DBG.err',d]);for(const e of er.splice(0))await add(p,tag,s,['JS-hiba','kivétel',e])};
  await look();
  // egy bejátszott, közepes állás: minden képernyőn legyen mit nézni
  const boost=()=>p.evaluate(()=>{try{S.cash=5e8;S.max=Math.max(S.max,4000);GEO.ens().lab.lv=3;GEO.ens().sz.lv=2;SMAP.st().own=1}catch(e){}}).catch(()=>{});
  // a könyv különböző állapotai: kevés, sok és minden réteg
  const deep=q=>p.evaluate(d=>{try{S.max=d;S.bk=0}catch(e){}},[90,2.5e6,6371e3][q*3|0]).catch(()=>{});
  let step=0;while(Date.now()<until){step++;const u=r();
   try{
    if(step%28===1){await boost();const m=r()*6|0;await p.evaluate(q=>{if(window.INTRO&&INTRO.on)INTRO.end();if(window.BOOK&&BOOK.on)BOOK.close();const m=document.getElementById('mm');if(m&&window.MM&&MM.close)MM.close();else if(m)m.remove();tab=q;view()},m);if(m===4)await deep(r());if(m===0)await p.evaluate(q=>{S.depth=q<.4?0:q*4000;S.max=Math.max(S.max,S.depth);S.x=q<.4?[-35,-19,18,33][q*10|0]:5;S.tr=q<.4?[]:[['D',S.depth]];S.st='idle';S.set.insMini=q*10%1<.5},r());await p.waitForTimeout(500);await look()}
    // többnyire látható gombra, néha vaktában
    const P=u<.8?await p.evaluate(q=>{const L=[...document.querySelectorAll('button,[role=button],summary,select,input[type=range],.tl,.card,canvas')].filter(e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0});const e=L[q*L.length|0];if(!e)return null;const r=e.getBoundingClientRect();return[Math.min(innerWidth-2,Math.max(1,r.left+r.width*.5)),Math.min(innerHeight-2,Math.max(1,r.top+r.height*.5))]},r()):[r()*w,r()*h];
    if(P){if(u<.06){await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+(r()-.5)*200,P[1]+(r()-.5)*200,{steps:4});await p.mouse.up()}else await p.mouse.click(P[0],P[1],{delay:u<.1?500:20});taps++}
    await p.waitForTimeout(60+r()*140);if(step%5===0||er.length)await look();
    if(p.url().split('#')[0].split('?')[0]!==URL)await p.goto(URL,{waitUntil:'load'})}
   catch(e){if(/closed|crash/i.test(String(e))){await add(p,tag,'?',['JS-hiba','összeomlás',String(e).slice(0,160)]);return}await p.waitForTimeout(400)}}
  await look();await cx.close()};
 // egyszerre legfeljebb 3 lap: a gép ne legyen túlterhelve; a kijelzők egyenlő időt kapnak
 const N=3,Q=CASES.map((c,i)=>[c,i]);await Promise.all(Q.slice(0,N).map(([c,i])=>run(c,i)));
 await b.close();console.log('koppintás: '+taps+' · '+CASES.slice(0,N).map(c=>c.join(' ')).join(' | '));
 const o=[...seen.values()].sort((a,b)=>(a.k[0]==='JS-hiba'?0:1)-(b.k[0]==='JS-hiba'?0:1)||a.k[0].localeCompare(b.k[0]));let i=0;for(const e of seen.values())e.i=++i;
 for(const e of o)console.log((OUT?String(e.i).padStart(2,'0')+' ':'')+'['+e.k[0]+'] '+e.scr+' · '+[...e.c].join(', ')+' · '+e.k[1]+' · '+e.k[2]+(e.n>1?' ×'+e.n:''));
 console.log(o.length?'Hiba: '+o.length:'Nincs hiba.');process.exitCode=o.some(e=>e.k[0]==='JS-hiba')?1:0})();
