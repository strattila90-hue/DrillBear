/* DrillBear v7.49 – pajzs-hőkamera: állapot és panel. A fizika a core/physics/shell.js és az implode.js (IMPL.capacity), a rajz a
   render/shieldfx.js, a kinézet az ui/screens/shield.css. Csak olvassa a játékot; az összeroppanás szabálya a js/crush.js.
   Felső sáv: kis, öt elemre bontott gép (#shMini); koppintásra a panel (#shP). Az elemek hőmérséklete nem mentett: betöltéskor a kőzetéről indul. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('shield');
const K=W.SHELLDATA,EN=()=>!!(W.I18N&&I18N.lang!=='hu'),L=(hu,en)=>EN()?en:hu,$i=id=>document.getElementById(id);
const PART=[['Hátsó test','Rear hull'],['Középső test','Mid hull'],['Csukló','Joint'],['Első pajzs','Front shield'],['Fúrófej','Drill bit']],
 LAY=[['kopólemez','wear plate'],['hőszigetelés','insulation'],['nyomástartó héj','pressure hull'],['belső bélés','inner lining']],
 ORD=[4,3,2,1,0],DRAW_DT=1/20,TXT_DT=.25;
const C={},TG=new Float64Array(K.N);
const lvl=q=>q>=K.CRIT_Q?2:q>=K.WARN_Q?1:0;
const mpa=p=>{const v=p/UNIT.MPA;return v>=1000?(typeof nf==='function'?nf(v/1000,v<1e5?1:0):(v/1000).toFixed(1))+' GPa':Math.round(v)+' MPa'};
const SHD={T:new Float64Array(K.N).fill(NaN),Q:new Float64Array(K.N),open:false,pick:-1,at:-1,lim:80,hp:100,sq:0,_d:0,_t:0,_c:0,
 // szerkezeti terhelés: a kőzetnyomás a megmaradt teherbíráshoz mérve (0 = nincs, 1 = kimerült)
 load(){const c=SHD.env();SHD.sq=c?PHX.clamp(PHX.div(C.P*UNIT.GPA,SHD.cap()),0,9.99):0;return SHD.sq},
 cap(){return IMPL.capacity(H[S.u.h][2]*UNIT.GPA,S.hp/100,C.Tm/H[S.u.h][1])*(1-(W.CRH?CRH.dent():0))},
 env2(){SHD.env();const o=SHD._e;o.P=C.P*UNIT.GPA;o.cap=SHD.cap();o.tR=C.Tm/H[S.u.h][1];return o},_e:{P:0,cap:0,tR:0},
 env(){if(S.depth>0){calcInto(C.d?C:Object.assign(C,mkCalc()));return true}C.P=0;C.Tm=lerp(TT,0);return false},
 // elemhőmérsékletek (valós idő szerint)
 heat(dt){SHD.env();const h=H[S.u.h];let qb=0,qe=0;
  if(S.en&&W.ENG){const d=D[S.u.d],pm=d[1]*UNIT.MW*PHX.clamp(ENG.ld,0,1.3);qe=pm*(1/Math.max(.01,d[2])-1);/* fúráskor a hajtás munkája a kőzettörésnél hővé alakul */if(S.st!=='idle'&&S.mode==='drill')qb=pm}
  SHELL.target(TG,C.Tm,h[1],qb,qe);SHELL.relax(SHD.T,TG,dt);SHD.lim=h[1];SHD.hp=PHX.clamp(+S.hp||0,0,100);for(let i=0;i<K.N;i++)SHD.Q[i]=Math.max(0,SHD.T[i]/h[1])},
 reset(){SHD.T.fill(NaN)},
 // ---- felső sáv
 mini(){return'<canvas id="shMini" width="1" height="1" aria-hidden="true"></canvas>'},
 bind(el){el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',L('Pajzs állapota: koppints a hőkameráért','Shield status: tap for the thermal view'));
  el.addEventListener('click',e=>{e.stopPropagation();SHD.toggle()});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();SHD.toggle()}})},
 toggle(v){SHD.open=v==null?!SHD.open:!!v;SHD.pick=-1;try{if(W.FEEL)FEEL.hap(8)}catch(e){}if(SHD.open)SHD.show();else SHD.hide()},
 hide(){const p=$i('shP');if(p)p.remove();SHD.el=null},
 html(){return`<div class="shH"><b>${L('Pajzs, hőkamera','Shield, thermal view')}</b><button type="button" class="du-btn du-btn--secondary du-btn--icon du-btn--compact shX" aria-label="${L('Bezár','Close')}">{i:close}</button></div>`
  +`<div class="shCrt"><canvas id="shC"></canvas><div class="shSl"><canvas id="shS"></canvas><div class="shLy"><b id="shNm"></b>${LAY.map((q,i)=>`<span id="shL${i}"><i style="background:${W.SHFX?SHFX.lay(i):''}"></i><em>${L(q[0],q[1])}</em><b></b></span>`).join('')}</div></div></div>`
  +`<div class="shSt" id="shSt"><span>${L('Szerkezeti terhelés','Structural load')} <em id="shDn"></em></span><b></b><i><i></i></i></div>`
  +`<div class="shCap"><span>${L('hőterhelés / hőtűrés','heat load / heat limit')}</span></div>`
  +ORD.map(i=>`<button type="button" class="du-ctl shR" id="shR${i}" data-p="${i}"><span>${L(PART[i][0],PART[i][1])}</span><i><i></i></i><b></b></button>`).join('')},
 show(){if(!document.createElement||$i('shP'))return;const p=document.createElement('div');p.id='shP';p.setAttribute('role','dialog');p.innerHTML=SHD.html();document.body.appendChild(p);SHD.el=p;SHD.place();SHFX.open();
  p.addEventListener('click',e=>{e.stopPropagation();const q=e.target&&e.target.closest;if(!q)return;if(e.target.closest('.shX'))return SHD.toggle(false);const r=e.target.closest('[data-p]');
   if(r)return SHD.sel(+r.getAttribute('data-p'));if(e.target.id==='shC')SHD.sel(SHFX.hit(e.offsetX))});
  SHD._d=1;SHD._t=1},
 // a panel legfeljebb a mozgásgombokig ér le (kis kijelzőn görgethető): a gép nyitott panel mellett is irányítható
 place(){const p=SHD.el,r=document.querySelector('.hbRow');if(!p||CDK.wide()||!r||!r.getBoundingClientRect)return;const h=Math.floor(r.getBoundingClientRect().top-p.getBoundingClientRect().top-2);p.style.maxHeight=h>=240?h+'px':''},
 sel(i){SHD.pick=SHD.pick===i||i<0?-1:i;SHD._t=1;SHD._d=1},
 txt(){const w=CDK.set;for(let i=0;i<K.N;i++){const r=$i('shR'+i);if(!r)return;const q=SHD.Q[i];w(r,'c','du-ctl shR s'+lvl(q)+(SHD.at===i?' on':''),'className');w(r.lastChild,'t',Math.round(SHD.T[i])+' / '+SHD.lim+' °C');SHD.wd(r.children[1].firstChild,q)}
  const a=Math.max(0,SHD.at),n=$i('shNm');w(n,'n',L(PART[a][0],PART[a][1]));
  for(let i=0;i<4;i++){const r=$i('shL'+i),g=SHELL.ring(SHD.hp,i),t=SHELL.wall(SHD.T[a],Math.min(K.CABIN_C,SHD.T[a]),i);w(r,'c',g<=0?'gone':g<1?'hurt':'','className');w(r.lastChild,'t',Math.round(t)+' °C · '+Math.round(g*100)+'%')}
  const s=$i('shSt'),q=SHD.sq;w(s,'c','shSt s'+(q>=.8?2:q>=.5?1:0),'className');w(s.children[1],'t',mpa(C.P*UNIT.GPA)+' / '+mpa(SHD.cap()));SHD.wd(s.lastChild.firstChild,q);const dn=W.CRH?Math.round(CRH.dent()*100):0;w($i('shDn'),'t',dn?L('· horpadás '+dn+'%','· dents '+dn+'%'):'')},
 wd(e,q){const v=Math.round(PHX.clamp(q,0,1)*100)+'%';if(e._w!==v){e._w=v;e.style.width=v}},
 frame(dt){if(typeof S==='undefined'||!S.u)return;SHD._c+=dt;if(SHD._c>=TXT_DT||SHD.T[0]!==SHD.T[0]){SHD.heat(SHD._c);SHD.load();SHD._c=0;if(CDK.vis)SHFX.mini($i('shMini'),SHD)}
  if(!SHD.open)return;const p=$i('shP');if(!CDK.vis){if(p)SHD.hide();return}if(!p){SHD.show();return}
  SHD._d+=dt;SHD._t+=dt;if(SHD._d>=DRAW_DT){SHFX.draw($i('shC'),$i('shS'),SHD,Math.min(SHD._d,.2));SHD._d=0}if(SHD._t>=TXT_DT){SHD._t=0;SHD.txt()}}
};
W.SHD=SHD;
if(W.on)on('frame',dt=>{try{SHD.frame(dt||0)}catch(e){if(W.DBG)DBG.err='shield: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
