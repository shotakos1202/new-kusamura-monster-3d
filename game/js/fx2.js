// fx2.js：技の専用エフェクト（第1弾：ノーマル・ほのお・みず）
// 技データの fx にここの名前を入れると使われる。c = {a,d,n,side,aM,dM,camA,camD,col,dir,impact}
// a / d は攻撃側・受ける側の胸の高さ、n は向き、side は横向き

/* ---------- 共通の部品 ---------- */
// 変化技（能力アップ・ダウン）の色が無いときは、技のタイプの色を使う
function typeColInt(t){const c=(TYPES[t]||[0,'#cccccc'])[1];return parseInt(String(c).replace('#',''),16)||0xcccccc;}
// 弾を飛ばす（弧・回転・軌跡）。着いたら resolve
async function shot(c,o){const {a,d,n}=c;const m=o.mesh||new THREE.Mesh(new THREE.SphereGeometry(o.size||0.18,14,10),new THREE.MeshBasicMaterial({color:o.col,transparent:true,opacity:0.95}));const st=a.clone().addScaledVector(n,0.5).add(o.off||V(0,0,0));m.position.copy(st);battleScene.add(m);
  await tween(o.dur||0.45,k=>{const e=o.ease?o.ease(k):k;m.position.lerpVectors(st,d,e);m.position.y+=Math.sin(k*Math.PI)*(o.arc||0);if(o.spin)m.rotation.x+=o.spin;if(o.trail!==false&&Math.random()<0.85)sp({tex:'glow',color:o.tcol||o.col,c1:o.c1,pos:m.position.clone(),vel:V(rnd(-0.3,0.3),rnd(-0.2,0.4),rnd(-0.3,0.3)),life:o.tl||0.3,s0:(o.size||0.18)*1.8,s1:0.02});if(o.each)o.each(m,k);});battleScene.remove(m);}
// 光の柱（下から上へ）
function pillar(pos,col,h,life,r){const m=new THREE.Mesh(new THREE.CylinderGeometry(r||0.7,(r||0.7)*1.2,h,20,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(pos).add(V(0,h/2,0));battleScene.add(m);
  tween(life,k=>{m.material.opacity=0.55*Math.sin(Math.min(1,k*1.4)*Math.PI*0.5)*(1-k);m.scale.set(1+k*0.3,0.4+k*0.8,1+k*0.3);}).then(()=>{battleScene.remove(m);m.geometry.dispose();m.material.dispose();});}
// うずを巻く粒
function swirl(pos,col,dur,r,h,c1){return emit(dur,90,k=>{const a=k*22+rnd(0,0.3),rr=r*(0.6+0.4*Math.sin(k*9));sp({tex:'glow',color:col,c1,pos:pos.clone().add(V(Math.cos(a)*rr,k*h,Math.sin(a)*rr)),vel:V(-Math.sin(a)*2,0.8,Math.cos(a)*2),life:0.4,s0:0.22,s1:0.03});});}
// 砕けるかけら（落ちる）
function debris(pos,col,n,s){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry((s||0.08)*rnd(0.6,1.4),0),new THREE.MeshStandardMaterial({color:col,roughness:0.8}));meshP(m,{pos:pos.clone().add(V(rnd(-0.3,0.3),rnd(-0.1,0.4),rnd(-0.3,0.3))),vel:V(rnd(-2.5,2.5),rnd(1.5,4),rnd(-2.5,2.5)),life:rnd(0.6,0.9),s0:1,s1:0.6,g:-11,spin:rnd(4,10)});}}
// 地面のゆれ（画面ゆれ＋輪）
function quakeFx(pos,col,pow){B.shake=0.5*pow;for(let i=0;i<3;i++)setTimeout(()=>groundRing(pos,col,2.2+i*1.2,0.6),i*90);}
// 相手が押し流される・のけぞる
async function knockFx(c,dist,dur){const o=c.dM.position.clone();await tween(dur||0.35,k=>{c.dM.position.copy(o).addScaledVector(c.n,Math.sin(k*Math.PI)*(dist||0.4));});c.dM.position.copy(o);}

