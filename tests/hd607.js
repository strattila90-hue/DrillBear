'use strict';
/* v6.07: a szalag gépei – részletes feladó garat, törő-osztályozó és hajtófej (js/hd2dplant.js, Z53). */
module.exports=({group,t,eq,near,ok,boot})=>{
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
group('Z53) v6.07: a szalag gépei');
const bootI=o=>{const g=boot(o),d=g.sb.document,ce=d.createElement;d.createElement=()=>Object.assign(ce(),{toDataURL:()=>'data:image/png;base64,AAAA'});return g};
t('regisztrálva (a depó előtt, sw.js); érvényes színek; a depó a régi dobozok helyett ezt rajzolja',()=>{const h=rd('index.html'),sw=rd('sw.js'),d=rd('js/hd2ddepot.js');
 ok(h.indexOf('js/hd2dplant.js')>0&&h.indexOf('js/hd2dplant.js')<h.indexOf('js/hd2ddepot.js'));ok(sw.includes("'js/hd2dplant.js'"));
 ok(/if\(W\.HPLANT&&t\.STEEL\)\{HPLANT\.static\(c,t,KIT,lb\);return\}/.test(d)&&/HPLANT\.dyn\(c,t,KIT,tt,DG\.sp\)/.test(d));
 const g=boot(),D=g.sb.THEMEDATA.HDEP,HEX=/^#[0-9a-f]{6}$/i;for(const k of['STEEL','STEEL_D','HAZ','SIG'])for(const c of D[k])ok(HEX.test(c),k+' '+c);ok(D.FLY_SP>0)});
t('a depó minden szalag-szinten, munka közben és állva, közelről is hibátlanul rajzolódik',()=>{
 for(const lb of[0,3,6])for(const job of[0,1]){const g=bootI({store:{du_theme:'hd2d',du_dcam:'1'}});g.engineOn();const S=g.T.S,sb=g.sb;S.bd={s:3,b:lb,v:3,m:3};S.cg={'Kavics':500};g.T.tab=3;sb.devicePixelRatio=2;if(job)sb.DEP.start();
  const cv=sb.document.querySelector('#dpc');cv.clientWidth=412;cv.clientHeight=520;cv.width=0;for(let i=0;i<6;i++)sb.DG.paint(.05);ok(!sb.HDEP.err,lb+' '+sb.HDEP.err);ok(!sb.DG.err,sb.DG.err);ok(!sb.HPLANT.err)}});
t('mozgó rész: rossz bemenetre (NaN, végtelen) sem dob hibát; képkockánként nem foglal',()=>{const g=boot(),H=g.sb.HPLANT,D=g.sb.THEMEDATA.HDEP;
 const c=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)}),K={PJ:{s:4,X:0,Y:0,p(){}},box(){},quad(){},mv(){},ln(){},discY(){},cylV(){},winR(){}};
 for(const [tt,sp] of[[0,0],[NaN,NaN],[Infinity,1e9],[1e6,-5]])H.dyn(c,D,K,tt,sp);
 const s=rd('js/hd2dplant.js'),i=s.indexOf(' dyn(c,t,K,tt,sp)'),j=s.indexOf('\n};',i);ok(i>0&&j>i);ok(!/=>|\bnew\b|`|\[\s*\]|=\[|,\[|\+'|'\+/.test(s.slice(i,j)))});
t('verzió: VER 6.07, sw gyorsítótár v205',()=>{ok(/VER='6\.07'/.test(rd('index.html')));ok(/V='drillup-v205'/.test(rd('sw.js')))});
};
