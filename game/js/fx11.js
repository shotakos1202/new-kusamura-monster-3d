// fx11.js：演出をリアルにする仕上げと、技以外のバトルの出来事（状態異常・能力変化・急所・外れ・回復など）の演出
// ・粒の見た目：煙はもやもやした形に、光は芯がしまった形に。速く飛ぶ火花は動きの向きに伸びる（流れて見える）
// ・当たったとき：地面に衝撃の輪・土ぼこり・タイプごとの跡（こげ・水たまり・霜・ひび など）が少し残る

/* ---------- 粒の形（テクスチャ） ---------- */
(function(){
  const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;};
  // 値の ゆらぎ（同じ形が並ばないように、決まった乱数で作る）
  let sd=7;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  // 光：芯は白く小さく、まわりはなめらかに消える
  TX.glow=cv(128,(g,n)=>{const h=n/2,gr=g.createRadialGradient(h,h,0,h,h,h);[[0,1],[0.08,0.98],[0.2,0.78],[0.38,0.4],[0.6,0.14],[0.8,0.04],[1,0]].forEach(([o,a])=>gr.addColorStop(o,'rgba(255,255,255,'+a+')'));g.fillStyle=gr;g.fillRect(0,0,n,n);});
  // 煙・もや：小さな丸をたくさん重ねた、ふちがもやもやした形
  TX.soft=cv(128,(g,n)=>{const h=n/2;for(let i=0;i<70;i++){const a=r()*6.28,d=Math.pow(r(),0.8)*h*0.52,x=h+Math.cos(a)*d,y=h+Math.sin(a)*d,rr=h*(0.18+r()*0.3),gr=g.createRadialGradient(x,y,0,x,y,rr);const al=0.07+r()*0.07;gr.addColorStop(0,'rgba(255,255,255,'+al+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);}
    const m=g.createRadialGradient(h,h,h*0.35,h,h,h);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=m;g.fillRect(0,0,n,n);});
  // 火花の筋（上下に長い）
  TX.spark=cv(64,(g,n)=>{const h=n/2,gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.3,'rgba(255,255,255,0.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.save();g.translate(h,h);g.scale(0.28,1);g.translate(-h,-h);g.fillRect(0,0,n,n);g.restore();});
  // 光のきらめき（十字の光芒）
  TX.flare=cv(128,(g,n)=>{const h=n/2;const gr=g.createRadialGradient(h,h,0,h,h,h*0.5);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);
    for(const [w,hh,a] of [[n,3,0.9],[3,n,0.9],[n*0.7,1.5,0.5]]){const l=g.createLinearGradient(h-w/2,0,h+w/2,0);g.save();g.translate(h,h);if(a===0.5)g.rotate(0.785);const lg=g.createRadialGradient(0,0,0,0,0,Math.max(w,hh)/2);lg.addColorStop(0,'rgba(255,255,255,'+a+')');lg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lg;g.fillRect(-w/2,-hh/2,w,hh);g.restore();}});
})();

/* ---------- 粒の動き ---------- */
const _sp0=sp;
sp=function(o){const s=_sp0(o);const p=B.parts[B.parts.length-1];if(!p||p.o!==s)return s;const tex=o.tex||'glow',spd=o.vel?o.vel.length():0;
  // 煙ともや：向きをばらばらにして、ゆっくり回す。色の付いていない煙は、あとで少し灰色にくすむ
  if(tex==='soft'){s.material.rotation=Math.random()*6.28;if(!p.rs)p.rs=(Math.random()-0.5)*1.2;if(o.add===false&&o.c1==null)p.c1=p.c0.clone().lerp(new THREE.Color(0.18,0.18,0.2),0.35);}
  else if(tex==='star'){s.material.rotation=Math.random()*6.28;}
  // 速くて小さい光の粒：動く向きに伸ばす（火花・しぶき）
  if(tex==='glow'&&spd>2.2&&(o.s0==null||o.s0<=0.4)&&!o.round){p.st=1;s.material.map=TX.spark;}
  // 大きさに少しばらつき
  if(p.s0!=null&&!o.exact){const j=0.88+Math.random()*0.24;p.s0*=j;p.s1*=j;}
  return s;};
