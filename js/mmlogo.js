/* DrillBear – a főmenü logója (adatok: data/mmlogo.js, képek: tools/logo.js; kimenet: assets/logo/, stílus: ui/screens/mainmenu.css).
   Induláskor (js/mmdrill.js) a csuklója (LL) izzik, a gép behajlik és a fúrófeje forog. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mmlogo');
const D=W.LOGODATA,V=D.VIEW,C=D.CONE,pc=(a,b)=>(a/b*100).toFixed(3)+'%';
const EN=()=>!!(W.I18N&&I18N.lang!=='hu');
const im=(f,c)=>`<img class="${c||''}" src="assets/logo/${f}.webp" alt="" draggable="false">`;
const LOGO={
 html(){return`<h1 class="m3lo" aria-label="DrillBear™" translate="no"><span class="m3lb" aria-hidden="true">${im('joint')}${im(EN()?'rear-en':'rear-hu')}${im('heat-rear','ht')}<span class="fr">${im('front')}<i class="cn"></i>${im('heat-front','ht')}</span>${im('pin')}</span><span class="m3tm" aria-hidden="true">™</span></h1>`},
 vars(){return`--lr:${V[2]}/${V[3]};--px:${pc(D.PIN[0]-V[0],V[2])};--py:${pc(D.PIN[1]-V[1],V[3])};--cx:${pc(C[0]-V[0],V[2])};--cy:${pc(C[1]-V[1],V[3])};--cw:${pc(C[2],V[2])};--ch:${pc(C[3],V[3])};--bend:${D.BEND_DEG}deg`}};
W.LOGO=LOGO;
})(typeof window!=='undefined'?window:globalThis);
