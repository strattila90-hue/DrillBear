/* DrillBear™ – az átvezetők hangsávja (SCNOTES, v7.85): a kisfilm hangszereivel (audio/filminst.js), ugyanazzal a sorral: [idő mp, 0 zene | 1 zörej, hangszer, hang, hossz, erő, egyéb].
   Lejátszója az audio/filmscore.js. A főmotívum (D–A–G–F–E) zenélődobozon Max és Lina emlékeihez, a szívverés (hrt) és a mély hang (mon) Gro'Morhoz tartozik. */
(function(W){
'use strict';
const pen=()=>{const E=[];return{E,m:(t,k,n,d,v,x)=>{E.push([t,0,k,n||0,d||0,v,x||0])},s:(t,k,n,d,v,x)=>{E.push([t,1,k,n||0,d||0,v,x||0])}}};
const ch=(p,t,k,N,d,v,x)=>{for(const n of N)p.m(t,k,n,d,v,x)},rp=(p,t,st,k,N,v)=>{for(let i=0;i<N.length;i++)p.m(t+i*st,k,N[i],st*.95,v)};
const MOT=[[0,0,1],[1,7,1.5],[2.5,5,.5],[3,3,.5],[3.5,2,1]],mel=(p,t,k,o,v,q)=>{for(const a of MOT)p.m(t+a[0]*q,k,o+a[1],a[2]*q*.95,v)};
const S={
 // hajnal a fülkében; záródik a páncél, elhal a rádió, indul a fúró
 go(p){ch(p,0,'str',[50,57,62,65],3.8,.42,1.2);ch(p,4,'str',[46,53,58,65],3.4,.42,.8);mel(p,.6,'flt',74,.6,.7);rp(p,4.2,.4,'hrp',[62,65,69,74,77],.4);p.s(0,'hum',0,8.4,.5);p.s(1,'wnd',900,5.4,.3);
  p.s(6.8,'stm',1500,.8,.5);p.s(7,'scr',15,1.5,.8);p.s(8.55,'anv',.45,0,.8);p.s(8.55,'thd',0,1.6,.5);p.s(8.3,'wnd',1700,.4,.4);p.s(8.75,'clk',1800,0,.6);p.s(9,'drl',34,3,.6,48);p.s(9,'rum',90,3,.35);ch(p,8.6,'str',[38,45,50],3.2,.5,.5);p.m(8.6,'tmp',38,0,.7)},
 // két gyerek a homokozóban, aztán fáklyafény a barlangban
 pit(p){ch(p,0,'str',[53,57,60,65],3.9,.3,1);ch(p,4,'str',[50,58,62,65],4,.3,.8);mel(p,.4,'box',74,.8,.8);mel(p,4.4,'box',77,.7,.72);rp(p,2,.4,'hrp',[65,69,72,77],.35);for(const t of[.5,2.3,3.9,6.1])p.s(t,'brd',2900+t*120,0,.6);p.s(1.5,'tkl',7,.9,.25);p.s(5,'tkl',7,.9,.25);
  ch(p,8.2,'str',[38,45,53,57],3.4,.45,.6);p.m(8.2,'cym',1.1,0,.25);mel(p,8.7,'flt',74,.55,.6);p.s(8.2,'wnd',320,3.4,.6);for(const t of[8.9,10,11.1])p.s(t,'drp',1300+t*30,0,.6);p.s(8.4,'crk',5,3,.12)},
 // éjszakai csarnok: valaki figyel
 hang(p){ch(p,0,'str',[38,45,50,53],4.6,.42,1.4);ch(p,4.6,'str',[37,46,50,52],4.2,.46,.8);ch(p,8.8,'str',[38,45,50,57],3.6,.46,.6);p.s(0,'hum',0,12,.42);for(const t of[1.6,3.2])p.s(t,'anv',.7,0,.22);p.m(4.6,'tmp',37,0,.5);p.m(6.6,'tmp',37,0,.35);rp(p,5,.4,'stc',[61,62,61,58,57],.4);p.m(8.8,'brs',50,2.6,.3,.5);p.s(4.7,'wnd',240,3.6,.5);mel(p,9.2,'flt',62,.5,.6)},
 // riadó, kanyar a magma előtt; aztán kohófény, épül a gép
 bend(p){for(let i=0;i<5;i++)p.s(.2+i*.8,'sig',i&1?74:81,0,.9);p.s(0,'rum',120,7.6,.8);p.s(0,'drl',44,7.4,.7,30);ch(p,0,'str',[38,41,45,50],3.8,.5,.2);ch(p,3.9,'str',[36,43,48,51],3.8,.55,.2);for(let i=0;i<9;i++)p.m(i*.8,'tko',i%2?96:78,0,.55);rp(p,.1,.2,'stc',[50,50,53,50,57,50,53,50,50,50,53,50,58,50,57,53,50,50,53,50,57,50,53,50],.35);
  p.s(3.9,'scr',16,1.4,.9);p.s(4.4,'stm',1500,1.2,.6);p.s(4.2,'crk',12,2.6,.7);p.s(6.8,'whs',1800,1.1,.6);
  p.m(8,'brm',38,1.4,.45);p.s(8,'thd',0,2,.5);for(const t of[8.8,9.6,10.4,11.2,12,12.8])p.s(t,'anv',.8+.1*(t%.3),0,.5);p.s(9.1,'arc',0,.5,.5);p.s(10.9,'arc',0,.7,.5);p.s(8,'rum',80,7.4,.35);ch(p,8.2,'str',[50,57,62,65],3.7,.45,.4);ch(p,12,'str',[50,57,62,66],3.6,.5,.4);ch(p,12.2,'brs',[50,57,62],1.6,.5);p.m(13.8,'brs',66,1.6,.5);p.s(13.4,'stm',1400,1,.4)},
 // szonár a csendben; valami megmozdul, és kinyitja a szemét
 scope(p){for(let i=0;i<8;i++)p.s(.3+i*1.9,'son',i<4?81:79,0,.7-.03*i);p.s(0,'hum',0,9,.35);ch(p,0,'str',[38,45,50],4.6,.34,1.6);ch(p,4.6,'str',[37,44,50],4.4,.42,1);for(const t of[1.5,5])p.s(t,'hrt',0,0,.4);p.s(6.8,'rum',70,3,.45);p.m(7.6,'ris',38,1.5,.35);p.s(9.1,'hrt',0,0,1);p.s(9.2,'mon',58,2.6,.6);p.m(9.1,'brm',26,1.4,.3);ch(p,9.1,'str',[38,45,49,50],6,.46,.8);ch(p,9.8,'chr',[50,57],5,.42);p.s(11,'hrt',0,0,.8);p.s(12.9,'hrt',0,0,.7);p.s(14.8,'hrt',0,0,.55)},
 // a találkozás: lassú szív, kórus, béke
 meet(p){for(let i=0;i<7;i++)p.s(.3+i*2,'hrt',0,0,.8-.04*i);p.s(.2,'mon',52,4,.45);p.s(7.8,'mon',56,3.4,.4);ch(p,0,'str',[38,50,57,60],4.6,.4,1.6);ch(p,4.6,'str',[34,46,53,62],4.4,.44,1.2);ch(p,9,'str',[36,48,55,64],4.6,.44,1.2);ch(p,1,'chr',[57,62],3.6,.4);ch(p,4.6,'chr',[58,62,65],4.2,.5);ch(p,9,'chr',[60,64,67],4.4,.46);mel(p,9.4,'flt',72,.5,.8);p.s(0,'wnd',220,13,.35)},
 // a kristály fénye; a járat megindul, irány előre
 gift(p){mel(p,.8,'box',74,.8,.8);rp(p,.6,.3,'hrp',[62,66,69,74,78,81,86,81,78,74],.45);p.s(.8,'tkl',9,1.8,.25);ch(p,0,'str',[50,57,62,66],4.4,.42,1);ch(p,4.4,'str',[43,55,59,62],4,.44,.8);ch(p,4.6,'chr',[62,66,69],3.6,.42);
  p.s(8.2,'rum',110,3.6,1);p.s(8.4,'crk',14,2.8,1);p.s(8.4,'thd',0,2.2,.8);p.s(9.8,'tkl',16,1.8,.7);p.m(8.3,'tmp',38,0,.9);ch(p,8.3,'str',[38,41,45,50],3.2,.5,.15);for(let i=0;i<5;i++)p.m(8.3+i*.7,'tko',84,0,.6);
  p.s(11.4,'drl',36,4.2,.7,56);ch(p,11.8,'brs',[50,57,62],1.8,.6);p.m(13.6,'brs',69,2,.6);ch(p,11.8,'str',[38,50,57,62,66],3.9,.55,.3);p.m(11.8,'cym',1,0,.4)},
 // súlytalanság: elhal a gép, lebeg minden
 zero(p){p.s(0,'drl',34,1.2,.4,16);p.s(1.4,'hrt',0,0,.4);[[50,57,62,66],[43,55,59,66],[45,52,57,61],[38,50,57,66]].forEach((N,i)=>{ch(p,i*2.9,'str',N,2.8,.4,1);ch(p,i*2.9+.2,'chr',N.slice(1),2.6,.36)});rp(p,.8,.4,'hrp',[74,78,81,86,79,83,86,91,81,85,88,93,86,90,93],.38);mel(p,1.4,'flt',74,.55,1);for(const[t,n]of[[2.2,98],[5.6,102],[8.4,105]])p.m(t,'box',n,0,.35);p.s(3.2,'clk',3000,0,.18);p.s(7.1,'clk',3300,0,.15)}
};
const C={};
W.SCNOTES={list(id){if(C[id])return C[id];const p=pen();if(S[id])S[id](p);p.E.sort((a,b)=>a[0]-b[0]);return C[id]=p.E}};if(typeof module!=='undefined')module.exports=W.SCNOTES;
})(typeof window!=='undefined'?window:globalThis);
