// anim.js：進化・ボールで捕まえる・回復アイテムを使う、の専用アニメーション（バトル画面の3D）

/* ---------- 共通 ---------- */
// モンスターを一色の光のシルエットにする（on=false で元の見た目に戻す）
function silhouette(m,on,col){m.traverse(o=>{if(!o.isMesh)return;if(on){if(!o.userData.mat0)o.userData.mat0=o.material;o.material=new THREE.MeshBasicMaterial({color:col||0xffffff,transparent:true,opacity:1});}else if(o.userData.mat0){o.material.dispose&&o.material.dispose();o.material=o.userData.mat0;delete o.userData.mat0;}});}
function silOpacity(m,a){m.traverse(o=>{if(o.isMesh&&o.userData.mat0)o.material.opacity=a;});}
// 画面を暗くする大きな球（カメラもモンスターも中に入る）
function darkDome(){const s=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshBasicMaterial({color:0x05060c,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=-1;battleScene.add(s);return s;}
// 「やめる」ボタン（進化を止めるとき）
function animCancelBtn(label){const b=document.createElement('button');b.textContent=label;b.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;min-height:0;padding:8px 22px;font-size:15px;border-radius:14px;border:2px solid rgba(255,255,255,.8);background:rgba(20,22,36,.55);color:#fff';
  const st={hit:false,el:b};const f=e=>{e&&e.preventDefault&&e.preventDefault();st.hit=true;b.style.opacity=.4;};b.addEventListener('pointerdown',f);st.key=e=>{if(e.key==='x'||e.key==='X'||e.key==='Backspace'||e.key==='Escape')f(e);};addEventListener('keydown',st.key);document.body.appendChild(b);
  st.done=()=>{removeEventListener('keydown',st.key);b.remove();};return st;}

/* ---------- 進化 ---------- */
function evolutionStage(pos,r,h,color){
  const stage=new THREE.Group();
  stage.position.copy(pos);
  battleScene.add(stage);
  const gold=new THREE.Color(0xffc457);
  const light=new THREE.PointLight(color,0,7*h,2);
  light.position.set(0,h,0);
  stage.add(light);
  const orbitMaterial=col=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending});
  const seal=new THREE.Group();
  seal.position.y=0.035;
  stage.add(seal);
  const rings=[];
  for(let i=0;i<3;i++){
    const geometry=new THREE.TorusGeometry(r*(0.65+i*0.21),r*(i===2?0.018:0.011),5,56,i===0?Math.PI*2:Math.PI*(1.38+i*0.18));
    const mat=orbitMaterial(i===0?gold:color);
    const ring=new THREE.Mesh(geometry,mat);
    ring.rotation.x=-Math.PI/2;
    ring.rotation.z=i*1.4;
    seal.add(ring);
    rings.push(ring);
  }
  const marks=new THREE.Group(),markGeometry=new THREE.OctahedronGeometry(r*0.055,0),markMaterial=orbitMaterial(gold);
  seal.add(marks);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,mark=new THREE.Mesh(markGeometry,markMaterial);
    mark.position.set(Math.sin(a)*r*1.18,0,Math.cos(a)*r*1.18);
    mark.scale.set(0.65,0.32,1.9);
    mark.rotation.y=a;
    marks.add(mark);
  }
  const ribbons=[];
  for(let i=0;i<3;i++){
    const orbit=new THREE.Group();
    orbit.position.y=h*0.64;
    const mat=orbitMaterial(i===1?gold:color);
    for(const [width,opacity] of [[0.018,0.76],[0.052,0.22]]){
      const stroke=mat.clone();
      stroke.userData.opacity=opacity;
      const tube=new THREE.Mesh(new THREE.TorusGeometry(r*(0.79+i*0.12),r*width,6,64,Math.PI*1.55),stroke);
      orbit.add(tube);
    }
    mat.dispose();
    orbit.rotation.order='YXZ';
    stage.add(orbit);
    ribbons.push(orbit);
  }
  const seeds=Array.from({length:30},(_,i)=>{
    const material=new THREE.SpriteMaterial({map:i%5===0?TX.star:TX.glow,color:i%3===0?gold:color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const seed=new THREE.Sprite(material);
    stage.add(seed);
    return seed;
  });
  function draw(t,power){
    light.intensity=power*2.4;
    seal.rotation.y=t*0.6;
    rings.forEach((ring,i)=>{ring.material.opacity=power*(0.66-i*0.08);});
    markMaterial.opacity=power*0.82;
    ribbons.forEach((orbit,i)=>{
      orbit.rotation.set(0.85*Math.sin(t*1.2+i*2),t*(1.45+i*0.48)+i*2.1,(i-1)*0.82,'YXZ');
      orbit.scale.setScalar(1.07-power*0.24+i*0.04);
      for(const stroke of orbit.children)stroke.material.opacity=power*stroke.material.userData.opacity;
    });
    seeds.forEach((seed,i)=>{
      const loop=(t*(0.5+power*0.4)+i/30)%1;
      const a=t*(1.5+power*2.2)+i*2.39996;
      const radius=r*(1.42-loop*(0.65+power*0.38));
      seed.position.set(Math.cos(a)*radius,h*(0.1+loop*1.24),Math.sin(a)*radius);
      seed.scale.setScalar(r*(i%5===0?0.18:0.13)*(0.72+power*0.5));
      seed.material.opacity=power*Math.sin(loop*Math.PI)*0.82;
    });
  }
  function remove(){
    battleScene.remove(stage);
    const geometries=new Set(),materials=new Set();
    stage.traverse(node=>{
      if(node.isMesh)geometries.add(node.geometry);
      if(node.isMesh||node.isSprite)materials.add(node.material);
    });
    for(const geometry of geometries)geometry.dispose();
    for(const material of materials)material.dispose();
  }
  return {draw,remove};
}
async function evolutionPhase(duration,update,cancel){
  const steps=Math.ceil(duration/0.14);
  for(let i=0;i<steps&&!cancel.hit;i++)await tween(duration/steps,t=>{if(!cancel.hit)update((i+t)/steps);});
  return !cancel.hit;
}
async function evoAnim(p,to){
  const original=B.pm,pos=original.position.clone(),rotation=original.rotation.y,scale=original.scale.clone();
  await loadModel(to);
  const next=makeMon(to);
  next.position.copy(pos);
  next.rotation.y=rotation;
  next.visible=false;
  battleScene.add(next);
  const size=m=>new THREE.Box3().setFromObject(m).getSize(V(0,0,0));
  const a=size(original),b=size(next);
  const h=Math.max(0.85,a.y,b.y),span=Math.max(a.x,a.z,b.x,b.z,0.75);
  const r=Math.max(0.85,span*0.66),color=new THREE.Color(TYPES[MON[to].t]?.[1]||0xb0f7da).lerp(new THREE.Color(0xd5ffff),0.12);
  const energy=evolutionStage(pos,r,h,color);
  const dome=darkDome();
  const keyPower=bLights.sun.intensity,fillPower=bLights.hemi.intensity;
  function dimStage(amount){
    dome.material.opacity=amount*0.87;
    bLights.sun.intensity=keyPower*(1-amount*0.84);
    bLights.hemi.intensity=fillPower*(1-amount*0.80);
  }

  const opponent=B.em,opponentWasVisible=opponent?.visible;
  if(opponent)opponent.visible=false;
  const ui=$('bui'),tag=$('evoTag'),cb=animCancelBtn('進化を やめる');
  ui.classList.add('evolving');
  tag.textContent='進化の きざし';
  tag.hidden=false;
  const distance=Math.max(2.65,h*2.25,span*1.15/Math.min(1,bcam.aspect));
  function frame(angle,distanceScale,lift){
    const f=rotation+angle,aim=pos.clone().add(V(0,h*0.47+lift,0));
    B.cam.tp.copy(aim).add(V(Math.sin(f)*distance*distanceScale,h*0.18,Math.cos(f)*distance*distanceScale));
    B.cam.tl.copy(aim);
  }
  function pose(model,lift,turn){
    model.position.copy(pos).add(V(0,lift,0));
    model.rotation.y=rotation+turn;
  }
  function restoreOriginal(){
    original.position.copy(pos);
    original.rotation.y=rotation;
    original.scale.copy(scale);
    original.visible=true;
    silhouette(original,false);
  }
  let changed=false;
  const aim=pos.clone().add(V(0,h*0.47,0));
  camGo(aim.clone().add(V(Math.sin(rotation+0.5)*distance,h*0.18,Math.cos(rotation+0.5)*distance)),aim,0.72,false);
  try{
    sfx('evoGather');
    if(!await evolutionPhase(1.15,t=>{
      dimStage(ez(t));
      energy.draw(t,ez(t)*0.65);
      frame(0.5-t*0.24,1.06-t*0.05,0);
    },cb))return false;
    tag.textContent='進化';
    silhouette(original,true,0xfff8d8);
    sfx('evoRise');
    if(!await evolutionPhase(1.72,t=>{
      const lift=h*ez(t)*0.20;
      pose(original,lift,t*0.35);
      energy.draw(1.15+t*2.7,0.65+t*0.35);
      frame(0.26-t*0.50,1.01-t*0.08,lift*0.73);
    },cb))return false;
    silhouette(next,true,0xffffff);
    if(!await evolutionPhase(0.86,t=>{
      const mix=ez(t);
      next.visible=true;
      pose(original,h*0.2,0.35+t*0.26);
      pose(next,h*0.2,0.41+t*0.18);
      silOpacity(original,1-mix);
      silOpacity(next,mix);
      energy.draw(3.85+t*1.6,1);
      frame(-0.24+t*0.32,0.93+t*0.19,h*0.14);
    },cb))return false;

    cb.done();
    changed=true;
    original.visible=false;
    silhouette(original,false);
    battleScene.remove(original);
    B.pm=next;
    silhouette(next,false);
    next.visible=true;
    tag.textContent=MON[to].n;
    sfx('evoReveal');
    scrFlash(0.30,105);
    flashL(0xffe4a6,4,pos.clone().add(V(0,h,0)),5);
    groundRing(pos,0xffdb82,r*2.75,0.9);
    for(let i=0;i<28;i++){
      const a=i*2.39996;
      sp({tex:i%3===0?'star':'glow',color:i%2===0?0xffdfa1:color,pos:pos.clone().add(V(0,h*0.72,0)),
        vel:V(Math.cos(a)*rnd(0.9,2.5),rnd(0.9,2.9),Math.sin(a)*rnd(0.9,2.5)),life:rnd(0.6,1.05),s0:0.23,s1:0.035,g:-1.5});
    }
    await tween(1.35,t=>{
      pose(next,h*0.2*(1-ez(Math.min(1,t*1.7))),0.59*(1-ez(t)));
      energy.draw(5.45+t,1-ez(t));
      dimStage(1-ez(t));
      frame(0.08+t*0.29,1.12-t*0.12,0);
    });
    return true;
  }finally{
    cb.done();
    if(!changed){
      battleScene.remove(next);
      silhouette(next,false);
      restoreOriginal();
      const lightLevel=dome.material.opacity/0.87;
      await tween(0.28,t=>{energy.draw(0,0.32*(1-t));dimStage(lightLevel*(1-t));});
      await camBack(0.35);
    }
    dimStage(0);
    energy.remove();
    battleScene.remove(dome);
    dome.geometry.dispose();
    dome.material.dispose();
    if(opponent)opponent.visible=opponentWasVisible;
    ui.classList.remove('evolving');
    tag.hidden=true;
  }
}

/* ---------- ボールで捕まえる ---------- */
// ふたが開くボール（上半分が後ろの蝶番で開く）。種類で見た目が変わる
// ball：赤と白／ballplus：青に赤い帯2本／ballultra：黒と金。盛り上がった金の飾り・太い金の帯・宝石のボタンで立体的に
function makeBall2(k){k=k||'ball';const g=new THREE.Group();const R=0.16;
  const C={ball:{top:0xe03030,bot:0xf4f4f4,band:0x222222,btn:0xffffff,met:0},ballplus:{top:0x2f6fd8,bot:0xf4f4f4,band:0x222222,btn:0xffffff,met:0},ballultra:{top:0x1a1a22,bot:0xf2f0ea,band:0xd8a830,btn:0x6ae0ff,met:0.55}}[k]||{};
  // ふたが開いたとき内側が透けないよう、殻は両面を描き、切り口に内側のふたをつける
  const topM=new THREE.MeshStandardMaterial({color:C.top,roughness:k==='ballultra'?0.25:0.35,metalness:C.met,side:THREE.DoubleSide});const botM=new THREE.MeshStandardMaterial({color:C.bot,roughness:0.35,side:THREE.DoubleSide});
  const inM=new THREE.MeshStandardMaterial({color:0x2a2a32,roughness:0.6,side:THREE.DoubleSide});
  const gold=new THREE.MeshStandardMaterial({color:0xe0b040,roughness:0.25,metalness:0.85,emissive:0x302000,emissiveIntensity:0.4});const bandM=k==='ballultra'?gold:new THREE.MeshStandardMaterial({color:C.band,roughness:0.5});
  const hinge=new THREE.Group();hinge.position.set(0,0,-R);g.add(hinge);const topG=new THREE.Group();topG.position.z=R;hinge.add(topG);
  topG.add(new THREE.Mesh(new THREE.SphereGeometry(R,24,14,0,Math.PI*2,0,Math.PI/2),topM));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R,24,14,0,Math.PI*2,Math.PI/2,Math.PI/2),botM));
  [g,topG].forEach(o=>{const d=new THREE.Mesh(new THREE.CircleGeometry(R*0.99,24),inM);d.rotation.x=-Math.PI/2;o.add(d);});
  const band=new THREE.Mesh(new THREE.TorusGeometry(R,k==='ballultra'?0.026:0.018,8,32),bandM);band.rotation.x=Math.PI/2;g.add(band);
  if(k==='ballplus'){[-1,1].forEach(sd=>{const st=new THREE.Mesh(new THREE.TorusGeometry(R*0.995,0.012,6,32,Math.PI),new THREE.MeshStandardMaterial({color:0xe03030,roughness:0.4}));st.rotation.set(0,Math.PI/2,0);st.position.x=sd*0.06;st.scale.set(1,1,0.94);topG.add(st);});}
  if(k==='ballultra'){
    // 上半分の左右に盛り上がった金の飾り（H字）と、帯のまわりの鋲
    [-1,1].forEach(sd=>{const arc=new THREE.Mesh(new THREE.TorusGeometry(R*1.01,0.016,8,24,Math.PI*0.42),gold);arc.rotation.set(0,Math.PI/2,0);arc.position.x=sd*0.075;arc.rotation.z=Math.PI*0.04;topG.add(arc);
      const fin=new THREE.Mesh(new THREE.BoxGeometry(0.022,0.05,0.07),gold);fin.position.set(sd*0.11,0.1,0);fin.rotation.z=-sd*0.7;topG.add(fin);});
    const crest=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.016,0.03),gold);crest.position.set(0,R*0.97,0.01);topG.add(crest);
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;if(Math.abs(Math.sin(a))>0.9&&Math.cos(a)>0)continue;const rv=new THREE.Mesh(new THREE.SphereGeometry(0.012,8,6),gold);rv.position.set(Math.sin(a)*(R+0.018),0,Math.cos(a)*(R+0.018));g.add(rv);}}
  const btnM=new THREE.MeshStandardMaterial({color:C.btn,emissive:k==='ballultra'?0x1a6a80:0x000000,emissiveIntensity:1,roughness:0.2,metalness:k==='ballultra'?0.3:0});
  let btn;if(k==='ballultra'){const bz=new THREE.Mesh(CY(0.06,0.065,0.03,16),gold);bz.rotation.x=Math.PI/2;bz.position.z=R+0.006;g.add(bz);btn=new THREE.Mesh(new THREE.OctahedronGeometry(0.04,0),btnM);btn.scale.set(1,1,0.55);btn.position.z=R+0.03;}
  else{btn=new THREE.Mesh(CY(0.045,0.045,0.03,14),btnM);btn.rotation.x=Math.PI/2;btn.position.z=R+0.005;const ring=new THREE.Mesh(new THREE.TorusGeometry(0.048,0.008,6,16),bandM);ring.position.z=R+0.012;g.add(ring);}
  g.add(btn);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData={hinge,btnM,btnE:btnM.emissive.getHex()};return g;}
