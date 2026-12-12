// fx7.js：各タイプ上位3つの技（専用技をのぞく）の演出。専用技につぐ豪華さにする。部品は fx2〜fx6 のものを使う

/* ---------- このファイルの共通部品 ---------- */
// 溜め：空を暗くし、カメラが攻撃側を回りこみ、力が集まる（返り値で空を戻す）
async function rise(c,col,o={}){const {aM,n}=c;const back=await tintSky(o.sky||0x05060c,o.op==null?0.45:o.op,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n),dur=o.dur||0.9;
  const orb=camOrbit(aM.position.clone(),2.6+h*0.6,o.camH==null?0.4:o.camH,a0+(o.a0==null?0.9:o.a0),a0+(o.a1==null?0.2:o.a1),dur,aM.position.clone().add(V(0,h*0.6,0)));
  const mc=o.circle===false?null:magicCircle(aM.position.clone().add(V(0,0.08,0)),col,1.1);await Promise.all([orb,o.during?o.during(h):charge(aM.position.clone(),col,dur*0.85,1.5)]);flashMon(aM,col,0.5);if(mc)mc.stop();return back;}
async function finish(back){await back(0.5);await camBack(0.4);}
// 横から両者を映す
function sideCam(c,dist,h,k,dur){const m=c.aM.position.clone().lerp(c.dM.position,k==null?0.5:k);return camGo(m.clone().addScaledVector(c.side,dist||5.5).add(V(0,h==null?2.2:h,0)),m.clone().add(V(0,0.6,0)),dur||0.4,false);}
// 相手を正面寄りから映す
function tgtCam(c,back,off,h,lookH,dur){const p=c.dM.position.clone();return camGo(p.clone().addScaledVector(c.n,-(back||4)).addScaledVector(c.side,off==null?2:off).add(V(0,h==null?1:h,0)),p.clone().add(V(0,lookH==null?0.8:lookH,0)),dur||0.4,false);}
// 爆発（色2つ、広がる輪つき）
function boom(pos,col,c1,n,pw){for(let i=0;i<(n||30);i++)sp({tex:'glow',color:i%3?col:0xffffff,c1:c1,pos:pos.clone(),vel:V(rnd(-1,1),rnd(-0.3,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,6)*(pw||1)),life:0.55,s0:0.45,s1:0.04,drag:3});for(let i=0;i<3;i++)setTimeout(()=>groundRing(pos,col,1.4+i*0.9,0.6),i*90);}
// 煙のかさ
function smoke(pos,col,n){for(let i=0;i<(n||14);i++)sp({tex:'soft',color:col||0x3a3030,add:false,pos:pos.clone().add(V(rnd(-0.5,0.5),rnd(0,0.6),rnd(-0.5,0.5))),vel:V(rnd(-1.2,1.2),rnd(1,2.5),rnd(-1.2,1.2)),life:1.2,s0:0.5,s1:1.6,op:0.6});}
// 上向きの矢じるし（能力アップの印）
async function statArrows(m,cols){const h=Math.max(1,monH(m));for(const col of cols){for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.28,3),new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending}));meshP(t,{pos:m.position.clone().add(V(rnd(-0.6,0.6),rnd(0.1,h*0.6),rnd(-0.6,0.6))),vel:V(0,2.4,0),life:0.6,s0:1,s1:0.6});}await wait(140);}}
// 地面から生える円すい（木・岩・氷の柱）を順番に
async function spikeRing(cen,n,r,make,h,col){const ms=[];for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-0.15,0.15);const m=make();m.position.copy(cen).add(V(Math.cos(a)*r,-h,Math.sin(a)*r));battleScene.add(m);ms.push(m);tween(0.22,k=>m.position.y=cen.y-h+ezo(k)*h*1.05);if(col)debris(m.position.clone().add(V(0,h,0)),col,2,0.06);await wait(35);}return ms;}
async function sinkAll(ms,h){await tween(0.35,k=>ms.forEach(m=>m.position.y-=h*0.06));ms.forEach(m=>battleScene.remove(m));}
const coneM=(r,h,col,em)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),new THREE.MeshStandardMaterial({color:col,emissive:em||0x000000,emissiveIntensity:em?0.5:0,roughness:0.8,flatShading:true}));m.geometry.translate(0,h/2,0);return m;};
// 雲（暗い雲を頭上に集める）
function cloudsAt(pos,col,n,r){for(let i=0;i<(n||24);i++)sp({tex:'soft',color:col||0x20202a,add:false,pos:pos.clone().add(V(rnd(-r||-2.5,r||2.5),rnd(3.2,4.2),rnd(-r||-2.5,r||2.5))),life:2.2,s0:1.2,s1:1.8,op:0.75});}

/* ---------- ノーマル ---------- */
// ピクセルノヴァ：色とりどりの四角が集まり、巨大な光の球が新星のようにはじける
NFX.x_pixelnova=async c=>{const {aM,dM,d,n}=c;const cols=[0xff5a8a,0xffd040,0x60e090,0x60b0ff,0xc080ff];const back=await rise(c,0xffffff,{sky:0x04040c,op:0.6,dur:1.2,during:h=>emit(1.1,110,()=>{const q=aM.position.clone().add(V(rnd(-2.5,2.5),rnd(0,2.5),rnd(-2.5,2.5)));const m=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.1),new THREE.MeshBasicMaterial({color:cols[Math.floor(rnd(0,5))]}));meshP(m,{pos:q,vel:aM.position.clone().add(V(0,h*0.6,0)).sub(q).multiplyScalar(1.9),life:0.5,s0:1,s1:0.2,spin:6});})});
  const ball=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending}));c.camA();sideCam(c,5,1.6);await wait(200);
  await shot(c,{mesh:ball,col:0xffffff,size:0.5,dur:0.55,arc:0.6,tl:0.4,each:m=>{m.rotation.x+=0.2;m.rotation.y+=0.25;const q=m.position.clone();const b=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.08,0.08),new THREE.MeshBasicMaterial({color:cols[Math.floor(rnd(0,5))]}));meshP(b,{pos:q,vel:V(rnd(-1,1),rnd(-1,1),rnd(-1,1)),life:0.4,s0:1,s1:0.2});}});
  tgtCam(c,4.5,2.2,1.2,0.8,0.25);for(let f=0;f<3;f++){scrFlash(0.7-f*0.2,60);await wait(90);}
  for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.13,0.13),new THREE.MeshBasicMaterial({color:cols[i%5]}));meshP(m,{pos:d.clone(),vel:V(rnd(-1,1),rnd(-0.4,1.2),rnd(-1,1)).normalize().multiplyScalar(rnd(3,8)),life:0.9,s0:1.3,s1:0.3,drag:2,spin:8});}
  const nova=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false}));nova.position.copy(d);battleScene.add(nova);
  quakeFx(dM.position,0xffffff,1);const hit=c.impact(dM,d,0xffffff,2,n);await tween(0.5,k=>{nova.scale.setScalar(0.2+k*2.6);nova.material.opacity=0.8*(1-k);});battleScene.remove(nova);await hit;await finish(back);};
// そらのおう：空高く昇って星のように光り、白い風をまとって急降下する
NFX.x_skyking=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x0a1830,0.35,0.3);const o=aM.position.clone(),h=Math.max(1,monH(aM));c.camA();await swirl(o.clone(),0xe8fff4,0.5,1,2);
  camGo(o.clone().addScaledVector(n,-3).addScaledVector(side,1.5).add(V(0,0.3,0)),o.clone().add(V(0,4,0)),0.4,false);const top=o.clone().add(V(0,9,0));
  await tween(0.5,k=>{aM.position.lerpVectors(o,top,ez(k));sp({tex:'soft',color:0xffffff,pos:aM.position.clone(),life:0.4,s0:0.4,s1:0.1,op:0.7});});aM.visible=false;sp({tex:'star',color:0xffffff,pos:top.clone().add(V(0,-3,0)),life:0.5,s0:0.4,s1:1.5});await wait(500);
  tgtCam(c,5,2.5,0.6,1,0.3);const hit=dM.position.clone().addScaledVector(n,-0.4).add(V(0,0.6,0));const st=hit.clone().add(V(0,8,0)).addScaledVector(n,-3);aM.visible=true;
  await tween(0.28,k=>{aM.position.lerpVectors(st,hit,k*k);for(let i=0;i<3;i++)sp({tex:'soft',color:0xe8fff4,pos:aM.position.clone().add(V(rnd(-0.4,0.4),rnd(0,0.8),rnd(-0.4,0.4))),life:0.35,s0:0.5,s1:0.1,op:0.8});const cone=sp({tex:'ring',color:0xffffff,pos:aM.position.clone(),life:0.15,s0:0.6,s1:1.2,op:0.6});});
  scrFlash(0.8,120);quakeFx(dM.position,0xe8fff4,1.1);debris(dM.position.clone(),0x8a7a60,14,0.1);smoke(dM.position.clone(),0xd8d0c0,12);await c.impact(dM,d,0xe8fff4,2,n);await tween(0.4,k=>aM.position.lerpVectors(hit,o,ez(k)));aM.position.copy(o);await finish(back);};
// リブート：光の格子が体をつつみ、走査してすべてを元にもどす
NFX.x_reboot=async c=>{const {aM}=c;const back=await rise(c,0x60ffd0,{sky:0x001410,op:0.5,dur:0.8,circle:false});const h=Math.max(1,monH(aM));
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(1,1,h+0.6,24,6,true),new THREE.MeshBasicMaterial({color:0x60ffd0,wireframe:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending}));cyl.position.copy(aM.position).add(V(0,(h+0.6)/2,0));battleScene.add(cyl);
  await tween(0.4,k=>{cyl.material.opacity=0.6*k;cyl.rotation.y+=0.03;});const pl=new THREE.Mesh(new THREE.RingGeometry(0.1,1.05,32),new THREE.MeshBasicMaterial({color:0xa0ffe8,transparent:true,opacity:0.7,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));pl.rotation.x=-Math.PI/2;battleScene.add(pl);
  for(let r=0;r<3;r++)await tween(0.4,k=>{const kk=r%2?1-k:k;pl.position.copy(aM.position).add(V(0,kk*(h+0.5),0));cyl.rotation.y+=0.04;const m=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.07,0.07),new THREE.MeshBasicMaterial({color:Math.random()<0.5?0x60ffd0:0xffffff}));const a=rnd(0,6.28);meshP(m,{pos:pl.position.clone().add(V(Math.cos(a),0,Math.sin(a))),vel:V(Math.cos(a)*1.5,rnd(-0.5,0.5),Math.sin(a)*1.5),life:0.5,s0:1,s1:0.2});});
  battleScene.remove(pl);scrFlash(0.5,90);sfx('heal');flashMon(aM,0x60ffd0,0.7);for(let i=0;i<3;i++)groundRing(aM.position,0x60ffd0,1.2+i*0.6,0.5);await tween(0.35,k=>cyl.material.opacity=0.6*(1-k));battleScene.remove(cyl);await finish(back);};

