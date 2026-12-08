// fx8.js：かみつく技（キバ系）を「口をひらいて、ガブッと閉じて、くわえたまま振る」動きにする

// あご（歯の並んだU字）。apex（前歯）が +z。up=true なら上あご（歯が下向き）
function makeJaw(col,tooth,s,up){const g=new THREE.Group();const r=0.55*s,pts=[];for(let i=0;i<=12;i++){const t=-0.62*Math.PI+i/12*1.24*Math.PI;pts.push(V(Math.sin(t)*r,0,Math.cos(t)*r));}
  const gum=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.07*s,6),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(gum);
  for(let i=0;i<7;i++){const t=-0.52*Math.PI+i/6*1.04*Math.PI;const big=(i===1||i===5);const L=(big?0.36:0.2)*s;const th=new THREE.Mesh(new THREE.ConeGeometry((big?0.07:0.05)*s,L,6),new THREE.MeshBasicMaterial({color:tooth,transparent:true,opacity:0.95}));
    th.position.set(Math.sin(t)*r,up?-L/2:L/2,Math.cos(t)*r);if(up)th.rotation.x=Math.PI;g.add(th);}return g;}
// ガブッ：相手の位置で上下のあごがひらいて閉じ、くわえて振る。onSnap は閉じた瞬間、times は噛む回数
async function chomp(c,o){const {d,dM,n}=c;const s=(o.s||1)*Math.max(0.9,Math.min(1.8,monH(dM)*0.75));const col=o.col||0xffffff,tooth=o.tooth||0xffffff;const up=makeJaw(col,tooth,s,true),lo=makeJaw(col,tooth,s,false);
  const cen=d.clone().addScaledVector(n,-0.1*s);[up,lo].forEach(j=>{j.position.copy(cen);j.lookAt(cen.clone().add(n));battleScene.add(j);j.scale.setScalar(0.01);});const setGap=g=>{up.position.y=cen.y+g;lo.position.y=cen.y-g;};
  await tween(0.12,k=>{[up,lo].forEach(j=>j.scale.setScalar(Math.max(0.01,ezo(k))));setGap(0.25*s*k);});
  const o0=dM.position.clone();for(let t=0;t<(o.times||1);t++){const big=t===(o.times||1)-1;
    await tween(0.16,k=>setGap((0.25+0.55*ezo(k))*s));await wait(60);await tween(0.06,k=>setGap((0.8-0.74*k*k)*s));
    battleImpactSound(1);flashMon(dM,0xffffff,0.08);B.shake=big?0.3:0.15;for(let i=0;i<6;i++)sp({tex:'star',color:tooth,pos:cen.clone().add(V(rnd(-0.4,0.4)*s,rnd(-0.1,0.1),rnd(-0.4,0.4)*s)),life:0.2,s0:0.15,s1:0.5});if(o.onSnap)o.onSnap(cen,big,t);
    if(big){const hit=o.noImpact?Promise.resolve():c.impact(dM,d,o.hcol||col,o.pow||1.2,n);await tween(0.32,k=>{const sh=Math.sin(k*Math.PI*5)*0.12*(1-k);dM.position.copy(o0).addScaledVector(c.side,sh);[up,lo].forEach(j=>{j.position.x=cen.x+c.side.x*sh;j.position.z=cen.z+c.side.z*sh;});});dM.position.copy(o0);await hit;}else await wait(90);}
  await tween(0.2,k=>{setGap((0.06+0.4*k)*s);[up,lo].forEach(j=>{j.scale.setScalar(Math.max(0.01,1-k));j.children.forEach(m=>{if(m.material)m.material.opacity=0.9*(1-k);});});});[up,lo].forEach(j=>battleScene.remove(j));}