const ezo=t=>1-Math.pow(1-t,3),ezi=t=>t*t*t;
async function ballAnim(k,ok,shakes){
  const ball=makeBall2(k),ud=ball.userData,em=B.em;
  const st=PPOS.clone().add(V(-0.6,1.3,0.9)),height=monH(em),eh=Math.max(1,height);
  const center=em.position.clone().add(V(0,Math.min(1,height*0.45),0));
  const away=st.clone().sub(center);
  away.y=0;
  away.normalize();

  // 投げ手側の表面を調べ、ボールの外側が触れる位置を狙う。
  em.updateWorldMatrix(true,true);
  const ray=new THREE.Raycaster(center.clone().addScaledVector(away,Math.max(4,eh*2)),away.clone().negate());
  const surface=ray.intersectObject(em,true).find(hit=>hit.object.isMesh&&hit.object.visible);
  const contact=(surface?surface.point:center).clone().addScaledVector(away,0.16);
  ball.position.copy(st);
  ball.rotation.order='YXZ';
  const cameraFacing=()=>Math.atan2(bcam.position.x-ball.position.x,bcam.position.z-ball.position.z);
  battleScene.add(ball);
  camGo(EPOS.clone().add(V(-1.7,1.25+eh*0.3,3.3+eh*0.4)),EPOS.clone().add(V(0,0.55,0)),0.7);
  // 投げる弧と回転を時間で決め、端末の描画速度による差を抑える。
  await tween(0.75,t=>{
    const e=t*(2-t);
    ball.position.lerpVectors(st,contact,e);
    ball.position.y+=Math.sin(e*Math.PI)*1.5;
    ball.rotation.x=-Math.PI*4*e;
    // 飛んでいる間に正面を合わせ、当たる瞬間にボタンを画面側へ向ける。
    ball.rotation.y=cameraFacing()*ezo(t);
    if(Math.random()<0.8)sp({tex:'glow',color:k==='ballultra'?0xffd860:0xffffff,pos:ball.position.clone(),life:0.3,s0:0.13,s1:0.01,op:0.55});
  });
  ball.rotation.x=0;
  ball.rotation.y=cameraFacing();
  sfx('hit');
  flashL(0xffffff,4,contact,3);
  // 一度だけ投げ手側へはね返り、弧の頂点を過ぎてからふたを開く。
  const up=contact.clone().addScaledVector(away,0.42).add(V(0,0.08,0));
  await tween(0.32,t=>{
    ball.position.lerpVectors(contact,up,t*(2-t));
    ball.position.y+=4*t*(1-t)*0.28;
    ball.rotation.x=-Math.sin(Math.PI*t)*0.24;
    ball.rotation.y=cameraFacing();
  });
  // ふたが開いて、赤い光の流れで吸い込む。
  sfx('open');
  await tween(0.25,t=>ud.hinge.rotation.x=-ezo(t)*1.15);
  silhouette(em,true,0xff4040);
  ud.btnM.emissive.setHex(0xff3030);
  const s0=em.scale.x,p0=em.position.clone(),facing=em.rotation.y;
  const stream=emit(0.7,60,()=>{const a=rnd(0,6.28),r=rnd(0.2,0.8);const q=em.position.clone().add(V(Math.cos(a)*r*em.scale.x/s0,rnd(0.1,eh)*em.scale.x/s0,Math.sin(a)*r*em.scale.x/s0));sp({tex:'glow',color:0xff5050,pos:q,vel:up.clone().sub(q).multiplyScalar(2.6),life:0.38,s0:0.16,s1:0.02});});
  const mouth=up.clone().add(V(0,0.1,0));await tween(0.7,t=>{const e=ez(t);em.scale.setScalar(s0*(1-e));em.position.lerpVectors(p0,mouth,e);em.rotation.y=facing+e;silOpacity(em,1-e*0.4);});await stream;
  em.visible=false;silhouette(em,false);em.scale.setScalar(s0);em.position.copy(p0);
  // 捕獲に失敗して再表示する前に、対戦時の向きへ戻す。
  em.rotation.y=facing;
  await tween(0.22,t=>ud.hinge.rotation.x=-1.15*(1-ezi(t)));sfx('bump');ud.btnM.emissive.setHex(ud.btnE);await wait(150);
  // 落ちて、はずみながら止まる
  const gy=EPOS.y+0.16;
  // 着地点にカメラを向け、跳ね返りで生じた画面左右のずれを解消する。
  const landing=up.clone();landing.y=gy;
  camGo(B.cam.tp.clone(),landing.clone(),0.42,false);
  await tween(0.42,t=>{ball.position.y=up.y+(gy-up.y)*t*t;});
  for(const [hh,dd] of [[0.3,0.34],[0.11,0.22],[0.035,0.13]]){sfx('bump');await tween(dd,t=>ball.position.y=gy+Math.sin(t*Math.PI)*hh);}ball.position.y=gy;
  // ゆれる：ゆっくり傾いて戻る。ボタンが赤く光る
  for(let i=0;i<shakes;i++){await wait(420);sfx('bump');await tween(0.55,t=>{const env=Math.sin(t*Math.PI);ball.rotation.z=Math.sin(t*Math.PI*2)*0.5*env;ud.btnM.emissive.setHex(env>0.3?0xff3030:ud.btnE);});ball.rotation.z=0;ud.btnM.emissive.setHex(ud.btnE);}
  await wait(450);
  if(ok){sfx('lock');ud.btnM.emissive.setHex(0xffe060);for(let i=0;i<28;i++)sp({tex:'star',color:0xffe060,pos:ball.position.clone().add(V(0,0.2,0)),vel:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),life:0.9,s0:0.25,s1:0.05,g:-4});groundRing(ball.position,0xffe060,1.5,0.7);
    await wait(260);sfx('catch');const c0=new THREE.Color(0xffe060),c1=new THREE.Color(ud.btnE);await tween(0.8,t=>ud.btnM.emissive.copy(c0.clone().lerp(c1,ez(t))));return ball;}
  // 失敗：ふたが勢いよく開いて飛び出す
  sfx('open');await tween(0.14,t=>ud.hinge.rotation.x=-ezo(t)*1.4);flashL(0xffffff,5,ball.position,4);sp({tex:'star',color:0xffffff,pos:ball.position.clone().add(V(0,0.2,0)),life:0.35,s0:0.3,s1:2});
  em.visible=true;silhouette(em,true,0xff6060);em.scale.setScalar(0.01);await tween(0.4,t=>em.scale.setScalar(s0*Math.max(0.01,ezo(t)*(1+Math.sin(t*Math.PI)*0.1))));em.scale.setScalar(s0);await tween(0.3,t=>silOpacity(em,1-t));silhouette(em,false);
  await tween(0.2,t=>ball.scale.setScalar(1-t));battleScene.remove(ball);return null;}