/* ---------- ほのお ---------- */
// グレンほう：炎の大球をためて撃ち、きのこ雲のように爆発する
NFX.x_gurenhou=async c=>{const {a,aM,dM,d,n}=c;const back=await rise(c,0xff6020,{sky:0x1a0600,op:0.5,dur:0.8});const b=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending}));b.position.copy(a).addScaledVector(n,0.8).add(V(0,0.4,0));b.scale.setScalar(0.1);battleScene.add(b);c.camA();
  await emit(0.9,90,k=>{b.scale.setScalar(0.1+ezo(k)*1.4);const a2=rnd(0,6.28),r=1.2*(1-k)+0.4;sp({tex:'glow',color:0xffc040,c1:0xff2000,pos:b.position.clone().add(V(Math.cos(a2)*r,rnd(-0.5,0.5),Math.sin(a2)*r)),vel:b.position.clone().sub(b.position.clone().add(V(Math.cos(a2)*r,0,Math.sin(a2)*r))).multiplyScalar(2.5),life:0.4,s0:0.3,s1:0.05});flashL(0xff6010,4,b.position,2);});
  battleScene.remove(b);aM.position.addScaledVector(n,-0.3);setTimeout(()=>aM.position.addScaledVector(n,0.3),200);sideCam(c,6,1.8,0.5,0.3);const fb=new THREE.Mesh(new THREE.SphereGeometry(0.42,18,12),new THREE.MeshBasicMaterial({color:0xffd080}));
  await shot(c,{mesh:fb,col:0xffa040,size:0.42,dur:0.45,arc:0.3,tl:0.5,tcol:0xff4010,each:m=>{for(let i=0;i<4;i++){const a2=rnd(0,6.28);sp({tex:'glow',color:0xff6020,c1:0x600000,pos:m.position.clone().add(V(Math.cos(a2)*0.4,Math.sin(a2)*0.4,0)),vel:V(0,0.6,0),life:0.4,s0:0.4,s1:0.05});}}});
  tgtCam(c,5,2.5,1,1.4,0.25);scrFlash(0.9,140);boom(d,0xffa040,0xff2000,40,1.3);pillar(dM.position.clone(),0xff6020,5,0.9,0.8);smoke(dM.position.clone().add(V(0,2.5,0)),0x3a2a20,18);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,0.2,8,32),new THREE.MeshBasicMaterial({color:0x5a4030,transparent:true,opacity:0.7}));ring.rotation.x=Math.PI/2;ring.position.copy(dM.position).add(V(0,0.3,0));battleScene.add(ring);quakeFx(dM.position,0xff6020,1.1);
  const hit=c.impact(dM,d,0xff6020,2,n);await tween(0.7,k=>{ring.scale.setScalar(0.5+k*3);ring.material.opacity=0.7*(1-k);});battleScene.remove(ring);await hit;await finish(back);};
// インフェルノ：足もとに火の割れ目が広がり、溶岩が噴き出して炎の柱がつつむ
NFX.x_inferno=async c=>{const {dM,d,n}=c;const back=await rise(c,0xff4010,{sky:0x200400,op:0.55,dur:0.7});const p=dM.position.clone();tgtCam(c,4.8,2.6,2.2,0.6,0.4);
  for(let i=0;i<8;i++){const a=i/8*6.28;emit(0.5,30,k=>sp({tex:'glow',color:0xff6010,c1:0x600000,pos:p.clone().add(V(Math.cos(a)*k*1.8,0.1,Math.sin(a)*k*1.8)),life:0.9,s0:0.25,s1:0.1}));}B.shake=0.25;await wait(600);
  for(let i=0;i<6;i++){const a=i/6*6.28+0.3;const q=p.clone().add(V(Math.cos(a)*1.4,0,Math.sin(a)*1.4));pillar(q,0xff5010,2.6,0.5,0.3);emit(0.3,40,()=>sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:q.clone(),vel:V(rnd(-0.8,0.8),rnd(4,6),rnd(-0.8,0.8)),life:0.6,s0:0.35,s1:0.05,g:-6}));battleImpactSound(0.6);await wait(90);}
  scrFlash(0.8,130);const dome=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xff5010,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false}));dome.position.copy(p);battleScene.add(dome);
  const hit=c.impact(dM,d,0xff4010,2,n);await Promise.all([tween(0.7,k=>{dome.scale.setScalar(0.4+ezo(k)*2.2);dome.material.opacity=0.6*(1-k);}),emit(0.8,120,()=>{const a=rnd(0,6.28),r=rnd(0,1.4);sp({tex:'glow',color:0xffc040,c1:0xff2000,pos:p.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r)),vel:V(0,rnd(3,5),0),life:0.5,s0:0.4,s1:0.05});})]);battleScene.remove(dome);await hit;smoke(p,0x3a2a20,12);await finish(back);};
// ほむらのまい：炎の竜をまとって舞い、炎の翼がひらく
NFX.x_homuramai=async c=>{const {aM,n,side}=c;const back=await tintSky(0x1a0600,0.45,0.3);const o=aM.rotation.y,h=Math.max(1,monH(aM)),a0=angOf(n);const orb=camOrbit(aM.position.clone(),3+h*0.5,0.5,a0+0.3,a0+2.4,1.5,aM.position.clone().add(V(0,h*0.6,0)));
  await Promise.all([orb,tween(1.4,k=>aM.rotation.y=o+ez(k)*Math.PI*4),serpent(helix(aM.position.clone(),1,h+1.2,2.2),{dur:1.4,col:0xff8030,c1:0xff2000,w:0.26,head:0xffd080}),emit(1.4,40,()=>meshP(leafMesh(0xff8030),{pos:aM.position.clone().add(V(rnd(-1,1),rnd(0,h),rnd(-1,1))),vel:V(rnd(-1,1),1,rnd(-1,1)),life:0.7,s0:1,s1:0.5,spin:6}))]);aM.rotation.y=o;
  c.camA();for(const s of [1,-1])emit(0.6,70,k=>{const t=rnd(0,1);sp({tex:'glow',color:0xffa040,c1:0xff2000,pos:aM.position.clone().add(V(0,h*0.7,0)).addScaledVector(side,s*(0.3+t*1.8)).add(V(0,Math.sin(t*Math.PI)*0.9-t*0.4,0)).addScaledVector(n,-0.3),vel:V(0,0.8,0),life:0.4,s0:0.35,s1:0.04});});
  scrFlash(0.4,80);flashMon(aM,0xff7a30,0.7);pillar(aM.position.clone(),0xff6020,h+2.5,0.8,0.8);await statArrows(aM,[0xff9a60,0x9ad8ff]);await wait(300);await finish(back);};

/* ---------- みず ---------- */
// おおうずしお：相手の足もとに大きな渦潮が巻き、水柱がつき上げる
NFX.x_uzushio=async c=>{const {dM,d,n}=c;const back=await rise(c,0x40a0ff,{sky:0x041030,op:0.5,dur:0.7});const p=dM.position.clone();tgtCam(c,5,2.8,3,0.5,0.4);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.MeshStandardMaterial({color:0x2a70c0,emissive:0x0a3070,emissiveIntensity:0.4,transparent:true,opacity:0,roughness:0.05,depthWrite:false}));sea.rotation.x=-Math.PI/2;sea.position.copy(p).add(V(0,0.13,0));battleScene.add(sea);await tween(0.3,k=>sea.material.opacity=0.7*k);
  const r0=dM.rotation.y;await emit(1.3,200,k=>{const a=k*40+rnd(0,6.28),r=rnd(0.2,2.4);sp({tex:Math.random()<0.6?'soft':'glow',color:Math.random()<0.5?0xffffff:0x80c8ff,pos:p.clone().add(V(Math.cos(a)*r,0.18-(2.4-r)*0.08,Math.sin(a)*r)),vel:V(-Math.sin(a)*5*(2.6-r)/2,0,Math.cos(a)*5*(2.6-r)/2),life:0.3,s0:0.22,s1:0.4,op:0.8});dM.rotation.y=r0+k*k*Math.PI*4;});dM.rotation.y=r0;
  scrFlash(0.6,100);pillar(p.clone(),0x80c8ff,5,0.8,0.9);for(let i=0;i<40;i++)sp({tex:'soft',color:i%2?0xffffff:0x80c8ff,pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),vel:V(rnd(-2,2),rnd(4,7),rnd(-2,2)),life:0.9,s0:0.3,s1:0.8,op:0.85,g:-8});
  await c.impact(dM,d,0x60b0ff,2,n);await tween(0.4,k=>sea.material.opacity=0.7*(1-k));battleScene.remove(sea);await finish(back);};
// だいおうばさみ：巨大なはさみが左右から閉じて、水しぶきとともにはさみ砕く
NFX.x_daiou=async c=>{const {dM,d,n,side}=c;const back=await rise(c,0xff7050,{sky:0x061020,op:0.45,dur:0.7});tgtCam(c,4.8,0,1.2,0.8,0.35);const cl=[];
  for(const s of [1,-1]){const g=new THREE.Group();const mt=new THREE.MeshStandardMaterial({color:0xe85a40,emissive:0x601000,emissiveIntensity:0.4,roughness:0.4,flatShading:true});const up=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.18,8,16,Math.PI*0.8),mt);up.rotation.z=0.3;g.add(up);const lo=new THREE.Mesh(new THREE.TorusGeometry(0.7,0.15,8,16,Math.PI*0.6),mt);lo.rotation.z=Math.PI+0.3;g.add(lo);
    g.userData.st=d.clone().addScaledVector(side,s*2.6);g.userData.lo=lo;g.userData.up=up;g.position.copy(g.userData.st);g.lookAt(d.clone().add(V(0,0,0)));g.rotateY(s>0?Math.PI/2:-Math.PI/2);battleScene.add(g);cl.push(g);}
  await tween(0.5,k=>cl.forEach(g=>{g.position.lerpVectors(g.userData.st,d,ez(k)*0.62);g.userData.up.rotation.z=0.3+(1-k)*0.6;g.userData.lo.rotation.z=Math.PI+0.3-(1-k)*0.6;}));await wait(120);
  scrFlash(0.7,110);B.shake=0.5;for(let i=0;i<40;i++)sp({tex:'soft',color:i%2?0xffffff:0x80c8ff,pos:d.clone(),vel:V(rnd(-4,4),rnd(1,4),rnd(-4,4)),life:0.7,s0:0.3,s1:0.8,op:0.85,g:-6});boom(d,0xff7050,0x600000,16);
  await c.impact(dM,d,0xff7050,2,n);await tween(0.3,k=>cl.forEach(g=>g.scale.setScalar(1-k)));cl.forEach(g=>battleScene.remove(g));await finish(back);};
// しんかいのいのり：深い海の底で光の筋につつまれ、ねむって全回復する
NFX.x_shinkai=async c=>{const {aM}=c;const back=await tintSky(0x021030,0.7,0.5);const h=Math.max(1,monH(aM)),a0=angOf(c.n);const orb=camOrbit(aM.position.clone(),3+h*0.4,1.2,a0+0.4,a0-0.8,2.4,aM.position.clone().add(V(0,h*0.5,0)));
  const rays=(async()=>{for(let i=0;i<6;i++){pillar(aM.position.clone().add(V(rnd(-1.5,1.5),0,rnd(-1.5,1.5))),0x6090ff,6,1.2,0.12);await wait(200);}})();
  await Promise.all([orb,rays,bubbleUp(aM.position.clone(),0xa0d0ff,1.6,2.2),emit(2.2,20,()=>sp({tex:'star',color:0x9ad8ff,pos:aM.position.clone().add(V(rnd(-2,2),rnd(0.3,2.5),rnd(-2,2))),vel:V(rnd(-0.6,0.6),0,rnd(-0.6,0.6)),life:1,s0:0.1,s1:0.03}))]);
  sfx('heal');flashMon(aM,0x80b0ff,0.8);pillar(aM.position.clone(),0x80c0ff,h+2,1,0.9);for(let i=0;i<3;i++){sp({tex:'soft',color:0xa0c0ff,pos:aM.position.clone().add(V(0.3+i*0.22,h+0.2+i*0.28,0)),vel:V(0.2,0.4,0),life:1,s0:0.16+i*0.07,s1:0.26,op:0.85});await wait(180);}await finish(back);};