/* ---------- ノーマル ---------- */
// 大きな爪で3回きりさく
NFX.claw=async c=>{await lunge(c,async t=>{const {d,dM}=c;for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.05,6,30,Math.PI*0.8),new THREE.MeshBasicMaterial({color:c.col||0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.set(0.2,0.3,-0.9+i*0.25);meshP(m,{pos:d.clone().add(V((i-1)*0.18,0.1,0)),life:0.28,s0:0.6,s1:1.5});sfx('slash');await wait(70);}await c.impact(dM,d,c.col||0xffffff,1,c.n);},0.25);};
// くちばしで何度もつつく
NFX.peck=async c=>{const {aM,n,d,dM}=c;const o=aM.position.clone();c.camD();for(let i=0;i<4;i++){const t=dM.position.clone().addScaledVector(n,-0.8);t.y=o.y;await tween(0.07,k=>aM.position.lerpVectors(o,t,k));sp({tex:'star',color:0xffffff,pos:d.clone().add(V(rnd(-0.25,0.25),rnd(-0.2,0.3),0)),life:0.15,s0:0.2,s1:0.8});battleImpactSound(1);flashMon(dM,0xffffff,0.08);await tween(0.07,k=>aM.position.lerpVectors(t,o,k));}await c.impact(dM,d,0xffffff,0.8,n);};
// 砂をかける（命中を下げる）
NFX.sand=async c=>{const {a,d,n,aM}=c;c.camA();await emit(0.6,90,()=>{const v=n.clone().multiplyScalar(rnd(5,7)).add(V(rnd(-0.8,0.8),rnd(0.5,1.8),rnd(-0.8,0.8)));sp({tex:'soft',color:0xd8b878,add:false,pos:aM.position.clone().add(V(0,0.15,0)).addScaledVector(n,0.3),vel:v,life:0.55,s0:0.12,s1:0.35,op:0.85,g:-3});});c.camD();await emit(0.5,40,()=>sp({tex:'soft',color:0xc8a868,add:false,pos:d.clone().add(V(rnd(-0.6,0.6),rnd(-0.4,0.4),rnd(-0.6,0.6))),life:0.7,s0:0.3,s1:0.7,op:0.6}));flashMon(c.dM,0xd8b878,0.3);await camBack(0.3);};
// 声・音の波
NFX.sound=async c=>{const {a,d,n,aM,dM}=c;c.camA();aM.scale.set(1.08,1.12,1.08);setTimeout(()=>aM.scale.setScalar(1),400);const col=c.col||0xfff0c0;for(let i=0;i<6;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.45,k=>{const p=st.clone().lerp(d,k);const r=sp({tex:'ring',color:col,pos:p,life:0.12,s0:0.4+k*1.6,s1:0.5+k*1.8,op:0.7*(1-k*0.5)});});sfx('sel');await wait(90);}c.camD();await wait(380);
  const o=dM.position.clone();await tween(0.4,k=>{dM.position.x=o.x+Math.sin(k*50)*0.05*(1-k);});dM.position.copy(o);if(B.curMv&&B.curMv.p>0)await c.impact(dM,d,col,0.8,n);else flashMon(dM,col,0.3);await camBack(0.3);};
// 空高く舞い上がって急降下
NFX.skydive=async c=>{const {aM,dM,d,n}=c;const o=aM.position.clone();c.camA();await tween(0.35,k=>{aM.position.y=o.y+ez(k)*5;aM.rotation.x=-k*0.6;});aM.visible=false;c.camD();await wait(250);const top=d.clone().add(V(0,5,0)).addScaledVector(n,-1.2);aM.visible=true;
  await tween(0.22,k=>{aM.position.lerpVectors(top,d.clone().addScaledVector(n,-0.6),k*k);sp({tex:'glow',color:0xffffff,pos:aM.position.clone(),life:0.25,s0:0.5,s1:0.05});});await c.impact(dM,d,0xfff4d0,1.2,n);quakeFx(dM.position,0xffffff,0.4);
  await tween(0.3,k=>{aM.position.lerpVectors(d.clone().addScaledVector(n,-0.6),o,ez(k));aM.rotation.x=-0.6*(1-k);});aM.position.copy(o);aM.rotation.x=0;};
