'use strict';
/* v7.16 B: tiszta vezérlőhíd, olvasható műszerfal, kazán-jelzőgomb (tulajdonosi döntések). */
const fs=require('fs'),path=require('path');
const R=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
module.exports=({group,t,eq,near,ok,boot})=>{
group('Z106) v7.16 B: tiszta vezérlőhíd, olvasható műszerfal-feliratok, kazán-jelzőgomb');

/* kis DOM-utánzat a kazánablakhoz: azonosító szerinti nyilvántartás, az innerHTML azonosítóit is felveszi */
const fakeDom=doc=>{const reg={};
 const mk=(tag,id)=>{const cl=new Set(),e={tagName:tag,id:id||'',style:{display:'',setProperty(){}},dataset:{},children:[],disabled:false,offsetTop:0,offsetHeight:0,offsetParent:{},_h:'',
  classList:{add(c){cl.add(c)},remove(c){cl.delete(c)},contains(c){return cl.has(c)},toggle(c,v){const on=v===undefined?!cl.has(c):!!v;on?cl.add(c):cl.delete(c);return on}},
  get className(){return[...cl].join(' ')},set className(v){cl.clear();String(v).split(/\s+/).filter(Boolean).forEach(c=>cl.add(c))},
  setAttribute(k,v){e['@'+k]=String(v)},getAttribute(k){return e['@'+k]},addEventListener(){},setPointerCapture(){},getBoundingClientRect(){return{left:0,top:0,width:0,height:0}},
  appendChild(c){e.children.push(c);if(c.id)reg[c.id]=c;return c},remove(){if(e.id)delete reg[e.id]},
  querySelector(s){if(s==='.kzx')return e._x||(e._x=mk('button'));return null},
  get innerHTML(){return e._h},set innerHTML(h){e._h=h;const re=/id="([^"]+)"/g;let m;while((m=re.exec(h)))reg[m[1]]=mk('el',m[1])},
  get textContent(){return e._t||''},set textContent(v){e._t=v}};if(id)reg[id]=e;return e};
 const stage=mk('div','stage');mk('canvas','cv');
 doc.getElementById=id=>reg[id]||null;doc.createElement=tag=>mk(tag);
 return{reg,stage,mk}};