/* ---------- くさ ---------- */
// もりのいぶき：まわりに森が生え、葉をまじえた大きな息が相手を葉の竜巻でつつむ
NFX.x_moriibuki=async c=>{const {a,aM,dM,d,n}=c;const back=await tintSky(0x041a08,0.45,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n);const orb=camOrbit(aM.position.clone(),3.4+h*0.5,0.6,a0+1.1,a0+0.2,1.3,aM.position.clone().add(V(0,h*0.6,0)));
  const trees=spikeRing(aM.position.clone(),10,2,()=>coneM(0.35,rnd(1.6,2.4),0x3a8a3a),0.1,0x5a7a3a);await Promise.all([orb,trees,emit(1.2,60,()=>{const q=aM.position.clone().add(V(rnd(-2.5,2.5),rnd(0.5,2.5),rnd(-2.5,2.5)));meshP(leafMesh(),{pos:q,vel:aM.position.clone().add(V(0,h*0.6,0)).sub(q).multiplyScalar(1.6),life:0.6,s0:1,s1:0.5,spin:8});})]);
  const ts=await trees;flashMon(aM,0x7ad860,0.6);sideCam(c,5.5,1.6);const L=a.distanceTo(d);
  await emit(0.9,150,()=>{const q=a.clone().addScaledVector(n,0.45);const v=n.clone().multiplyScalar(L/0.45).add(V(rnd(-0.7,0.7),rnd(-0.3,0.7),rnd(-0.7,0.7)));if(Math.random()<0.3)meshP(leafMesh(Math.random()<0.5?0x5ac850:0x9ae070),{pos:q,vel:v,life:0.5,s0:1.2,s1:0.6,spin:10});else sp({tex:'soft',color:0x9aff70,pos:q,vel:v,life:0.45,s0:0.25,s1:1,op:0.6});});
  tgtCam(c,4.5,2,1.2,1,0.3);const p=dM.position.clone();await emit(0.9,110,k=>{const a2=k*30+rnd(0,6.28),y=rnd(0,2.6),r=0.5+y*0.2;meshP(leafMesh(Math.random()<0.5?0x5ac850:0x9ae070),{pos:p.clone().add(V(Math.cos(a2)*r,y,Math.sin(a2)*r)),vel:V(-Math.sin(a2)*4,0.8,Math.cos(a2)*4),life:0.3,s0:1,s1:0.6,spin:10});});
  scrFlash(0.6,100);await c.impact(dM,d,0x7ad860,2,n);await sinkAll(ts,2);await finish(back);};
// しんりんのいかり：地面がうなり、とげの木が二重にとび出し、最後に大木が突き上げる
NFX.x_shinrin=async c=>{const {dM,d,n}=c;const back=await rise(c,0x5a9a3a,{sky:0x061204,op:0.5,dur:0.7});const p=dM.position.clone();tgtCam(c,5,2.5,2,0.8,0.35);B.shake=0.3;await wait(300);
  const r1=await spikeRing(p,8,1.6,()=>coneM(0.16,1.6,0x4a7a2a),1.6,0x5a4a2a);await wait(150);const r2=await spikeRing(p,6,0.9,()=>coneM(0.2,2,0x3a6a22),2,0x5a4a2a);flashMon(dM,0xffffff,0.1);await wait(200);
  const big=coneM(0.5,3.4,0x2e5a1a,0x183008);big.position.copy(p).add(V(0,-3.4,0));battleScene.add(big);await tween(0.18,k=>big.position.y=p.y-3.4+ezo(k)*3.5);scrFlash(0.7,110);quakeFx(p,0x5a9a3a,1.1);debris(p.clone(),0x5a4a2a,14,0.1);
  await emit(0.6,40,()=>meshP(leafMesh(),{pos:p.clone().add(V(rnd(-1.6,1.6),rnd(3,4),rnd(-1.6,1.6))),vel:V(0,-2,0),life:1,s0:1,s1:0.6,spin:6}));await c.impact(dM,d,0x5a9a3a,2,n);await sinkAll([...r1,...r2,big],3);await finish(back);};
// いのちのはな：足もとに大輪の花がひらき、光の花粉が舞って命がよみがえる
NFX.x_inochi=async c=>{const {aM}=c;const back=await tintSky(0x10200a,0.4,0.3);const h=Math.max(1,monH(aM)),a0=angOf(c.n);const orb=camOrbit(aM.position.clone(),3+h*0.4,1.6,a0+0.6,a0-0.9,2.2,aM.position.clone().add(V(0,h*0.4,0)));
  const g=new THREE.Group();for(let L=0;L<2;L++)for(let i=0;i<10;i++){const pe=leafMesh(L?0xffc0e0:0xff80b8);pe.scale.set(3.4-L,6-L*1.6,1);pe.position.set(Math.cos(i/10*6.28+L*0.3)*(0.55-L*0.2),L*0.03,Math.sin(i/10*6.28+L*0.3)*(0.55-L*0.2));pe.rotation.set(-Math.PI/2+0.35+L*0.3,0,i/10*6.28+L*0.3);g.add(pe);}
  g.position.copy(aM.position).add(V(0,0.06,0));g.scale.setScalar(0.01);battleScene.add(g);const op=tween(0.8,k=>{g.scale.setScalar(Math.max(0.01,ezo(k)*1.8));g.rotation.y+=0.01;});
  await Promise.all([orb,op,emit(2.2,60,t=>{const a=t*24;sp({tex:'glow',color:[0xffb0d8,0xfff0a0,0x9affc0][Math.floor(rnd(0,3))],pos:aM.position.clone().add(V(Math.cos(a)*rnd(0.4,1.2),t*2.2,Math.sin(a)*rnd(0.4,1.2))),vel:V(0,0.6,0),life:0.7,s0:0.18,s1:0.03});})]);
  sfx('heal');scrFlash(0.4,80);flashMon(aM,0x9affc0,0.8);pillar(aM.position.clone(),0xffd0e8,h+2.5,1,0.9);for(let i=0;i<16;i++)meshP(leafMesh(i%2?0xffc0e0:0xffffff),{pos:aM.position.clone().add(V(0,h,0)),vel:V(rnd(-2,2),rnd(1,3),rnd(-2,2)),life:1,s0:1,s1:0.6,g:-3,spin:6});
  await tween(0.4,k=>g.scale.setScalar(Math.max(0.01,1.8*(1-k))));battleScene.remove(g);await finish(back);};

/* ---------- いわ ---------- */
// がんせきだん：まわりの岩が浮かんで巨大な岩になり、投げつけて砕く
NFX.x_ganseki=async c=>{const {a,aM,dM,d,n}=c;const back=await tintSky(0x100c06,0.45,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n);const top=aM.position.clone().add(V(0,h+1.6,0));const orb=camOrbit(aM.position.clone(),3.2+h*0.4,0.3,a0+1,a0+0.2,1.5,top.clone().add(V(0,-0.6,0)));
  const rs=[];for(let i=0;i<12;i++){const m=rockMesh(rnd(0.15,0.3));const a2=rnd(0,6.28),r=rnd(1.2,2.4);m.userData.st=aM.position.clone().add(V(Math.cos(a2)*r,0,Math.sin(a2)*r));m.position.copy(m.userData.st);battleScene.add(m);rs.push(m);debris(m.userData.st.clone(),0x7a6448,2,0.06);}
  const big=rockMesh(0.9);big.position.copy(top);big.scale.setScalar(0.01);battleScene.add(big);
  await Promise.all([orb,tween(1.4,k=>{rs.forEach((m,i)=>{const kk=Math.max(0,Math.min(1,k*1.6-i*0.04));m.position.copy(m.userData.st).lerp(top,ez(kk));m.rotation.x+=0.1;});big.scale.setScalar(Math.max(0.01,Math.max(0,k-0.4)/0.6));if(k>0.6)B.shake=0.1;})]);rs.forEach(m=>battleScene.remove(m));
  sideCam(c,6.5,2.4,0.5,0.35);const st=top.clone(),en=d.clone();await tween(0.55,k=>{big.position.lerpVectors(st,en,k).add(V(0,Math.sin(k*Math.PI)*1.6,0));big.rotation.x+=0.12;sp({tex:'soft',color:0xc8b898,add:false,pos:big.position.clone(),life:0.4,s0:0.4,s1:0.8,op:0.5});});
  battleScene.remove(big);tgtCam(c,4.5,1.5,1.2,0.7,0.2);scrFlash(0.7,110);quakeFx(dM.position,0xc8b898,1.2);debris(d.clone(),0x8d8578,26,0.16);smoke(dM.position.clone(),0xc8b898,14);await c.impact(dM,d,0xc8b898,2,n);await finish(back);};
// ばくれつがん：赤く燃える岩がまわりをめぐり、次々に飛んで連続で爆発する
NFX.x_bakuretsu=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x1a0800,0.5,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n);const rs=[];for(let i=0;i<5;i++){const m=rockMesh(0.22,0x8a4a2a);m.material.emissive=new THREE.Color(0xff4010);m.material.emissiveIntensity=0.6;battleScene.add(m);rs.push(m);}
  const orb=camOrbit(aM.position.clone(),3+h*0.4,0.6,a0+1.2,a0+0.3,1.3,aM.position.clone().add(V(0,h*0.6,0)));await Promise.all([orb,tween(1.3,k=>rs.forEach((m,i)=>{const a=i/5*6.28+k*8;m.position.copy(aM.position).add(V(Math.cos(a)*1.1,h*0.6+Math.sin(k*10+i)*0.2,Math.sin(a)*1.1));m.rotation.x+=0.1;flameAt(m.position,0xffa040,0xff2000,0.2);}))]);
  sideCam(c,6,2.6,0.6,0.35);for(let i=0;i<rs.length;i++){const m=rs[i],st=m.position.clone(),tg=dM.position.clone().add(V(rnd(-0.9,0.9),rnd(0.2,1),rnd(-0.9,0.9)));tween(0.45,k=>{m.position.lerpVectors(st,tg,k).add(V(0,Math.sin(k*Math.PI)*1.8,0));flameAt(m.position,0xffa040,0xff2000,0.25);}).then(()=>{battleScene.remove(m);boom(tg,0xffa040,0xff2000,16,0.8);debris(tg,0x6a4a3a,5,0.08);B.shake=0.3;scrFlash(0.3,50);battleImpactSound(1);});await wait(150);}
  await wait(500);tgtCam(c,4.5,2,1.2,0.8,0.2);scrFlash(0.8,120);boom(d,0xffa040,0xff2000,40,1.3);smoke(dM.position.clone(),0x3a2a20,16);quakeFx(dM.position,0xff8a40,1);await c.impact(dM,d,0xff8a40,2,n);await finish(back);};
// だいちわれ・ちていれっぱ：地面が光る線に裂け、相手を岩の柱がつき上げる
NFX.x_daichi=async c=>{const {aM,dM,d,n}=c;const back=await rise(c,0xd8a050,{sky:0x100a04,op:0.45,dur:0.7});sideCam(c,6,2.6,0.5,0.35);const st=aM.position.clone(),en=dM.position.clone();B.shake=0.3;
  await emit(0.7,80,k=>{const p=st.clone().lerp(en,k).add(V(rnd(-0.1,0.1),0.12,rnd(-0.1,0.1)));sp({tex:'glow',color:0xffa040,c1:0x602000,pos:p,life:1.2,s0:0.25,s1:0.12});if(Math.random()<0.3){const m=rockMesh(rnd(0.1,0.22));meshP(m,{pos:p.clone(),vel:V(rnd(-1,1),rnd(2,4),rnd(-1,1)),life:0.7,s0:1,s1:0.6,g:-9,spin:6});}});
  tgtCam(c,5,2.5,0.6,1.4,0.25);const col=coneM(0.7,2.2,0x8a7a62);col.geometry.translate(0,-2.2,0);col.position.copy(en).add(V(0,0,0));battleScene.add(col);const o=dM.position.clone();quakeFx(en,0xc8b898,1.2);scrFlash(0.6,100);
  await tween(0.2,k=>{col.position.y=en.y+ezo(k)*2.2;dM.position.y=o.y+ezo(k)*1.6;});debris(en.clone(),0x7a6448,20,0.13);const hit=c.impact(dM,d,0xc8b898,2,n);await wait(350);await tween(0.25,k=>dM.position.y=o.y+1.6*(1-k*k));dM.position.copy(o);quakeFx(o,0xc8b898,0.6);smoke(o,0xc8b898,12);
  await tween(0.35,k=>col.position.y=en.y+2.2*(1-k));battleScene.remove(col);await hit;await finish(back);};

/* ---------- でんき ---------- */
// いかずち：黒い雷雲が集まり、稲光ののち、天から極太の雷が落ちる
NFX.x_ikazuchi=async c=>{const {dM,d,n}=c;const back=await tintSky(0x060610,0.65,0.4);const p=dM.position.clone();tgtCam(c,5.5,2,0.6,2.4,0.5);cloudsAt(p,0x1a1a24,30,3);
  for(let i=0;i<4;i++){scrFlash(0.25,40);flashL(0xfff0a0,4,p.clone().add(V(0,4,0)),1);if(i%2)bolt(p.clone().add(V(rnd(-2,2),4,rnd(-2,2))),p.clone().add(V(rnd(-2.5,2.5),0,rnd(-2.5,2.5))),0xfff6c0,0.15);await wait(260);}
  await wait(200);tgtCam(c,4.5,1.5,1,1.6,0.15);scrFlash(1,180);for(let i=0;i<5;i++)bolt(p.clone().add(V(rnd(-0.3,0.3),9,rnd(-0.3,0.3))),p.clone().add(V(0,0.4,0)),0xffffff,0.3);pillar(p.clone(),0xfff6a0,8,0.6,0.7);pillar(p.clone(),0xffffff,8,0.4,0.35);
  quakeFx(p,0xffe040,1.2);for(let i=0;i<8;i++)bolt(p.clone().add(V(0,0.3,0)),p.clone().add(V(rnd(-2,2),0,rnd(-2,2))),0xfff080,0.25);await c.impact(dM,d,0xffe040,2,n);await finish(back);};
