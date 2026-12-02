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
// 暗転 → 白く光るシルエット → 前後の姿が入れ替わりながら速くなる → 光がはじけて新しい姿。
// 途中で「やめる」（またはXキー）を押すと進化をやめられる。戻り値：進化したら true
async function evoAnim(p,to){const m0=B.pm,pos=m0.position.clone(),ry=m0.rotation.y;await loadModel(to);
  const m1=makeMon(to);m1.position.copy(pos);m1.rotation.y=ry;m1.visible=false;battleScene.add(m1);
  const dome=darkDome();const h0=Math.max(1,monH(m0)),h1=Math.max(1,monH(m1)),h=Math.max(h0,h1);
  const fwd=V(Math.sin(ry),0,Math.cos(ry));camGo(pos.clone().addScaledVector(fwd,2.6+h*0.8).add(V(0.5,h*0.55,0)),pos.clone().add(V(0,h*0.45,0)),0.9);
  await tween(0.8,k=>dome.material.opacity=k*0.88);
  // 光の柱と、まわりから集まる光
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.2,h*2.6,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));pillar.position.copy(pos).add(V(0,h*1.2,0));battleScene.add(pillar);
  silhouette(m0,true,0xffffff);sfx('evo');
  await emit(1.2,70,k=>{const a=rnd(0,6.28),r=2.4-k*1.2;sp({tex:'glow',color:Math.random()<0.5?0xfff4c0:0xbfe8ff,pos:pos.clone().add(V(Math.cos(a)*r,rnd(0,h*1.4),Math.sin(a)*r)),vel:V(-Math.cos(a)*r*1.4,rnd(0.2,0.8),-Math.sin(a)*r*1.4),life:0.6,s0:0.18,s1:0.03});pillar.material.opacity=k*0.35;});
  // 入れ替わり（だんだん速く）。途中でやめられる
  silhouette(m1,true,0xffffff);const cb=animCancelBtn('やめる（進化させない）');let cancel=false,t=0,iv=0.55,showNew=false;
  while(t<4.2){if(cb.hit){cancel=true;break;}showNew=!showNew;m0.visible=!showNew;m1.visible=showNew;const s=1+Math.sin(t*9)*0.04;(showNew?m1:m0).scale.multiplyScalar(s);
    sp({tex:'ring',color:0xffffff,pos:pos.clone().add(V(0,h*0.5,0)),life:0.25,s0:h*0.6,s1:h*1.4,op:0.5});await wait(iv*1000);(showNew?m1:m0).scale.multiplyScalar(1/s);t+=iv;iv=Math.max(0.05,iv*0.8);}
  cb.done();
  if(cancel){m1.visible=false;m0.visible=true;battleScene.remove(m1);sfx('run');await tween(0.5,k=>{pillar.material.opacity=0.35*(1-k);silOpacity(m0,1-k*0.0);});silhouette(m0,false);battleScene.remove(pillar);await tween(0.6,k=>dome.material.opacity=0.88*(1-k));battleScene.remove(dome);await camBack(0.4);return false;}
  // はじける
  m0.visible=false;m1.visible=true;battleScene.remove(m0);B.pm=m1;scrFlash(1,160);sfx('hit');
  for(let i=0;i<3;i++)groundRing(pos,i===1?0xbfe8ff:0xffffff,2.2+i*1.1,0.8);
  for(let i=0;i<50;i++)sp({tex:Math.random()<0.4?'star':'glow',color:[0xffe080,0xffffff,0xbfe8ff][i%3],pos:pos.clone().add(V(0,h*0.6,0)),vel:V(rnd(-3,3),rnd(1,4.5),rnd(-3,3)),life:1.1,s0:0.28,s1:0.04,g:-4});
  await tween(0.7,k=>{silOpacity(m1,1-k);pillar.material.opacity=0.35*(1-k);});silhouette(m1,false);battleScene.remove(pillar);
  const sb=m1.scale.x;await tween(0.6,k=>{m1.scale.setScalar(sb*(1+Math.sin(k*Math.PI)*0.12));});m1.scale.setScalar(sb);
  sfx('get');await tween(0.7,k=>dome.material.opacity=0.88*(1-k));battleScene.remove(dome);
  return true;}