// 翼で高速ですり抜ける
NFX.wingdash=async c=>{const {aM,dM,d,n,side}=c;const o=aM.position.clone();c.camD();const far=d.clone().addScaledVector(n,1.5);far.y=o.y;await tween(0.2,k=>{aM.position.lerpVectors(o,far,k);for(let i=0;i<2;i++)sp({tex:'soft',color:0xe8f4ff,pos:aM.position.clone().add(V(0,0.4,0)),life:0.3,s0:0.4,s1:0.1,op:0.6});});
  for(let i=0;i<2;i++)slash(d.clone().add(V(0,0.1*i,0)),0xffffff);await c.impact(dM,d,0xe8f4ff,1,n);await tween(0.3,k=>aM.position.lerpVectors(far,o,ez(k)));aM.position.copy(o);};
// 地面をゆらす
NFX.quake=async c=>{const {aM,dM,d,n}=c;c.camA();const o=aM.position.clone();await tween(0.2,k=>aM.position.y=o.y+Math.sin(k*Math.PI)*0.6);aM.position.copy(o);c.camD();for(let i=0;i<3;i++){quakeFx(dM.position,0xc8a878,0.6);debris(dM.position.clone(),0x8a7458,6,0.1);await wait(160);}await c.impact(dM,d,0xc8a878,1.1,n);await camBack(0.4);};
// 体ごとぶつかる重い一撃（どすこい）
NFX.slam=async c=>{await lunge(c,async()=>{const {dM,d,n}=c;quakeFx(dM.position,0xffffff,0.8);await c.impact(dM,d,0xffe8c0,1.4,n);await knockFx(c,0.6,0.35);},0.5);};
// 舌がのびる
NFX.tongue=async c=>{const {a,d,n,dM}=c;c.camD();const m=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,1,8),new THREE.MeshStandardMaterial({color:0xe86a8a,roughness:0.4}));battleScene.add(m);const st=a.clone().addScaledVector(n,0.3);const L=a.distanceTo(d);
  await tween(0.22,k=>{const len=Math.max(0.01,L*ez(k));m.scale.set(1,len,1);m.position.copy(st).addScaledVector(n,len/2);m.quaternion.setFromUnitVectors(V(0,1,0),n);});await c.impact(dM,d,0xff9ab0,0.9,n);await tween(0.18,k=>{const len=Math.max(0.01,L*(1-k));m.scale.set(1,len,1);m.position.copy(st).addScaledVector(n,len/2);});battleScene.remove(m);};
// よろいを砕く（ひびとかけら）
NFX.crush=async c=>{await lunge(c,async()=>{const {dM,d,n}=c;await c.impact(dM,d,0xffffff,1.1,n);debris(d.clone(),0xb0b8c8,12,0.07);for(let i=0;i<6;i++)sp({tex:'star',color:0xd0e0ff,pos:d.clone().add(V(rnd(-0.4,0.4),rnd(-0.3,0.4),0)),life:0.3,s0:0.15,s1:0.6});},0.35);};
// はさむ（左右から閉じる）
NFX.pinch=async c=>{await lunge(c,async()=>{const {dM,d,n,side}=c;for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.07,6,16,Math.PI*0.7),new THREE.MeshBasicMaterial({color:c.col||0xffe0a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,s*0.5);m.lookAt(d);battleScene.add(m);tween(0.18,k=>m.position.copy(d).addScaledVector(side,s*0.5*(1-k))).then(()=>battleScene.remove(m));}await wait(170);await c.impact(dM,d,c.col||0xffe0a0,1,n);},0.25);};
// デジタルの立方体が流れこむ
NFX.data=async c=>{const {a,d,n,dM}=c;c.camA();const L=a.distanceTo(d);c.camD();await emit(0.7,70,()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.09,0.09),new THREE.MeshBasicMaterial({color:[0x40ffd0,0x60a0ff,0xffffff][Math.floor(rnd(0,3))],transparent:true,blending:THREE.AdditiveBlending}));meshP(m,{pos:a.clone().addScaledVector(n,0.4).add(V(rnd(-0.3,0.3),rnd(-0.3,0.3),rnd(-0.3,0.3))),vel:n.clone().multiplyScalar(L/0.35),life:0.35,s0:1,s1:0.6,spin:6});});
  await c.impact(dM,d,0x40ffd0,1,n);for(let i=0;i<3;i++){const g=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.05,0.05),new THREE.MeshBasicMaterial({color:0x40ffd0,transparent:true,blending:THREE.AdditiveBlending}));meshP(g,{pos:d.clone().add(V(0,(i-1)*0.3,0)),life:0.25,s0:1,s1:1.6});}flashMon(dM,0x40ffd0,0.3);};