/* ---------- 回復アイテムを使う ---------- */
// びんが現れて傾き、しずくが降りかかる → 緑（元気回復は金色）の光がらせんに昇る
async function itemAnim(k,m3){const it=ITEMS[k]||{};const rev=!!it.revive,col=rev?0xffd860:(it.cure?0x8ad8ff:0x7dff9a);const pos=m3.position.clone(),h=Math.max(1,monH(m3));
  camGo(pos.clone().add(V(1.6,0.9+h*0.4,2.4+h*0.4)),pos.clone().add(V(0,h*0.5,0)),0.45);
  const bt=new THREE.Group();const glass=new THREE.MeshStandardMaterial({color:rev?0xffe8a0:0xb8ffd0,transparent:true,opacity:0.75,roughness:0.1,emissive:col,emissiveIntensity:0.25});
  mk(CY(0.12,0.14,0.3,12),glass,0,0,0,bt);mk(CY(0.05,0.08,0.1,10),glass,0,0.2,0,bt);mk(CY(0.055,0.055,0.06,10),M(rev?0xd8a020:0xd84848),0,0.28,0,bt);bt.position.copy(pos).add(V(0,h+0.7,0));bt.scale.setScalar(0.01);battleScene.add(bt);
  await tween(0.25,t=>bt.scale.setScalar(Math.sin(t*Math.PI/2)*1.4));sfx('sel');await tween(0.3,t=>bt.rotation.z=t*2.2);sfx('spray');
  await emit(0.6,50,()=>sp({tex:'glow',color:col,pos:bt.position.clone().add(V(-0.25,-0.05,0)),vel:V(rnd(-0.5,0.5),rnd(-2.6,-1.6),rnd(-0.5,0.5)),life:0.5,s0:0.13,s1:0.04,g:-3}));
  await tween(0.2,t=>bt.scale.setScalar(1.4*(1-t)));battleScene.remove(bt);
  if(rev){const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,h*3,20,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.4,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));pl.position.copy(pos).add(V(0,h*1.5,0));battleScene.add(pl);tween(0.9,t=>pl.material.opacity=0.4*(1-t)).then(()=>battleScene.remove(pl));}
  flashMon(m3,col,0.35);sfx('heal');groundRing(pos,col,1.9,0.6);
  await emit(0.8,60,t=>{const a=t*16,r=0.75*(1-t*0.4);sp({tex:Math.random()<0.25?'star':'glow',color:col,pos:pos.clone().add(V(Math.cos(a)*r,0.1+t*h*1.3,Math.sin(a)*r)),vel:V(0,0.6,0),life:0.6,s0:0.17,s1:0.02});});
  await camBack(0.35);}

// メニュー（フィールド）で使ったとき：対象のカードを光らせる
function menuHealFx(i){setTimeout(()=>{document.querySelectorAll('#mnu [data-i="'+i+'"]').forEach(el=>{el.classList.remove('mheal');void el.offsetWidth;el.classList.add('mheal');});},30);}