/* ---------- ボールで捕まえる ---------- */
// ふたが開くボール（上半分が後ろの蝶番で開く）
function makeBall2(){const g=new THREE.Group();const red=M(0xe03030,{flatShading:false,roughness:0.35}),wh=M(0xf4f4f4,{flatShading:false,roughness:0.35}),bk=M(0x222222);
  const hinge=new THREE.Group();hinge.position.set(0,0,-0.16);g.add(hinge);const top=new THREE.Mesh(new THREE.SphereGeometry(0.16,18,12,0,Math.PI*2,0,Math.PI/2),red);top.position.z=0.16;hinge.add(top);
  const bot=new THREE.Mesh(new THREE.SphereGeometry(0.16,18,12,0,Math.PI*2,Math.PI/2,Math.PI/2),wh);g.add(bot);const band=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.018,6,24),bk);band.rotation.x=Math.PI/2;g.add(band);
  const btnM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x000000,emissiveIntensity:1});const btn=new THREE.Mesh(CY(0.045,0.045,0.03,12),btnM);btn.rotation.x=Math.PI/2;btn.position.z=0.165;g.add(btn);
  [top,bot,band,btn].forEach(o=>o.castShadow=true);g.userData={hinge,btnM};return g;}
async function ballAnim(k,ok,shakes){const ball=makeBall2();const ud=ball.userData;const st=PPOS.clone().add(V(-0.6,1.4,0.8));const eh=Math.max(1,monH(B.em));const en=EPOS.clone().add(V(0,Math.min(0.9,eh*0.4),0));
  ball.position.copy(st);battleScene.add(ball);camGo(EPOS.clone().add(V(-1.6,1.2+eh*0.3,3.2+eh*0.4)),EPOS.clone().add(V(0,0.5,0)),0.5);
  // 投げる（回転しながら弧を描く。軌跡つき）
  await tween(0.62,t=>{ball.position.lerpVectors(st,en,t);ball.position.y+=Math.sin(t*Math.PI)*1.7;ball.rotation.x-=0.45;if(Math.random()<0.7)sp({tex:'glow',color:0xffffff,pos:ball.position.clone(),life:0.25,s0:0.12,s1:0.01,op:0.6});});
  sfx('hit');ball.rotation.set(0,Math.atan2(PPOS.x-EPOS.x,PPOS.z-EPOS.z),0);flashL(0xffffff,6,en,4);
  // ふたが開いて、赤い光で吸い込む
  sfx('open');await tween(0.18,t=>ud.hinge.rotation.x=-t*1.1);const em=B.em;silhouette(em,true,0xff4040);
  await emit(0.5,40,()=>{const a=rnd(0,6.28),r=rnd(0.3,0.9);sp({tex:'glow',color:0xff5050,pos:em.position.clone().add(V(Math.cos(a)*r,rnd(0.1,eh),Math.sin(a)*r)),vel:en.clone().sub(em.position).multiplyScalar(2.2),life:0.4,s0:0.16,s1:0.02});});
  const s0=em.scale.x;await tween(0.35,t=>{em.scale.setScalar(s0*(1-t));em.position.lerpVectors(EPOS,en,t);silOpacity(em,1-t*0.5);});em.visible=false;silhouette(em,false);em.scale.setScalar(s0);em.position.copy(EPOS);
  await tween(0.14,t=>ud.hinge.rotation.x=-1.1*(1-t));sfx('bump');
  // 落ちて2回はねる
  const gy=EPOS.y+0.16;await tween(0.38,t=>{ball.position.y=en.y+(gy-en.y)*t*t;});sfx('bump');await tween(0.22,t=>ball.position.y=gy+Math.sin(t*Math.PI)*0.3);sfx('bump');await tween(0.14,t=>ball.position.y=gy+Math.sin(t*Math.PI)*0.1);
  // ゆれる（ボタンが赤く光る）
  for(let i=0;i<shakes;i++){await wait(360);sfx('bump');ud.btnM.emissive.setHex(0xff3030);await tween(0.38,t=>ball.rotation.z=Math.sin(t*Math.PI*2)*0.5);ball.rotation.z=0;ud.btnM.emissive.setHex(0x000000);}
  await wait(400);
  if(ok){sfx('lock');ud.btnM.emissive.setHex(0xffe060);for(let i=0;i<26;i++)sp({tex:'star',color:0xffe060,pos:ball.position.clone().add(V(0,0.2,0)),vel:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),life:0.8,s0:0.25,s1:0.05,g:-4});groundRing(ball.position,0xffe060,1.4,0.6);
    await wait(250);sfx('catch');await tween(0.5,t=>ud.btnM.emissive.setHex(t<0.5?0xffe060:0x000000));return ball;}
  // 失敗：ふたが勢いよく開いて飛び出す
  sfx('open');await tween(0.12,t=>ud.hinge.rotation.x=-t*1.4);flashL(0xffffff,5,ball.position,4);sp({tex:'star',color:0xffffff,pos:ball.position.clone().add(V(0,0.2,0)),life:0.3,s0:0.3,s1:2});
  em.visible=true;silhouette(em,true,0xff6060);await tween(0.3,t=>em.scale.setScalar(s0*Math.sin(t*Math.PI/2)));em.scale.setScalar(s0);await tween(0.25,t=>silOpacity(em,1-t));silhouette(em,false);battleScene.remove(ball);return null;}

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