// ドット絵の光が爆発（ピクセルノヴァ）
NFX.pixel=async c=>{const {a,d,n,dM}=c;c.camA();await shot(c,{col:0xffffff,size:0.12,dur:0.4,arc:0.3,tcol:0xff60c0,mesh:new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2),new THREE.MeshBasicMaterial({color:0xffffff})),spin:0.3});c.camD();scrFlash(0.5,90);
  for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.1),new THREE.MeshBasicMaterial({color:[0xff4080,0x40ffd0,0xffe040,0x8060ff][i%4],transparent:true,blending:THREE.AdditiveBlending}));meshP(m,{pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.6,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)),life:0.7,s0:1,s1:0.3,drag:2});}await c.impact(dM,d,0xff60c0,1.4,n);};

/* ---------- ほのお ---------- */
// 熱い風が広がる
NFX.heatwave=async c=>{const {a,d,n,side,dM}=c;c.camA();await wait(150);c.camD();await emit(0.75,110,()=>{const off=rnd(-1.4,1.4);sp({tex:'soft',color:0xffa040,c1:0xff2000,pos:a.clone().addScaledVector(n,0.4).addScaledVector(side,off*0.3),vel:n.clone().multiplyScalar(rnd(5,7)).addScaledVector(side,off*1.5).add(V(0,rnd(-0.2,0.6),0)),life:0.55,s0:0.3,s1:1.1,op:0.6});});await c.impact(dM,d,0xff7a20,1.1,n);flashMon(dM,0xff6020,0.4);await camBack(0.3);};
// 足もとから炎の柱
NFX.blaze=async c=>{const {d,dM,n}=c;c.camD();const g=dM.position.clone();for(let i=0;i<3;i++)groundRing(g,0xff8030,1.2+i*0.5,0.5);await wait(250);pillar(g,0xff6a20,4,0.9,0.8);await emit(0.6,120,()=>{const ang=rnd(0,6.28),r=rnd(0,0.7);sp({tex:'glow',color:0xffd060,c1:0xff2000,pos:g.clone().add(V(Math.cos(ang)*r,0.1,Math.sin(ang)*r)),vel:V(0,rnd(3,6),0),life:0.6,s0:0.4,s1:0.05});});await c.impact(dM,d,0xff6a20,1.2,n);await camBack(0.4);};
// 炎をまとった牙
NFX.firefang=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.4,6),new THREE.MeshBasicMaterial({color:0xfff0d0}));m.position.copy(d).add(V(0,s*0.5,0));m.rotation.z=s>0?Math.PI:0;battleScene.add(m);tween(0.14,k=>m.position.y=d.y+s*0.5*(1-k)).then(()=>battleScene.remove(m));}await wait(140);await c.impact(dM,d,0xff6020,1.1,n);for(let i=0;i<20;i++)sp({tex:'glow',color:0xffc040,c1:0xff2000,pos:d.clone(),vel:V(rnd(-2,2),rnd(0.5,3),rnd(-2,2)),life:0.5,s0:0.35,s1:0.04,g:-2});},0.3);};
// 火の粉がいくつも飛ぶ
NFX.embers=async c=>{c.camA();await wait(120);c.camD();const ps=[];for(let i=0;i<5;i++){ps.push(shot(c,{col:0xffb040,c1:0xff2000,size:0.1,dur:0.4,arc:rnd(0.2,0.8),off:V(rnd(-0.3,0.3),rnd(-0.2,0.3),rnd(-0.3,0.3)),tl:0.25}));await wait(70);}await Promise.all(ps);await c.impact(c.dM,c.d,0xff8030,1,c.n);};
// 炎の輪になって転がり込む
NFX.flamewheel=async c=>{const {aM}=c;const ring=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.12,8,24),new THREE.MeshBasicMaterial({color:0xff8030,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false}));ring.position.y=0.5;aM.add(ring);
  const sp0=setInterval(()=>{ring.rotation.x+=0.5;sp({tex:'glow',color:0xffc040,c1:0xff2000,pos:aM.position.clone().add(V(rnd(-0.5,0.5),rnd(0,1),rnd(-0.5,0.5))),vel:V(0,rnd(1,2),0),life:0.35,s0:0.3,s1:0.04});},30);
  await lunge(c,async()=>{await c.impact(c.dM,c.d,0xff6020,1.2,c.n);},0.4);clearInterval(sp0);aM.remove(ring);};
