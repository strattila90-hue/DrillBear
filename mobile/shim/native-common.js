/* DrillUp – minden natív appban (GitHub APK, Google Play, iOS) betöltött kiegészítés; a copy-web.js illeszti be, a weboldalra nem kerül.
   - rezgés (Haptics), megosztás (Share), mentés-exportálás fájlba (Filesystem + Share)
   - a böngészős teljes képernyő kikapcsolva (a WebView-ban elrontaná a képet)
   Hálózatot nem használ. Az önfrissítés külön fájlban van, a Play-változatból kimarad (window.PLAYBUILD). */
(function(W){
'use strict';
const C=W.Capacitor;if(!C||!C.registerPlugin)return;
const P=n=>{try{return C.isPluginAvailable&&!C.isPluginAvailable(n)?null:C.registerPlugin(n)}catch(e){return null}};
const HAP=P('Haptics'),SHR=P('Share'),FSY=P('Filesystem');
const t=(hu,e)=>W.I18N&&W.I18N.lang!=='hu'?e:hu;
W.NAPP={build:+W.APPBUILD||0,C,P,t,update(){}};

// --- rezgés: a WebView nem rezget, a natív Haptics igen ---
// v8.50: a saját Buzz bővítmény (Buzz.java) megmondja az Androidnak, hogy ez játék rezgése; régebbi APK-ban és iOS-en a Haptics marad.
// way: 1 játék, 2 ébresztő módja, 3 a rendszer érintésjelzése – a Beállítások próbája választja ki, melyik érezhető (localStorage du_vib)
const BUZ=P('Buzz');
if(HAP||BUZ){
 const N=W.NAPP;
 if(BUZ){N.ways=3;try{N.way=Math.min(3,Math.max(1,+localStorage.getItem('du_vib')||1))}catch(e){N.way=1}
  N.setWay=k=>{N.way=k;try{localStorage.setItem('du_vib',String(k))}catch(e){}};N.vibInfo=()=>BUZ.info()}
 const go=(ms,amp)=>BUZ.play({ms,amp,way:N.way});
 const vib=p=>{try{const a=Array.isArray(p)?p:[p];let d=0;for(let i=0;i<a.length;i+=2)d+=+a[i]||0;if(d>0){d=Math.min(d,1000);(BUZ?go(d,255):HAP.vibrate({duration:d})).catch(()=>{})}}catch(e){}return true};
 /* v8.48: erősség szerinti koppanás és a próba nyers rezgése (az ígéret a natív rész válasza) */
 N.tap=k=>{const H=W.BITFD&&W.BITFD.HAP;(BUZ&&H?go(H.NAT_MS[k-1],H.AMP[k-1]):HAP.impact({style:k>2?'HEAVY':k>1?'MEDIUM':'LIGHT'})).catch(()=>{})};N.vib=ms=>BUZ?go(ms,255):HAP.vibrate({duration:ms});
 try{Object.defineProperty(Navigator.prototype,'vibrate',{value:vib,configurable:true,writable:true})}catch(e){try{navigator.vibrate=vib}catch(x){}}
}

// --- megosztás: Android WebView-ban nincs navigator.share ---
if(SHR){
 const sh=d=>SHR.share({title:d&&d.title,text:d&&d.text,url:d&&d.url||undefined,dialogTitle:d&&d.title}).then(()=>undefined);
 try{Object.defineProperty(Navigator.prototype,'share',{value:sh,configurable:true,writable:true})}catch(e){try{navigator.share=sh}catch(x){}}
}

// --- mentés exportálása: a WebView nem tud blob-letöltést, ezért fájlba írjuk és felajánljuk megosztásra ---
if(FSY){
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){
  const href=this.href||'',name=(this.download||'').replace(/[^\w.\-]/g,'_');
  if(!name||!/^blob:/.test(href))return click.call(this);
  (async()=>{try{
   const bl=await (await fetch(href)).blob();
   if(/^image\//.test(bl.type)){/* kép (az oklevél): base64 alakban írjuk ki */
    const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(bl)});
    try{await FSY.writeFile({path:'DrillBear/'+name,data:b64,directory:'DOCUMENTS',recursive:true})}catch(e){}
    const f=await FSY.writeFile({path:name,data:b64,directory:'CACHE'});
    if(SHR)await SHR.share({title:'DrillBear™',files:[f.uri]}).catch(()=>{});
    return}
   const txt=await bl.text();
   try{await FSY.writeFile({path:'DrillBear/'+name,data:txt,directory:'DOCUMENTS',encoding:'utf8',recursive:true})}catch(e){}
   const w=await FSY.writeFile({path:name,data:txt,directory:'CACHE',encoding:'utf8'});
   if(SHR)await SHR.share({title:name,files:[w.uri],dialogTitle:t('Mentés küldése / tárolása','Send / store the save')}).catch(()=>{});
  }catch(e){}})();
 };
}

// --- teljes képernyő: a natív app már teljes ablakos; a böngészős API itt üres képet okozhat ---
try{delete Element.prototype.requestFullscreen}catch(e){}
try{delete Element.prototype.webkitRequestFullscreen}catch(e){}
})(window);