// 火花の向きと伸び：main.js の粒の更新から毎フレーム呼ばれる
const _fxA=new THREE.Vector3(),_fxB=new THREE.Vector3();
function fxStreak(p){const o=p.o,v=p.v,sp2=v.length();if(sp2<0.3){o.material.rotation=0;return;}_fxA.copy(o.position).project(bcam);_fxB.copy(o.position).addScaledVector(v,0.04).project(bcam);
  const asp=bcam.aspect||1,dx=(_fxB.x-_fxA.x)*asp,dy=_fxB.y-_fxA.y;o.material.rotation=Math.atan2(dy,dx)-Math.PI/2;const s=o.scale.x;o.scale.set(s*0.75,s*(1+Math.min(3.2,sp2*0.32)),1);}

/* ---------- 当たったときの仕上げ ---------- */
// 地面にしばらく残る跡（こげ・水たまり・霜など）
function fxDecal(pos,col,r,life,op,add){const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshBasicMaterial({map:TX.soft,color:col,transparent:true,opacity:0,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6.28;m.position.copy(pos);m.position.y=pos.y+0.03+Math.random()*0.01;battleScene.add(m);
  tween(life,k=>{m.material.opacity=op*(k<0.08?k/0.08:Math.pow(1-(k-0.08)/0.92,1.5));}).then(()=>{battleScene.remove(m);m.geometry.dispose();m.material.dispose();});return m;}
function fxGroundY(m){return m&&m.position?m.position.y:0;}
// 地面に広がる衝撃の輪と土ぼこり
function fxShock(pos,col,pow){const y=pos.y;const g=new THREE.Mesh(new THREE.RingGeometry(0.55,0.7,40),fxBasic({color:col,transparent:true,opacity:0.7,blending:FX_ADD,depthWrite:false,side:THREE.DoubleSide}));g.rotation.x=-Math.PI/2;g.position.set(pos.x,y+0.04,pos.z);battleScene.add(g);
  tween(0.45,k=>{g.scale.setScalar(0.6+ezo(k)*2.4*pow);g.material.opacity=0.7*(1-k);}).then(()=>{battleScene.remove(g);g.geometry.dispose();g.material.dispose();});
  const n=Math.round(6+5*pow);for(let i=0;i<n;i++){const a=i/n*6.28+Math.random()*0.4;sp({tex:'soft',color:0xb8ab98,add:false,pos:V(pos.x+Math.cos(a)*0.35,y+0.1,pos.z+Math.sin(a)*0.35),vel:V(Math.cos(a)*rnd(1.2,2.4)*pow,rnd(0.2,0.7),Math.sin(a)*rnd(1.2,2.4)*pow),life:rnd(0.7,1.1),s0:0.35,s1:1.1,op:0.42,drag:2.5});}}
// タイプごとの跡と、ちょっとした余韻
const FX_RES={
  fire:(p,g)=>{fxDecal(g,0x1a1008,0.75,2.6,0.6);for(let i=0;i<8;i++)sp({tex:'glow',color:0xff9a40,c1:0xff2000,pos:g.clone().add(V(rnd(-0.5,0.5),0.08,rnd(-0.5,0.5))),vel:V(rnd(-0.2,0.2),rnd(0.4,1.2),rnd(-0.2,0.2)),life:rnd(0.6,1.2),s0:0.08,s1:0.02,round:1});for(let i=0;i<4;i++)sp({tex:'soft',color:0x3a3430,add:false,pos:p.clone(),vel:V(rnd(-0.3,0.3),rnd(0.8,1.4),rnd(-0.3,0.3)),life:1.3,s0:0.3,s1:1.2,op:0.35});},
  water:(p,g)=>{fxDecal(g,0x1a3a5a,0.85,2.8,0.45);for(let i=0;i<14;i++)sp({tex:'glow',color:0xbfe6ff,pos:p.clone(),vel:V(rnd(-2.5,2.5),rnd(1,3.5),rnd(-2.5,2.5)),life:rnd(0.5,0.8),s0:0.07,s1:0.04,g:-9});},
  ice:(p,g)=>{fxDecal(g,0xe8f8ff,0.8,3,0.55);for(let i=0;i<8;i++)sp({tex:'star',color:0xffffff,pos:g.clone().add(V(rnd(-0.6,0.6),rnd(0.05,0.5),rnd(-0.6,0.6))),life:rnd(0.4,0.8),s0:0.04,s1:0.12});},
  elec:(p,g)=>{fxDecal(g,0x14141a,0.5,1.6,0.4);for(let i=0;i<3;i++)setTimeout(()=>{if(typeof bolt==='function')bolt(g.clone().add(V(rnd(-0.4,0.4),0.05,rnd(-0.4,0.4))),g.clone().add(V(rnd(-0.6,0.6),0.05,rnd(-0.6,0.6))),0xfff080,0.12);},i*140);},
  grass:(p,g)=>{if(typeof leafMesh==='function')for(let i=0;i<6;i++)meshP(leafMesh(Math.random()<0.5?0x5ac850:0x8ad860),{pos:p.clone(),vel:V(rnd(-1.5,1.5),rnd(0.8,2),rnd(-1.5,1.5)),life:1.1,s0:1,s1:0.7,g:-3,drag:1.5,spin:6});},
  rock:(p,g)=>{fxDecal(g,0x2a2620,0.7,2.4,0.4);if(typeof rockMesh==='function')for(let i=0;i<6;i++)meshP(rockMesh(rnd(0.04,0.08)),{pos:p.clone(),vel:V(rnd(-2.5,2.5),rnd(1.5,3.5),rnd(-2.5,2.5)),life:0.8,s0:1,s1:0.8,g:-12,spin:8});},
  ground:(p,g)=>{fxDecal(g,0x2a2018,0.8,2.4,0.45);},
  poison:(p,g)=>{fxDecal(g,0x4a1060,0.75,2.6,0.5);for(let i=0;i<6;i++)sp({tex:'ring',color:0xc080ff,pos:g.clone().add(V(rnd(-0.5,0.5),0.06,rnd(-0.5,0.5))),vel:V(0,rnd(0.3,0.7),0),life:rnd(0.6,1),s0:0.05,s1:0.16,op:0.8});},
  ghost:(p,g)=>{for(let i=0;i<5;i++)sp({tex:'soft',color:0x403060,add:false,pos:g.clone().add(V(rnd(-0.5,0.5),0.1,rnd(-0.5,0.5))),vel:V(0,rnd(0.4,0.9),0),life:1.3,s0:0.3,s1:0.9,op:0.4});},
  dark:(p,g)=>{fxDecal(g,0x0a0610,0.7,2,0.45);},
  psychic:(p,g)=>{for(let i=0;i<2;i++)setTimeout(()=>sp({tex:'ring',color:0xff8ad8,pos:p.clone(),life:0.5,s0:0.3,s1:1.8,op:0.6}),i*120);},
  dragon:(p,g)=>{fxDecal(g,0x2a1050,0.7,2,0.35);},
  flying:(p,g)=>{for(let i=0;i<6;i++)sp({tex:'soft',color:0xf0f8ff,add:false,pos:p.clone(),vel:V(rnd(-2,2),rnd(0,1),rnd(-2,2)),life:0.7,s0:0.25,s1:0.8,op:0.35});},
  bug:(p,g)=>{},fighting:(p,g)=>{},normal:(p,g)=>{}};
const _impact0=impact;
impact=async function(dM,pos,col,pow,n,eff){if(col&&col.m)col=col.hex;try{if(eff!==0&&dM&&pos){const pw=Math.max(0.6,Math.min(2,pow||1)),g=V(pos.x,fxGroundY(dM),pos.z);
    sp({tex:'flare',color:0xffffff,pos:pos.clone(),life:0.16+0.05*pw,s0:0.6*pw,s1:1.6*pw,exact:1});fxShock(g,col||0xffffff,pw);const t=B.curMv&&B.curMv.t;if(t&&FX_RES[t])FX_RES[t](pos.clone(),g);}}catch(e){}
  return _impact0(dM,pos,col,pow,n,eff);};

/* ---------- 技以外の出来事の演出 ---------- */
const BEV={};
const mOf=side=>side==='p'?B.pm:B.em;
const topOf=m=>m.position.clone().add(V(0,Math.max(0.8,monH(m))+0.15,0));
const midOf=m=>m.position.clone().add(V(0,Math.max(0.8,monH(m))*0.5,0));
// 状態異常になったとき
BEV.status=async(side,st)=>{const m=mOf(side);if(!m)return;const c=midOf(m),h=Math.max(0.8,monH(m));
  if(st==='brn'){await emit(0.6,70,()=>{const a=rnd(0,6.28),r=rnd(0.2,0.6);sp({tex:'glow',color:0xffb040,c1:0xff2000,pos:m.position.clone().add(V(Math.cos(a)*r,rnd(0,h*0.6),Math.sin(a)*r)),vel:V(0,rnd(1.2,2.2),0),life:0.45,s0:0.28,s1:0.04,round:1});});}
  else if(st==='psn'){await emit(0.6,40,()=>{const a=rnd(0,6.28),r=rnd(0.2,0.6);sp({tex:'ring',color:0xc070ff,pos:m.position.clone().add(V(Math.cos(a)*r,rnd(0.1,h*0.7),Math.sin(a)*r)),vel:V(0,rnd(0.5,1),0),life:0.6,s0:0.06,s1:0.2,op:0.9});});for(let i=0;i<4;i++)sp({tex:'soft',color:0x6a2090,add:false,pos:c.clone(),vel:V(rnd(-0.5,0.5),rnd(0.2,0.6),rnd(-0.5,0.5)),life:1,s0:0.3,s1:0.8,op:0.4});}
  else if(st==='par'){const o=m.position.clone();for(let i=0;i<6;i++){if(typeof bolt==='function')bolt(c.clone().add(V(rnd(-0.5,0.5),rnd(-0.4,0.5),rnd(-0.5,0.5))),c.clone().add(V(rnd(-0.6,0.6),rnd(-0.5,0.6),rnd(-0.6,0.6))),0xfff080,0.12);m.position.x=o.x+rnd(-0.04,0.04);await wait(70);}m.position.copy(o);}
  else if(st==='slp'){for(let i=0;i<3;i++){sp({tex:'soft',color:0xd8e0ff,pos:topOf(m).add(V(0.2+i*0.15,i*0.2,0)),vel:V(0.15,0.4,0),life:1,s0:0.12+i*0.05,s1:0.2,op:0.85});await wait(180);}}
  else if(st==='frz'){const ice=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),fxStd({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.35,transparent:true,opacity:0,roughness:0.05,flatShading:true}));ice.position.copy(c);battleScene.add(ice);
    await tween(0.35,k=>{ice.material.opacity=0.6*k;ice.scale.set(h*0.5*ezo(k)+0.01,h*0.55*ezo(k)+0.01,h*0.5*ezo(k)+0.01);});for(let i=0;i<8;i++)sp({tex:'star',color:0xffffff,pos:c.clone().add(V(rnd(-0.5,0.5),rnd(-0.5,0.5),rnd(-0.5,0.5))),life:0.5,s0:0.05,s1:0.16});await wait(350);await tween(0.3,k=>ice.material.opacity=0.6*(1-k));battleScene.remove(ice);}};
