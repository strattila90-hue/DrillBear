/* data/sg3.js – SG-3: az önállóan olajat kereső fúrótorony (js/rig.js, core/game/sg3.js, render/sg3.js). SI; pénz Ft. */
(function(W){
'use strict';
const F=Object.freeze;
W.SG3DATA=F({
 X:56,                      // a torony helye a bázison, m
 PIPE_M:12,PIPE_FT:9000,    // egy fúrószár hossza és ára
 PIPE_MAX:1400,             // a mentésben tárolt lenti szárak felső határa (régi, mélyebb kutak miatt)
 PACK:F([10,50,100]),       // egyszerre vehető csomagok, db
 ROP_MS:1,                  // fúrási sebesség valós időben, m/s
 OIL_MIN:1200,OIL_MAX:2600, // az olaj mélysége mentésenként e két érték között, m
 LOG_FT:5e6,                // szivattyú, tartály és teherautók
 HOUR_FT:250000,CAP_H:24,   // bevétel valós óránként; kikapcsolt játéknál legfeljebb ennyi óra gyűlik
 PAY_S:60,                  // ilyen sűrűn kerül a pénz a számlára, valós másodperc
 NAMES:F(['БУ-75','БУ-2500','БУ-5000','Уралмаш-4Э','Уралмаш-15000']), // a régi mentések toronyszintje: csak a rajz magassága
 TX:F({FIND:['{i:oil} Az SG-3 olajat talált! Építs rá logisztikát.','{i:oil} The SG-3 struck oil! Build logistics on it.'],
  OUT:['{i:pylon} Az SG-3 megállt: elfogyott a fúrószár.','{i:pylon} The SG-3 stopped: it has run out of drill pipe.'],
  LOG:['{i:oil} Megérkezett a logisztika: az olaj mostantól óránként fizet.','{i:oil} Logistics has arrived: the oil now pays every hour.'],
  POOR:['Nincs elég pénz.','Not enough money.']}),
 // ---- rajz, m (render/sg3.js) ----
 R:F({HOLE_W:1.3,PIPE_W:.56,JOINT_W:.9,JOINT_H:.9,BIT_H:1.7,BIT_W:1.35,POOL:F([15,4.6]),
  GUSH_H:19,GUSH_N:46,GUSH_S:3.1,GUSH_V:4.6,
  PUMP_X:65.4,PUMP_S:3.4,TANK_X:69.8,
  ROAD_X:67,FAR_X:150,FADE_M:16,TRUCKS:2,LOOP_S:46,LOAD_S:9})
});
})(typeof window!=='undefined'?window:globalThis);
