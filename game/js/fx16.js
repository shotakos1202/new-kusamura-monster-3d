// fx16.js：そらのおう・けもののおう・ひゃっきやこう（2026-12-27）。部品は elem.js・fx13.js〜fx15.js

/* ---------- 共通の 部品 ---------- */
/* いくつもの 形を 1つに まとめる（描く 回数を へらす）。各部品：[形, x,y,z, 横,たて,奥, {rx,ry,rz,to:上を 向ける 先}] */
function kMerge(list){
  const P=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=V(0,0,0);
  for(const [g0,x,y,z,sx,sy,sz,o] of list){
    const g=g0.index?g0.toNonIndexed():g0,a=g.attributes.position,r=o||{};
    if(r.to)q.setFromUnitVectors(V(0,1,0),r.to.clone().normalize());else q.setFromEuler(e.set(r.rx||0,r.ry||0,r.rz||0));
    m.compose(V(x,y,z),q,V(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);}
  }
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.computeVertexNormals();return b;
}
const kIco=(r,d)=>new THREE.IcosahedronGeometry(r,d||0),kCone=(r,h,s)=>new THREE.ConeGeometry(r,h,s||5),kBox=(x,y,z)=>new THREE.BoxGeometry(x,y,z),kCyl=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||6);
const kLit=(col,em,ei,ro)=>fxStd({color:col,emissive:em==null?col:em,emissiveIntensity:ei==null?.3:ei,flatShading:true,roughness:ro||.7,side:THREE.DoubleSide});
/* 使い終わったら 形と 材質を すてる */
const kFree=g=>{if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});};
/* カメラの ほうを 水平に 向く */
const kFaceCam=g=>g.lookAt(B.lastPos.x,g.position.y,B.lastPos.z);