// いなずまのや：雷の弓を引きしぼり、稲妻の矢で射ぬく
NFX.x_inazumaya=async c=>{const {a,aM,dM,d,n,side}=c;const back=await tintSky(0x0a0a14,0.5,0.3);const h=Math.max(1,monH(aM));camGo(aM.position.clone().addScaledVector(n,-2.2).addScaledVector(side,1.8).add(V(0,0.6,0)),a.clone().addScaledVector(n,1),0.4,false);
  const bp=a.clone().addScaledVector(n,0.9).add(V(0,0.3,0));const bow=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.04,6,32,Math.PI),new THREE.MeshBasicMaterial({color:0xfff080,transparent:true,blending:THREE.AdditiveBlending}));bow.position.copy(bp);bow.lookAt(bp.clone().add(side));bow.rotateZ(-Math.PI/2);bow.scale.setScalar(0.01);battleScene.add(bow);
  const iv=setInterval(()=>{const t=rnd(0,Math.PI);const q=bp.clone().addScaledVector(n,Math.sin(t)*0.8).add(V(0,Math.cos(t)*0.8,0));bolt(q,q.clone().add(V(rnd(-0.3,0.3),rnd(-0.3,0.3),rnd(-0.3,0.3))),0xfff080,0.08);},40);
  await tween(0.5,k=>bow.scale.setScalar(Math.max(0.01,ezo(k))));const arrow=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.9,6),new THREE.MeshBasicMaterial({color:0xffffff}));arrow.quaternion.setFromUnitVectors(V(0,1,0),n);battleScene.add(arrow);
  await emit(0.8,60,k=>{arrow.position.copy(bp).addScaledVector(n,-0.6*ez(k));const q=bp.clone().add(V(rnd(-1.2,1.2),rnd(-1.2,1.2),rnd(-1.2,1.2)));sp({tex:'glow',color:0xfff080,pos:q,vel:bp.clone().sub(q).multiplyScalar(2.5),life:0.4,s0:0.14,s1:0.03});});battleScene.remove(arrow);
  clearInterval(iv);battleScene.remove(bow);scrFlash(0.5,70);sideCam(c,5.5,1.2,0.5,0.2);const ar2=new THREE.Mesh(new THREE.ConeGeometry(0.12,1.1,6),new THREE.MeshBasicMaterial({color:0xfff6c0}));
  await shot(c,{mesh:ar2,col:0xfff080,size:0.12,dur:0.22,each:m=>{m.quaternion.setFromUnitVectors(V(0,1,0),n);for(let i=0;i<2;i++)bolt(m.position.clone(),m.position.clone().addScaledVector(n,-1).add(V(rnd(-0.3,0.3),rnd(-0.3,0.3),0)),0xfff080,0.12);}});
  tgtCam(c,4,1.5,1,0.8,0.2);scrFlash(0.9,140);for(let i=0;i<10;i++)bolt(d.clone(),d.clone().add(V(rnd(-2,2),rnd(-0.6,2),rnd(-2,2))),0xfff080,0.3);boom(d,0xfff080,0xffa000,24);await c.impact(dM,d,0xffe040,2,n);await finish(back);};
// らいめい：雷鳴がとどろき、雷が地面を走って相手にとどく
NFX.x_raimei=async c=>{const {aM,dM,d,n}=c;const back=await rise(c,0xffe040,{sky:0x0a0a14,op:0.55,dur:0.7});const st=aM.position.clone(),en=dM.position.clone();cloudsAt(st.clone().lerp(en,0.5),0x1a1a24,24,3.5);sideCam(c,6.5,2.6,0.5,0.35);
  for(let i=0;i<3;i++){sp({tex:'ring',color:0xfff080,pos:aM.position.clone().add(V(0,0.8,0)),life:0.4,s0:0.5,s1:3.5,op:0.8});B.shake=0.3;scrFlash(0.3,50);await wait(150);}
  for(let i=1;i<=6;i++){const q=st.clone().lerp(en,i/6);bolt(q.clone().add(V(rnd(-0.4,0.4),6,rnd(-0.4,0.4))),q,0xfff6c0,0.2);groundRing(q,0xffe040,0.9,0.4);debris(q.clone(),0x7a6448,2,0.06);battleImpactSound(0.7);await wait(110);}
  tgtCam(c,4.5,1.8,1,1,0.2);scrFlash(1,160);for(let i=0;i<3;i++)bolt(en.clone().add(V(rnd(-0.3,0.3),8,rnd(-0.3,0.3))),en.clone().add(V(0,0.5,0)),0xffffff,0.3);for(let i=0;i<3;i++)sp({tex:'ring',color:0xfff080,pos:d.clone(),life:0.5,s0:0.5,s1:4,op:0.7});quakeFx(en,0xffe040,1.1);await c.impact(dM,d,0xffe040,2,n);await finish(back);};

/* ---------- ひこう ---------- */
// しんえんのはね：黒い翼で舞い上がり、深淵の渦から黒い羽根の嵐をふらせる
NFX.x_shinen=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x08041a,0.7,0.4);const h=Math.max(1,monH(aM)),o=aM.position.clone(),a0=angOf(n);const orb=camOrbit(o.clone(),3.4+h*0.4,0.4,a0+1,a0+0.1,1.3,o.clone().add(V(0,h+0.6,0)));
  await Promise.all([orb,tween(1.2,k=>{aM.position.y=o.y+ezo(k)*1.2;}),emit(1.2,60,()=>{const a=rnd(0,6.28);meshP(featherMesh(0x302040,1.4),{pos:aM.position.clone().add(V(Math.cos(a)*1.2,rnd(0,h),Math.sin(a)*1.2)),vel:V(-Math.sin(a)*2.5,1,Math.cos(a)*2.5),life:0.7,s0:1,s1:0.6,spin:5});})]);
  const p=dM.position.clone();const vortex=magicCircle(p.clone().add(V(0,4.5,0)),0x8060ff,2.2);tgtCam(c,5.5,2,0.4,2.6,0.4);await wait(500);const ps=[];
  for(let i=0;i<26;i++){const f=featherMesh(0x201030,2.4);const tx=p.clone().add(V(rnd(-1,1),rnd(0,1.2),rnd(-1,1)));const st=p.clone().add(V(rnd(-1.6,1.6),4.4,rnd(-1.6,1.6)));f.position.copy(st);f.quaternion.setFromUnitVectors(V(0,1,0),st.clone().sub(tx).normalize());battleScene.add(f);
    ps.push(tween(0.3,k=>f.position.lerpVectors(st,tx,k*k)).then(()=>{battleScene.remove(f);sp({tex:'glow',color:0x8060ff,pos:tx,life:0.3,s0:0.4,s1:0.05});}));await wait(35);}await Promise.all(ps);
  scrFlash(0.7,110);pillar(p.clone(),0x6040c0,5,0.7,0.8);quakeFx(p,0x8060ff,0.9);await c.impact(dM,d,0x8060ff,2,n);vortex.stop();await tween(0.4,k=>aM.position.y=o.y+1.2*(1-k));aM.position.copy(o);await finish(back);};
// おおたつまき：巨大な竜巻が生まれて進み、相手を巻きあげる
NFX.x_tatsumaki=async c=>{const {aM,dM,d,n,side}=c;const back=await rise(c,0xe8fff4,{sky:0x0a1420,op:0.45,dur:0.7});const st=aM.position.clone().addScaledVector(n,1).addScaledVector(side,1),en=dM.position.clone();sideCam(c,7,2.8,0.55,0.4);
  const o=dM.position.clone();let cen=st.clone();const deb=[];for(let i=0;i<8;i++){const m=Math.random()<0.5?rockMesh(rnd(0.06,0.12)):leafMesh(0x8ac850);battleScene.add(m);deb.push([m,rnd(0,6.28),rnd(0.3,3)]);}
  await tween(2.0,k=>{cen=st.clone().lerp(en,Math.min(1,k/0.45));const H=3.6;for(let i=0;i<10;i++){const y=rnd(0,H),a=rnd(0,6.28),r=0.25+y*0.4;sp({tex:'soft',color:0xe8f4f0,pos:cen.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*5,1.2,Math.cos(a)*5),life:0.25,s0:0.25,s1:0.55,op:0.45});}
    deb.forEach(([m,a,y])=>{const aa=a+k*30;const r=0.3+y*0.4;m.position.copy(cen).add(V(Math.cos(aa)*r,y,Math.sin(aa)*r));m.rotation.x+=0.2;});if(k>0.45){const kk=(k-0.45)/0.55;dM.position.y=o.y+Math.sin(Math.min(1,kk*1.5)*Math.PI*0.5)*1.4*(1-Math.max(0,kk-0.8)*5);dM.rotation.y+=0.2;}});
  deb.forEach(([m])=>battleScene.remove(m));dM.position.copy(o);tgtCam(c,4.5,2,1,0.8,0.2);quakeFx(o,0xe8fff4,0.8);await c.impact(dM,d,0xe8fff4,2,n);await finish(back);};
// てんくうざん：雲の上まで昇り、らせんを描いて雲ごと斬りおろす
NFX.x_tenkuu=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x102040,0.35,0.3);const o=aM.position.clone(),p=dM.position.clone();c.camA();for(let i=0;i<20;i++)sp({tex:'soft',color:0xffffff,add:false,pos:p.clone().add(V(rnd(-3,3),rnd(3.5,4.5),rnd(-3,3))),life:2.6,s0:1,s1:1.5,op:0.7});
  const top=o.clone().add(V(0,6,0));await tween(0.45,k=>{aM.position.lerpVectors(o,top,ez(k));sp({tex:'soft',color:0xffffff,pos:aM.position.clone(),life:0.35,s0:0.4,s1:0.1,op:0.7});});tgtCam(c,5.5,2.6,0.2,3,0.35);await wait(250);
  const hit=p.clone().addScaledVector(n,-0.5).add(V(0,0.6,0));const sky=p.clone().add(V(0,5.5,0));aM.position.copy(sky);
  await serpent(k=>{const r=1.2*(1-k);return sky.clone().lerp(hit,ez(k)).add(V(Math.cos(k*12)*r,0,Math.sin(k*12)*r));},{dur:0.55,col:0xe8fff4,c1:0x80c0ff,w:0.3,head:0xffffff,each:pp=>aM.position.copy(pp)});
  bigSlash(d,0xffffff,1.8,[0.1,0.3,1.45]);await wait(60);bigSlash(d,0xa0e0ff,1.4,[0.1,-0.3,-1.3]);scrFlash(0.8,120);for(let i=0;i<24;i++)sp({tex:'soft',color:0xffffff,add:false,pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0.3,2),rnd(-0.6,0.6))),vel:V(rnd(-4,4),rnd(-0.5,1),rnd(-4,4)),life:0.6,s0:0.4,s1:1,op:0.7});
  quakeFx(p,0xe8fff4,0.9);await c.impact(dM,d,0xe8fff4,2,n);const cur=aM.position.clone();await tween(0.4,k=>aM.position.lerpVectors(cur,o,ez(k)));aM.position.copy(o);await finish(back);};

