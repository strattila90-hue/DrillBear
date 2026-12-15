/* DrillUp – v6.13 „Dioráma” (HD-2D): a felszíni műhely gazdagabb részletei. Csak Dioráma témában (index.html hívja a
   műhely alaprajza után). A műhely saját képponthálójában (CSS-képpont a felszín vonalától) rajzol:
   • vetett árnyék a talajsávon a műhelytől jobbra (ugyanabból az irányból, mint a gép és a munkások árnyéka: THEMEDATA.CAST),
   • talajközeli sötétedés (AO) a fal tövében, peremfény a bal (fény felőli) éleken,
   • fűrészfogas tető üvegezett felülvilágítókkal és ereszcsatornával, kémény téglasávval és sapkával,
   • ablakkeretek osztással és párkánnyal, este meleg belső fénnyel; ajtódeszkák, lefolyócső, a tábla szegecsei.
   Képkockánként nincs foglalás (csak téglalapok és előre megadott színek). Adatok: THEMEDATA.HWS. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('hd2dws');
const D=()=>W.THEMEDATA&&W.THEMEDATA.HWS;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const HWS={
 /* x: a világ rajzkörnyezete; x0: a műhely bal széle, Y0: a felszín (CSS-képpont); lit: égnek-e a lámpák; day 0..1 */
 draw(x,x0,Y0,lit,day){const t=D();if(!t||!x||!Number.isFinite(x0)||!Number.isFinite(Y0))return;const d=Number.isFinite(day)?cl(day,0,1):1,ga=x.globalAlpha,
   Wd=t.W,Hh=t.H,C=W.THEMEDATA.CAST;
  // vetett árnyék: a fal sziluettje a fénnyel ellentétes irányba eltolva, a talajra lapítva (paralelogramma)
  if(C){const dx=Hh*t.SH_LEN*C.DX/Math.max(C.DY,1e-6),up=t.SH_UP;x.globalAlpha=C.A*(t.SH_DAY*d+t.SH_NIGHT*(1-d));x.fillStyle=t.SH_C;x.beginPath();x.moveTo(x0+Wd,Y0);x.lineTo(x0+Wd,Y0-up);x.lineTo(x0+Wd+dx,Y0-up);x.lineTo(x0+Wd+dx*t.SH_FOOT,Y0);x.closePath();x.fill()}
  // fal tövénél sötétedés és peremfény (a bal oldal felől jön a fény)
  x.globalAlpha=t.AO_A;x.fillStyle=t.SH_C;x.fillRect(x0,Y0-t.AO_H,Wd,t.AO_H);x.globalAlpha=t.AO_A*.6;x.fillRect(x0,Y0-t.AO_H*2,Wd,t.AO_H);
  x.globalAlpha=t.RIM_A*(.45+.55*d);x.fillStyle=t.RIM;x.fillRect(x0,Y0-Hh,t.RIM_W,Hh);x.fillRect(x0,Y0-Hh,Wd,t.RIM_W*.7);x.globalAlpha=1;
  // tető: felülvilágító üvegsávok a fűrészfogak meredek oldalán, ereszcsatorna, gerinc-peremfény
  for(let i=0;i<3;i++){const px=x0+30+i*80;x.fillStyle=t.GLASS;x.beginPath();x.moveTo(px+2,Y0-Hh-18);x.lineTo(px+38,Y0-Hh-1);x.lineTo(px+33,Y0-Hh-1);x.lineTo(px+1,Y0-Hh-15);x.closePath();x.fill();
   x.globalAlpha=t.GLINT_A*(.3+.7*d);x.fillStyle=t.GLINT;x.fillRect(px+8,Y0-Hh-15,6,1.2);x.globalAlpha=1;
   x.fillStyle=t.RIM;x.globalAlpha=t.RIM_A;x.beginPath();x.moveTo(px-38,Y0-Hh);x.lineTo(px,Y0-Hh-20);x.lineTo(px+1.6,Y0-Hh-18.6);x.lineTo(px-36,Y0-Hh+.6);x.closePath();x.fill();x.globalAlpha=1}
  x.fillStyle=t.GUTTER;x.fillRect(x0-9,Y0-Hh-1,Wd+18,3);x.fillStyle=t.GUTTER_L;x.fillRect(x0-9,Y0-Hh-1,Wd+18,1);
  // kémény: téglasáv, sapka, korom
  x.fillStyle=t.CHIM_B;x.fillRect(x0+12,Y0-142,14,4);x.fillRect(x0+12,Y0-122,14,3);x.fillStyle=t.SOOT;x.fillRect(x0+13,Y0-153,12,3);x.fillStyle=t.RIM;x.globalAlpha=t.RIM_A;x.fillRect(x0+12,Y0-150,2,60);x.globalAlpha=1;
  // lefolyócső a jobb sarkon
  x.fillStyle=t.PIPE;x.fillRect(x0+Wd-5,Y0-Hh+2,3,Hh-2);for(let y=Y0-Hh+14;y<Y0-4;y+=22)x.fillRect(x0+Wd-6.5,y,6,2);
  // ablakok: keret, osztás, párkány; este meleg belső fény (alul erősebb), nappal égbolt-tükröződés
  for(let i=0;i<4;i++){const ox=x0+20+i*40,oy=Y0-52;
   if(lit){x.globalAlpha=t.WARM_A;x.fillStyle=t.WARM;x.fillRect(ox+1,oy+9,22,8);x.globalAlpha=1}
   else{x.globalAlpha=t.REFL_A*(.4+.6*d);x.fillStyle=t.REFL;x.beginPath();x.moveTo(ox+3,oy+17);x.lineTo(ox+12,oy+1);x.lineTo(ox+17,oy+1);x.lineTo(ox+8,oy+17);x.closePath();x.fill();x.globalAlpha=1}
   x.fillStyle=t.FRAME;x.fillRect(ox-1,oy-1,26,2);x.fillRect(ox-1,oy+17,26,2);x.fillRect(ox-1,oy-1,2,20);x.fillRect(ox+23,oy-1,2,20);x.fillRect(ox+11,oy,2,18);x.fillRect(ox,oy+8,24,1.5);
   x.fillStyle=t.SILL;x.fillRect(ox-3,oy+19,30,2.5);x.fillStyle=t.RIM;x.globalAlpha=t.RIM_A;x.fillRect(ox-3,oy+19,30,.8);x.globalAlpha=1}
  // ajtó: deszkák és keret, felette lámpa-konzol
  x.fillStyle=t.FRAME;for(let k=1;k<6;k++)x.fillRect(x0+160+k*52/6,Y0-45,1,45);x.fillRect(x0+158,Y0-47,2,47);x.fillRect(x0+212,Y0-47,2,47);
  x.fillStyle=t.PIPE;x.fillRect(x0+184,Y0-56,4,6);x.fillStyle=lit?t.WARM:t.BULB_OFF;x.fillRect(x0+183,Y0-51,6,2.5);
  // a tábla szegecsei
  x.fillStyle=t.RIVET;x.fillRect(x0+42,Y0-84,2,2);x.fillRect(x0+136,Y0-84,2,2);x.fillRect(x0+42,Y0-74,2,2);x.fillRect(x0+136,Y0-74,2,2);
  x.globalAlpha=ga}
};
W.HWS=HWS;
})(typeof window!=='undefined'?window:globalThis);
