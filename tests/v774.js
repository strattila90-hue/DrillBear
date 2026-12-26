'use strict';
/* v7.74: „Teszt és hibajelentés” ablak – szabályok (core/game/teszt.js), ablak és jelentés (ui/screens/teszt.js) */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),R=__dirname+'/../',rd=f=>fs.readFileSync(R+f,'utf8'),g=boot({menu:true}),W=g.sb,C=W.TESZTC,D=W.TESZTDATA,T=W.TESZT,S=g.T.S;
group('Z197) v7.74: teszt és hibajelentés');
t('üzenet tisztítása: vezérlőjel és csonka emoji kimarad, a sortörés marad, a hossz korlátozott; üres és hibás bemenet',()=>{
 eq(C.clean('  a\u0000b\r\nc\u0007 ',50),'ab\nc');eq(C.clean('x\uD83D',9),'x');eq(C.clean('🐻🐻🐻',2),'🐻🐻');eq(C.clean('ő'.repeat(5000),D.MSG_MAX).length,D.MSG_MAX);
 for(const v of[null,undefined,''])eq(C.clean(v,9),'');for(const n of[0,-1,NaN,Infinity])eq(C.clean('abc',n),'')});
t('napló vége és játékidő: normál, nulla, túl nagy, NaN',()=>{eq(C.tail('a\nb\nc',2),'b\nc');eq(C.tail('a\nb',99),'a\nb');eq(C.tail('a',0),'');eq(C.tail('a',NaN),'');eq(C.tail('',5),'');
 eq(C.time(3725),'1:02');eq(C.time(0),'0:00');eq(C.time(-5),'0:00');eq(C.time(NaN),'0:00');eq(C.time(Infinity),'0:00')});
t('a levél szövege kódolva belefér a korlátba, és betűt nem vág ketté',()=>{const s='őű🐻\n'.repeat(900);for(const m of[0,1,7,100,D.MAIL_ENC.win,D.MAIL_ENC.phone]){const c=C.cut(s,m);ok(encodeURIComponent(c).length<=m,'hossz '+m);ok(s.startsWith(c))}
 eq(C.cut('abc',99),'abc');eq(C.cut(null,9),'');eq(C.cut('a\uD83Db',99),'ab')});
t('a jelentésben elöl az üzenet, aztán az adatok, a hibák, legvégül a napló; az üres sor kimarad',()=>{const r=C.report({head:'H',msg:'M',rows:[['A',1],['B',''],['C',null]],errH:'E:',errs:[{t:'T',m:'baj',n:3}],logH:'N:',log:'l1'});
 eq(r,'H\n\nM\n\nA: 1\n\nE:\nT  baj  ×3\n\nN:\nl1');eq(C.report({head:'H'}),'H\n')});
t('a valódi jelentés: üzenet, hiba, mélység benne; hibás állapotnál sincs NaN; a mentés és a piszkozat nem keveredik',()=>{const E=W.ERRLOG;E.clear();E.add('próba hiba');T.msg='Beragadt a gép';const d0=S.depth;S.depth=1234.4;let r=T.report();
 for(const x of['Beragadt a gép','próba hiba','1234 m','DrillBear™'])ok(r.includes(x),x);ok(r.indexOf('Beragadt')<r.indexOf('1234 m')&&r.indexOf('1234 m')<r.indexOf('próba hiba'));
 S.depth=NaN;r=T.report();ok(!/^(Mélység|Depth): NaN/m.test(r));S.depth=d0;ok(!JSON.stringify(S).includes('Beragadt'));
 const m=T.mail();ok(m.startsWith('mailto:'+W.ABOUTDATA.MAIL+'?subject='));ok(decodeURIComponent(m).includes('Beragadt a gép'));T.msg='';E.clear()});
t('v7.75: a lefuttatott Diagnosztika magától bekerül a jelentésbe és a Windowsos rövid levélbe is; mérés nélkül nincs nyoma',()=>{const G=W.DIAG;for(const k of Object.keys(G.res))delete G.res[k];ok(!/Mérések|Measurements/.test(T.report()));
 G.res.play={mode:'play',frames:3400,fps:57.1,avgMs:17.5,p95Ms:21,maxMs:80,hitch:2,durS:60,inView:100,eng:'pixi'};const r=T.report(),l=G.mline('play',G.res.play);ok(r.includes('57.1 fps'));eq(r.split(l).length,2,'egyszer');ok(r.indexOf(l)<r.indexOf(G.text(G.report()).split('\n')[0]));
 const b=C.cut(r,D.MAIL_ENC.win);ok(b.includes('57.1 fps'));delete G.res.play;eq(C.report({head:'H',diag:['a'],diagH:'D:',diagT:'x\na\ny'}),'H\n\n\nD:\na\n\nx\ny')});
t('az ablakban minden tesztfunkció megvan, a beírt szöveg nem lehet HTML; a Beállításokban egy sincs',()=>{T.msg='</textarea><img src=x>';const h=T.html();ok(!h.includes('<img'));T.msg='';for(const k of['DIAG.show()','DLOG.show()','FXG.reset()','S.set.fpsb=','S.set.dbg=','TESZT.copy(','TESZT.mail('])ok(h.includes(k),k);
 const s=rd('ui/screens/settings.js');for(const k of['DIAG','DLOG','ERRLOG','FXG','fpsb','S.set.dbg'])ok(!s.includes(k),k);ok(/TESZT\.btn\(\)/.test(rd('js/mm2.js')))});
t('a tesztablak semmit nem küld hálózaton; a fájlok az előtöltő listában vannak',()=>{for(const f of['ui/screens/teszt.js','core/game/teszt.js','data/teszt.js']){ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(rd(f)),f);ok(rd('sw.js').includes("'"+f+"'"),f);ok(rd('index.html').includes('<script src="'+f+'">'),f)}ok(rd('sw.js').includes("'ui/screens/teszt.css'"))});
t('v7.78: köszönet csak küldés és visszatérés után; „Küldés újra” megtartja a szöveget, új megnyitáskor üres az űrlap',()=>{const doc=W.document,g0=doc.getElementById,el={innerHTML:''};doc.getElementById=k=>k==='tsF'?el:g0.call(doc,k);try{
 T.html();T.msg='szöveg';T.away();eq(T.back(),false,'küldés nélkül nincs köszönet');T.st=1;eq(T.back(),false,'amíg el sem hagyta a játékot');T.away();eq(T.back(),true);ok(/E-mail elküldve|Email sent/.test(el.innerHTML)&&/Köszönjük a visszajelzést|Thank you/.test(el.innerHTML));eq(T.back(),false,'egyszer');
 T.again();ok(el.innerHTML.includes('szöveg'));T.st=2;T.back();T.html();eq(T.msg,'');eq(T.st,0);ok(/id="tsF"/.test(T.html())&&/TESZT\.st=1/.test(T.html()))}finally{doc.getElementById=g0;T.st=0;T.msg=''}});
};
