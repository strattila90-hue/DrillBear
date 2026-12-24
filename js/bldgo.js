/* DrillBear – nagy fejlesztés gomb a játéktér alján: akkor jelenik meg, ha a gép a felszínen egy épület előtt áll, és ott most van teendő (SRF.todo).
   Koppintásra az épület kártyája nyílik. Adatok: BGODATA (data/scicenter.js); kinézet: ui/screens/hud.css (#bldGo). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bldgo');
const D=W.BGODATA,ID=['ws','fu','tr','lab','lift'],L=(hu,en)=>W.I18N&&I18N.lang!=='hu'?en:hu;
const BGO={el:null,id:null,k:'',t:0,
 // melyik épület előtt áll a gép; nx: az orr helye, f: merre néz (+1 / −1); todo(id): van-e teendő
 near(nx,f,todo){const m=nx-(f<0?-1:1)*D.MID;let b=null,bd=D.REACH;if(!Number.isFinite(m))return null;for(let i=0;i<ID.length;i++){const d=Math.abs(m-D.X[ID[i]]);if(d<=bd&&todo(ID[i])){bd=d;b=ID[i]}}return b},
 want(){try{if(typeof S==='undefined'||S.st!=='idle'||!(S.depth<D.DEPTH)||W.CIN&&CIN.on||W.RIG&&RIG.isOpen||document.getElementById('mm'))return null;const c=document.getElementById('srfCard');if(c&&c.style.display==='block')return null;return BGO.near(S.x,typeof faceT!=='undefined'?faceT:1,SRF.todo)}catch(e){return null}},
 tap(){if(BGO.id&&W.SRF)SRF.showCard(BGO.id);BGO.ui()},
 ui(){const st=document.getElementById('stage');if(!st)return;const id=BGO.want();let b=document.getElementById('bldGo');if(!b){if(!id)return;b=document.createElement('button');b.id='bldGo';b.type='button';b.className='du-btn';b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();BGO.tap()});st.appendChild(b);BGO.k=''}
  BGO.id=id;const on=id?'flex':'none';if(b.style.display!==on)b.style.display=on;if(!id)return;const lf=id==='lift',l=lf?LIFT.n():SRF.lv(id),c=SRF.price(id),lab=id==='lab',k=id+l+':'+c+(W.I18N?I18N.lang:'');if(k===BGO.k)return;BGO.k=k;
  b.innerHTML=`<i class="bgI">{i:arrU}</i><span class="bgT"><b>${SRF.INFO[id].n}</b><span class="bgS"><em>${lab&&(l<1||SRF.cost(id)!==c)?L('Beszerzés','Buy'):L('Fejlesztés','Upgrade')}${lf?' '+DPT.fmt(LIFTC.depth(l+1)):lab&&SRF.cost(id)!==c?'':' '+(l+1)+'/3'}</em><strong>${ft(c)}</strong></span></span>`},
 frame(dt){BGO.t+=dt>0?dt:0;if(BGO.t<D.PER_S)return;BGO.t=0;if(typeof document!=='undefined'&&document.getElementById&&document.createElement)BGO.ui()}
};
W.BGO=BGO;
if(W.on)on('frame',dt=>{try{BGO.frame(dt)}catch(e){if(W.DBG)DBG.err='bldgo: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