/* ==================== そらのおう（カゼキリオー 専用・ひこう） ==================== */
/* 羽根を ならべた 大きな つばさ。set(ひらき 0〜1, はばたき, うしろへ たたむ) */
function kWings(P1,P2,s){
  const [ua,ub,uc,ud]=elUV(BIT.feather),g=new THREE.Group(),sides=[],mats=[elMeshMat('feather',P1),elMeshMat('feather',P2)];
  const layer=(fs,z)=>{const P=[],U=[];for(const [x,y,a,w,l] of fs){const c=Math.cos(a),n=Math.sin(a),pt=(u,v)=>P.push(x+u*c-v*n,y+u*n+v*c,z);pt(-w,0);pt(w,0);pt(w,l);pt(-w,0);pt(w,l);pt(-w,l);U.push(ua,ub,uc,ub,uc,ud,ua,ub,uc,ud,ua,ud);}
    const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return b;};
  const bone=t=>[.12+1.75*t,.95*Math.sin(t*2.3)*.75],mk=(n,l0,l1,w,a0,a1,off)=>Array.from({length:n},(_,i)=>{const t=i/(n-1),[x,y]=bone(t);return [x,y+off,a0+(a1-a0)*Math.pow(t,1.25),w,l0+(l1-l0)*Math.pow(t,.8)];});
  /* 角度：π＝真下、-π/2＝外むき */
  const G=[layer(mk(15,.95,1.95,.27,-3.05,-1.05,0),0),layer(mk(13,.62,1.15,.22,-3.0,-1.15,.03),.03),layer(mk(11,.36,.60,.17,-2.9,-1.2,.05),.06)];
  for(const d of [1,-1]){const w=new THREE.Group();G.forEach((b,i)=>{const m=new THREE.Mesh(b,mats[i===1?1:0]);m.renderOrder=i;w.add(m);});w.scale.x=d;const h=new THREE.Group();h.add(w);h.userData.d=d;g.add(h);sides.push(h);}
  g.scale.setScalar(s);battleScene.add(g);
  return {g,set(open,flap,back){sides.forEach(h=>{const d=h.userData.d;h.rotation.set(0,-d*(back||0),d*((1-open)*-1.15+(flap||0)));h.scale.setScalar(.25+.75*open);});},op(v){mats.forEach(m=>m.opacity=v);},rm(){battleScene.remove(g);G.forEach(b=>b.dispose());mats.forEach(m=>m.dispose());}};
}
// 風を まとって 雲の 上へ → 金色の 大きな つばさを ひろげる → 急降下 → 風の 柱と 舞う 羽根
NFX.x_skyking=async c=>{
  const {aM,dM,n,side}=c,h=kAH(c),o=aM.position.clone(),p=dM.position.clone(),d=kMid(c),f=kFoot(aM),q0=aM.quaternion.clone();
  const Au=elMk(0x8a5a08,0xffbe38,0xffeeb0,0xffffff,1),Sk=elMk(0x2c6aa8,0x8cd4f8,0xe8faff,0xffffff,1);
  const back=await tintSky(0x0b3f86,.55,.3);c.camA();elSnd('flying',1.2);
  const tw=kTwister('flying',h+1.6,1.25);
  try{await tween(.55,k=>{tw.set(f,Math.min(1,k*3),.5+.5*k);for(let i=0;i<2;i++){const a=k*22+i*3.14,y=rnd(0,h+1);elSp({k:'feather',p:i?Au:'white',pos:kRing(f,.6+.4*y,a,y),vel:V(-Math.sin(a)*3.4,1.4,Math.cos(a)*3.4),life:.5,s0:.36,rs:6,hold:.8});}if(Math.random()<.5)kDust(kRing(f,1,rnd(0,6.28)),.8);});
    elGround(f,'ring','flying',.4,4.4,.6);for(let i=0;i<8;i++)kDust(kRing(f,.7,i*.785),1.3,{vel:V(Math.cos(i*.785)*2.8,.5,Math.sin(i*.785)*2.8),drag:2});B.shake=.35;elSnd('flying',1.8);
    await tween(.24,k=>{aM.position.y=o.y+k*k*7;tw.set(f,1-k);kLines({n:V(0,1,0)},aM.position,2,'flying');});
  }finally{tw.rm();}
  /* 雲の 上 */
  const sky=o.clone().add(V(0,9,0)),mid=sky.clone().add(V(0,h*.55,0)),D=3.6+h*1.25,tl=(bcam.aspect||1)<.8?1.55:1;
  aM.position.copy(sky);camGo(mid.clone().addScaledVector(n,D*tl).addScaledVector(side,.9).add(V(0,-1.1,0)),mid.clone().add(V(0,.35,0)),.01,false);
  const W=kWings(Au,Sk,.85+h*.45);W.g.position.copy(mid).addScaledVector(n,-.22*h).add(V(0,.1*h,0));W.g.lookAt(W.g.position.clone().add(n));W.set(0,0);
  const cloud=(r,a,y,s,v)=>elSp({k:'smoke',p:'snow',pos:mid.clone().addScaledVector(side,Math.cos(a)*r).add(V(0,y,0)).addScaledVector(n,-1.2+Math.sin(a)*1.4),vel:side.clone().multiplyScalar(Math.cos(a)*v),drag:1,life:1.7,s0:s,s1:s*1.35,op:.95,hold:.7,rot:rnd(-1,1),now:1});
  try{
    for(let i=0;i<12;i++){const a=i/12*6.28;cloud(1.6+rnd(0,1.9),a,-1.5-rnd(0,.7),rnd(1.3,2.1),1.1);}
    await tween(.32,k=>{aM.position.y=sky.y-.7*(1-ez(k));W.set(.12*k,.1);});
    elSnd('flying',2);sfx('bump');B.shake=.3;scrFlash(.35,80);
    elSp({k:'ring',p:Au,pos:W.g.position.clone().addScaledVector(n,-.3),life:1.1,s0:1,s1:4.6+h,pop:1.6,now:1,hold:.45});
    elSp({k:'glint',p:Au,pos:W.g.position.clone().addScaledVector(n,-.35),life:1.2,s0:1.5,s1:5.6+h,pop:1.6,now:1,hold:.6,rs:.25});
    for(let i=0;i<16;i++){const a=i/16*6.28;elSp({k:'feather',p:i%2?Au:'white',pos:mid.clone(),vel:side.clone().multiplyScalar(Math.cos(a)*rnd(2.5,4.4)).add(V(0,Math.sin(a)*rnd(2,3.6),0)),drag:1.6,g:-.8,life:1.4,s0:rnd(.34,.52),rot:rnd(0,6),rs:rnd(-4,4),hold:.7,now:1});}
    await tween(.95,k=>{const e=Math.min(1,k/.28),u=e<1?1-Math.pow(1-e,3)*1:1;W.set(.12+.88*u,Math.sin(k*8.5)*.13*(k<.28?0:1)+.10*Math.sin(Math.min(1,k/.28)*3.14));aM.position.y=sky.y+Math.sin(k*6)*.10;W.g.position.y=aM.position.y+h*.65;if(k>.3&&k<.36)kEyes(aM,Au,1.2);});
    /* つばさを たたんで 落ちる */
    await tween(.20,k=>{W.set(1-.35*k,.45*k,.5*k);aM.position.y=sky.y+.35*ez(k);W.g.position.y=aM.position.y+h*.65;});
  }catch(e){W.rm();throw e;}
  /* 急降下 */
  const st=d.clone().addScaledVector(n,-4.6).add(V(0,5.0,0)),en=d.clone().addScaledVector(n,-.55);en.y=Math.max(o.y,d.y-.45);const dr=en.clone().sub(st).normalize();
  tgtCam(c,6.2,3.2,.7,1.5,.01);if(B.act)B.act.rel=true;
  const mid2=()=>aM.position.clone().add(V(0,h*.5,0)),T=elTube({from:V(0,0,.9),to:V(0,0,-4.2),r:k=>.16+.95*Math.pow(k,.6),seg:16,rad:16,kind:'wind',pal:'flying',wob:.3}),G=elTube({from:V(0,0,.7),to:V(0,0,-3.2),r:k=>.10+.42*Math.pow(k,.6)*(1-k*.5),seg:14,rad:10,kind:'fire',pal:Au});
  try{
    aM.position.copy(st);await wait(130);elSnd('flying',2);
    await tween(.30,k=>{const e=k*k*.6+k*.4;aM.position.lerpVectors(st,en,e);const m=mid2();for(const t of [T,G]){t.mesh.position.copy(m);t.mesh.lookAt(m.clone().add(dr));t.u.head.value=1.1;}W.g.position.copy(m).addScaledVector(dr,-.3*h);W.g.lookAt(W.g.position.clone().add(dr));W.set(.72,.35,1.0);for(let i=0;i<2;i++)elSp({k:'feather',p:i?Au:'white',pos:m.clone().add(V(rnd(-.7,.7),rnd(-.5,.7),rnd(-.7,.7))),vel:dr.clone().multiplyScalar(-1.5),life:.8,s0:.4,rot:rnd(0,6),rs:rnd(-5,5)});});
  }finally{T.rm();G.rm();W.rm();}
  /* 風が ばくはつする */
  scrFlash(.75,100);B.shake=.8;elSnd('flying',2);elSnd('rock',1.6);const g=kFoot(dM),H=kDH(c);kHit(d,Au,2.4,.3);
  elGround(g,'crack','ash',.8,4,2,{op:.9,hold:.7});['flying',Au,'white'].forEach((x,i)=>setTimeout(()=>{if(B.on)elGround(g,'ring',x,.5,5.4+i,.7);},i*110));
  for(let i=0;i<10;i++)kDust(kRing(g,.9,i*.628),1.5,{vel:V(Math.cos(i*.628)*3.4,.5,Math.sin(i*.628)*3.4),drag:2});
  const tk=kTwister('flying',H+3.6,1.7),hit=c.impact(dM,d,Au,2,n);
  try{await tween(1.05,k=>{tk.set(p,k<.12?k/.12:k>.7?(1-k)/.3:1,.75+.4*k);dM.position.y=p.y+Math.sin(Math.min(1,k*1.15)*3.14)*1.25;if(k<.72&&Math.random()<.22){elSlash(dM.position.clone().add(V(0,H*.5,0)),{p:Math.random()<.4?Au:'flying',r:rnd(1,1.7),w:.3});c.hitSound();}const a=rnd(0,6.28),y=rnd(0,H+2.4);elSp({k:'feather',p:kPick(Au,'white'),pos:kRing(p,.7+.35*y,a,y),vel:V(-Math.sin(a)*4,1.6,Math.cos(a)*4),life:.6,s0:.42,rs:7,rot:a,hold:.8});if(k<.5)aM.position.lerpVectors(en,o,ez(k*2)).add(V(0,Math.sin(k*6.28)*1.2,0));else aM.position.copy(o);});}
  finally{tk.rm();dM.position.copy(p);aM.position.copy(o);}
  await hit;for(let i=0;i<12;i++)elSp({k:'feather',p:i%2?Au:'white',pos:p.clone().add(V(rnd(-2,2),rnd(1.6,3),rnd(-1.6,1.6))),vel:V(rnd(-.4,.4),-.7,rnd(-.4,.4)),life:1.2,s0:.36,rot:rnd(0,6),rs:rnd(-2.5,2.5),hold:.6,now:1});
  await wait(420);await finish(back);
};