// 大きな火の玉（大砲・噴火）
NFX.fireball=async c=>{const {a,dM,d,n}=c;c.camA();flashL(0xff6020,5,a,2);await emit(0.45,40,k=>{const ang=rnd(0,6.28);sp({tex:'glow',color:0xffd060,c1:0xff2000,pos:a.clone().addScaledVector(n,0.5).add(V(Math.cos(ang)*1.2*(1-k),Math.sin(ang)*1.2*(1-k),0)),vel:V(0,0,0),life:0.3,s0:0.3,s1:0.1});});c.camD();
  await shot(c,{col:0xffa030,c1:0xff2000,size:0.42,dur:0.55,arc:1.2,tl:0.4,each:(m,k)=>{m.scale.setScalar(1+Math.sin(k*30)*0.08);}});scrFlash(0.45,90);await c.impact(dM,d,0xff5010,1.6,n);for(let i=0;i<4;i++)groundRing(dM.position,0xff6020,1.5+i*0.8,0.6);debris(dM.position.clone(),0x5a2a1a,8,0.1);};
// 炎のうず（インフェルノ）
NFX.inferno=async c=>{const {dM,d,n}=c;c.camD();const g=dM.position.clone();await swirl(g,0xffa030,1.0,1.1,2.4,0xff2000);pillar(g,0xff4010,3.5,0.8,1);scrFlash(0.4,90);await c.impact(dM,d,0xff4010,1.5,n);await camBack(0.4);};
// 炎とともに舞う
NFX.firedance=async c=>{const {aM,dM,d,n}=c;c.camA();const o=aM.rotation.y;const s=swirl(aM.position.clone(),0xffb040,0.6,0.9,1.6,0xff2000);await tween(0.6,k=>aM.rotation.y=o+k*Math.PI*4);aM.rotation.y=o;await s;c.camD();await shot(c,{col:0xff8030,c1:0xff2000,size:0.3,dur:0.4,arc:0.5});await c.impact(dM,d,0xff6020,1.3,n);await swirl(dM.position.clone(),0xff8030,0.5,0.8,1.6,0xff2000);};
// あやしい火の玉がまわりをただよう（やけど）
NFX.wisp=async c=>{const {dM,d}=c;c.camD();const fs=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),new THREE.MeshBasicMaterial({color:i===1?0x80c0ff:0xff9a40,transparent:true,blending:THREE.AdditiveBlending}));battleScene.add(m);fs.push(m);}
  await tween(1.2,k=>fs.forEach((m,i)=>{const ang=k*8+i*2.1,r=0.9-k*0.5;m.position.copy(dM.position).add(V(Math.cos(ang)*r,0.6+Math.sin(k*10+i)*0.2,Math.sin(ang)*r));sp({tex:'glow',color:m.material.color.getHex(),pos:m.position.clone(),life:0.25,s0:0.25,s1:0.02});}));fs.forEach(m=>battleScene.remove(m));flashMon(dM,0xff7030,0.5);await camBack(0.3);};

