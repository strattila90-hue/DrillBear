/* js/shield.js – pajzs: állapot, felső sáv, panel (v7.49; v7.65: egyszerű nézet). A hő a core/physics/shell.js, a teherbírás az implode.js
   (IMPL.capacity), a kinézet az ui/screens/shield.css. Csak olvassa a játékot; az összeroppanás szabálya a js/crush.js.
   Felső sáv: pajzs ikon, amelynek szintje az épséget követi, mellette nagy százalék; koppintásra a panel (#shP): egy nagy szám, a gép öt színezett
   része és két sáv (hő, nyomás). Az elemek hőmérséklete nem mentett: betöltéskor a kőzetéről indul. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('shield');
const K=W.SHELLDATA,EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu,$i=id=>document.getElementById(id);
const PART=[['Hátsó test','Rear hull'],['Középső test','Mid hull'],['Csukló','Joint'],['Első pajzs','Front shield'],['Fúrófej','Drill bit']],
 TXT_DT=.25,
 // a gép oldalrajza (viewBox 0 0 288 74, a fej jobbra); sorrend: data/shell.js elemei
 PIC=['M10 9H81V65H10L3 58V16Z','M85 9H153V65H85Z','M157 17H171V57H157Z','M175 7H231V67H175Z','M235 5C262 11 279 24 286 37C279 50 262 63 235 69Z'],
 // díszítés: hordócsiga-sáv, ajtó, ablakok, a fej hornyai
 DECO='M14 52H78M89 52H149M108 34a9 9 0 1 0 18 0a9 9 0 1 0-18 0M22 20H34M22 27H34M46 20H58M46 27H58M187 25H219V47H187ZM245 8C252 26 252 48 245 66M257 14C263 28 263 46 257 60M269 21C274 31 274 43 269 53',
 SHD_IC='M12 1.5 21.5 5V12C21.5 17.6 17.6 21.6 12 23.5C6.4 21.6 2.5 17.6 2.5 12V5Z';
const C={},TG=new Float64Array(K.N);
const lvl=q=>q>=K.CRIT_Q?2:q>=K.WARN_Q?1:0,hpl=v=>v>60?0:v>30?1:2,sql=q=>q>=.8?2:q>=.5?1:0;
const mpa=p=>{const v=p/UNIT.MPA;return v>=1000?(typeof nf==='function'?nf(v/1000,v<1e5?1:0):(v/1000).toFixed(1))+' GPa':Math.round(v)+' MPa'};
const SHD={T:new Float64Array(K.N).fill(NaN),Q:new Float64Array(K.N),open:false,at:0,lim:80,hp:100,sq:0,_t:0,_c:0,
 // szerkezeti terhelés: a kőzetnyomás a megmaradt teherbíráshoz mérve (0 = nincs, 1 = kimerült)
 load(){const c=SHD.env();SHD.sq=c?PHX.clamp(PHX.div(C.P*UNIT.GPA,SHD.cap()),0,9.99):0;return SHD.sq},
 cap(){return IMPL.capacity(H[S.u.h][2]*UNIT.GPA,S.hp/100,C.Tm/H[S.u.h][1])*(1-(W.CRH?CRH.dent():0))},
 env2(){SHD.env();const o=SHD._e;o.P=C.P*UNIT.GPA;o.cap=SHD.cap();o.tR=C.Tm/H[S.u.h][1];return o},_e:{P:0,cap:0,tR:0},
 env(){if(S.depth>0){calcInto(C.d?C:Object.assign(C,mkCalc()));return true}C.P=0;C.Tm=lerp(TT,0);return false},
 // elemhőmérsékletek (valós idő szerint)
 heat(dt){SHD.env();const h=H[S.u.h];let qb=0,qe=0;
  if(S.en&&W.ENG){const d=D[S.u.d],pm=d[1]*UNIT.MW*PHX.clamp(ENG.ld,0,1.3);qe=pm*(1/Math.max(.01,d[2])-1);/* fúráskor a hajtás munkája a kőzettörésnél hővé alakul */if(S.st!=='idle'&&S.mode==='drill')qb=pm}
  SHELL.target(TG,C.Tm,h[1],qb,qe);SHELL.relax(SHD.T,TG,dt);SHD.lim=h[1];SHD.hp=PHX.clamp(+S.hp||0,0,100);SHD.at=0;for(let i=0;i<K.N;i++){SHD.Q[i]=Math.max(0,SHD.T[i]/h[1]);if(SHD.Q[i]>SHD.Q[SHD.at])SHD.at=i}/* at: a legmelegebb elem */},
 reset(){SHD.T.fill(NaN)},
 // ---- felső sáv
 icon(id){return`<svg id="${id}" class="shIc" viewBox="0 0 24 25" aria-hidden="true"><defs><clipPath id="${id}K"><path d="${SHD_IC}"/></clipPath></defs><path class="b" d="${SHD_IC}"/><rect class="f" clip-path="url(#${id}K)" x="0" y="1.5" width="24" height="22"/><path class="o" d="${SHD_IC}"/></svg>`},
 mini(){return SHD.icon('shMini')},
 // az ikon szintje: az épség arányában felülről fogy
 fill(id){const e=$i(id),r=e&&e.querySelector&&e.querySelector('.f');if(!r)return;const y=(1.5+22*(1-SHD.hp/100)).toFixed(1);if(e._y!==y){e._y=y;r.setAttribute('y',y)}},
 bind(el){el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',L('Pajzs állapota','Shield status'));
  el.addEventListener('click',e=>{e.stopPropagation();SHD.toggle()});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();SHD.toggle()}})},
 toggle(v){SHD.open=v==null?!SHD.open:!!v;try{if(W.FEEL)FEEL.hap(8)}catch(e){}if(SHD.open)SHD.show();else SHD.hide()},
 hide(){const p=$i('shP');if(p)p.remove();SHD.el=null},
 bar(id,n){return`<div class="shB" id="${id}"><span>${n}</span><b></b><i><i></i></i></div>`},
 html(){return`<div class="shH"><b>${L('Pajzs','Shield')}</b><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact shX" aria-label="${L('Bezár','Close')}">{i:close}</button></div>`
  +`<div class="shN" id="shN">${SHD.icon('shBig')}<b></b></div><p class="shW" id="shW"></p>`
  +`<svg class="shG" viewBox="0 0 288 74" role="img" aria-label="${L('A gép részei: zöld hűvös, sárga meleg, vörös túlhevült','Machine parts: green is cool, yellow is warm, red is overheated')}">${PIC.map((d,i)=>`<path id="shR${i}" class="s0" d="${d}"><title>${L(PART[i][0],PART[i][1])}</title></path>`).join('')}<path class="d" d="${DECO}"/></svg>`
  +SHD.bar('shHt',L('Hő','Heat'))+SHD.bar('shPr',L('Nyomás','Pressure'))},
 show(){if(!document.createElement||$i('shP'))return;const p=document.createElement('div');p.id='shP';p.setAttribute('role','dialog');p.setAttribute('aria-label',L('Pajzs állapota','Shield status'));p.innerHTML=SHD.html();document.body.appendChild(p);SHD.el=p;SHD.place();
  p.addEventListener('click',e=>{e.stopPropagation();if(e.target&&e.target.closest&&e.target.closest('.shX'))SHD.toggle(false)});SHD._t=TXT_DT;SHD.txt()},
 // a panel legfeljebb a mozgásgombokig ér le (kis kijelzőn görgethető): a gép nyitott panel mellett is irányítható
 place(){const p=SHD.el,r=document.querySelector('.hbRow');if(!p||CDK.wide()||!r||!r.getBoundingClientRect)return;const h=Math.floor(r.getBoundingClientRect().top-p.getBoundingClientRect().top-2);p.style.maxHeight=h>=240?h+'px':''},
 txt(){const w=CDK.set,n=$i('shN');if(!n)return;const h=hpl(SHD.hp),dn=W.CRH?Math.round(CRH.dent()*100):0,p=C.P*UNIT.GPA;
  w(n,'c','shN s'+h,'className');w(n.lastChild,'t',Math.round(SHD.hp)+'%');SHD.fill('shBig');
  w($i('shW'),'t',(h===0?L('Ép, bírja a mélységet.','Sound, holds the depth.'):h===1?L('Sérült, javítsd meg a bázison.','Damaged, repair it at the base.'):L('Súlyosan sérült, menj haza!','Badly damaged, go home!'))+(dn?' '+L('Horpadás: '+dn+'%','Dents: '+dn+'%'):''));
  for(let i=0;i<K.N;i++){const r=$i('shR'+i),c='s'+lvl(SHD.Q[i]);if(r&&r._c!==c){r._c=c;r.setAttribute('class',c)}}
  SHD.row('shHt',lvl(SHD.Q[SHD.at]),Math.round(SHD.T[SHD.at])+' / '+SHD.lim+' °C',SHD.Q[SHD.at]);SHD.row('shPr',sql(SHD.sq),mpa(p)+' / '+mpa(SHD.cap()),SHD.sq)},
 row(id,l,t,q){const e=$i(id);if(!e)return;CDK.set(e,'c','shB s'+l,'className');CDK.set(e.children[1],'t',t);SHD.wd(e.lastChild.firstChild,q)},
 wd(e,q){const v=Math.round(PHX.clamp(q,0,1)*100)+'%';if(e._w!==v){e._w=v;e.style.width=v}},
 frame(dt){if(typeof S==='undefined'||!S.u)return;SHD._c+=dt;if(SHD._c>=TXT_DT||SHD.T[0]!==SHD.T[0]){SHD.heat(SHD._c);SHD.load();SHD._c=0;if(CDK.vis)SHD.fill('shMini')}
  if(!SHD.open)return;const p=$i('shP');if(!CDK.vis){if(p)SHD.hide();return}if(!p){SHD.show();return}
  SHD._t+=dt;if(SHD._t>=TXT_DT){SHD._t=0;SHD.txt()}}
};
W.SHD=SHD;
if(W.on)on('frame',dt=>{try{SHD.frame(dt||0)}catch(e){if(W.DBG)DBG.err='shield: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
