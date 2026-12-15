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
 ok(/const s0=s,o0=ox,p0=oy;try\{/.test(s)&&/finally\{s=s0;ox=o0;oy=p0\}/.test(s));ok(/ICO=true;try\{wagon\(/.test(s)&&/if\(W\.HBULK&&!ICO\)/.test(s))});
t('depó-összesítő: Dioráma módban ikon + vízszintes sáv (élőben frissül); klasszikusban a régi tartályok változatlanok',()=>{
 for(const th of['hd2d','classic']){const g=bootI({store:{du_theme:th}});g.engineOn();const S=g.T.S;S.cg={'Kavics':300};S.dp={'Kavics':2e3};const h=g.sb.DUI.tanks();
  ok(h.includes('id="dtM"')&&h.includes('id="dtD"')&&h.includes('id="dtT"'),'azonosítók '+th);
  if(th==='hd2d'){ok(h.includes('class="dtk m px"'),'px');ok(h.includes('id="dtMb"')&&h.includes('class="dti"'))}else{ok(!h.includes('dtb')&&!h.includes('pxi'),'klasszikus')}}
 ok(/const bb=q\(id\+'b'\);if\(bb\)bb\.style\.width=v\+'%'/.test(rd('js/depotui.js')))});
t('fejlesztő csempék és ablak: Dioráma módban a dioráma mini-modellje, klasszikusban az emoji',()=>{
 const g=bootI({store:{du_theme:'hd2d'}});g.engineOn();const h=g.sb.DX.strip();ok((h.match(/class="pxi"/g)||[]).length===4,'4 ikon');
 const g2=boot({store:{du_theme:'classic'}});g2.engineOn();const h2=g2.sb.DX.strip();ok(!h2.includes('pxi')&&h2.includes('🏗')&&h2.includes('🚂'))});
t('CSS: az új szabályok csak a Dioráma témára vonatkoznak; a pixel-ikon éles',()=>{const css=rd('ui.css'),i=css.indexOf('/* v6.05 D2');ok(i>0);
 const tail=css.slice(i).split('\n').filter(l=>l.trim()&&!l.startsWith('/*'));for(const l of tail)ok(l.startsWith(':root[data-theme="hd2d"]'),l.slice(0,60));
 ok(/\.pxi\{image-rendering:crisp-edges;image-rendering:pixelated/.test(css))});
t('verzió: VER 6.05, sw gyorsítótár v203',()=>{ok(/VER='6\.05'/.test(rd('index.html')));ok(/V='drillup-v203'/.test(rd('sw.js')))});
};