/* ---------- ゴースト ---------- */
// ひゃっきやこう：闇の中、ちょうちん火と影の行列が二度駆けぬけ、最後に魂が群がる
NFX.x_hyakki=async c=>{const {dM,d,n,side}=c;const back=await tintSky(0x04020c,0.8,0.5);const p=dM.position.clone();tgtCam(c,6,0,1,0.9,0.5);
  for(let w=0;w<2;w++){const dir=w?-1:1;const ps=[];for(let i=0;i<16;i++){let o;if(i%3===0){o=soulOrb(0xff9a60);o.scale.setScalar(1.6);}else{o=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),new THREE.MeshBasicMaterial({color:0x100818,transparent:true,opacity:0.9}));b.scale.set(1,1.5,1);o.add(b);for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,4),new THREE.MeshBasicMaterial({color:i%2?0xff3050:0x9ad8ff}));e.position.set(s*0.07,0.12,0.2);o.add(e);}}
      const y=rnd(0.2,1.8),z=rnd(-1,1);const st=p.clone().addScaledVector(side,4*dir).addScaledVector(n,z).add(V(0,y,0)),en=st.clone().addScaledVector(side,-8*dir);o.position.copy(st);o.lookAt(en);battleScene.add(o);
      ps.push(tween(0.8,k=>{o.position.lerpVectors(st,en,k).add(V(0,Math.sin(k*14+i)*0.15,0));if(i%3===0)flameAt(o.position,0xff9a60,0xff2000,0.2);}).then(()=>battleScene.remove(o)));await wait(45);}flashMon(dM,0x9070ff,0.3);battleImpactSound(0.6);await Promise.all(ps);}
  tgtCam(c,4.5,1.8,1.2,0.9,0.25);const ss=[];for(let i=0;i<12;i++){const o=soulOrb(i%2?0xbfd8ff:0xd8bfff);const a=rnd(0,6.28),r=rnd(2.5,3.5);o.userData.st=p.clone().add(V(Math.cos(a)*r,rnd(0.5,2.5),Math.sin(a)*r));o.position.copy(o.userData.st);battleScene.add(o);ss.push(o);}
  await tween(0.6,k=>ss.forEach(o=>{o.position.copy(o.userData.st).lerp(d,k*k);sp({tex:'glow',color:0xbfd8ff,pos:o.position.clone(),life:0.25,s0:0.15,s1:0.03});}));ss.forEach(o=>battleScene.remove(o));
  scrFlash(0.8,130);pillar(p.clone(),0x9070ff,5,0.8,0.9);quakeFx(p,0x9070ff,0.9);await c.impact(dM,d,0x9070ff,2,n);await finish(back);};
// たまゆら：地面から魂がいくつも浮かび、相手のまわりを輪になって回り、一つにはじける
NFX.x_tamayura=async c=>{const {dM,d,n}=c;const back=await rise(c,0xbfd8ff,{sky:0x04061a,op:0.6,dur:0.7});const p=dM.position.clone();tgtCam(c,5,2.6,1.6,0.8,0.4);const os=[];
  for(let i=0;i<15;i++){const o=soulOrb(i%3?0xbfd8ff:0xffd8f0);battleScene.add(o);os.push([o,i]);}
  await tween(1.6,k=>os.forEach(([o,i])=>{const ring=i%3,a=i/15*6.28*3+k*(4+ring*2)*(ring%2?-1:1);const r=1.6-ring*0.35,y=Math.min(1,k*2)*(0.4+ring*0.55);o.position.copy(p).add(V(Math.cos(a)*r,y,Math.sin(a)*r));if(k<0.5)o.position.y=p.y+y*Math.min(1,k*4);sp({tex:'glow',color:0xbfd8ff,pos:o.position.clone(),life:0.25,s0:0.15,s1:0.03});}));
  await tween(0.3,k=>os.forEach(([o])=>o.position.lerp(d,k*0.5)));os.forEach(([o])=>battleScene.remove(o));scrFlash(0.8,130);boom(d,0xbfd8ff,0x6040ff,36);pillar(p.clone(),0xbfd8ff,4,0.7,0.7);await c.impact(dM,d,0xbfd8ff,2,n);await finish(back);};
// よみのかぜ：背後にあの世の門がひらき、魂と手をまじえた風が吹きぬける
NFX.x_yomi=async c=>{const {a,aM,dM,d,n,side}=c;const back=await tintSky(0x08041a,0.65,0.4);const h=Math.max(1,monH(aM));const gp=aM.position.clone().addScaledVector(n,-1.4).add(V(0,h*0.8+0.6,0));
  camGo(aM.position.clone().addScaledVector(n,2.5).addScaledVector(side,2).add(V(0,0.8,0)),gp,0.4,false);const gate=magicCircle(gp,0x8060c0,1.6,false);gate.g.lookAt(gp.clone().add(n));await wait(700);
  await emit(0.5,60,()=>sp({tex:'soft',color:0x201030,add:false,pos:gp.clone().add(V(rnd(-1,1),rnd(-1,1),rnd(-1,1))),vel:n.clone().multiplyScalar(2),life:0.6,s0:0.4,s1:0.9,op:0.7}));sideCam(c,6,2,0.5,0.3);
  await emit(1.2,130,()=>{const q=gp.clone().add(V(rnd(-1,1),rnd(-1,1),rnd(-1,1))).addScaledVector(side,rnd(-0.5,0.5));const v=d.clone().sub(q).normalize().multiplyScalar(rnd(6,8)).add(V(rnd(-0.6,0.6),rnd(-0.4,0.4),rnd(-0.6,0.6)));const r=Math.random();
    if(r<0.1){const hm=handMesh(0xb080ff);hm.lookAt(hm.position.clone().add(v));meshP(hm,{pos:q,vel:v,life:0.6,s0:1,s1:0.6});}else if(r<0.25)meshP(soulOrb(0xbfd8ff),{pos:q,vel:v,life:0.6,s0:1,s1:0.4});else sp({tex:'soft',color:0x7050b0,pos:q,vel:v,life:0.55,s0:0.2,s1:0.8,op:0.5});});
  tgtCam(c,4.5,2,1,0.8,0.2);await c.impact(dM,d,0x9070ff,2,n);await gate.stop();await finish(back);};

/* ---------- エスパー ---------- */
// サイコバースト：体が浮き、岩も浮かび、念の大球を撃ちこんで内へつぶれてから爆発
NFX.x_psyburst=async c=>{const {a,aM,dM,d,n}=c;const back=await tintSky(0x14041a,0.55,0.3);const o=aM.position.clone(),h=Math.max(1,monH(aM)),a0=angOf(n);const rs=[];for(let i=0;i<8;i++){const m=rockMesh(rnd(0.08,0.16));const a2=rnd(0,6.28),r=rnd(1.2,2.2);m.userData.b=o.clone().add(V(Math.cos(a2)*r,0,Math.sin(a2)*r));m.position.copy(m.userData.b);battleScene.add(m);rs.push(m);}
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.3,18,12),new THREE.MeshBasicMaterial({color:0xff6ad8,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending}));ball.position.copy(a).addScaledVector(n,0.8).add(V(0,0.6,0));ball.scale.setScalar(0.1);battleScene.add(ball);
  const orb=camOrbit(o.clone(),3.2+h*0.4,0.5,a0+1.1,a0+0.2,1.4,o.clone().add(V(0,h*0.6+0.5,0)));flashMon(aM,0xff6ad8,1);
  await Promise.all([orb,tween(1.4,k=>{aM.position.y=o.y+ezo(Math.min(1,k*2))*0.6;rs.forEach((m,i)=>{m.position.copy(m.userData.b).add(V(0,ezo(Math.min(1,k*1.5))*(1+i%3*0.4)+Math.sin(k*8+i)*0.1,0));m.rotation.x+=0.05;});ball.scale.setScalar(0.1+ezo(k)*1.6);if(Math.random()<0.6)sp({tex:'ring',color:0xff6ad8,pos:ball.position.clone(),life:0.3,s0:1.2,s1:0.2,op:0.6});})]);
  battleScene.remove(ball);sideCam(c,6,1.8,0.5,0.3);await shot(c,{mesh:ball,col:0xff6ad8,size:0.45,dur:0.4,tl:0.4});tgtCam(c,4.5,1.8,1,0.8,0.2);const im=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0xff6ad8,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false}));im.position.copy(d);battleScene.add(im);
  await tween(0.35,k=>{im.scale.setScalar(2.2*(1-k)+0.1);});battleScene.remove(im);scrFlash(1,170);boom(d,0xff6ad8,0x8020ff,44,1.4);rs.forEach(m=>meshP(m,{pos:m.position.clone(),vel:V(rnd(-3,3),rnd(1,3),rnd(-3,3)),life:0.6,s0:1,s1:0.3,g:-8,spin:6}));quakeFx(dM.position,0xff6ad8,1.1);
  await c.impact(dM,d,0xff6ad8,2,n);await tween(0.35,k=>aM.position.y=o.y+0.6*(1-k));aM.position.copy(o);await finish(back);};
// むげんのゆめ：夢の世界に変わり、万華鏡の輪が相手をとりかこんではじける
NFX.x_mugen=async c=>{const {dM,d,n}=c;const back=await tintSky(0x10041a,0.7,0.5);const p=dM.position.clone();starField(p,50,0xffd0f0);const cols=[0xff9ad8,0xc8a0ff,0x9ad8ff,0xfff09a,0x9affc0];camOrbit(p.clone(),5,1.6,angOf(c.n)+Math.PI+0.8,angOf(c.n)+Math.PI-0.6,2.6,p.clone().add(V(0,0.8,0)));
  await emit(1.0,40,()=>sp({tex:'soft',color:cols[Math.floor(rnd(0,5))],pos:p.clone().add(V(rnd(-3,3),rnd(0,3),rnd(-3,3))),vel:V(0,0.5,0),life:1.2,s0:0.3,s1:0.6,op:0.6}));const rings=[];
  for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1+i*0.15,0.03,6,48),new THREE.MeshBasicMaterial({color:cols[i%5],transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.copy(p).add(V(0,0.7,0));r.rotation.set(rnd(0,3),rnd(0,3),0);battleScene.add(r);rings.push(r);}
  await tween(1.4,k=>{rings.forEach((r,i)=>{r.rotation.x+=0.03*(i%2?1:-1);r.rotation.y+=0.04;r.scale.setScalar(1.6-k*0.9);});if(Math.random()<0.5)sp({tex:'star',color:cols[Math.floor(rnd(0,5))],pos:p.clone().add(V(rnd(-1,1),rnd(0,1.6),rnd(-1,1))),life:0.4,s0:0.2,s1:0.05});});
  rings.forEach(r=>battleScene.remove(r));scrFlash(0.9,160);for(let i=0;i<5;i++)groundRing(p,cols[i],1.4+i*0.8,0.6);boom(d,0xff9ad8,0x8040ff,40);await c.impact(dM,d,0xff9ad8,2,n);await finish(back);};
// サイコキネシス：目が光り、相手を高く持ち上げ、ふり回してたたきつける
NFX.x_kinesis=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x14041a,0.45,0.3);const h=Math.max(1,monH(aM));camGo(aM.position.clone().addScaledVector(n,1.6).add(V(0,h*0.7,0)),aM.position.clone().add(V(0,h*0.7,0)),0.4,false);flashMon(aM,0xff6ad8,1.2);
  for(let i=0;i<3;i++){sp({tex:'ring',color:0xff6ad8,pos:aM.position.clone().add(V(0,h*0.7,0)),life:0.4,s0:0.4,s1:2.4,op:0.7});await wait(150);}
  const o=dM.position.clone();tgtCam(c,5.5,1.5,0.6,1.8,0.35);flashMon(dM,0xff6ad8,2.4);const rings=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.03,6,36),new THREE.MeshBasicMaterial({color:0xff6ad8,transparent:true,blending:THREE.AdditiveBlending}));r.rotation.x=Math.PI/2;battleScene.add(r);rings.push(r);}
  await tween(0.9,k=>{dM.position.copy(o).add(V(Math.sin(k*30)*0.06,ezo(k)*2.4,0));dM.rotation.z=Math.sin(k*20)*0.2;rings.forEach((r,i)=>{r.position.copy(dM.position).add(V(0,0.3+i*0.5,0));r.rotation.z+=0.1;});});
  await tween(0.6,k=>{const a=k*Math.PI*2;dM.position.copy(o).add(V(Math.cos(a)*0.8-0.8,2.4+Math.sin(a)*0.5,0));dM.rotation.y+=0.3;rings.forEach((r,i)=>r.position.copy(dM.position).add(V(0,0.3+i*0.5,0)));});
  await tween(0.12,k=>dM.position.y=o.y+2.4*(1-k*k));dM.position.copy(o);dM.rotation.z=0;rings.forEach(r=>battleScene.remove(r));scrFlash(0.8,120);quakeFx(o,0xff6ad8,1.2);debris(o.clone(),0x7a6448,16,0.1);smoke(o,0xc8b898,10);await c.impact(dM,d,0xff6ad8,2,n);await finish(back);};