t('a fúrás képernyőjén csak az alsó sor és a műszerfal marad: minden kisablak, a minitérkép, a mélységoszlop és a kazánpanel rejtve',()=>{
 const g=boot({clean:1}),PN=g.sb.PN;ok(PN.CLEAN===true);
 for(const k of['face','sz','lab','gg','hull','cgo','map','kz'])ok(!PN.vis(k),k+' rejtve');
 ok(PN.vis('sto'),'a beszámoló-kártya alkalmi felugró elem, marad');
 const css=R('ui/screens.css');ok(/#tlB,#cinBtn,#ckBtn,#pnBtn,#rgBtn,#lgBtn,#lecBtn\{display:none!important\}/.test(css),'kerek gombsor rejtve');
 ok(/draw\(V\)\{const x=V\.x;if\(W\.PN&&!PN\.vis\('gg'\)\)return;/.test(R('js/gauge.js')),'a mélységoszlop rajza azonnal kilép');
 ok(/if\(!\(window\.PN&&PN\.CLEAN\)\)\{/.test(R('index.html')),'a lépték-sáv sem rajzol')});

t('a főmenü: a „Út a magig” panel és a fúrófej-sáv kikerült; a lábléc két oszlopa és a gombfeliratok nem vágódnak',()=>{
 const m=R('js/mm2.js'),h=R('ui/screens/mainmenu.css');ok(!/class="m3p"/.test(m)&&!/class="m3e"/.test(m));
 ok(/\.m3f\{[^}]*grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/.test(h),'kétoszlopos lábléc');ok(/\.m3fb>span\{min-width:0;overflow:visible\}/.test(h))});

t('műszerfal-feliratok rövid, kiférő alakban (HU és EN); a teljes név az akadálymentes címkében és a súgóban',()=>{
 const d=R('js/drillui.js');ok(/L\('MOT\.','ENG\.'\)/.test(d)&&/L\('GEN\.','GEN\.'\)/.test(d));ok(/aria-label="\$\{al\}" title="\$\{al\}"/.test(d));
 const tn=R('js/tunnels.js');ok(/\$\{BK\.lng\(\)\?'BRAKE':'FÉK'\}/.test(tn));
 const g=boot(),C=g.sb.CDK,S=g.T.S;S.en=0;S.gon=0;const o=C.rkTxt();eq(o.m,'KI');eq(o.g,'KI');
 for(const v of[o.m,o.g])ok(v.length<=5,'legfeljebb 5 karakter: '+v)});

t('Beállítások: a fülek tördelnek, a képfrissítés-választó teljes szélességű; a felirat magyarul és angolul is megvan',()=>{
 const css=R('ui/screens.css');ok(/\.mset\.v2 \.mtabs\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(css),'két oszlopban tördelő fülek');ok(/\.mset\.v2 \.mrw\.sel select\{max-width:none;width:100%\}/.test(css));
 const mf=R('js/mobfit.js');for(const s of["'30 fps (kímélő)','30 fps (saver)'","'Kijelző saját (120 Hz+)','Display native (120 Hz+)'"])ok(mf.includes(s),s)});

t('kazán: normál állapotban csendes (0), gáznyomásnál riaszt (2), szelep/tüzelés-igénynél jelez (1); nyugalmi gépnél soha',()=>{
 const g=boot(),STM=g.sb.STM,S=g.T.S;S.depth=10;S.en=1;S.u.b=0;const o=STM.st();o.p=.7;o.f=.6;o.au=0;o.lk=0;
 eq(STM.alert(),0,'rendben');o.p=1.2;eq(STM.alert(),2,'túlnyomás szelep nélkül');o.p=1.02;eq(STM.alert(),1,'szelepet kér');
 o.p=.7;o.f=.1;eq(STM.alert(),1,'kézi tüzelés kell');o.f=.6;o.lk=1;eq(STM.alert(),2,'szivárgás');o.lk=0;
 o.au=1;o.p=1.02;eq(STM.alert(),0,'AUTO üzemben a szelepet a vezérlés nyitja');
 S.depth=0;S.st='idle';S.en=0;o.p=1.3;o.au=0;eq(STM.alert(),0,'álló gép: nincs jelzés')});

t('kazán-jelzőgomb: felirata HU/EN, a jelzést színosztály hordozza; a villogás a „kevesebb mozgás” PULSE-listáján van',()=>{
 const g=boot(),STM=g.sb.STM;const b=STM.kbtn();ok(/id="kzBt"/.test(b)&&/KAZÁN/.test(b)&&/onclick="STM\.toggle\(\)"/.test(b));
 g.sb.I18N.lang='en';ok(/BOILER/.test(STM.kbtn()));g.sb.I18N.lang='hu';
 ok(/'kzBk'/.test(R('js/appshell.js')),'kevesebb mozgás: villogás nélkül');const css=R('ui/screens.css');ok(/\.kzBt\.kzA\{[^}]*animation:kzBk/.test(css)&&/\.kzBt\.kzN\{/.test(css))});

t('kazán: a gomb jelez gáznyomásnál, a panel megnyitása és bezárása nem hagy nyomot (rejtett ablak, nincs beragadt szelep, nincs eltolás)',()=>{
 const g=boot({clean:1}),sb=g.sb,STM=sb.STM,S=g.T.S;const D=fakeDom(sb.document);const btn=D.mk('button','kzBt');
 S.depth=10;S.en=1;S.u.b=0;const o=STM.st();o.p=.7;o.f=.6;o.au=0;o.lk=0;STM.op=0;
 ok(STM.ui(),'az ablak elkészül');const w=D.reg.kzW;ok(!!w);eq(w.style.display,'none','alapból zárva');ok(!btn.classList.contains('kzA')&&!btn.classList.contains('kzN'),'csendes');
 o.p=1.2;STM.ui();ok(btn.classList.contains('kzA'),'gáznyomás: riaszt');eq(btn.getAttribute('aria-expanded'),'false');
 STM.toggle();eq(STM.op,1);eq(w.style.display,'','megnyílt');eq(btn.getAttribute('aria-expanded'),'true');
 STM.ventDown();eq(STM.held,1);D.stage.classList.add('kzR');
 STM.toggle(0);eq(w.style.display,'none','bezárva');eq(STM.held,0,'nincs beragadt szelep');ok(!D.stage.classList.contains('kzR'),'nincs maradék eltolás');
 o.p=.7;STM.ui();ok(!btn.classList.contains('kzA')&&!btn.classList.contains('kzN'),'újra csendes')});

t('alsó sor és üzemanyag-kijelző: a feliratok a gombon belül maradnak (szabályok megvannak, csak tokenek)',()=>{
 const css=R('ui/screens.css');ok(/#nv \.du-btn--nav\{padding-inline:0;min-width:0;overflow:hidden\}/.test(css));ok(/\.cdk \.enR \.dTk\{flex:0 0 44px\}/.test(css));
 ok(/\.cdk \.dWb\.au>input\{display:none\}/.test(css),'AUTO WOB mellett a tiltott csúszka nem foglal sort')});
t('nincs kisfilm (tulajdonosi döntés): barlangba érve és váratlan eseménynél sem indul; a felfedezés üzenete és jutalma megmarad; a beállítás-gomb sem látszik',()=>{
 const g=boot({clean:1}),C=g.sb.CUT,S=g.T.S;ok(C.OFF===true);S.set.cut=1;C.last={};C.lastAny=0;C.first={};
 for(const k of['cave','hell','anom','burst','ign','water','slow'])ok(!C.can(k),k+': nem indul');eq(C.play('cave',{txt:'x'}),false);ok(!C.on,'a szimuláció nem áll meg');
 ok(/window\.CUT&&!CUT\.OFF\?`<button[^`]*Kisfilmek váratlan eseményeknél/.test(R('ui/screens/settings.js')),'a hatástalan kapcsoló rejtve');
 ok(/toast\(t\.ic\+' '\+t\.n\+'! \+'\+ft\(rw\)\)/.test(R('js/caves.js'))&&/S\.cash\+=rw/.test(R('js/caves.js')),'felfedezés: jutalom és értesítés marad')});
};