// 状態異常のダメージ（毎ターン）
BEV.tick=async(side,st)=>{const m=mOf(side);if(!m)return;const h=Math.max(0.8,monH(m));
  if(st==='brn')await emit(0.45,60,()=>{const a=rnd(0,6.28),r=rnd(0.15,0.5);sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:m.position.clone().add(V(Math.cos(a)*r,rnd(0,h*0.5),Math.sin(a)*r)),vel:V(0,rnd(1.4,2.4),0),life:0.4,s0:0.24,s1:0.03,round:1});});
  else if(st==='psn')await emit(0.45,30,()=>sp({tex:'ring',color:0xc070ff,pos:m.position.clone().add(V(rnd(-0.5,0.5),rnd(0.1,h*0.7),rnd(-0.5,0.5))),vel:V(0,0.7,0),life:0.5,s0:0.06,s1:0.18,op:0.9}));};
// 能力が上がった・下がった（能力ごとの色の筋が上か下へ流れる）
const ST_COL={atk:0xff6040,def:0x3878ff,spd:0x18dcd0,acc:0xffe040,eva:0xd080ff};
BEV.stat=async(side,k,dv)=>{const m=mOf(side);if(!m)return;const col=ST_COL[k]||0xffffff,h=Math.max(0.8,monH(m)),up=dv>0,n=Math.abs(dv)>1?2:1;
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.75,h*1.3,24,1,true),fxBasic({color:col,transparent:true,opacity:0,blending:FX_ADD,depthWrite:false,side:THREE.DoubleSide}));ring.position.copy(m.position).add(V(0,h*0.65,0));battleScene.add(ring);
  const fl=emit(0.7*n,40,()=>{const a=rnd(0,6.28),y0=up?rnd(0,0.3):h*1.2;sp({tex:'spark',color:col,pos:m.position.clone().add(V(Math.cos(a)*0.65,y0,Math.sin(a)*0.65)),vel:V(0,up?rnd(2.5,4):-rnd(2.5,4),0),life:0.4,s0:0.16,s1:0.08,exact:1,round:1});});
  await tween(0.7*n,t=>{ring.material.opacity=0.28*Math.sin(t*Math.PI);ring.rotation.y+=0.05;});battleScene.remove(ring);await fl;if(!up)flashMon(m,0x404050,0.3);};
