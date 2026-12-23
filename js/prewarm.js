/* DrillBear – a játéktér előmelegítése a menü mögött: betöltés után, amint a grafikus motor készen áll, két játék-képkocka kirajzolódik a takarásban.
   Így a textúrák feltöltése és a sütések nem az első FOLYTATÁS pillanatában akasztják meg a képet. Egyszer fut; játékállást nem módosít. */
(function(W){'use strict';
const FRAMES=2,MAX_MS=6000;// ennyi képkocka; ennél tovább nem vár a grafikus motorra
const PREW={n:0,t0:0,done:false,
 ready(ts){const G=W.GFX;if(!G||G.want!=='pixi')return true;return G.state==='run'||G.state==='fail'||ts-PREW.t0>MAX_MS},
 tick(ts,draw){if(PREW.done)return false;if(!PREW.t0)PREW.t0=ts;if(W.MMD&&MMD.mode||W.document&&document.hidden||!PREW.ready(ts))return false;if(W.document&&document.fonts&&document.fonts.status!=='loaded'&&ts-PREW.t0<MAX_MS)return false;
  PREW.n++;if(PREW.n>=FRAMES)PREW.done=true;try{draw(ts)}finally{if(W.Gov)Gov.wf=0/* a minőség-szabályozó ebből nem tanul */}return true}
};
W.PREW=PREW;
})(typeof window!=='undefined'?window:globalThis);