/* ---------- みず ---------- */
// 大波が押しよせる
NFX.wave=async c=>{const {a,d,n,side,dM}=c;c.camA();const w=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,3.6,20,1,true,-0.9,1.8),new THREE.MeshStandardMaterial({color:0x3a90e0,transparent:true,opacity:0.75,side:THREE.DoubleSide,emissive:0x0a3a80,emissiveIntensity:0.3,roughness:0.1}));
  const st=a.clone().addScaledVector(n,-0.5);w.rotation.z=Math.PI/2;w.lookAt(st.clone().add(n));w.rotateX(Math.PI/2);battleScene.add(w);c.camD();
  await tween(0.75,k=>{w.position.copy(st).addScaledVector(n,a.distanceTo(d)*1.2*k);w.position.y=0.4+Math.sin(k*Math.PI)*0.8;w.scale.set(0.6+k*0.6,1,0.6+k*0.6);if(Math.random()<0.8)sp({tex:'soft',color:0xffffff,pos:w.position.clone().add(V(rnd(-1,1),1.2,rnd(-1,1))),vel:V(0,rnd(0.5,2),0),life:0.4,s0:0.3,s1:0.6,op:0.7});});
  await c.impact(dM,d,0x5ab0ff,1.4,n);await knockFx(c,0.5,0.4);await tween(0.3,k=>w.material.opacity=0.75*(1-k));battleScene.remove(w);};
// 水をまとって突っこむ
NFX.aquatackle=async c=>{const {aM}=c;const iv=setInterval(()=>{for(let i=0;i<2;i++)sp({tex:'glow',color:0x7ac8ff,pos:aM.position.clone().add(V(rnd(-0.5,0.5),rnd(0,1),rnd(-0.5,0.5))),vel:V(rnd(-0.5,0.5),rnd(0,1),rnd(-0.5,0.5)),life:0.35,s0:0.25,s1:0.04});},30);
  await lunge(c,async()=>{clearInterval(iv);await c.impact(c.dM,c.d,0x5ab0ff,1.2,c.n);for(let i=0;i<24;i++)sp({tex:'glow',color:0xbfe8ff,pos:c.d.clone(),vel:V(rnd(-3,3),rnd(1,4),rnd(-3,3)),life:0.6,s0:0.2,s1:0.03,g:-8});},0.35);clearInterval(iv);};
// しずくの玉がいくつも
NFX.bubbles=async c=>{c.camA();await wait(100);c.camD();const ps=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,10),new THREE.MeshStandardMaterial({color:0xa8dcff,transparent:true,opacity:0.6,roughness:0.05,emissive:0x2a6ab0,emissiveIntensity:0.3}));ps.push(shot(c,{mesh:m,col:0xa8dcff,size:0.11,dur:0.5+rnd(0,0.2),arc:rnd(0.1,0.5),off:V(rnd(-0.3,0.3),rnd(-0.2,0.3),rnd(-0.3,0.3)),ease:ez}));await wait(60);}await Promise.all(ps);for(let i=0;i<8;i++)sp({tex:'ring',color:0xbfe8ff,pos:c.d.clone().add(V(rnd(-0.4,0.4),rnd(-0.3,0.4),0)),life:0.25,s0:0.1,s1:0.5});await c.impact(c.dM,c.d,0x7ac8ff,0.9,c.n);};
// うずしお（しめつける）
NFX.whirlpool=async c=>{const {dM,d,n}=c;c.camD();const g=dM.position.clone();const t=new THREE.Mesh(new THREE.TorusGeometry(1,0.18,8,30),new THREE.MeshStandardMaterial({color:0x3a90e0,transparent:true,opacity:0.8,emissive:0x0a4090,emissiveIntensity:0.4}));t.rotation.x=Math.PI/2;t.position.copy(g).add(V(0,0.1,0));battleScene.add(t);
  const s=swirl(g,0x9ad8ff,1.0,1.0,1.8);await tween(1.0,k=>{t.rotation.z+=0.3;t.position.y=g.y+0.1+k*1.2;t.scale.setScalar(1.2-k*0.4);});await s;await c.impact(dM,d,0x5ab0ff,1.1,n);await tween(0.25,k=>t.material.opacity=0.8*(1-k));battleScene.remove(t);await camBack(0.3);};
// 激しい水流（ハイドロ）
NFX.hydro=async c=>{const {a,d,n,dM}=c;c.camA();await emit(0.3,40,k=>sp({tex:'glow',color:0x9ad8ff,pos:a.clone().addScaledVector(n,0.5).add(V(Math.cos(k*30)*0.6*(1-k),Math.sin(k*30)*0.6*(1-k),0)),life:0.25,s0:0.2,s1:0.05}));c.camD();const L=a.distanceTo(d);
  await emit(0.7,180,()=>{const q=a.clone().addScaledVector(n,0.45);sp({tex:Math.random()<0.3?'soft':'glow',color:Math.random()<0.5?0x5ab0ff:0xffffff,pos:q,vel:n.clone().multiplyScalar(L/0.25).add(V(rnd(-0.6,0.6),rnd(-0.4,0.4),rnd(-0.6,0.6))),life:0.25,s0:0.3,s1:0.7,op:0.85});});await c.impact(dM,d,0x5ab0ff,1.5,n);await knockFx(c,0.6,0.4);};