/* ==================== けもののおう（ノーマル） ==================== */
/* 光で できた けものの 王の 頭。jaw(0〜1) で 口が ひらく */
function kBeast(s){
  const g=new THREE.Group(),A=kLit(0xf0a038,0x7a3404,.38),M1=kLit(0xb84a08,0x7a2400,.6),M2=kLit(0xffb830,0xa85800,.65),K=kLit(0x2a0a04,0x1a0400,.3),T=kLit(0xfffaf0,0xb0a080,.45,.35),E=fxBasic({color:0xfff6c0,side:THREE.DoubleSide}),R=kLit(0x8a1408,0x5a0800,.6),C=kLit(0xffd84a,0xb88000,.7,.35);
  const ad=(l,m,to)=>{const q=new THREE.Mesh(kMerge(l),m);q.frustumCulled=false;(to||g).add(q);return q;};
  const mane=(cnt,r,L,w,z,b,off)=>Array.from({length:cnt},(_,i)=>{const a=(i+off)/cnt*6.283,l=L*(i%2?1:.8)*(1+.18*Math.sin(a)),t=V(Math.cos(a),Math.sin(a),-b).normalize();return [kCone(w,1,4),Math.cos(a)*r+t.x*l*.5,Math.sin(a)*r+t.y*l*.5,z+t.z*l*.5,1,l,.55,{to:t}];});
  const m1=ad(mane(17,.72,1.45,.30,-.35,.75,0),M1),m2=ad(mane(15,.66,1.05,.25,-.05,.42,.5),M2);
  /* 頭・ほお・鼻すじ・まゆ・耳 */
  ad([[kIco(1,1),0,.12,0,.80,.80,.78],[kBox(.42,.34,1.0),0,.14,.66,1,1,1,{rx:.22}],[kIco(.5,1),0,-.16,.86,.86,.52,1.02],[kIco(.36,1),-.52,-.12,.42,1,1,1.1],[kIco(.36,1),.52,-.12,.42,1,1,1.1],[kBox(.56,.17,.34),-.36,.44,.66,1,1,1,{rz:-.42,rx:.2}],[kBox(.56,.17,.34),.36,.44,.66,1,1,1,{rz:.42,rx:.2}],[kCone(.26,.5,5),-.62,.86,-.02,1,1,.6,{rz:.45}],[kCone(.26,.5,5),.62,.86,-.02,1,1,.6,{rz:-.45}]],A);
  ad([[kIco(.17,1),0,.02,1.30,1.2,.72,.7],[kIco(.44,1),0,-.36,.62,.95,.5,1.2]],K);
  ad([[kCone(.10,.52,5),-.28,-.52,1.10,1,1,1,{rx:Math.PI}],[kCone(.10,.52,5),.28,-.52,1.10,1,1,1,{rx:Math.PI}],...[-.12,0,.12].map(x=>[kCone(.05,.18,4),x,-.40,1.28,1,1,1,{rx:Math.PI}]),...[.85,.62].flatMap(z=>[-1,1].map(d=>[kCone(.07,.24,4),d*.36,-.42,z,1,1,1,{rx:Math.PI}]))],T);
  const ey=ad([-1,1].map(d=>[kIco(.16,0),d*.37,.24,.78,1.6,.62,.6,{rz:d*.38}]),E);
  /* 王の かんむり */
  ad([[kCyl(.50,.46,.16,8),0,.92,.06],...Array.from({length:7},(_,i)=>{const a=i/7*6.283+1.571;return [kCone(.13,i?.38:.56,4),Math.cos(a)*.44,1.14+(i?0:.08),.06+Math.sin(a)*.44];})],C);
  const j=new THREE.Group();j.position.set(0,-.34,.18);g.add(j);ad([[kIco(.5,1),0,-.12,.52,.80,.36,1.05],[kBox(.40,.22,.3),0,-.20,.94]],A,j);ad([[kIco(.4,1),0,-.03,.52,.72,.30,1.0]],R,j);ad([[kCone(.09,.44,5),-.23,.16,.92],[kCone(.09,.44,5),.23,.16,.92],...[-.09,.04].map(x=>[kCone(.045,.15,4),x+.02,.06,1.02])],T,j);
  g.scale.setScalar(.01);battleScene.add(g);
  return {g,j,ey,jaw(k){j.rotation.x=.05+k*.72;},set(k,t){g.scale.setScalar(Math.max(.01,s*k));m1.rotation.z=Math.sin(t*9)*.05;m2.rotation.z=-Math.sin(t*11)*.05;m1.scale.setScalar(1+.05*Math.sin(t*15));},rm(){kFree(g);}};
}
// 地面が ふるえて 王の 頭が あらわれる → ほえる → いっしょに 突進 → かみくだく
NFX.x_beastking=async c=>{
  const {aM,dM,n,side}=c,h=kAH(c),H=kDH(c),o=aM.position.clone(),p=dM.position.clone(),d=kMid(c),f=kFoot(aM),g=kFoot(dM),P=elMk(0x7a2a00,0xff9a1c,0xffe07a,0xffffff,.92);
  const back=await tintSky(0x2a1002,.62,.3);elDim(.62);const tl=(bcam.aspect||1)<.8?1.5:1,s=.95+h*.32,up=h*.75+1.35;
  camGo(o.clone().addScaledVector(n,(3.4+h)*tl).addScaledVector(side,1.3).add(V(0,.55,0)),o.clone().add(V(0,up*.62,0)),.4,false);
  elGround(f,'crack','ash',.5,3.8,2.6,{op:.95,hold:.8});elSnd('rock',1.4);
  for(let i=0;i<7;i++){const r=elRock(rnd(.10,.22),0x8a6f50),a=i*.9;r.position.copy(kRing(f,rnd(.9,1.7),a));meshP(r,{pos:r.position.clone(),vel:V(0,rnd(.9,1.7),0),life:1.5,s0:1,s1:.6,g:-.2,spin:3});}
  await emit(.6,44,()=>{B.shake=Math.max(B.shake,.12);elSp({k:'flame',p:P,pos:kRing(f,rnd(.5,1.1),rnd(0,6.28),.1),vel:V(0,rnd(1.4,3.2),0),life:rnd(.4,.7),s0:rnd(.6,1.1),s1:.3,dis:1});});
  const K=kBeast(s),off=(b,y)=>V(0,y,0).addScaledVector(n,b),fl=(k,m)=>{for(let i=0;i<m;i++){const a=rnd(0,6.28);elSp({k:'flame',p:P,pos:K.g.position.clone().addScaledVector(side,Math.cos(a)*s*1.15).add(V(0,Math.sin(a)*s*1.15,0)).addScaledVector(n,-.6*s),vel:n.clone().multiplyScalar(-k).add(V(0,1.2,0)),life:.45,s0:.8*s,s1:.3,dis:1});}};
  try{
    let t=0;K.jaw(0);
    await tween(.42,k=>{t+=.016;K.g.position.copy(o).add(off(-1.0-h*.25,up-.9*(1-ez(k))));K.g.lookAt(K.g.position.clone().add(n));K.set(ezo(k),t);fl(0,1);});
    K.ey.getWorldPosition(V(0,0,0));for(const u of [-1,1])elSp({k:'glint',p:P,pos:K.g.localToWorld(V(u*.36,.27,.95)),life:.5,s0:.2,s1:1.7*s,fw:.2,now:1,hold:.5});
    await wait(190);
    /* ほえる */
    elSnd('dragon',2);elSnd('normal',2);sfx('bump');B.shake=.65;const m=K.g.localToWorld(V(0,-.35,1.2));for(let i=0;i<8;i++)kDust(kRing(f,.8,i*.785),1.3,{vel:V(Math.cos(i*.785)*3,.5,Math.sin(i*.785)*3),drag:2});
    kRings(c,m,m.clone().addScaledVector(n,3.4),[P,'white'],6,{gap:80,s0:.5,s1:4.4,life:.42});
    const kq=K.g.quaternion.clone();await tween(.62,k=>{t+=.016;K.jaw(Math.min(1,k*5)*(1-.12*Math.sin(k*60)));K.set(1+.10*Math.sin(Math.min(1,k*1.4)*3.14),t);K.g.quaternion.copy(kq);K.g.rotateZ(Math.sin(k*70)*.02);B.shake=Math.max(B.shake,.3);fl(2,1);if(Math.random()<.6)elSp({k:'streak',p:P,pos:m.clone().add(V(rnd(-.4,.4),rnd(-.4,.4),rnd(-.4,.4))),vel:n.clone().multiplyScalar(9).add(V(rnd(-3,3),rnd(-1.5,3),rnd(-3,3))),life:.35,s0:.9,s1:1.4,ay:.35,dir:1,rot:-Math.PI/2});});
    /* 突進：相手の うしろから、せまる 顔を 見る */
    kCamFront(c,.28,1.55);await tween(.24,k=>{t+=.016;K.jaw(.35);aM.position.copy(o).addScaledVector(n,-.5*ez(k));K.g.position.copy(aM.position).add(off(-.4,up-.3*k));});
    const s0=aM.position.clone(),e0=p.clone().addScaledVector(n,-1.3);e0.y=o.y;let ld=0;elSnd('rock',1.6);
    await tween(.62,k=>{t+=.016;const e=k*k*.55+k*.45,b=Math.abs(Math.sin(k*9.42));aM.position.lerpVectors(s0,e0,e);aM.position.y=o.y+b*.45;const u=Math.min(1,k*1.8);K.g.position.copy(aM.position).add(off(-.4+.75*u,up*(1-.30*k)+.1*b));K.set(1+.12*k,t);K.jaw(.35+.65*Math.min(1,k*1.5));fl(4,2);const L=Math.floor(k*3);if(L>ld){ld=L;B.shake=.5;sfx('bump');const q=kFoot(aM);elGround(q,'ring',P,.4,3.2,.45);for(let i=0;i<5;i++)kDust(kRing(q,.7,i*1.26),1.3,{vel:V(Math.cos(i*1.26)*2,.8,Math.sin(i*1.26)*2),drag:2});}});
    /* かみくだく */
    const a=K.g.position.clone(),b=d.clone().addScaledVector(n,-.75*s).add(V(0,.32*s,0));
    await tween(.10,k=>{K.g.position.lerpVectors(a,b,k);K.jaw(1-.95*k*k);});
    scrFlash(.8,100);B.shake=.9;
  }catch(e){K.rm();throw e;}
  const w=Math.max(2.2,H*1.7);elSnd('rock',2);elSp({k:'claw',p:P,pos:d.clone(),life:.42,s0:w*.8,s1:w*1.25,fw:.9,rot:-.4,now:1,hold:.5});elGround(g,'crack','ash',.8,5,2,{op:.95,hold:.7});elGround(g,'ring',P,.5,6,.6);debris(p,0x8a6a48,16,.14);
  const hit=c.impact(dM,d,P,2,n);
  for(let i=0;i<14;i++){const a=i/14*6.28;elSp({k:'flame',p:P,pos:K.g.position.clone().add(V(rnd(-1,1)*s,rnd(-.8,1)*s,rnd(-1,1)*s)),vel:V(Math.cos(a)*3,rnd(1,3),Math.sin(a)*3),drag:1.5,life:rnd(.5,.9),s0:rnd(.9,1.5),s1:.3,dis:1,now:1});}
  K.rm();setTimeout(()=>{if(B.on)elSp({k:'claw',p:P,pos:d.clone(),life:.42,s0:w*.8,s1:w*1.3,fw:.9,rot:1.15,now:1,hold:.5});},130);
  for(let i=0;i<8;i++)kDust(kRing(g,1,i*.785),1.6,{vel:V(Math.cos(i*.785)*3,.6,Math.sin(i*.785)*3),drag:2});
  const e1=aM.position.clone();await tween(.6,k=>{dM.position.copy(p).addScaledVector(n,Math.sin(k*3.14)*1.1);dM.position.y=p.y+Math.sin(k*3.14)*.35;const q=Math.max(0,(k-.3)/.7);aM.position.lerpVectors(e1,o,ez(q));aM.position.y=o.y+Math.sin(q*3.14)*.5;});dM.position.copy(p);aM.position.copy(o);
  await hit;await wait(120);await finish(back);
};
STRONG_SELF.add('x_beastking');