/* ---------- ドラゴン ---------- */
// ひすいおうのほうこう：巨大な翡翠の陣の上で咆哮し、うろこの渦をまとった極太の光線を放つ
NFX.x_jaderoar=async c=>{const {a,aM,dM,d,n,side}=c;const back=await tintSky(0x021a10,0.6,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const mc=magicCircle(aM.position.clone().add(V(0,0.1,0)),0x50e0a0,2.2);
  const orb=camOrbit(aM.position.clone(),3.4+h*0.5,0.2,a0+1.3,a0+0.3,1.4,aM.position.clone().add(V(0,h*0.7,0)));await Promise.all([orb,serpent(helix(aM.position.clone(),1.3,h+1.6,1.6),{dur:1.3,col:0x50e0a0,c1:0x2060ff,w:0.26,head:0xc0ffe0}),charge(aM.position.clone(),0x9affc8,1.2,2)]);
  for(let i=0;i<4;i++){sp({tex:'ring',color:0x50e0a0,pos:a.clone().addScaledVector(n,0.5),life:0.45,s0:0.4,s1:4,op:0.85});B.shake=0.4;scrFlash(0.25,50);await wait(130);}
  sideCam(c,6.5,1.6,0.5,0.3);await beam(c,{col:0x50e0a0,core:0xe0fff0,w:0.45,dur:1.1,wob:0.3,each:(k,st,dir)=>{const L=st.distanceTo(d);for(let i=0;i<2;i++){const t=rnd(0,L),an=k*25+t*3;meshP(scaleMesh(0x60e0a0),{pos:st.clone().addScaledVector(dir,t).addScaledVector(side,Math.cos(an)*0.6).add(V(0,Math.sin(an)*0.6,0)),vel:dir.clone().multiplyScalar(4),life:0.3,s0:1,s1:0.4,spin:8});}B.shake=0.3;}});
  tgtCam(c,4.5,2,1.2,0.8,0.2);scrFlash(0.9,150);boom(d,0x50e0a0,0x2060ff,40,1.3);quakeFx(dM.position,0x50e0a0,1.2);await c.impact(dM,d,0x50e0a0,2,n);mc.stop();await finish(back);};
// てんりゅうざん：竜にのって天へ昇り、竜とともに斬りおろす
NFX.x_tenryu=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x0a0418,0.55,0.3);const o=aM.position.clone(),h=Math.max(1,monH(aM));c.camA();camGo(o.clone().addScaledVector(n,-3.5).add(V(0,0.3,0)),o.clone().add(V(0,3,0)),0.4,false);
  const top=o.clone().add(V(0,6,0));await serpent(helix(o.clone(),1,6,2),{dur:1.0,col:0x9a7aff,c1:0xff5a8a,w:0.32,head:0xe0d0ff,each:(p,k)=>aM.position.copy(o).add(V(0,k*6,0))});aM.position.copy(top);await wait(200);
  tgtCam(c,5,2.5,0.6,2,0.3);const hit=dM.position.clone().addScaledVector(n,-0.5).add(V(0,0.6,0));const sky=dM.position.clone().add(V(0,6,0)).addScaledVector(n,-2);aM.position.copy(sky);
  await serpent(k=>sky.clone().lerp(hit,k*k),{dur:0.35,col:0x9a7aff,c1:0xff5a8a,w:0.4,head:0xe0d0ff,each:p=>aM.position.copy(p)});bigSlash(d,0x9a7aff,1.8,[0.1,0.3,1.45]);await wait(50);bigSlash(d,0xff5a8a,1.5,[0.1,-0.3,-1.4]);
  scrFlash(0.9,140);pillar(dM.position.clone(),0x9a7aff,5,0.7,0.7);quakeFx(dM.position,0x9a7aff,1.1);await c.impact(dM,d,0x9a7aff,2,n);const cur=aM.position.clone();await tween(0.4,k=>aM.position.lerpVectors(cur,o,ez(k)));aM.position.copy(o);await finish(back);};
// ひすいのかくせい：二匹の翡翠の竜が体をめぐり、うろこが集まって目ざめの咆哮
NFX.x_kakusei=async c=>{const {aM,n}=c;const back=await tintSky(0x021a10,0.6,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const orb=camOrbit(aM.position.clone(),3.2+h*0.5,0.4,a0-0.6,a0+1.4,2.0,aM.position.clone().add(V(0,h*0.6,0)));
  await Promise.all([orb,serpent(helix(aM.position.clone(),1.1,h+1.8,2.2,0),{dur:1.8,col:0x50e0a0,c1:0x2060ff,w:0.26,head:0xc0ffe0}),serpent(helix(aM.position.clone(),1.1,h+1.8,2.2,Math.PI),{dur:1.8,col:0x9affc8,c1:0x20a060,w:0.22,head:0xffffff}),(async()=>{await wait(400);await emit(1.0,40,()=>{const a=rnd(0,6.28),y=rnd(0.2,h);const st=aM.position.clone().add(V(Math.cos(a)*2.2,y+0.8,Math.sin(a)*2.2));meshP(scaleMesh(0x50c890),{pos:st,vel:aM.position.clone().add(V(Math.cos(a)*0.6,y,Math.sin(a)*0.6)).sub(st).multiplyScalar(1.8),life:0.55,s0:1,s1:0.6,spin:4});});})()]);
  c.camA();scrFlash(0.6,100);flashMon(aM,0x50e0a0,1);for(let i=0;i<3;i++){sp({tex:'ring',color:0x50e0a0,pos:aM.position.clone().add(V(0,h*0.6,0)),life:0.4,s0:0.4,s1:3.2,op:0.8});B.shake=0.3;await wait(120);}
  pillar(aM.position.clone(),0x50e0a0,h+4,1.1,1);await statArrows(aM,[0xff9a60,0x9ad8ff,0xfff080]);await finish(back);};

/* ---------- こおり ---------- */
// ごっかんのいぶき：吹雪の中で地面が凍り、相手を巨大な氷に閉じこめて砕く
NFX.x_gokkan=async c=>{const {a,aM,dM,d,n}=c;const back=await rise(c,0xa0e0ff,{sky:0x203850,op:0.5,dur:0.8});const p=dM.position.clone();const snow=emit(3.2,50,()=>sp({tex:'soft',color:0xffffff,pos:p.clone().add(V(rnd(-4,4),rnd(2,4),rnd(-4,4))).lerp(aM.position,0.3),vel:V(rnd(-2,-1),-1.5,rnd(-0.5,0.5)),life:1.4,s0:0.12,s1:0.06,op:0.9}));
  sideCam(c,6,1.8,0.5,0.35);const L=a.distanceTo(d);await emit(0.9,150,()=>{const q=a.clone().addScaledVector(n,0.45);const v=n.clone().multiplyScalar(L/0.45).add(V(rnd(-0.7,0.7),rnd(-0.3,0.7),rnd(-0.7,0.7)));if(Math.random()<0.25)meshP(iceMesh(0.07),{pos:q,vel:v,life:0.45,s0:1,s1:0.6,spin:10});else sp({tex:'soft',color:0xd8f6ff,pos:q,vel:v,life:0.45,s0:0.25,s1:1,op:0.75});});
  tgtCam(c,5,2.4,1.6,0.9,0.3);const fl=new THREE.Mesh(new THREE.CircleGeometry(2.4,6),new THREE.MeshStandardMaterial({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.3,transparent:true,opacity:0.7,roughness:0.05,flatShading:true}));fl.rotation.x=-Math.PI/2;fl.position.copy(p).add(V(0,0.12,0));fl.scale.setScalar(0.01);battleScene.add(fl);
  await tween(0.4,k=>fl.scale.setScalar(Math.max(0.01,ezo(k))));const sp1=await spikeRing(p,8,1.7,()=>{const m=iceMesh(0.25);m.scale.set(0.8,3,0.8);return m;},0.6);
  const h=Math.max(1,monH(dM));const ice=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xd8f6ff,emissive:0x60c8ff,emissiveIntensity:0.45,transparent:true,opacity:0.72,roughness:0.05,flatShading:true}));ice.position.copy(p).add(V(0,h*0.5,0));ice.scale.setScalar(0.01);battleScene.add(ice);
  await tween(0.45,k=>ice.scale.set(h*0.85*ezo(k)+0.01,h*0.8*ezo(k)+0.01,h*0.85*ezo(k)+0.01));for(let i=0;i<14;i++)sp({tex:'star',color:0xffffff,pos:ice.position.clone().add(V(rnd(-0.7,0.7),rnd(-0.7,0.7),rnd(-0.7,0.7))),life:0.5,s0:0.1,s1:0.5});await wait(600);
  battleScene.remove(ice);sp1.forEach(m=>battleScene.remove(m));scrFlash(0.9,140);for(let i=0;i<40;i++)meshP(iceMesh(rnd(0.06,0.16)),{pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0.2,h),rnd(-0.6,0.6))),vel:V(rnd(-4,4),rnd(1,5),rnd(-4,4)),life:0.9,s0:1,s1:0.5,g:-9,spin:10});quakeFx(p,0xbfe8ff,1);
  await c.impact(dM,d,0xbfe8ff,2,n);await snow;await tween(0.3,k=>fl.material.opacity=0.7*(1-k));battleScene.remove(fl);await finish(back);};
// ゆきなだれ：頭上に雪の大きなかたまりが現れ、なだれとなって押しつぶす
NFX.x_yukinadare=async c=>{const {dM,d,n}=c;const back=await rise(c,0xe8f6ff,{sky:0x203040,op:0.45,dur:0.7});const p=dM.position.clone();tgtCam(c,5.5,1.5,0.5,2.6,0.4);
  const slab=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),new THREE.MeshStandardMaterial({color:0xf4faff,roughness:0.9,flatShading:true}));slab.scale.set(1.4,0.8,1.2);const top=p.clone().add(V(0,6,0));slab.position.copy(top);battleScene.add(slab);
  await emit(0.6,40,()=>sp({tex:'soft',color:0xffffff,pos:top.clone().add(V(rnd(-1.5,1.5),rnd(-0.8,0.5),rnd(-1.5,1.5))),vel:V(0,-1,0),life:0.6,s0:0.3,s1:0.6,op:0.8}));await tween(0.4,k=>{slab.position.y=top.y-k*k*5.3;slab.rotation.x+=0.02;});battleScene.remove(slab);
  scrFlash(0.7,110);quakeFx(p,0xe8f6ff,1.2);for(let i=0;i<60;i++)sp({tex:'soft',color:0xffffff,pos:p.clone().add(V(rnd(-0.6,0.6),rnd(0,1),rnd(-0.6,0.6))),vel:V(rnd(-4,4),rnd(0.5,3.5),rnd(-4,4)),life:0.9,s0:0.4,s1:1,op:0.85,g:-4});for(let i=0;i<10;i++)meshP(new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(0.12,0.25),0),new THREE.MeshStandardMaterial({color:0xf4faff})),{pos:p.clone().add(V(0,0.6,0)),vel:V(rnd(-3,3),rnd(1,3),rnd(-3,3)),life:0.8,s0:1,s1:0.5,g:-9,spin:6});
  await c.impact(dM,d,0xe8f6ff,2,n);await finish(back);};
