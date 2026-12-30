/* js/backnav.js – a telefon Vissza gombja (v7.64): mindig egy szintet lép vissza.
   ablak / kártya › lap (Műhely, Raktár, Depó, Tudás) › Fúrás › főmenü › második nyomásra kilépés.
   • NAT.back(): igaz, ha volt mit bezárni; hamis a főmenüben.
   • NAT.sysBack(): a natív app hívja (mobile/android … MainActivity): 'stay' vagy 'exit'.
   • Böngésző / PWA: az előzményekbe őrszem-lépések kerülnek. Ujjmozdulatkor töltődnek újra, mert a Chrome a mozdulat nélkül felvett
     lépéseket átugorja; így gyors, többszöri Vissza nyomás sem dob ki a játékból. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('backnav');
const NAT=W.NAT=W.NAT||{app:false},d=typeof document!=='undefined'?document:null;
const GUARD=6,EXIT_MS=2500;
const L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu,id=k=>d&&d.getElementById?d.getElementById(k):null;
const shown=k=>{const e=id(k);return !!(e&&e.style&&e.style.display!=='none'&&e.style.display!=='')};
const hide=k=>{if(!shown(k))return false;id(k).style.display='none';return true};
const root=()=>!!id('mm');
/* a szintek, a legfelsőtől lefelé; mindegyik igazat ad, ha bezárt valamit */
const STEP=[
 ()=>!!(W.INTRO&&INTRO.on)&&(INTRO.end(),true),
 ()=>!!(W.EPI&&EPI.on)&&(EPI.end(),true),
 ()=>!!(W.GMO&&GMO.on&&W.GSC)&&(GSC.back(),true),
 ()=>!!(W.CERT&&CERT.on)&&(CERT.close(),true),
 ()=>!!(W.BOOK&&BOOK.on)&&(BOOK.close(),true),
 ()=>!!(W.SHT&&SHT.on)&&(SHT.close(),true),
 ()=>!!(W.WLK&&WLK.on)&&(WLK.close(),true),
 ()=>!!(W.CUT&&CUT.on)&&(CUT.end(),true),
 ()=>!!(W.CIN&&CIN.on)&&(CIN.exit(),true),
 ()=>{const e=id('dlogDlg');if(e)e.remove();return !!e},
 ()=>{const e=id('natDlg');if(e)e.remove();return !!e},
 ()=>!!(W.DEMOUI&&DEMOUI.isOpen)&&(DEMOUI.close(),true),
 ()=>shown('bbM')&&(BB.close(),true),
 ()=>!!(W.KNC&&KNC.on)&&(KNC.close(),true),
 ()=>!!(W.STEER&&STEER.mode)&&(STEER.set(0),true),
 ()=>shown('relCard')&&(REL.close(),true),
 ()=>shown('upM')&&(DX.close(),true),
 ()=>!!(W.D2U&&D2U.open&&typeof tab!=='undefined'&&tab===3&&!id('mm'))&&(D2U.sheet(false),true),
 // Depó: nagyításból az alapnézetbe
 ()=>!!(W.D2Z&&D2Z.on()&&typeof tab!=='undefined'&&tab===3&&!id('mm'))&&D2Z.home(),
 // főmenü: ablak › főmenü, beállítások › főmenü; a főmenü alatti lapokhoz innen nem nyúl
 ()=>{const m=id('mm');if(!m)return false;if(W.MM2&&MM2.cur){MM2.close();return true}if(!(W.MM2&&MM2.on())){showMM();return true}return false},
 ()=>!root()&&!!(W.TUB&&TUB.close()),
 ()=>!root()&&!!(W.SMAP&&SMAP.close()),
 ()=>!root()&&!!(W.RIG&&RIG.isOpen)&&(RIG.close(),true),
 ()=>!root()&&!!(W.SHD&&SHD.open)&&(SHD.toggle(false),true),
 ()=>{const e=!root()&&id('pnPop');if(e)e.remove();return !!e},
 ()=>{if(root())return false;if(hide('cxCard')||hide('awCard'))return true;if(shown('srfCard')){if(W.SRF&&SRF.close)SRF.close();return hide('srfCard')||true}if(shown('stoCard')){STO.close();return true}return false},
 ()=>!root()&&typeof sheetT!=='undefined'&&!!sheetT&&(shT(sheetT),true),
 // Műhely: felugró lap › alkatrész › teljes gép
 ()=>{if(root()||typeof tab==='undefined'||tab!==1||!W.BP)return false;if(BP.sheet){BP.more();return true}if(BP.sub==='g'&&!BP.all&&!(W.TST&&TST.on)){BP.whole();return true}return false},
 ()=>!root()&&typeof tab!=='undefined'&&tab!==0&&(tab=0,view(),true),
 ()=>!root()&&!!(W.ZM&&ZM.t>1)&&(ZM.t=1,true),
 ()=>!root()&&(showMM(),true)
];
NAT.back=()=>{for(let i=0;i<STEP.length;i++){try{if(STEP[i]())return true}catch(e){if(W.DBG)DBG.err='vissza: '+(e.message||e)}}return false};
let armed=0;
const say=()=>{const t=L('Nyomd meg újra a Vissza gombot a kilépéshez.','Press Back again to exit.');try{if(W.FEEL&&FEEL.sys)FEEL.sys(t);else toast(t)}catch(e){}};
/* a főmenüben: első nyomásra figyelmeztet, a másodikra (EXIT_MS-en belül) kilép */
NAT.sysBack=()=>{if(NAT.back()){armed=0;return'stay'}const n=Date.now();if(armed&&n-armed<EXIT_MS){armed=0;try{save()}catch(e){}return'exit'}armed=n;say();return'stay'};
/* ---- böngésző: őrszem-lépések ---- */
if(d&&W.history&&history.pushState&&W.addEventListener)try{
 let lv=0,skip=false;const push=()=>{lv++;history.pushState({g:lv},'')},fill=()=>{armed=0;try{while(lv<GUARD)push()}catch(e){}};
 history.replaceState({g:0},'');push();
 ['pointerup','keyup'].forEach(n=>d.addEventListener(n,fill,{passive:true}));
 W.addEventListener('popstate',e=>{const s=e.state;lv=s&&Number.isInteger(s.g)?s.g:0;if(skip){skip=false;return}
  if(NAT.back()){if(lv<1)push();return}
  // a főmenüben az előzmények elejére lép: a következő Vissza már a rendszeré, az kilép
  say();try{save()}catch(e){}if(lv>0){skip=true;history.go(-lv)}
  setTimeout(()=>{if(lv<1&&root())try{push()}catch(e){}},EXIT_MS)})
}catch(e){}
})(typeof window!=='undefined'?window:globalThis);