// 混乱（頭の上を星がまわる）
BEV.conf=async side=>{const m=mOf(side);if(!m)return;const t=topOf(m);await emit(0.8,30,k=>{const a=k*14;sp({tex:'star',color:[0xfff080,0xffb0e0,0x9ad8ff][Math.floor(rnd(0,3))],pos:t.clone().add(V(Math.cos(a)*0.4,Math.sin(k*20)*0.05,Math.sin(a)*0.4)),life:0.3,s0:0.12,s1:0.06});});};
// 混乱して自分をたたく
BEV.selfHit=async side=>{const m=mOf(side);if(!m)return;const c=midOf(m);sp({tex:'flare',color:0xffffff,pos:c,life:0.2,s0:0.4,s1:1.2,exact:1});for(let i=0;i<5;i++)sp({tex:'star',color:0xfff080,pos:topOf(m),vel:V(rnd(-1,1),rnd(0.5,1.2),rnd(-1,1)),life:0.5,s0:0.12,s1:0.05});const r0=m.rotation.z;await tween(0.3,k=>m.rotation.z=r0+Math.sin(k*Math.PI*3)*0.15*(1-k));m.rotation.z=r0;};
// しびれて動けない
BEV.parFail=async side=>{const m=mOf(side);if(!m)return;const c=midOf(m),o=m.position.clone();for(let i=0;i<5;i++){if(typeof bolt==='function')bolt(c.clone().add(V(rnd(-0.5,0.5),rnd(-0.4,0.5),rnd(-0.5,0.5))),c.clone().add(V(rnd(-0.6,0.6),rnd(-0.5,0.6),rnd(-0.6,0.6))),0xfff080,0.1);m.position.x=o.x+rnd(-0.05,0.05);await wait(60);}m.position.copy(o);};
// ひるんで動けない
BEV.flinch=async side=>{const m=mOf(side);if(!m)return;const o=m.position.clone(),r0=m.rotation.x;await tween(0.35,k=>{m.rotation.x=r0-Math.sin(k*Math.PI)*0.15;m.position.y=o.y-Math.sin(k*Math.PI)*0.06;});m.position.copy(o);m.rotation.x=r0;for(let i=0;i<3;i++)sp({tex:'soft',color:0xc8d0ff,pos:topOf(m).add(V(rnd(-0.3,0.3),0,0)),vel:V(0,0.5,0),life:0.6,s0:0.1,s1:0.2,op:0.6});};
// 凍って動けない
BEV.frozen=async side=>{const m=mOf(side);if(!m)return;const c=midOf(m);for(let i=0;i<8;i++)sp({tex:'star',color:0xd8f6ff,pos:c.clone().add(V(rnd(-0.5,0.5),rnd(-0.5,0.5),rnd(-0.5,0.5))),life:0.5,s0:0.05,s1:0.15});await wait(250);};
// 氷がとけた（かけらが落ちる）・目を覚ました・状態異常が治った
BEV.thaw=async side=>{const m=mOf(side);if(!m)return;const c=midOf(m);if(typeof iceMesh==='function')for(let i=0;i<10;i++)meshP(iceMesh(rnd(0.04,0.08)),{pos:c.clone().add(V(rnd(-0.4,0.4),rnd(-0.3,0.4),rnd(-0.4,0.4))),vel:V(rnd(-1.5,1.5),rnd(0,1.5),rnd(-1.5,1.5)),life:0.8,s0:1,s1:0.5,g:-9,spin:8});await wait(300);};
BEV.wake=async side=>{const m=mOf(side);if(!m)return;const o=m.position.clone();await tween(0.25,k=>m.position.y=o.y+Math.sin(k*Math.PI)*0.15);m.position.copy(o);sp({tex:'flare',color:0xfff8e0,pos:topOf(m),life:0.25,s0:0.2,s1:0.6,exact:1});};
BEV.cure=async side=>{const m=mOf(side);if(!m)return;const h=Math.max(0.8,monH(m));await emit(0.5,40,()=>sp({tex:'star',color:0xffffff,pos:m.position.clone().add(V(rnd(-0.5,0.5),rnd(0,h),rnd(-0.5,0.5))),vel:V(0,0.6,0),life:0.5,s0:0.1,s1:0.03}));};
// 回復（緑の光が下から上がる）
BEV.heal=async side=>{const m=mOf(side);if(!m)return;const h=Math.max(0.8,monH(m));sfx('heal');await emit(0.6,55,()=>{const a=rnd(0,6.28),r=rnd(0.3,0.7);sp({tex:'glow',color:0x9affa0,pos:m.position.clone().add(V(Math.cos(a)*r,rnd(0,0.3),Math.sin(a)*r)),vel:V(0,rnd(1.2,2.2),0),life:0.6,s0:0.14,s1:0.03,round:1});});};
// 吸い取る（相手から自分へ光が流れる）
BEV.drain=async(fromSide,toSide)=>{const a=mOf(fromSide),b=mOf(toSide);if(!a||!b)return;const to=midOf(b);await emit(0.6,50,()=>{const st=midOf(a).add(V(rnd(-0.4,0.4),rnd(-0.3,0.3),rnd(-0.4,0.4)));sp({tex:'glow',color:0x9aff70,pos:st,vel:to.clone().sub(st).multiplyScalar(1.7),life:0.6,s0:0.15,s1:0.05,round:1});});flashMon(b,0x9aff70,0.3);};
// 根っこが絡みつく
BEV.seed=async side=>{const m=mOf(side);if(!m)return;const h=Math.max(0.8,monH(m));const vs=[];for(let i=0;i<5;i++){const a=i/5*6.28;const v=new THREE.Mesh(new THREE.ConeGeometry(0.05,h*0.9,5),fxStd({color:0x5a8a2a,roughness:0.8}));v.position.copy(m.position).add(V(Math.cos(a)*0.55,-h*0.5,Math.sin(a)*0.55));v.rotation.set(Math.sin(a)*0.3,0,-Math.cos(a)*0.3);battleScene.add(v);vs.push(v);}
  await tween(0.4,k=>vs.forEach(v=>v.position.y=m.position.y-h*0.5+ezo(k)*h*0.85));await wait(350);await tween(0.3,k=>vs.forEach(v=>v.position.y-=0.03));vs.forEach(v=>battleScene.remove(v));};
