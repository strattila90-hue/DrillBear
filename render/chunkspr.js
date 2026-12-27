/* render/chunkspr.js – a repülő kőtörmelék (chunk, index.html) előre sütött képei (v7.79). Fúrás közben képkockánként 100–150 darab repül, darabonként
   egy kitöltés és két körvonal helyett egyetlen másolás. Alak: SH változat a darab sorszámából; szín: egy sor a képlapon. A réteg színe a mélységgel folyamatosan
   változik: a közeli színek (QS lépcső csatornánként) közös sort kapnak, így fúrás közben nem sül újra a lap. */
(function(W){
'use strict';
const SH=8,ROWS=48,CELL=32,R=11,QS=20,NAMES=600,   // változatok, színsorok, cella és a z = 1-nek megfelelő sugár, képpont
 Z=4,OUT_W=.8,OUT='rgba(0,0,0,.5)',HI='rgba(255,255,255,.22)';// a körvonal vastagsága Z sugarú darabon OUT_W (mint a chunk() rajzán)
let cv=null,g=null,n=0,baked=0;const row=new Map(),qrow=new Map();
// '#rrggbb', '#rgb' vagy 'rgb(r,g,b)' -> lépcsőzött szín; ismeretlen alak: maga a szöveg
function quant(col){let r,g2,b;if(col[0]==='#'){const v=parseInt(col.slice(1),16);if(col.length===4){r=(v>>8)*17;g2=(v>>4&15)*17;b=(v&15)*17}else{r=v>>16&255;g2=v>>8&255;b=v&255}}else{const m=/^rgba?\((\d+)[^\d]+(\d+)[^\d]+(\d+)/.exec(col);if(!m)return col;r=+m[1];g2=+m[2];b=+m[3]}
 const q=v=>Math.min(255,Math.round(v/QS)*QS);return Number.isFinite(r+g2+b)?`rgb(${q(r)},${q(g2)},${q(b)})`:col}
function find(col){if(row.size>NAMES)row.clear();const k=quant(String(col));let j=qrow.get(k);if(j===undefined)j=bake(k);if(j>=0)row.set(col,j);return j}
function bake(col){if(!cv){if(typeof document==='undefined'||!document.createElement)return-1;cv=document.createElement('canvas');cv.width=SH*CELL;cv.height=ROWS*CELL;g=cv.getContext&&cv.getContext('2d');if(!g||!g.setTransform)return-1}
 if(n>=ROWS){n=0;row.clear();qrow.clear();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)}
 const j=n++;qrow.set(col,j);baked++;for(let s=0;s<SH;s++){g.setTransform(1,0,0,1,(s+.5)*CELL,(j+.5)*CELL);const m=5+Math.floor(rg(s,3)*2),P=[];for(let i=0;i<m;i++){const a=(i+rg(s,i+4)*.6)/m*6.283,r=R*(.6+rg(s,i+9)*.7);P.push(Math.cos(a)*r,Math.sin(a)*r)}
  g.beginPath();g.moveTo(P[0],P[1]);for(let i=1;i<m;i++)g.lineTo(P[i*2],P[i*2+1]);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=OUT_W*R/Z;g.strokeStyle=OUT;g.stroke();g.strokeStyle=HI;g.beginPath();g.moveTo(P[0],P[1]);g.lineTo(P[2],P[3]);g.lineTo(P[4],P[5]);g.stroke()}
 g.setTransform(1,0,0,1,0,0);return j}
const CHSP={
 // true = kirajzolta; false = a hívó rajzolja a régi úton
 draw(x,px,py,z,sd,col,rot){if(!(z>0)||!Number.isFinite(px+py+z+rot))return false;let j=row.get(col);if(j===undefined)j=find(col);if(j<0)return false;
  const s=(((sd|0)%SH)+SH)%SH,k=z/R,c=Math.cos(rot)*k,q=Math.sin(rot)*k,h=CELL/2;
  x.save();x.transform(c,q*.8,-q,c*.8,px,py);x.drawImage(cv,s*CELL,j*CELL,CELL,CELL,-h,-h,CELL,CELL);x.restore();return true},
 st(){return{rows:n,cv,baked}}
};
W.CHSP=CHSP;
})(typeof window!=='undefined'?window:globalThis);
