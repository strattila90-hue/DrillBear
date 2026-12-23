/* DrillUp v7.31 – csapolás az öntödében, Pixi-réteg (tulajdonos): szikrák, füst és az izzó fém fényei előre létrehozott sprite-készletből.
   build(P,S): egyszer, a depó-színpad felépítésekor (js/gfxdepot.js): TAPDATA.SPARKS szikra, SMOKE füstfolt, LIGHTS fényfolt (ADD keverés,
               a fényfolt-kép egyszer készül a js/hd2dtap.js vásznából). frame(s,ox,oy,Q): képkockánként csak helyzet, méret, átlátszóság –
               nem foglal. A pályák ugyanazok, mint a C2D-tartalékban (TAP.spark / TAP.smoke), a mozdulatlan rész és a fém a js/hd2dtap.js-ben. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('gfxtap');
const PT=new Float32Array(5);
const hex=s=>parseInt(String(s).slice(1),16)||0;
const GT={sp:[],sm:[],li:[],c:null,built:false,
 build(P,S){const D=W.TAPDATA,H=W.HTAP;GT.built=false;GT.sp.length=0;GT.sm.length=0;GT.li.length=0;if(!P||!S||!D||!H)return false;
  const c=GT.c=new P.Container();S.addChild(c);const lc=H.lightCanvas(),lt=lc?P.Texture.from(lc):P.Texture.WHITE,ADD=P.BLEND_MODES?P.BLEND_MODES.ADD:1;
  for(let i=0;i<D.LIGHTS;i++){const q=new P.Sprite(lt);q.anchor.set(.5,.5);q.blendMode=ADD;q.visible=false;c.addChild(q);GT.li.push(q)}
  for(let i=0;i<D.SMOKE;i++){const q=new P.Sprite(lt);q.anchor.set(.5,.5);q.tint=hex(D.SMOKE_C);q.visible=false;c.addChild(q);GT.sm.push(q)}
  for(let i=0;i<D.SPARKS;i++){const q=new P.Sprite(P.Texture.WHITE);q.anchor.set(.5,.5);q.tint=hex(D.SPARK_C[i%3]);q.blendMode=ADD;q.visible=false;c.addChild(q);GT.sp.push(q)}
  GT.built=true;return true},
 frame(s,ox,oy,Q){const D=W.TAPDATA,T=W.TAP,H=W.HTAP;if(!GT.built||!D||!T||!H||!H.geo(Q.ls))return;const G=H.G,tt=Q.tt;T.at(tt);const fl=T.flow,q=W.Gov&&Gov.q===0?D.LOW_Q_K:1,
   dk=Math.max(0,Math.min(1,+Q.dk||0)),la=D.LIGHT_A[0]*(1-dk),ai=T.active(G.n),glow=T.p<2?Math.max(fl,.25*T.open):T.p===2?Math.max(fl,.3):.3*(1-T.k),fr=H.front();
  for(let i=0;i<GT.li.length;i++){const sp=GT.li[i],r=D.LIGHT_R[i],y=i===0?G.hy:i===1?G.yS+fr*.5:ai>=0?G.yE-D.LADLE_END-ai*D.LADLE_STEP:G.yE-D.LADLE_END,x=i===2?D.LADLE_X:G.fx,
    a=la*(i===1?glow:i===0?Math.max(fl,T.open*.5):glow*(ai>=0?1:.5));if(a<=.01){sp.visible=false;continue}sp.visible=true;sp.alpha=Math.min(1,a);
   sp.position.set(ox+(x-y)*s,oy+(x+y)*s*.5-.3*s);sp.width=r*s*2;sp.height=r*s*1.2}
  const ns=(GT.sp.length*q)|0;for(let i=0;i<GT.sp.length;i++){const sp=GT.sp[i];if(i>=ns){sp.visible=false;continue}const lad=i%3===2&&ai>=0,x0=lad?D.LADLE_X:G.fx,y0=lad?G.yE-D.LADLE_END-ai*D.LADLE_STEP:G.hy,z0=lad?.25+D.LADLE_H:G.hz;
   T.spark(i,tt,x0,y0,z0,PT);if(PT[3]<=0){sp.visible=false;continue}sp.visible=true;sp.alpha=PT[3];const r=Math.max(1,s*.09);sp.width=sp.height=r;sp.position.set(ox+(PT[0]-PT[1])*s,oy+(PT[0]+PT[1])*s*.5-PT[2]*s)}
  const str=Math.max(fl,T.p===2?.6:T.p===3?.35*(1-T.k):0),nm=(GT.sm.length*q)|0;for(let i=0;i<GT.sm.length;i++){const sp=GT.sm[i];if(i>=nm||str<=.02){sp.visible=false;continue}const k=i%2,x0=k?D.LADLE_X:G.fx,y0=k?G.yE-D.LADLE_END-Math.max(0,ai)*D.LADLE_STEP:G.hy;
   T.smoke(i,tt,x0,y0,k?1.5:G.hz+.5,PT);sp.visible=true;sp.alpha=Math.min(1,.5*PT[3]*str);const r=PT[4]*s*2;sp.width=sp.height=r;sp.position.set(ox+(PT[0]-PT[1])*s,oy+(PT[0]+PT[1])*s*.5-PT[2]*s)}}
};
W.GTAP=GT;
})(typeof window!=='undefined'?window:globalThis);