// 拘束のダメージ（渦がまとわりつく）
BEV.trap=async side=>{const m=mOf(side);if(!m)return;const h=Math.max(0.8,monH(m));await emit(0.5,60,k=>{const a=k*24+rnd(0,0.3);sp({tex:'soft',color:0xd8e8ff,pos:m.position.clone().add(V(Math.cos(a)*0.7,k*h,Math.sin(a)*0.7)),life:0.35,s0:0.2,s1:0.4,op:0.6});});};
// 急所に当たった（大きな光の十字とかけら）
BEV.crit=async side=>{const m=mOf(side);if(!m)return;const c=midOf(m);sp({tex:'flare',color:0xffffff,pos:c,life:0.3,s0:0.8,s1:2.4,exact:1});scrFlash(0.35,60);for(let i=0;i<14;i++)sp({tex:'glow',color:0xfff4c0,pos:c.clone(),vel:V(rnd(-1,1),rnd(-0.3,1),rnd(-1,1)).normalize().multiplyScalar(rnd(4,7)),life:0.35,s0:0.12,s1:0.03,drag:3});await wait(150);};
// 効果は抜群・今ひとつ
BEV.eff=async(side,e)=>{const m=mOf(side);if(!m)return;const c=midOf(m);if(e>1){for(let i=0;i<(e>=4?3:2);i++)setTimeout(()=>sp({tex:'ring',color:0xffa040,pos:c.clone(),life:0.4,s0:0.4,s1:2.2,op:0.8}),i*90);B.shake=Math.max(B.shake||0,0.25);}else if(e<1){for(let i=0;i<5;i++)sp({tex:'soft',color:0x9a9aa0,add:false,pos:c.clone(),vel:V(rnd(-0.6,0.6),rnd(0.2,0.7),rnd(-0.6,0.6)),life:0.7,s0:0.25,s1:0.6,op:0.4});}await wait(120);};
// 外れた（受ける側が横にかわす）
BEV.miss=async defSide=>{const m=mOf(defSide);if(!m)return;const o=m.position.clone(),sd=V(Math.random()<0.5?0.5:-0.5,0,0);await tween(0.16,k=>m.position.copy(o).addScaledVector(sd,ezo(k)));for(let i=0;i<5;i++)sp({tex:'soft',color:0xe8f0ff,add:false,pos:o.clone().add(V(0,0.5,0)),vel:V(-sd.x*rnd(2,3),rnd(0,0.5),rnd(-0.5,0.5)),life:0.5,s0:0.2,s1:0.5,op:0.4});await wait(120);await tween(0.22,k=>m.position.copy(o).addScaledVector(sd,1-ez(k)));m.position.copy(o);};
// 反動で動けない（息を切らす）
BEV.recharge=async side=>{const m=mOf(side);if(!m)return;const t=topOf(m);for(let i=0;i<3;i++){sp({tex:'soft',color:0xffffff,add:false,pos:t.clone().add(V(rnd(-0.2,0.2),0,0.2)),vel:V(rnd(-0.3,0.3),0.4,0.4),life:0.7,s0:0.12,s1:0.35,op:0.6});await wait(200);}};
// 呼び出し口：失敗しても戦闘は止めない
async function bev(k,...a){try{if(BEV[k]&&B.on!==false)await BEV[k](...a);}catch(e){if(typeof errLog==='function')errLog(e,'出来事の演出 '+k);}}