// 大きなはさみでつかんで、しぶき
NFX.crab=async c=>{await lunge(c,async()=>{const {d,dM,n,side}=c;for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.6,6),new THREE.MeshStandardMaterial({color:0xe05a3a}));m.position.copy(d).addScaledVector(side,s*0.6);m.rotation.z=s*Math.PI/2;battleScene.add(m);tween(0.16,k=>m.position.copy(d).addScaledVector(side,s*0.6*(1-k*0.7))).then(()=>setTimeout(()=>battleScene.remove(m),120));}
  await wait(170);await c.impact(dM,d,0x7ac8ff,1.3,n);for(let i=0;i<26;i++)sp({tex:'glow',color:0xbfe8ff,pos:d.clone(),vel:V(rnd(-3,3),rnd(1,4),rnd(-3,3)),life:0.6,s0:0.2,s1:0.03,g:-8});},0.3);};
// 貝がらの刃
NFX.shellslash=async c=>{await lunge(c,async()=>{const {d,dM,n}=c;for(let i=0;i<2;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.06,6,28,Math.PI*0.8),new THREE.MeshBasicMaterial({color:i?0xfff0f0:0x9ad8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.set(0.3,0,i?-0.6:0.9);meshP(m,{pos:d.clone(),life:0.3,s0:0.6,s1:1.5});await wait(80);}await c.impact(dM,d,0x9ad8ff,1.1,n);},0.25);};
// 水の輪がひろがる
NFX.ripple=async c=>{const {a,d,n,dM}=c;c.camA();for(let i=0;i<4;i++){const st=a.clone().addScaledVector(n,0.4);tween(0.55,k=>sp({tex:'ring',color:0x7ac8ff,pos:st.clone().lerp(d,k),life:0.1,s0:0.5+k,s1:0.6+k,op:0.7}));await wait(110);}c.camD();await wait(450);for(let i=0;i<3;i++)groundRing(dM.position,0x7ac8ff,1.5+i*0.6,0.6);await c.impact(dM,d,0x7ac8ff,0.9,n);};
// 霧がかかる（命中・回避）
NFX.mist=async c=>{const {dM,d}=c;c.camD();await emit(0.9,50,()=>sp({tex:'soft',color:0xd8ecff,add:false,pos:dM.position.clone().add(V(rnd(-1.4,1.4),rnd(0,1.4),rnd(-1.4,1.4))),vel:V(rnd(-0.3,0.3),rnd(0,0.3),rnd(-0.3,0.3)),life:1.1,s0:0.6,s1:1.4,op:0.45}));flashMon(dM,0xd8ecff,0.4);await camBack(0.4);};
// あわの盾（自分を守る）
NFX.bubbleshield=async c=>{const {aM}=c;c.camA();const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshStandardMaterial({color:0xa8dcff,transparent:true,opacity:0,roughness:0.05,emissive:0x2a6ab0,emissiveIntensity:0.4,depthWrite:false}));const h=Math.max(1,monH(aM));m.position.copy(aM.position).add(V(0,h*0.5,0));m.scale.setScalar(h*0.75);battleScene.add(m);
  sfx('heal');await tween(0.4,k=>{m.material.opacity=0.35*k;m.scale.setScalar(h*0.75*(0.6+0.4*ezo(k)));});for(let i=0;i<12;i++)sp({tex:'ring',color:0xffffff,pos:m.position.clone().add(V(rnd(-0.6,0.6),rnd(-0.6,0.6),rnd(-0.6,0.6))),life:0.4,s0:0.05,s1:0.3});await wait(400);await tween(0.4,k=>m.material.opacity=0.35*(1-k));battleScene.remove(m);await camBack(0.3);};