// 攻撃側が飛びこんでかみつく（体を縦にのばして口をひらき、閉じる瞬間に縮む）
async function biteAttack(c,o){const {aM}=c;await lunge(c,async()=>{const sc=aM.scale.clone();aM.scale.set(sc.x*0.95,sc.y*1.08,sc.z*1.05);
  const oo=Object.assign({},o,{onSnap:(p,big,t)=>{aM.scale.set(sc.x*1.08,sc.y*0.9,sc.z*1.1);setTimeout(()=>aM.scale.copy(sc),120);if(o.onSnap)o.onSnap(p,big,t);}});await chomp(c,oo);aM.scale.copy(sc);},o.back||0.35);}

// かみつく
NFX.bite=async c=>{c.camD();await biteAttack(c,{col:c.col&&c.col!==0xffaa44?c.col:0xffffff,tooth:0xffffff,pow:1.1,times:1});};
// ほのおのキバ：燃える牙でかみつき、炎がはじける
NFX.firefang=async c=>{await biteAttack(c,{col:0xff7a30,tooth:0xfff0c0,hcol:0xff7a30,pow:1.2,times:1,onSnap:(p)=>{for(let i=0;i<18;i++)sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:p.clone(),vel:V(rnd(-2,2),rnd(0,3),rnd(-2,2)),life:0.5,s0:0.35,s1:0.04,drag:2});flashL(0xff6010,4,p,1);}});};
// いなずまキバ：雷の牙でかみつき、放電する
NFX.thunderfang=async c=>{await biteAttack(c,{col:0xffe040,tooth:0xfff6c0,hcol:0xffe040,pow:1.2,times:1,onSnap:(p)=>{for(let i=0;i<6;i++)bolt(p.clone(),p.clone().add(V(rnd(-1.2,1.2),rnd(-0.6,1.2),rnd(-1.2,1.2))),0xfff080,0.25);scrFlash(0.3,50);}});};
// くろいきば：黒い牙で二度かみつく
NFX.darkfang=async c=>{await biteAttack(c,{col:0x6040a0,tooth:0xd0c8e0,hcol:0x8060c0,pow:1.2,times:2,onSnap:(p)=>{for(let i=0;i<8;i++)sp({tex:'soft',color:0x201830,add:false,pos:p.clone(),vel:V(rnd(-2,2),rnd(0,2),rnd(-2,2)),life:0.5,s0:0.25,s1:0.7,op:0.7});}});};
// もうどくのきば（第4弾の通常版）：かみついて毒がしたたる
NFX.toxicfang=async c=>{await biteAttack(c,{col:0xb060e0,tooth:0xf0d8ff,hcol:0xb060e0,pow:1.2,times:1,onSnap:(p,big)=>{if(big){splash(p.clone(),0x9a40d0,12,2);setTimeout(()=>flashMon(c.dM,0xb060e0,0.4),200);}}});};
// きゅうけつ：かみついたまま赤い光を吸い取る
NFX.drainbite=async c=>{const {aM,dM}=c;await biteAttack(c,{col:0xff5070,tooth:0xffffff,hcol:0xff5070,pow:0.9,times:1,onSnap:(p,big)=>{if(big)emit(0.5,50,()=>{const st=dM.position.clone().add(V(rnd(-0.4,0.4),rnd(0.3,1),rnd(-0.4,0.4)));sp({tex:'glow',color:0xff5070,pos:st,vel:aM.position.clone().add(V(0,0.6,0)).sub(st).multiplyScalar(1.8),life:0.55,s0:0.18,s1:0.05});});}});
  await wait(250);flashMon(aM,0xff8090,0.35);};
// 竜の牙・毒の大蛇の牙（しでんりゅうが・もうどくのきば の大技）も同じ噛みつき方にそろえる
jaws=async function(pos,col,s){const c=B._jawCtx;if(!c){return;}await chomp(Object.assign({},c,{d:pos.clone()}),{col,tooth:0xffffff,s:(s||1)*0.9,times:2,noImpact:true});};
// jaws を呼ぶ技の前に文脈を覚えておく
['shidenryuga','x_moudoku'].forEach(k=>{const f=NFX[k];if(!f)return;NFX[k]=async c=>{B._jawCtx=c;try{await f(c);}finally{B._jawCtx=null;}};});