// ひょうへきのまい：舞うたびに氷の柱が輪になって立ち、ダイヤモンドダストとなって降りそそぐ
NFX.x_hyouheki=async c=>{const {aM,n}=c;const back=await tintSky(0x203850,0.45,0.3);const o=aM.rotation.y,h=Math.max(1,monH(aM)),a0=angOf(n);const orb=camOrbit(aM.position.clone(),3.4+h*0.4,0.6,a0+0.4,a0+2.4,1.6,aM.position.clone().add(V(0,h*0.5,0)));
  const pil=spikeRing(aM.position.clone(),8,1.6,()=>{const m=iceMesh(0.3);m.scale.set(0.8,3.2,0.8);return m;},0.8);await Promise.all([orb,pil,tween(1.4,k=>aM.rotation.y=o+ez(k)*Math.PI*4)]);aM.rotation.y=o;const ps=await pil;
  scrFlash(0.4,80);ps.forEach(m=>{for(let i=0;i<6;i++)sp({tex:'star',color:0xd8f6ff,pos:m.position.clone().add(V(0,rnd(0,1.2),0)),vel:aM.position.clone().add(V(0,h,0)).sub(m.position).multiplyScalar(rnd(0.6,1)),life:0.8,s0:0.12,s1:0.04});battleScene.remove(m);});
  await emit(0.8,60,()=>sp({tex:'star',color:0xffffff,pos:aM.position.clone().add(V(rnd(-1,1),h+rnd(0.5,1.5),rnd(-1,1))),vel:V(0,-1.6,0),life:0.9,s0:0.1,s1:0.04}));flashMon(aM,0xbfe8ff,0.7);await NFX.iceshell({aM,camA:()=>{}}).catch(()=>{});await statArrows(aM,[0x9ad8ff,0xfff080]);await finish(back);};

