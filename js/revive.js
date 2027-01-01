/* js/revive.js – v8.67: a háttérből visszatérve azonnal friss kép (REV), érintésre várás nélkül. Az első képkockákat a takarékos és a nyugalmi mód sem hagyhatja ki;
   ha a böngésző nem kér képkockát, a játék maga rajzol; az eldobott vászon helyére új kerül. Az eredmény a hibajelentés naplójába kerül. Számok: data/revive.js. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('revive');
const D=W.REVD,d=W.document,now=()=>W.performance&&performance.now?performance.now():Date.now();if(!D)return;
const REV={t0:0,hid:0,away:0,left:0,raf:-1,own:0,lost:0,on:false,id:0,
 // a rajzoló minden képkockája előtt (js/mobfit.js MOB.due): kell-e mindenképp kép
 need(){if(!(REV.left>0))return false;REV.left--;return true},
 // elveszett-e a látható vászon tartalma
 dead(){const c=d.getElementById('cv');if(!c||!c.getContext)return false;try{const x=c.getContext('2d',{alpha:false});return !!(x&&x.isContextLost&&x.isContextLost())}catch(e){return false}},
 hide(){REV.hid=Date.now();REV.on=false;REV.left=0},
 show(){const t=now();REV.away=REV.hid?Date.now()-REV.hid:0;REV.hid=0;REV.t0=t;REV.raf=-1;REV.own=0;REV.lost=0;REV.left=D.FRAMES;REV.on=true;const id=++REV.id;
  if(W.MOB){MOB.poke();MOB.kick()}if(W.PAU)PAU.n=0;
  try{if(typeof tab!=='undefined'&&tab===0&&typeof view==='function'&&(REV.dead()?REV.lost=1:REV.away>=D.LONG_MS)){view(true);if(W.MOB)MOB.kick()}}catch(e){}
  if(W.requestAnimationFrame)W.requestAnimationFrame(()=>{if(id===REV.id&&REV.raf<0)REV.raf=now()-t});
  W.setTimeout(()=>REV.push(id),D.LATE_MS);W.setTimeout(()=>REV.log(id),D.LOG_MS)},
 // ha nem jön képkocka-kérés: saját rajz, amíg magához nem tér
 push(id){if(id!==REV.id||!REV.on||REV.raf>=0||d.hidden||now()-REV.t0>D.GIVE_MS)return;REV.own++;REV.left=Math.max(REV.left,1);try{if(typeof REV.paint==='function')REV.paint(now())}catch(e){}W.setTimeout(()=>REV.push(id),D.STEP_MS)},
 paint:null,// az index.html adja: egy képkocka, új kérés nélkül
 log(id){if(id!==REV.id||!REV.on)return;REV.on=false;if(!W.DLOG||!DLOG.note)return;const g=W.GFX?GFX.state:'-',r=REV.raf<0?'nincs / none':Math.round(REV.raf)+' ms';
  DLOG.note('visszatérés / resume: '+Math.round(REV.away/1e3)+' s, első képkocka / first frame: '+r+', saját rajz / own: '+REV.own+', vászon elveszett / canvas lost: '+REV.lost+', gfx: '+g+', lap / tab: '+(typeof tab!=='undefined'?tab:'-'))}
};
W.REV=REV;
if(d&&d.addEventListener){let vis=true;const f=()=>{const v=!d.hidden;if(v===vis)return;vis=v;try{v?REV.show():REV.hide()}catch(e){}};d.addEventListener('visibilitychange',f);
 if(W.addEventListener)W.addEventListener('pageshow',e=>{if(e&&e.persisted){REV.hid=REV.hid||0;vis=true;try{REV.show()}catch(x){}}})}
})(typeof window!=='undefined'?window:globalThis);