/* ==================== ひゃっきやこう ==================== */
const YP={blue:()=>elMk(0x04103c,0x1c50e0,0x78d0ff,0xf0fbff,.92),vio:()=>elMk(0x10042c,0x5a24d8,0xb48cff,0xf6efff,.92),red:()=>elMk(0x1c0008,0xb01038,0xff6070,0xffe8e0,.92)};
/* 亡霊：面＋うしろへ 流れる 霊火の 体。0＝鬼、1＝きつね、2＝骸骨の 武者 */
function kSpirit(kind){
  const g=new THREE.Group(),ad=(l,m)=>{const q=new THREE.Mesh(kMerge(l),m);q.frustumCulled=false;g.add(q);return q;},K=()=>kLit(0x0c0814,0x060210,.4),two=f=>[-1,1].flatMap(d=>f(d)),fang=(x,y,z,l,dn)=>[kCone(.045,l,4),x,y,z,1,1,1,dn?{rx:Math.PI}:null],eye=(col,l)=>ad(l,fxBasic({color:col,side:THREE.DoubleSide}));
  const horn=(d,x,y,z,L,w,o1,o2)=>{const r=[];let q=V(d*x,y,z);for(let i=0;i<4;i++){const t=V(d*(o1+(o2-o1)*i/3),1,-.15*i).normalize(),l=L/4;r.push([kCyl(w*(1-(i+1)/4.2),w*(1-i/4.2),l*1.12,5),q.x+t.x*l/2,q.y+t.y*l/2,q.z+t.z*l/2,1,1,1,{to:t}]);q=q.addScaledVector(t,l);}return r;};
  let pal;
  if(kind===0){pal=YP.red();
    ad([[kIco(.5,1),0,0,0,.92,1.02,.62],[kIco(.24,0),0,-.06,.32,.75,.9,.8],...two(d=>[[kBox(.40,.13,.20),d*.21,.22,.27,1,1,1,{rz:d*.50}],[kIco(.2,0),d*.27,-.10,.22,1,.9,.8]]),[kBox(.52,.16,.24),0,-.46,.16,1,1,1,{rx:-.2}]],kLit(0xa01020,0x5a0410,.55,.45));
    ad([[kBox(.46,.20,.10),0,-.27,.28],...two(d=>[[kBox(.26,.12,.06),d*.21,.09,.29,1,1,1,{rz:d*.38}]])],K());ad([...two(d=>[fang(d*.16,-.26,.36,.26),fang(d*.07,-.21,.35,.12,1),fang(d*.20,-.21,.34,.14,1)]),...two(d=>horn(d,.24,.38,.06,.78,.12,.75,-.35))],kLit(0xffe6a8,0xa06a18,.5,.35));eye(0xffe040,two(d=>[[kIco(.065,0),d*.20,.08,.34,1.5,.7,.6,{rz:d*.4}]]));
  }else if(kind===1){pal=YP.blue();
    ad([[kIco(.46,1),0,.02,0,.92,.86,.62],[kCone(.26,.72,6),0,-.16,.42,1,1,.72,{to:V(0,-.22,1)}],...two(d=>[[kCone(.17,.62,4),d*.30,.54,-.02,1,1,.5,{rz:-d*.22}]])],kLit(0xf4f2fa,0x8890c0,.45,.4));
    ad([...two(d=>[[kCone(.09,.40,4),d*.30,.50,.045,1,1,.4,{rz:-d*.22}],[kBox(.28,.05,.05),d*.24,.21,.25,1,1,1,{rz:d*.5}],[kBox(.20,.04,.05),d*.32,-.10,.20,1,1,1,{rz:-d*.35}]]),[kIco(.07,0),0,.30,.27,.7,1.7,.5]],kLit(0xd01028,0x800818,.7));ad([[kIco(.055,0),0,-.22,.80],...two(d=>[[kIco(.11,0),d*.19,.06,.25,1.5,.55,.5,{rz:d*.42}]])],K());eye(0x90f0ff,two(d=>[[kIco(.05,0),d*.19,.06,.31,1.7,.55,.5,{rz:d*.42}]]));
  }else{pal=YP.vio();
    ad([[kIco(.40,1),0,.05,0,.94,1,.86],...two(d=>[[kIco(.15,0),d*.23,-.10,.25,1,.7,.8]]),[kBox(.32,.20,.24),0,-.27,.20],[kBox(.28,.10,.24),0,-.45,.17,1,1,1,{rx:.25}],...[-.10,-.03,.04,.11].flatMap(x=>[[kBox(.05,.09,.04),x,-.36,.31]])],kLit(0xe4dcc8,0x6a6088,.4));
    ad([...two(d=>[[kIco(.12,0),d*.15,.05,.29,1,.95,.6]]),[kCone(.05,.12,3),0,-.10,.34]],K());ad([[new THREE.SphereGeometry(.50,10,5,0,6.283,0,1.45),0,.20,-.06,.98,.95,.98],[kCyl(.50,.58,.12,10),0,.24,-.08],[kCyl(.56,.72,.34,10),0,.0,-.24,1,1,.62],...two(d=>[[kBox(.08,.30,.24),d*.60,.20,.10,1,1,1,{rz:-d*.45}]])],kLit(0x1c1a30,0x100830,.6,.35));
    ad([...two(d=>horn(d,.06,.42,.42,.72,.07,1.1,-.1)),[kIco(.10,0),0,.44,.42,1,1,.5]],kLit(0xffcc40,0xa87008,.65,.3));eye(0x70e8ff,two(d=>[[kIco(.075,0),d*.15,.05,.35]]));
  }
  const T=[elTube({path:k=>V(Math.sin(k*5)*.16*k,.02+.16*k,.02-k*2.5),r:k=>.40*Math.pow(1-k,.7)+.03,seg:18,rad:10,kind:'fire',pal,wob:1.5,ro:-1})];T.forEach(t=>{t.u.head.value=1.12;g.add(t.mesh);});battleScene.add(g);
  return {g,pal,rm(){T.forEach(t=>{g.remove(t.mesh);t.rm();});kFree(g);}};
}
/* がしゃどくろ：巨大な 骸骨の 頭と 両手 */
function kGasha(s){
  const g=new THREE.Group(),bone=()=>kLit(0xe6dfd2,0x2a2466,.34),dk=()=>kLit(0x07040f,0x040010,.3),ad=(l,m,to)=>{const q=new THREE.Mesh(kMerge(l),m);q.frustumCulled=false;(to||g).add(q);return q;},two=f=>[-1,1].flatMap(d=>f(d));
  ad([[kIco(1,2),0,.38,-.12,.92,.92,1.02],...two(d=>[[kBox(.66,.22,.34),d*.38,.40,.76,1,1,1,{rz:d*.40,rx:.15}],[kIco(.27,1),d*.58,-.16,.52,1,.75,.9],[kBox(.14,.42,.18),d*.62,.02,.50]]),[kBox(.17,.34,.2),0,.06,.86,1,1,1,{rx:-.25}],[kBox(.74,.36,.42),0,-.38,.60],...Array.from({length:8},(_,i)=>[kBox(.085,.20,.09),(i-3.5)*.098,-.60,.78-.012*Math.pow(i-3.5,2)])],bone());
  ad([...two(d=>[[kIco(.27,1),d*.35,.12,.70,1.05,.95,.5]]),[kCone(.13,.27,3),0,-.17,.82,1,1,.5],[kBox(.5,.5,.4),0,-.66,.30]],dk());
  const ey=ad(two(d=>[[kIco(.085,0),d*.33,.12,.90,1.3,.8,.6]]),fxBasic({color:0xff4058}));ey.scale.setScalar(.01);
  const cr=ad([[kBox(.04,.5,.03),.30,.96,.62,1,1,1,{rx:-.7,rz:.4}],[kBox(.035,.3,.03),.44,.86,.68,1,1,1,{rx:-.7,rz:-.6}]],dk());
  const j=new THREE.Group();j.position.set(0,-.48,.05);g.add(j);ad([[kBox(.66,.20,.24),0,-.36,.58],...two(d=>[[kBox(.15,.52,.24),d*.46,-.16,.12],[kBox(.15,.17,.62),d*.40,-.34,.36,1,1,1,{ry:d*.14}]]),...Array.from({length:7},(_,i)=>[kBox(.085,.18,.08),(i-3)*.098,-.20,.68-.012*Math.pow(i-3,2)])],bone(),j);
  g.scale.setScalar(s);battleScene.add(g);
  /* 手：指 5本。grip(0〜1) で にぎる */
  const hand=d=>{const H=new THREE.Group(),fs=[],b=bone();const q=(l,to)=>{const m=new THREE.Mesh(kMerge(l),b);m.frustumCulled=false;to.add(m);return m;};q([[kIco(.24,1),0,0,0,1.2,.5,1.1],...[0,1,2,3].map(i=>[kCyl(.05,.06,.42,5),(i-1.5)*.13,0,.30,1,1,1,{rx:1.571}]),[kCyl(.10,.12,1.5,6),0,.06,-.95,1,1,1,{rx:1.571}],[kCyl(.06,.07,1.4,6),.16,.02,-.95,1,1,1,{rx:1.571}]],H);
    for(let i=0;i<5;i++){const th=i===4;let at=H;const L=th?[.26,.22]:[.36,.28,.22];const F=[];L.forEach((l,k)=>{const v=new THREE.Group();if(k)v.position.z=L[k-1];else if(th){v.position.set(-d*.26,0,.02);v.rotation.y=-d*.9;}else{v.position.set((i-1.5)*.15,0,.50);v.rotation.y=(i-1.5)*.13;}const tip=k===L.length-1;q([[kIco(.075,0),0,0,0],tip?[kCone(.06,l*1.25,5),0,0,l*.6,1,1,1,{rx:1.571}]:[kCyl(.045,.055,l,5),0,0,l/2,1,1,1,{rx:1.571}]],v);at.add(v);at=v;F.push(v);});fs.push(F);}
    H.scale.setScalar(s*1.15);battleScene.add(H);return {g:H,grip(k){fs.forEach((F,i)=>F.forEach((v,z)=>v.rotation.x=(z?.35+.75*k:-.25+.85*k)*(i===4?.7:1)));},rm(){kFree(H);}};};
  const hs=[hand(1),hand(-1)];
  return {g,ey,hs,jaw(k){j.rotation.x=k*.62;},rm(){kFree(g);hs.forEach(q=>q.rm());}};
}
// 青い 鬼火の 道 → 鬼・きつね・骸骨武者の 亡霊が 突撃 → がしゃどくろが 相手を つかんで かみくだく
NFX.x_hyakki=async c=>{
  const {aM,dM,n,side}=c,h=kAH(c),H=kDH(c),o=aM.position.clone(),p=dM.position.clone(),d=kMid(c),g=kFoot(dM),tall=(bcam.aspect||1)<.8;
  const back=await tintSky(0x03020e,.86,.4);elDim(.86);elSnd('ghost',1.8);if(B.act)B.act.rel=true;
  const fog=(q,s,l)=>elSp({k:'smoke',p:elMk(0x05040e,0x141232,0x34306e,0x6a68b0,1),pos:q,vel:V(rnd(-.4,.4),.12,rnd(-.4,.4)),life:l||1.6,s0:s*.7,s1:s*1.3,ay:.6,op:.62,rot:rnd(-.3,.3),fw:0});
  /* 鬼火が 左右に つぎつぎ ともる */
  kCamFront(c,.5,tall?1.7:1.9);const L=p.clone().sub(o),fires=[];
  const fire=(q,pal,s,life)=>{let t=0;fires.push(1);for(let i=0;i<3;i++)elSp({k:'flame',p:pal,pos:q.clone().add(V(0,.35*s+i*.05,0)),life,s0:.15,s1:s*(1.15-.2*i),pop:6,hold:.8,dis:1,now:1,fps:22+i*4});flashL(0x4080ff,2,q,3);};
  for(let i=0;i<6;i++){for(const u of [-1,1])fire(o.clone().addScaledVector(L,-.05+i*.17).addScaledVector(side,u*(1.75-.03*i)),i%2?YP.vio():YP.blue(),.95,2.5-i*.1);fog(o.clone().addScaledVector(L,i*.18).addScaledVector(side,rnd(-1.4,1.4)).add(V(0,.25,0)),2.0,2.2);if(i%2===0)elSnd('fighting',.8);await wait(85);}
  kEyes(aM,YP.blue(),1.5);await wait(150);
  /* 亡霊の 突撃 */
  const N=11,run=[];elSnd('ghost',2);
  const one=async(i)=>{const S=kSpirit([2,0,1][i%3]),u=i%2?1:-1,sc=rnd(1.0,1.35)*(i===N-1?1.35:1),lane=u*rnd(.35,1.7),yy=rnd(.65,1.5)+(i%3===0?.35:0),w=rnd(0,6),far=(2.4+i%3*.5);let done=false;S.g.visible=false;
    const at=k=>{const z=-1.4+k*(L.length()+1.4+far+1.6),x=lane*(1-.62*Math.sin(Math.min(1,k*1.25)*3.14))+u*Math.max(0,k-.72)*9;return o.clone().addScaledVector(n,z).addScaledVector(side,x).add(V(0,yy+Math.sin(k*7+w)*.32+Math.max(0,k-.72)*2.5,0));};
    try{await tween(1.05,k=>{const q=at(k),r=at(k+.03);S.g.visible=q.distanceTo(B.lastPos)>1.5+sc*.3;S.g.position.copy(q);S.g.lookAt(r);S.g.rotateZ(Math.sin(k*6+w)*.30);S.g.scale.setScalar(sc*Math.min(1,k*5)*(k>.9?(1-k)/.1:1)+.001);if(Math.random()<.5)elSp({k:'flame',p:S.pal,pos:q.clone().addScaledVector(n,-1.1*sc).add(V(rnd(-.3,.3),rnd(-.2,.3),rnd(-.3,.3))),vel:n.clone().multiplyScalar(-1),life:.45,s0:.65*sc,s1:.2,dis:1});
      if(!done&&q.clone().sub(p).dot(n)>-.25){done=true;elSlash(d.clone().add(V(rnd(-.2,.2),rnd(-.2,.3),0)),{p:S.pal,r:rnd(1.1,1.6),w:.34,rot:u*rnd(.3,1.1)+(u<0?3.14:0),life:.34});kHit(d,S.pal,1.05,.18);c.hitSound();elHurt(dM,.6);B.shake=Math.max(B.shake,.3);}});}finally{S.rm();}};
  for(let i=0;i<N;i++){run.push(one(i));if(i%3===0)elSnd('fighting',1);await wait(i<3?150:95);}
  await Promise.all(run);
  /* がしゃどくろ */
  /* たて画面では 攻撃側の 体が 手前に 写りこむので、この 場面だけ かくす */
  aM.visible=false;const D=tall?7.0:5.9;camGo(p.clone().addScaledVector(n,-D).addScaledVector(side,tall?1.6:2.6).add(V(0,.75,0)),p.clone().add(V(0,1.15+H*.35,0)).addScaledVector(n,.6),.4,false);
  const s=1.25+H*.28,G=kGasha(s),base=p.clone().addScaledVector(n,1.7+H*.35),top=1.0+H*.75+s*.45,rt=side.clone();let hit;
  const aura=m=>{for(let i=0;i<m;i++){const a=rnd(-.5,3.64);elSp({k:'flame',p:i%2?YP.vio():YP.blue(),pos:G.g.localToWorld(V(Math.cos(a)*.95,.35+Math.sin(a)*.85,-.55)),vel:V(Math.cos(a)*.6,rnd(1.6,2.8),0),life:rnd(.45,.75),s0:s*1.15,s1:.35,dis:1});}if(G.ey.scale.x>.5)for(const u of [-1,1])if(Math.random()<.35)elSp({k:'flame',p:YP.red(),pos:G.g.localToWorld(V(u*.36,.26,.92)),vel:V(u*.5,1.3,0),life:.32,s0:.42*s,s1:.1,dis:1});};
  const put=(k,cl)=>G.hs.forEach((q,i)=>{const u=i?-1:1,out=p.clone().addScaledVector(rt,u*(2.7+s*.3)).addScaledVector(n,.5).add(V(0,-2.2+(2.9+H*.3)*k,0)),inn=d.clone().addScaledVector(rt,u*(.55+H*.22)).addScaledVector(n,.25).add(V(0,.12,0));q.g.position.lerpVectors(out,inn,cl);q.g.up.set(0,1,0);q.g.lookAt(d.clone().add(V(0,cl<1?.1:0,0)).addScaledVector(rt,-u*.3));q.g.rotateZ(u*1.15);q.grip(cl*.95);});
  try{
    G.jaw(0);put(0,0);G.g.position.copy(base).add(V(0,-3,0));await wait(160);elSnd('rock',1.8);elSnd('ghost',2);elGround(base.clone().setY(g.y),'crack',YP.blue(),.8,5,2.6,{op:.9,hold:.8});
    await tween(.75,k=>{const e=ez(k);G.g.position.copy(base).add(V(0,-2.6*(1-e)+top*e,0));kFaceCam(G.g);G.g.rotateX(.16);aura(1);put(e,0);B.shake=Math.max(B.shake,.22);const a=rnd(0,6.28);elSp({k:'flame',p:Math.random()<.5?YP.blue():YP.vio(),pos:base.clone().add(V(Math.cos(a)*s*1.2,rnd(0,.5),Math.sin(a)*s*.6)),vel:V(0,rnd(1.5,3.4),0),life:.7,s0:1.3,s1:.4,dis:1});if(Math.random()<.4)fog(kRing(base,rnd(.6,2),a,.3),1.9);});
    /* 目が ともり、口を あける */
    G.ey.scale.setScalar(1);for(const u of [-1,1])elSp({k:'glint',p:'blood',pos:G.g.localToWorld(V(u*.35,.12,1.05)),life:.55,s0:.3,s1:2*s,fw:.2,now:1,hold:.5});elSnd('dark',1.8);
    const y0=G.g.position.clone();await tween(.62,k=>{G.jaw(ez(Math.min(1,k*1.6)));G.g.position.copy(y0).add(V(0,.22*ez(k),0));aura(2);B.shake=Math.max(B.shake,.2);put(1+.12*k,0);G.hs.forEach(q=>q.g.rotateX(Math.sin(k*50)*.03));});
    /* つかむ */
    await tween(.16,k=>put(1.12,k*k));B.shake=.55;elHurt(dM,1);painFace(dM,1.4);c.hitSound();kHit(d,YP.vio(),1.6,.22);sfx('bump');
    await tween(.40,k=>{put(1.12,1);aura(1);dM.position.y=p.y+.25*k+Math.sin(k*60)*.03;B.shake=Math.max(B.shake,.16);if(Math.random()<.6)elSp({k:'flame',p:YP.blue(),pos:kRing(p,rnd(.4,.9),rnd(0,6.28),rnd(0,H)),vel:V(0,2,0),life:.4,s0:.7,s1:.2,dis:1});});
    /* かみつく */
    const a=G.g.position.clone(),b=d.clone().addScaledVector(n,.55).add(V(0,s*.42,0));await tween(.15,k=>{G.g.position.lerpVectors(a,b,k*k);G.jaw(1-.9*k*k);put(1.12,1);});
    scrFlash(.85,110);B.shake=.95;elSnd('ghost',2);elSnd('rock',2);hit=c.impact(dM,d,YP.blue(),2,n);
    for(let i=0;i<16;i++){const q=i/16*6.28;elSp({k:'flame',p:i%2?YP.blue():YP.vio(),pos:d.clone().add(V(Math.cos(q)*.7,rnd(-.3,1.2),Math.sin(q)*.7)),vel:V(Math.cos(q)*rnd(2,4),rnd(1.5,4),Math.sin(q)*rnd(2,4)),drag:1.4,life:rnd(.6,1.05),s0:rnd(.9,1.7),s1:.3,dis:1,now:1});}
  }finally{G.rm();dM.position.copy(p);}
  elGround(g,'ring',YP.blue(),.5,6,.7);elGround(g,'crack',YP.vio(),.8,4.4,1.6,{op:.9,hold:.6});kColumn(g,'fire',YP.blue(),{h:H+3.4,r:1.0,hold:.4});
  await hit;await emit(.5,18,()=>elSp({k:'wisp',p:Math.random()<.5?YP.blue():YP.vio(),pos:kRing(p,rnd(.3,1.6),rnd(0,6.28),rnd(0,1)),vel:V(rnd(-.4,.4),rnd(1.2,2.4),rnd(-.4,.4)),life:.9,s0:.38,s1:.1}));
  await wait(150);aM.visible=true;await finish(back);
};
