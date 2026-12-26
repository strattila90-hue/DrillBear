/* DrillUp Core Quest – a kiválasztott nyelv szótárának betöltése (a js/i18n.js előtt). Az angol minden idegen nyelvnél kell: a magyar
   forrásszöveg előbb angolra, onnan a választott nyelvre fordul (lang/<kód>.js). A többi nyelv fájlja nem töltődik be. */
(function(W){'use strict';
const D=W.LANGDATA;let l='';try{l=localStorage.getItem(D.KEY)}catch(e){}
if(!D.get(l))l=D.first(W.navigator);W.I18N_LANG=l;try{document.documentElement.lang=l}catch(e){}
const inc=k=>{try{document.write('<script src="lang/'+k+'.js"><\/script>')}catch(e){}};
if(l!=='hu'){inc('en');if(l!=='en')inc(l)}
})(typeof window!=='undefined'?window:globalThis);