/* ---------- かくとう ---------- */
// ひっさつのいちげき：闘気が燃え、時が止まったような一瞬ののち、渾身の拳が衝撃波を広げる
NFX.x_hissatsu=async c=>{const {aM,dM,d,n}=c;const back=await tintSky(0x1a0600,0.6,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const orb=camOrbit(aM.position.clone(),2.6+h*0.5,0.3,a0+1.4,a0+0.4,1.5,aM.position.clone().add(V(0,h*0.6,0)));
  await Promise.all([orb,emit(1.5,90,()=>{const a=rnd(0,6.28);sp({tex:'glow',color:Math.random()<0.6?0xffa040:0xff4010,c1:0xff2000,pos:aM.position.clone().add(V(Math.cos(a)*0.8,rnd(0,0.3),Math.sin(a)*0.8)),vel:V(0,rnd(2,3.5),0),life:0.5,s0:0.35,s1:0.04});}),charge(aM.position.clone(),0xffc060,1.3,1.6)]);
  camGo(aM.position.clone().addScaledVector(n,1.4).add(V(0,h*0.7,0)),aM.position.clone().add(V(0,h*0.65,0)),0.15,false);flashMon(aM,0xffffff,0.3);scrFlash(1,80);await wait(450);
  sideCam(c,5,1,0.5,0.15);await lunge(c,async()=>{tgtCam(c,4,1.5,0.8,0.8,0.1);meshP(fistMesh(0xffe0a0),{pos:d.clone().addScaledVector(n,-0.4),life:0.4,s0:1.2,s1:3.5});scrFlash(1,180);
    for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1,0.06,6,48),new THREE.MeshBasicMaterial({color:i%2?0xffa040:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.rotation.x=Math.PI/2;meshP(r,{pos:dM.position.clone().add(V(0,0.4+i*0.2,0)),life:0.6,s0:0.5,s1:4+i});}
    boom(d,0xffa040,0xff2000,44,1.5);quakeFx(dM.position,0xffa040,1.4);knockFx(c,1,0.5);await c.impact(dM,d,0xffa040,2,n);},0.6);await finish(back);};
// がんさいけん：大岩を前に連打し、最後の一撃で岩ごと打ちくだく
NFX.x_gansai=async c=>{const {aM,dM,d,n}=c;const back=await rise(c,0xffa040,{sky:0x100800,op:0.4,dur:0.6});await lunge(c,async()=>{tgtCam(c,3.8,1.8,1,0.8,0.15);const rk=rockMesh(0.7);rk.position.copy(d).addScaledVector(n,-0.3);battleScene.add(rk);
  for(let i=0;i<5;i++){const p=d.clone().addScaledVector(n,-0.8).add(V(rnd(-0.3,0.3),rnd(-0.2,0.3),0));meshP(fistMesh(0xffc060),{pos:p,life:0.15,s0:0.6,s1:1.2});debris(p,0x8d8578,3,0.06);rk.position.x+=rnd(-0.04,0.04);battleImpactSound(0.8);flashMon(dM,0xffffff,0.05);await wait(80);}
  await wait(120);battleScene.remove(rk);meshP(fistMesh(0xffe0a0),{pos:d.clone().addScaledVector(n,-0.4),life:0.3,s0:1,s1:2.4});scrFlash(0.8,120);debris(d.clone(),0x8d8578,26,0.15);smoke(d.clone(),0xc8b898,12);B.shake=0.5;knockFx(c,0.6,0.35);await c.impact(dM,d,0xffa040,2,n);},0.45);await finish(back);};
// こころをととのえる：静かな陣の上で気をしずめ、目をひらくと闘気がふき上がる
NFX.x_kokoro=async c=>{const {aM,n}=c;const back=await tintSky(0x0a0604,0.5,0.4);const h=Math.max(1,monH(aM)),a0=angOf(n);const mc=magicCircle(aM.position.clone().add(V(0,0.08,0)),0xffe0a0,1.4);
  await Promise.all([camOrbit(aM.position.clone(),3+h*0.4,1,a0+0.2,a0-0.6,1.6,aM.position.clone().add(V(0,h*0.5,0))),emit(1.5,30,()=>sp({tex:'soft',color:0xfff0d0,pos:aM.position.clone().add(V(rnd(-1.4,1.4),rnd(0,0.2),rnd(-1.4,1.4))),vel:V(0,0.5,0),life:1.2,s0:0.2,s1:0.5,op:0.5}))]);
  camGo(aM.position.clone().addScaledVector(n,1.6).add(V(0,h*0.7,0)),aM.position.clone().add(V(0,h*0.7,0)),0.2,false);await wait(300);scrFlash(0.5,80);flashMon(aM,0xff6020,1);B.shake=0.35;c.camA();
  await emit(0.7,120,()=>{const a=rnd(0,6.28);sp({tex:'glow',color:Math.random()<0.6?0xffa040:0xff4010,c1:0xff2000,pos:aM.position.clone().add(V(Math.cos(a)*0.8,rnd(0,0.3),Math.sin(a)*0.8)),vel:V(0,rnd(3,5),0),life:0.5,s0:0.4,s1:0.04});});pillar(aM.position.clone(),0xff6020,h+3,0.7,0.8);await statArrows(aM,[0xff9a60,0xff9a60]);mc.stop();await finish(back);};

/* ---------- どく ---------- */
// どくのたいほう：毒の沼から毒の大玉がふくれあがり、撃ちこんで毒の雲が広がる
NFX.x_taihou=async c=>{const {a,aM,dM,d,n}=c;const back=await tintSky(0x12041a,0.5,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n);const sw=new THREE.Mesh(new THREE.CircleGeometry(1.4,32),new THREE.MeshBasicMaterial({color:0x6a2090,transparent:true,opacity:0.7,depthWrite:false}));sw.rotation.x=-Math.PI/2;sw.position.copy(aM.position).add(V(0,0.12,0));battleScene.add(sw);
  const b=sludgeMesh(0.2);b.position.copy(a).addScaledVector(n,0.8).add(V(0,0.5,0));b.scale.setScalar(0.1);battleScene.add(b);const orb=camOrbit(aM.position.clone(),3+h*0.4,0.4,a0+1.1,a0+0.2,1.3,b.position.clone());
  await Promise.all([orb,bubbleUp(aM.position.clone(),0xc080ff,1.2,1.3),tween(1.3,k=>{b.scale.setScalar(0.1+ezo(k)*2);b.scale.y*=1+Math.sin(k*30)*0.05;if(Math.random()<0.3)meshP(sludgeMesh(0.05),{pos:aM.position.clone().add(V(rnd(-1,1),0.2,rnd(-1,1))),vel:b.position.clone().sub(aM.position).multiplyScalar(1.4),life:0.6,s0:1,s1:0.3});})]);
  battleScene.remove(b);sideCam(c,6,2,0.5,0.3);await shot(c,{mesh:sludgeMesh(0.42),col:0xb060e0,size:0.42,dur:0.5,arc:1,tcol:0x8a40b0,tl:0.4});tgtCam(c,5,2.2,1.4,0.8,0.2);scrFlash(0.6,100);splash(d.clone(),0x8a40b0,30,4);
  await Promise.all([c.impact(dM,d,0xb060e0,2,n),emit(1.0,60,()=>sp({tex:'soft',color:Math.random()<0.5?0x9a50c0:0x6a2090,add:false,pos:dM.position.clone().add(V(rnd(-1.6,1.6),rnd(0,1.6),rnd(-1.6,1.6))),vel:V(rnd(-0.6,0.6),0.4,rnd(-0.6,0.6)),life:1,s0:0.6,s1:1.4,op:0.55}))]);
  await tween(0.4,k=>sw.material.opacity=0.7*(1-k));battleScene.remove(sw);await finish(back);};
// どくのぬま：毒の沼が広がり、毒の噴水がいくつもわき上がる
NFX.x_numa=async c=>{const {dM,d,n}=c;const back=await rise(c,0xb060e0,{sky:0x12041a,op:0.5,dur:0.6});const p=dM.position.clone();tgtCam(c,5,2.6,2,0.6,0.35);
  const m=new THREE.Mesh(new THREE.CircleGeometry(2,40),new THREE.MeshBasicMaterial({color:0x5a1880,transparent:true,opacity:0.8,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(p).add(V(0,0.12,0));m.scale.setScalar(0.01);battleScene.add(m);
  await Promise.all([tween(0.5,k=>m.scale.setScalar(Math.max(0.01,ezo(k)))),bubbleUp(p.clone(),0xc080ff,1.6,0.8)]);
  for(let i=0;i<6;i++){const a=i/6*6.28;const q=p.clone().add(V(Math.cos(a)*1.3,0.1,Math.sin(a)*1.3));emit(0.35,40,()=>meshP(sludgeMesh(rnd(0.04,0.08)),{pos:q.clone(),vel:V(rnd(-0.5,0.5),rnd(4,6),rnd(-0.5,0.5)),life:0.7,s0:1,s1:0.4,g:-9}));battleImpactSound(0.5);await wait(110);}
  await wait(200);emit(0.5,80,()=>meshP(sludgeMesh(rnd(0.05,0.1)),{pos:p.clone().add(V(rnd(-0.3,0.3),0.1,rnd(-0.3,0.3))),vel:V(rnd(-1,1),rnd(5,7),rnd(-1,1)),life:0.8,s0:1,s1:0.4,g:-9}));pillar(p.clone(),0xb060e0,4,0.6,0.7);scrFlash(0.5,90);
  await c.impact(dM,d,0xb060e0,2,n);await tween(0.4,k=>m.material.opacity=0.8*(1-k));battleScene.remove(m);await finish(back);};
// もうどくのきば：毒の大蛇の幻が牙をむき、かみついて毒がめぐる
NFX.x_moudoku=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x12041a,0.5,0.3);const st=aM.position.clone().add(V(0,0.4,0));sideCam(c,6,2.2,0.5,0.35);
  await serpent(k=>arcPath(st,d,1.6)(k).addScaledVector(side,Math.sin(k*Math.PI*3)*0.6),{dur:0.9,col:0xb060e0,c1:0x400060,w:0.3,head:0xe0b0ff});tgtCam(c,4,1.5,1,0.8,0.2);await jaws(d,0xe0b0ff,1.2);
  scrFlash(0.6,100);splash(d.clone(),0x9a40d0,20,3);for(let i=0;i<3;i++){flashMon(dM,0xb060e0,0.25);sp({tex:'ring',color:0xb060e0,pos:d.clone(),life:0.4,s0:0.4,s1:2.4,op:0.7});await wait(150);}await c.impact(dM,d,0xb060e0,2,n);await bubbleUp(dM.position.clone(),0xc080ff,0.8,0.5);await finish(back);};

/* ---------- むし ---------- */
// かぶとわり：頭上に大きな角の幻が現れ、跳び上がって地面ごと角でたたき割る
NFX.x_kabuto=async c=>{const {aM,dM,d,n}=c;const back=await rise(c,0x9ac850,{sky:0x0a1404,op:0.45,dur:0.7});const h=Math.max(1,monH(aM));const horn=new THREE.Mesh(new THREE.ConeGeometry(0.4,2.2,8),new THREE.MeshBasicMaterial({color:0xc8f080,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending}));horn.position.copy(aM.position).add(V(0,h+1.4,0));horn.scale.setScalar(0.01);battleScene.add(horn);
  await tween(0.5,k=>horn.scale.setScalar(Math.max(0.01,ezo(k))));await wait(250);battleScene.remove(horn);await leapStrike(c,0x9ac850,async()=>{tgtCam(c,4.5,2,1,0.8,0.1);const m=new THREE.Mesh(new THREE.ConeGeometry(0.4,2,8),new THREE.MeshBasicMaterial({color:0xe0ffc0,transparent:true,blending:THREE.AdditiveBlending}));m.rotation.x=Math.PI;meshP(m,{pos:d.clone().add(V(0,0.9,0)),life:0.4,s0:1,s1:1.6});
    scrFlash(0.8,120);quakeFx(dM.position,0x9ac850,1.3);for(let i=0;i<8;i++){const a=i/8*6.28;emit(0.3,20,k=>sp({tex:'glow',color:0xc8f080,pos:dM.position.clone().add(V(Math.cos(a)*k*2,0.12,Math.sin(a)*k*2)),life:0.8,s0:0.2,s1:0.1}));}debris(dM.position.clone(),0x7a6448,20,0.12);smoke(dM.position.clone(),0xc8b898,10);await c.impact(dM,d,0x9ac850,2,n);});await finish(back);};
// せみしぐれ：空をおおう虫の大群が鳴きたて、四方から音の輪がせまって大群が降りそそぐ
NFX.x_semi=async c=>{const {a,dM,d,n}=c;const back=await tintSky(0x0a1004,0.5,0.3);const p=dM.position.clone();tgtCam(c,5.5,2,0.8,2,0.4);const bs=[];for(let i=0;i<30;i++){const b=bugMesh(Math.random()<0.5?0x5a5030:0x6a8a30);battleScene.add(b);bs.push([b,rnd(0,6.28),rnd(1,3),rnd(2.5,4)]);}
  await tween(1.2,k=>bs.forEach(([b,ph,r,y])=>{const an=ph+k*8;b.position.copy(p).add(V(Math.cos(an)*r,y+Math.sin(k*20+ph)*0.15,Math.sin(an)*r));b.children.forEach((w,j)=>{if(j)w.rotation.y=Math.sin(k*140)*0.8;});}));
  for(let i=0;i<8;i++){const a2=i/8*6.28;const st=p.clone().add(V(Math.cos(a2)*3,0.8,Math.sin(a2)*3));tween(0.45,k=>sp({tex:'ring',color:0xc8e080,pos:st.clone().lerp(d,k),life:0.1,s0:1.4-k,s1:1.5-k,op:0.7}));await wait(60);}B.shake=0.3;
  await tween(0.4,k=>bs.forEach(([b,ph,r,y])=>{b.position.lerp(d,k*0.4);}));bs.forEach(([b])=>battleScene.remove(b));scrFlash(0.5,90);for(let i=0;i<4;i++)groundRing(p,0xc8e080,1.4+i*0.8,0.5);await c.impact(dM,d,0x9ac850,2,n);await finish(back);};
// りんぷんのまい：背に大きな光の羽がひらいて羽ばたき、虹色の粉が舞う
NFX.x_rinpun=async c=>{const {aM,n,side}=c;const back=await tintSky(0x0a0a14,0.45,0.3);const h=Math.max(1,monH(aM)),a0=angOf(n);const ws=[];
  for(const s of [1,-1])for(let j=0;j<2;j++){const w=new THREE.Mesh(new THREE.CircleGeometry(j?0.6:0.9,24),new THREE.MeshBasicMaterial({color:j?0xff9ad8:0x9ad8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));w.scale.set(1,1.3,1);battleScene.add(w);ws.push([w,s,j]);}
  const orb=camOrbit(aM.position.clone(),3.2+h*0.4,0.8,a0+0.5,a0-0.5,2.0,aM.position.clone().add(V(0,h*0.7,0)));
  await Promise.all([orb,tween(1.9,k=>{ws.forEach(([w,s,j])=>{const fl=Math.sin(k*18)*0.5;w.material.opacity=Math.min(1,k*3)*0.5;w.position.copy(aM.position).add(V(0,h*0.7+(j?-0.6:0.2),0)).addScaledVector(side,s*(j?0.6:0.95)).addScaledVector(n,-0.3);w.lookAt(w.position.clone().add(n));w.rotateY(s*fl);});
    if(Math.random()<0.7)sp({tex:'star',color:[0xfff0a0,0xa0e0ff,0xffb0e0,0xa0ffc0][Math.floor(rnd(0,4))],pos:aM.position.clone().add(V(rnd(-1.5,1.5),rnd(0.3,h+0.8),rnd(-1.5,1.5))),vel:V(rnd(-0.5,0.5),-0.6,rnd(-0.5,0.5)),life:0.8,s0:0.12,s1:0.04});})]);
  ws.forEach(([w])=>battleScene.remove(w));scrFlash(0.4,80);flashMon(aM,0xfff0a0,0.7);await statArrows(aM,[0xff9a60,0x9ad8ff]);await finish(back);};

/* ---------- あく ---------- */
// しっこくのあらし：闇の嵐が雷と黒い羽根をまきこみ、相手をのみこむ
NFX.x_shikkoku=async c=>{const {dM,d,n}=c;const back=await rise(c,0x6040a0,{sky:0x020004,op:0.75,dur:0.8});const p=dM.position.clone();tgtCam(c,6,2.2,1,1.6,0.4);cloudsAt(p,0x0a0610,26,3);
  await emit(2.0,200,k=>{const a=rnd(0,6.28),y=rnd(0,3.4),r=0.4+y*0.45;sp({tex:'soft',color:Math.random()<0.7?0x100810:0x6040a0,add:Math.random()<0.25,pos:p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*6,0.6,Math.cos(a)*6),life:0.3,s0:0.3,s1:0.8,op:0.75});
    if(Math.random()<0.08)meshP(featherMesh(0x100810,1.6),{pos:p.clone().add(V(Math.cos(a)*r,y,Math.sin(a)*r)),vel:V(-Math.sin(a)*5,0.5,Math.cos(a)*5),life:0.5,s0:1,s1:0.6,spin:8});if(Math.random()<0.05){bolt(p.clone().add(V(rnd(-1.5,1.5),4,rnd(-1.5,1.5))),p.clone().add(V(rnd(-0.5,0.5),0.4,rnd(-0.5,0.5))),0xb090ff,0.14);scrFlash(0.2,40);}if(k>0.3)B.shake=0.15;});
  scrFlash(0.8,130);pillar(p.clone(),0x6040a0,5,0.7,1);quakeFx(p,0x6040a0,1.1);await c.impact(dM,d,0x8060c0,2,n);await finish(back);};
// げっかのつめ：夜空に満月がのぼり、その前を横切って三日月の爪で引きさく
NFX.x_gekka=async c=>{const {aM,dM,d,n,side}=c;const back=await tintSky(0x040614,0.7,0.4);const o=aM.position.clone(),p=dM.position.clone();const moon=new THREE.Mesh(new THREE.SphereGeometry(1.4,24,16),new THREE.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:0}));moon.position.copy(p).addScaledVector(n,6).add(V(0,4.5,0));battleScene.add(moon);
  tgtCam(c,6,0,0.4,3,0.5);await tween(0.7,k=>moon.material.opacity=k);await wait(300);aM.visible=true;const top=moon.position.clone().addScaledVector(n,-1.5);
  await tween(0.5,k=>{aM.position.lerpVectors(o,top,ez(k));afterimage&&k>0.3&&Math.random()<0.15&&afterimage(aM,0x8070c0,aM.position.clone(),0.3,0.4);});await wait(200);
  const hit=p.clone().addScaledVector(n,-0.5).add(V(0,0.5,0));tgtCam(c,4,1.5,1,0.8,0.2);await tween(0.18,k=>aM.position.lerpVectors(top,hit,k*k));
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(1.3,0.06,6,36,Math.PI*0.9),new THREE.MeshBasicMaterial({color:0xe8e0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(d).addScaledVector(side,(i-1)*0.3);m.lookAt(m.position.clone().add(side));m.rotateZ(1.1);meshP(m,{pos:m.position.clone(),life:0.45,s0:0.4,s1:1.4});await wait(40);}
  scrFlash(0.8,120);quakeFx(p,0xc0b0ff,0.8);await c.impact(dM,d,0xc0b0ff,2,n);await tween(0.4,k=>{aM.position.lerpVectors(hit,o,ez(k));moon.material.opacity=1-k;});aM.position.copy(o);battleScene.remove(moon);await finish(back);};
// たくらむ：黒いもやの中、背後に大きな影がにやりと笑い、紫の炎がともる
NFX.x_takuramu=async c=>{const {aM,n}=c;const back=await tintSky(0x060208,0.6,0.4);const h=Math.max(1,monH(aM));camGo(aM.position.clone().addScaledVector(n,2.4).add(V(0,h*0.6,0)),aM.position.clone().add(V(0,h*0.9,0)),0.4,false);
  await emit(0.8,60,()=>sp({tex:'soft',color:0x201830,add:false,pos:aM.position.clone().add(V(rnd(-0.9,0.9),rnd(0,h),rnd(-0.9,0.9))),vel:V(0,0.6,0),life:0.8,s0:0.4,s1:0.9,op:0.6}));
  const g=new THREE.Group();const face=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x0a0410,transparent:true,opacity:0,depthWrite:false}));face.scale.set(h*0.9,h*0.8,0.3);g.add(face);const eyes=[];
  for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.1*h,8,6),new THREE.MeshBasicMaterial({color:0xff3050,transparent:true,opacity:0}));e.scale.set(1.4,0.6,1);e.position.set(s*0.35*h,0.2*h,0.3);g.add(e);eyes.push(e);}
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(0.4*h,0.04*h,6,24,Math.PI),new THREE.MeshBasicMaterial({color:0xff3050,transparent:true,opacity:0}));mouth.rotation.z=Math.PI;mouth.position.set(0,-0.05*h,0.3);g.add(mouth);eyes.push(mouth);
  g.position.copy(aM.position).add(V(0,h*1.3,0)).addScaledVector(n,-0.8);g.lookAt(g.position.clone().add(n));battleScene.add(g);await tween(0.5,k=>face.material.opacity=0.8*k);await tween(0.3,k=>eyes.forEach(e=>e.material.opacity=k));B.shake=0.15;
  const iv=setInterval(()=>{for(let i=0;i<4;i++){const a=i/4*6.28+performance.now()/400;flameAt(aM.position.clone().add(V(Math.cos(a)*0.9,0.2,Math.sin(a)*0.9)),0xb070ff,0x4000a0,0.3);}},45);await wait(700);flashMon(aM,0x8060c0,0.7);await statArrows(aM,[0xff9a60,0xff9a60]);
  clearInterval(iv);await tween(0.4,k=>{face.material.opacity=0.8*(1-k);eyes.forEach(e=>e.material.opacity=1-k);});battleScene.remove(g);await finish(back);};

// 上の演出は溜めを自前で持つので、強い技の共通の溜め（cineIn）は付けない
['x_pixelnova','x_skyking','x_reboot','x_gurenhou','x_inferno','x_homuramai','x_uzushio','x_daiou','x_shinkai','x_moriibuki','x_shinrin','x_inochi','x_ganseki','x_bakuretsu','x_daichi','x_ikazuchi','x_inazumaya','x_raimei','x_shinen','x_tatsumaki','x_tenkuu','x_hyakki','x_tamayura','x_yomi','x_psyburst','x_mugen','x_kinesis','x_jaderoar','x_tenryu','x_kakusei','x_gokkan','x_yukinadare','x_hyouheki','x_hissatsu','x_gansai','x_kokoro','x_taihou','x_numa','x_moudoku','x_kabuto','x_semi','x_rinpun','x_shikkoku','x_gekka','x_takuramu'].forEach(k=>STRONG_SELF.add(k));
