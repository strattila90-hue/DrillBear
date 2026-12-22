'use strict';
/* v6.05 D2: Dioráma menük – pixel-ikonok a dioráma mini-modelljeiből, szegecselt depó-összesítő, díszített fejlécek (Z51). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z51) v6.05: Dioráma menük');
// a kamu-vászon nem tud adat-URL-t: itt kap egyet (a böngészőben a valódi PNG)
const bootI=o=>{const g=boot(o),d=g.sb.document,ce=d.createElement;d.createElement=()=>Object.assign(ce(),{toDataURL:()=>'data:image/png;base64,AAAA'});return g};
t('pixel-ikonok: Dioráma módban minden fajtára (gép, depó, mozdony minden szintcsoportja, kocsi, konténer, szalag) kép készül hiba nélkül, egyszer; klasszikusban üres',()=>{
 const g=bootI({store:{du_theme:'hd2d'}}),H=g.sb.HDEP,D=g.sb.THEMEDATA.HDEP;ok(D.ICO_W>0&&D.ICO_H>0);
 for(const k of['m','d','t','l','v','s','b'])for(const lm of[0,2,4,6,NaN,99]){const h=H.ico(k,lm);ok(/^<img class="pxi" src="/.test(h),k+' '+lm);ok(h.includes('width="'+D.ICO_W+'"'))}
 ok(!H.err,H.err);eq(H.ico('x',0),'','ismeretlen fajta');
 const g2=boot({store:{du_theme:'classic'}});eq(g2.sb.HDEP.ico('m',0),'')});
t('az ikon rajza nem rontja el a depó vetítését (a lépték és az eltolás visszaáll), és a kocsi-ikon a régi ércrakást rajzolja',()=>{const s=rd('js/hd2ddepot.js');
 ok(/const s0=s,o0=ox,p0=oy,j0=PJ\.s(,x0=PXM(,m0=MOX)?;PXM=false(;MOX=0)?)?;try\{/.test(s)&&/finally\{s=s0;ox=o0;oy=p0;PJ\.s=j0(;PXM=x0(;MOX=m0)?)?\}/.test(s));/* v7.31: a gép eltolása (MOX) is visszaáll */ok(/ICO=true;try\{wagon\(/.test(s)&&/if\(W\.HBULK&&!ICO\)/.test(s))});
t('depó-összesítő: Dioráma módban ikon + vízszintes sáv (élőben frissül); v7.14: a régi klasszikus beállítás mellett is',()=>{
 for(const th of['hd2d','classic']){const g=bootI({store:{du_theme:th}});/* v7.14: a régi 'classic' érték is Dioráma */g.engineOn();const S=g.T.S;S.cg={'Kavics':300};S.dp={'Kavics':2e3};const h=g.sb.DUI.tanks();
  ok(h.includes('id="dtM"')&&h.includes('id="dtD"'),'azonosítók '+th);
  ok((h.match(/class="pxi"/g)||[]).length===2,'mini-modell '+th);ok(h.includes('class="fl" id="dtM" style="height:'),'a gomb a mérő '+th)}
 ok(/e\.style\.height=v\+'%'/.test(rd('js/depotui.js')))});
t('fejlesztő csempék és ablak: Dioráma módban a dioráma mini-modellje, klasszikusban az emoji',()=>{
 const g=bootI({store:{du_theme:'hd2d'}});g.engineOn();const h=g.sb.DX.strip();ok((h.match(/class="pxi"/g)||[]).length===3,'3 ikon');
 const g2=boot({store:{du_theme:'classic'}});g2.engineOn();const h2=g2.sb.DX.strip();ok(!h2.includes('pxi')&&h2.includes('{i:loco}'))});
t('CSS: az új szabályok csak a Dioráma témára vonatkoznak; a pixel-ikon éles',()=>{const css=require('./css').legacy(),i=css.indexOf('/* v6.05 D2');ok(i>0);
 const tail=css.slice(i).split('\n').slice(1),n=tail.findIndex(l=>!l.startsWith(':root[data-theme="hd2d"]'));/* v7.32: a D2 szakasz a menükre a controls.css-ben, a depó-kártyáké a depot.css-ben */ok(n>=6,'D2 szakasz');for(const l of css.split('\n').filter(l=>/\.pxi|\.dpS/.test(l)&&/hd-brass|hd-rivet/.test(l)))ok(l.startsWith(':root[data-theme="hd2d"]'),l.slice(0,60));tail.length=n;for(const l of tail)ok(l.startsWith(':root[data-theme="hd2d"]'),l.slice(0,60));
 ok(/\.pxi\{image-rendering:crisp-edges;image-rendering:pixelated/.test(css))});
t('kosz, kopás, élet: regisztrálva; érvényes adatok; a telep minden szinten, éjjel-nappal, közelről is hibátlanul rajzolódik',()=>{const h=rd('index.html'),sw=rd('sw.js');ok(h.includes('<script src="js/hd2ddirt.js"></script>')&&sw.includes("'js/hd2ddirt.js'"));
 const g=boot(),D=g.sb.THEMEDATA.HDEP,HEX=/^#[0-9a-f]{6}$/i;for(const k of['MUD','PUDDLE','WEED','ROOFP','FLAGC'])for(const c of D[k])ok(HEX.test(c),k+' '+c);for(const d of D.DRUM)for(const c of d)ok(HEX.test(c));
 for(const p of D.PUDDLES)ok(p[0]>=0&&p[0]<=D.PW&&p[1]>=0&&p[1]<=D.PH&&p[2]>0);for(const b of D.BARRELS)ok(D.DRUM[b[2]],'hordó szín');ok(D.STAINS>0&&D.CRACKS>0&&D.WEEDS>0&&D.BIRDS>=0&&g.sb.LIFEDATA.FORK_MS>0&&g.sb.LIFEDATA.DOG_SP>0);
 for(const lv of[0,3,6])for(const zm of[1,3.2]){const g2=bootI({store:{du_theme:'hd2d'}});g2.engineOn();g2.sb.HCAM.uz=g2.sb.HCAM.z=zm;g2.sb.HCAM.mode='i';const S=g2.T.S,sb=g2.sb;S.bd={s:lv,b:lv,v:lv,m:lv};g2.T.tab=3;sb.devicePixelRatio=2;
  const cv=sb.document.querySelector('#dpc');cv.clientWidth=412;cv.clientHeight=520;cv.width=0;for(let i=0;i<6;i++)sb.DG.paint(.05);ok(!sb.HDEP.err,lv+' '+sb.HDEP.err);ok(!sb.DG.err,sb.DG.err)}});
t('kosz zero-GC: a mozgó élet (zászló, targonca, kutya, füst, madarak) képkockánként nem hoz létre closure-t, tömböt vagy szöveget',()=>{const s=rd('js/hd2ddirt.js'),i=s.indexOf(' dyn(c,t,K,tt)'),j=s.indexOf('\n};',i);ok(i>0&&j>i);
 ok(!/=>|\bnew\b|`|\[\s*\]|=\[|\+'|'\+/.test(s.slice(i,j)))});
};
