/* DrillUp – a mentéshelyek adatai (működés: js/slots.js). A futó játék mindig a KEY kulcsban van, a félretettek a PARK / SBX kulcsban. */
(function(W){'use strict';
W.SLOTDATA=Object.freeze({
 N:3,                       // rendes játékhelyek száma (a Sandbox ezen felül van)
 KEY:'drillup1',            // a futó játék (js/base.js Save.KEY)
 PARK:'drillup1_s',         // félretett rendes játék: PARK + hely száma
 SBX:'drillup1_sbx',        // félretett Sandbox-világ
 MAIN:'drillup1_main',      // v7.32 előtt: Sandbox alatt félretett rendes játék
 BAK:Object.freeze(['drillup1_bak','drillup1_bak2']),
 IDX:'drillup1_slots',      // jegyzék a kártyákhoz: {act, last, s:{hely:{n, mx, cash, lv, at}}}
 NAME_MAX:18                // a mentés nevének hossza
})})(typeof window!=='undefined'?window:globalThis);
