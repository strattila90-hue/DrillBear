/* DrillBear – takarékos képfrissítés szabálya (v8.46): tiszta számítás, számok: data/saver.js.
   SAVC.fps(away, work, hot, D) -> képkocka-korlát (kép/mp), 0 = nincs korlát. away: ennyi másodperce nem ért hozzá senki. */
(function(W){'use strict';
W.SAVC={fps(away,work,hot,D){const t=(Number.isFinite(away)&&away>0?away:0)*(hot?D.HOT_K:1),L=work?D.WORK:D.IDLE;let f=0;for(let i=0;i<L.length;i++)if(t>=L[i][0])f=L[i][1];return f}};
})(typeof window!=='undefined'?window:globalThis);
