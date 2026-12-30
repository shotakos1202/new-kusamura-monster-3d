// hero：主人公（assets/models/hero/kusamon2-hero-motion.glb）
// 見た目だけを差し替える。移動速度・入力への反応・ジャンプの軌道は field.js のまま（ここは描画と動きの見た目だけ）。
// 動き：待機・歩き/走り（足が滑らない歩幅）・ジャンプ（その場／走りながら）・着地・急停止・曲がり・しゃがみ・はしご・立っているときのしぐさ。肘と膝も曲げ、足はかかとから着いてつま先で蹴る。
// マント：cape_physics.js（添付の物理）。肩の2段を固定し、走り出し・急停止・ジャンプで裾が遅れて揺れる。GLBに焼き込んだマントの変形（モーフ）は使わない。
const HERO={S:0.70,HIP:1.10,LT:0.441,LS:0.4004,TICK:1/60-1e-6,G_GAME:20,ready:false};
// 読み込み前は今までの主人公（makePerson）を仮に表示する
function makeHero(){const c=makePerson({cape:true,sword:true,band:true,scarf:true});c.hero=null;
  if(typeof THREE.GLTFLoader==='function')heroLoad(c).catch(e=>console.warn('主人公モデルの読み込み失敗',e));return c;}
function heroLoad(c){return Promise.all([new Promise((ok,ng)=>new THREE.GLTFLoader().load('models/hero.gltf.json'+(typeof DATA_V==='string'?DATA_V:''),ok,undefined,ng)),
  fetch('models/hero-cape.json'+(typeof DATA_V==='string'?DATA_V:'')).then(r=>r.json())]).then(([gl,capeIn])=>{c.hero=heroBuild(gl.scene,capeIn);
  while(c.inner.children.length)c.inner.remove(c.inner.children[0]);c.inner.add(c.hero.root);HERO.ready=true;});}
function heroBuild(scene,capeIn){const H={},S=HERO.S;const root=new THREE.Group();root.scale.setScalar(S);root.position.y=-0.014*S;root.add(scene);H.root=root;
  // 肌：色白のまま、ほんの少し肌色に寄せる（そのままだとゲームの光で白っぽく見える）
  // ゲームの画面は ACES のトーンマップで明るい色ほど色が抜けるので、元の色（明るい肌）では白っぽく見える。少し濃いめの肌色にしておく
  const warm=new THREE.Color(0.70,0.40,0.26),skinDone=new Set();
  if(typeof personLook==='function')personLook(scene,true);/* 体はカクカク・顔だけ滑らか（肌の色寄せはこのあと。顔用に分けたマテリアルにも効く） */
  const N0={};scene.traverse(o=>{if(o.name)N0[o.name]=N0[o.name]||o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
    if(o.material&&/^(Skin|Ear)$/.test(o.material.name)&&!skinDone.has(o.material)){o.material.color.lerp(warm,o.material.name==='Ear'?0.6:0.85);skinDone.add(o.material);}
    // 焼き込みのマント変形は無効（リアルタイム物理で動かす）
    if(o.morphTargetInfluences){o.morphTargetInfluences.fill(0);o.geometry.morphAttributes={};o.morphTargetInfluences=undefined;o.morphTargetDictionary=undefined;if(o.material)o.material.morphTargets=false;}}});
  // GLTFLoader はノード名の空白を _ に、. を消す（Leg.L → LegL）ので、元の名前で引けるようにする
  const N=new Proxy(N0,{get:(o,k)=>o[k]||o[THREE.PropertyBinding.sanitizeNodeName(k)]});const body=N['Body'];scene.updateMatrixWorld(true);
  // 上半身の軸（腰の高さ）：脚以外を入れて、前傾しても脚は立ったままにする
  const upper=new THREE.Group();upper.name='HeroUpper';upper.position.set(0,HERO.HIP,0);body.add(upper);upper.updateMatrixWorld(true);
  body.children.slice().forEach(ch=>{if(ch!==upper&&ch!==N['Leg.L']&&ch!==N['Leg.R'])upper.attach(ch);});
  const R={body,upper,head:N['Head'],legL:N['Leg.L'],legR:N['Leg.R'],kneeL:N['Knee.L'],kneeR:N['Knee.R'],ankleL:N['Ankle.L'],ankleR:N['Ankle.R'],armL:N['Arm.L'],armR:N['Arm.R'],elbowL:N['Elbow.L'],elbowR:N['Elbow.R']};
  H.rig=R;H.face=typeof faceFind==='function'?faceFind(scene):null;H.st={ph:0,airW:0,cw:0,land:0,landK:0,wasAir:false,vyPrev:0,gw:0,lean:0,idleT:0};
  // マント：GLBのマントの頂点を、物理の格子（16段×23列）に対応させる
  const cg=N['Cape cloth'];const capeMeshes=[];cg.traverse(o=>{if(o.isMesh)capeMeshes.push(o);});
  const V=capeIn.vertices,cols=capeIn.columns,HIP=HERO.HIP;
  const restC=V.map(p=>[p[0],p[1],p[2]-HIP]);// 物理はキャラクター空間（X右・Y後ろ・Z上）、原点は上半身の軸
  const sim=createCapePhysicsFast({vertices:restC,columns:cols,pinned:capeIn.pinned});
  upper.updateMatrixWorld(true);const inv=new THREE.Matrix4();
  const maps=capeMeshes.map(m=>{m.updateMatrixWorld(true);const rel=new THREE.Matrix4().copy(upper.matrixWorld).invert().multiply(m.matrixWorld);const toLocal=new THREE.Matrix4().copy(rel).invert();
    const pos=m.geometry.attributes.position,idx=new Int32Array(pos.count),v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(rel);// 上半身の軸から見た位置
      let best=-1,bd=1e9;for(let g=0;g<restC.length;g++){const r=restC[g],d=(r[0]-v.x)**2+(-r[1]-v.z)**2+(r[2]-v.y)**2;if(d<bd){bd=d;best=g;}}idx[i]=best;}
    m.material=m.material.clone();m.material.side=THREE.DoubleSide;m.frustumCulled=false;pos.setUsage&&pos.setUsage(THREE.DynamicDrawUsage);return{m,idx,toLocal};});
  H.cape={sim,maps,acc:0,vel:null,velS:new THREE.Vector3(),accS:new THREE.Vector3(),ryPrev:null,w:0,wS:0,prevP:null,on:true,
    // 体のあたり（キャラクター空間・上半身の軸が原点）：胴、腰まわり。腕と膝は毎フレーム位置を入れる
    col:[{center:[0,0,1.42-HIP],radii:[0.36,0.235,0.46]},{center:[0,0,1.0-HIP],radii:[0.31,0.2,0.26]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.13,0.13,0.13]},{center:[0,0,0],radii:[0.12,0.12,0.12]},{center:[0,0,0],radii:[0.12,0.12,0.12]},
      {center:[0,0,0],radii:[0.15,0.15,0.15]},{center:[0,0,0],radii:[0.15,0.15,0.15]},{center:[0,0,2.06-HIP],radii:[0.3,0.3,0.36]},{center:[0,0,0],radii:[0.2,0.25,0.18]},{center:[0,0,0],radii:[0.2,0.25,0.18]}],// 二の腕・頭（マントが頭の上を越えて前へ回らないように）
    tmp:new THREE.Vector3(),m4:new THREE.Matrix4()};
  heroCapeApply(H);if(!window.HERO_NOMERGE)heroMerge(R,new Set(capeMeshes));return H;}
// 描画の回数を減らす：同じ骨（頭・上半身・腕・脚…）に付いた部品を、マテリアルごとに1つにまとめる（形は変わらない）
function heroMerge(R,skip){const fx=[];R.head.traverse(o=>{if(o.name==='Eyes'||/^Face_[a-z]+$/.test(o.name))fx.push(o);});/* 表情の 部品は まとめない */const bones=[...fx,R.head,R.upper,R.armL,R.armR,R.elbowL,R.elbowR,R.legL,R.legR,R.kneeL,R.kneeR,R.ankleL,R.ankleR,R.body],bs=new Set(bones);R.body.updateMatrixWorld(true);
  const groups=new Map();R.body.traverse(o=>{if(!o.isMesh||skip.has(o))return;let b=o.parent;while(b&&!bs.has(b))b=b.parent;if(!b)return;const k=b.uuid+'|'+o.material.uuid;if(!groups.has(k))groups.set(k,{b,mat:o.material,ms:[]});groups.get(k).ms.push(o);});
  const inv=new THREE.Matrix4(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
  groups.forEach(({b,mat,ms})=>{if(ms.length<2)return;inv.copy(b.matrixWorld).invert();let nv=0,ni=0;ms.forEach(o=>{const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});
    const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),I=new Uint32Array(ni);let ov=0,oi=0;
    ms.forEach(o=>{const g=o.geometry,pa=g.attributes.position,na=g.attributes.normal;m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);
      for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);P[(ov+i)*3]=v.x;P[(ov+i)*3+1]=v.y;P[(ov+i)*3+2]=v.z;if(na){v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();Nn[(ov+i)*3]=v.x;Nn[(ov+i)*3+1]=v.y;Nn[(ov+i)*3+2]=v.z;}}
      if(g.index){for(let i=0;i<g.index.count;i++)I[oi+i]=g.index.getX(i)+ov;oi+=g.index.count;}else{for(let i=0;i<pa.count;i++)I[oi+i]=ov+i;oi+=pa.count;}ov+=pa.count;o.parent.remove(o);g.dispose();});
    const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(P,3));ng.setAttribute('normal',new THREE.BufferAttribute(Nn,3));ng.setIndex(new THREE.BufferAttribute(I,1));
    const mesh=new THREE.Mesh(ng,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.name='merged';b.add(mesh);});}

/* ---------- 歩き・走り：足が滑らない（接地中の足は、体が進んだぶんだけ後ろへ送る＝地面に止まったまま） ---------- */
const heroFootDrop=(a,k)=>HERO.LT*Math.cos(a)+HERO.LS*Math.cos(a-k);
const heroMix=(a,b,w)=>a+(b-a)*w,heroSm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);},heroCl=(x,a,b)=>x<a?a:x>b?b:x;
// 2本の骨（腿・すね）の逆運動学：腰から見た足首の位置（前 z・下 h）→ 腿の角度 a（前がプラス）と膝の曲げ k
function heroIK(z,h){const Lt=HERO.LT,Ls=HERO.LS,d=Math.max(0.12,Math.min(Math.hypot(z,h),0.999*(Lt+Ls))),ck=heroCl((Lt*Lt+Ls*Ls-d*d)/(2*Lt*Ls),-1,1),k=Math.PI-Math.acos(ck),
  ca=heroCl((Lt*Lt+d*d-Ls*Ls)/(2*Lt*d),-1,1);return{a:Math.atan2(z,h)+Math.acos(ca),k};}
// 足の裏の転がり：f>0 はかかとが上がる（つま先が支点）、f<0 はつま先が上がる（かかとが支点）。支点が地面に止まるように、足首がどれだけ前(z)・上(y)へ動くか
const HERO_FT={h:0.277,toe:0.27,heel:0.139};
function heroRoll(f){const p=Math.abs(f),c=1-Math.cos(p),s=Math.sin(p),F=HERO_FT;return f>=0?{z:F.toe*c+F.h*s,y:F.toe*s-F.h*c}:{z:-F.heel*c-F.h*s,y:F.heel*s-F.h*c};}
// u：0〜1（足ごとの周期）。beta までが接地（かかとから着き、つま先で蹴る）、残りが振り出し（かかとを引き上げ、膝から前へ）
function heroLeg(g,u,P){const H=P.H;if(u<P.beta){const s=u/P.beta;if(!g.inSt){g.inSt=true;g.z=P.zf;g.hit=true;}else g.z=Math.max(-0.8,g.z-P.dz);
    const f=-P.ps*(1-heroSm(s/0.22))+P.po*Math.pow(heroSm((s-0.45)/0.6),1.2),r=heroRoll(f);g.za=g.z+r.z;g.ya=r.y;g.f=f;const q=heroIK(g.za,H-r.y);return{a:q.a,k:q.k,f,st:true};}
  if(g.inSt||g.z0==null){g.inSt=false;g.z0=g.za||0;g.y0=g.ya||0;g.f0=g.f||0;}
  const s=(u-P.beta)/(1-P.beta),s2=s*s,s3=s2*s,r1=heroRoll(-P.ps),z1=heroMix(P.zf+r1.z,-0.14,P.br),m1=Math.max(P.m,-2.2*Math.max(0.05,z1-g.z0));
  const z=(2*s3-3*s2+1)*g.z0+(-2*s3+3*s2)*z1+(s3-s2)*m1,y=heroMix(g.y0,r1.y,heroSm(s))+P.hc*Math.sin(Math.PI*Math.pow(s,0.78));
  const f=heroMix(g.f0*(1+0.25*Math.sin(Math.PI*Math.min(1,s*2.2))),-P.ps-0.10*Math.sin(Math.PI*heroCl((s-0.6)/0.4,0,1)),heroSm((s-0.12)/0.62));g.z=z;g.za=z;g.ya=y;g.f=f;const q=heroIK(z,H-y);return{a:q.a,k:q.k,f,st:false};}

/* ---------- ジャンプの形：上がる速さ（1＝ふみきり、0＝てっぺん、-1＝着地まぎわ）で、いくつかの形をなめらかにつなぐ ----------
   [速さ, 前の腿, 前の膝, 前の足, 後ろの腿, 後ろの膝, 後ろの足, 前へ出る腕, もう片方の腕, 腕の開き, 肘, 上半身の前後] */
const HERO_JS=[[1.0,0.10,0.12,0.95,0.02,0.10,0.95,-2.55,-2.45,0.22,0.25,-0.10],[0.45,0.80,1.30,0.60,0.45,1.25,0.70,-2.10,-1.95,0.50,0.50,0.02],[-0.10,1.20,1.75,0.35,0.85,1.70,0.45,-1.25,-1.10,0.95,0.55,0.18],[-0.62,0.62,0.75,0.05,0.38,0.66,0.12,-1.00,-0.85,1.15,0.40,0.10],[-1.0,0.42,0.52,-0.05,0.26,0.48,0.02,-0.85,-0.70,0.95,0.45,0.06]];// その場でジャンプ：両足でふみきり、てっぺんで膝をかかえる
const HERO_JR=[[1.0,1.35,1.65,0.25,-0.62,0.12,1.05,-1.75,0.75,0.20,1.05,0.10],[0.45,1.38,1.25,0.15,-0.72,0.55,0.95,-1.65,0.70,0.45,0.85,0.08],[-0.10,1.12,0.72,0.02,-0.45,1.05,0.75,-1.25,0.25,0.85,0.60,0.14],[-0.62,0.80,0.36,-0.22,-0.12,1.05,0.50,-0.95,-0.10,1.00,0.50,0.14],[-1.0,0.52,0.26,-0.22,0.02,0.85,0.30,-0.80,-0.25,0.80,0.55,0.12]];// 走ってジャンプ：片足でふみきり、膝をつき上げて前へとぶ
function heroKey(K,p){let i=0;while(i<K.length-2&&p<K[i+1][0])i++;const a=K[i],b=K[i+1],w=heroSm((a[0]-p)/(a[0]-b[0]));return a.map((v,j)=>heroMix(v,b[j],w));}

/* ---------- 毎フレームの動き（field.js の animRig のかわり） ---------- */
function heroAnim(c,dt,t,spd,air,cr,dash){const H=c.hero,R=H.rig,st=H.st,S=HERO.S,s=c.st,k=Math.min(1,dt*14),TAU=Math.PI*2;
  const v=air?0:spd,vm=v/S,runF=heroSm((v-2.3)/3.4),joF=heroSm((v-1.7)/1.5),cw=(st.cw+=((cr&&!air?1:0)-st.cw)*Math.min(1,dt*10)),wT=H.cape.wS||0;
  const talk=typeof dlg!=='undefined'&&dlg.open;
  // ふみきり・着地
  if(air&&!st.wasAir){st.jump=(s.vy||0)>3;st.jr=heroSm((spd-0.8)/2);const L=st.gL,Q=st.gR;st.lead=L&&Q&&spd>0.8?((Q.za||0)>(L.za||0)?1:0):0;if(st.jump)heroPuff(c,spd>1?3:5,0.8);}
  if(st.wasAir&&!air){st.landK=heroCl((-st.vyPrev-1.5)/9,0,1);st.land=st.landK>0.03?1:0;st.ph=st.lead?0.5:0;st.gL={inSt:!st.lead,z:0.2,za:0.2,ya:0,f:0,z0:-0.25,y0:0.1,f0:0.3};st.gR={inSt:!!st.lead,z:0.2,za:0.2,ya:0,f:0,z0:-0.25,y0:0.1,f0:0.3};st.moving=true;if(st.landK>0.15)heroPuff(c,4+Math.round(5*st.landK),0.8+0.5*st.landK);}
  st.wasAir=air;st.vyPrev=s.vy||0;st.land=Math.max(0,st.land-dt/(0.30+0.16*st.landK));
  const lx=1-st.land,le=st.land>0?(lx<0.22?heroSm(lx/0.22+0.25):1-heroSm((lx-0.22)/0.78))*st.landK:0;// すばやく沈み、ゆっくり戻る
  st.airW+=((air?1:0)-st.airW)*Math.min(1,dt*(air?20:24));const aw=st.airW;st.gw+=((v>0.25?1:0)-st.gw)*Math.min(1,dt*(v>0.25?12:9));const gw=st.gw;
  st.br=(st.br||0)+(((H.cape.accF||0)<-7&&!air&&v<5.9?1:0)-(st.br||0))*Math.min(1,dt*22);// 急停止
  // 歩幅と歩数：接地の長さは脚が届く範囲におさめ、足りないぶんは歩数で出す
  let beta=v<1.8?0.60:heroMix(0.60,0.38,heroSm((v-1.8)/1.6));if(v>3.4)beta=heroMix(0.38,0.28,heroSm((v-3.4)/2.8));
  const Dmax=heroMix(0.86,0.98,joF)*(1-0.25*cw),cad=Math.max(0.78+0.36*v,vm*beta/Dmax),D=vm*beta/cad;if(v>0.05)st.ph=(st.ph+cad*dt*(1-0.55*st.br))%1;/* 急停止：足を前についてふんばる */
  const ff=heroMix(0.45,0.34,joF),ps=(heroMix(0.30,0.12,runF))*Math.min(1,v/1.2)*(1-0.6*cw),po=heroMix(0.62,0.92,joF)*Math.min(1,v/1.2)*(1-0.55*cw),zf=D*ff;
  // 腰の高さ：足が着く瞬間に脚がほぼのびる高さ。歩きは片足で立つとき少し高く、走りは着地で沈んで、とんでいる間に浮く
  const r0=heroRoll(-ps),Ht=Math.min(0.822,Math.sqrt(Math.max(0.2,0.822*0.822-(zf+r0.z)**2))+r0.y)-0.17*cw;st.H=st.H==null?Ht:st.H+(Ht-st.H)*Math.min(1,dt*7);
  const wv=Math.cos(TAU*2*(st.ph-beta/2)),bob=heroMix(0.013,-(0.014+0.012*runF),joF)*(1-0.5*cw)*Math.min(1,v/1.2);const Hg=Math.min(0.836,st.H+bob*wv-0.12*le);
  if(v>0.25&&!st.moving){st.moving=true;st.ph=beta*0.5;st.gL={inSt:true,z:0,za:0,ya:0,f:0};st.gR={inSt:false,z0:0,y0:0,f0:0,z:0};}
  if(v<0.05){st.stopT=(st.stopT||0)+dt;if(st.stopT>0.25)st.moving=false;}else st.stopT=0;
  st.gL=st.gL||{};st.gR=st.gR||{};const P={beta,zf,dz:vm*dt,m:-vm*(1-beta)/Math.max(0.1,cad),H:Hg,hc:heroMix(0.075,0.21+0.11*runF,joF)*(1-0.3*cw)*Math.min(1,v/1.0),ps,po,br:st.br};
  const L=heroLeg(st.gL,st.ph,P),Q=heroLeg(st.gR,(st.ph+0.5)%1,P);
  if(!air&&runF>0.55&&dt>0)for(const g of[st.gL,st.gR])if(g.hit)heroPuff(c,1,0.55);st.gL.hit=st.gR.hit=false;
  // 待機：重心をゆっくり左右へ移し、呼吸する。しばらく立っていると、まわりを見る・のびをする・つま先をトントンする
  st.idleT=v>0.25||air||talk?0:st.idleT+dt;const br=Math.sin(t*2.1),iw=(1-gw)*(1-aw);let gz=-1,ge=0,gt=0;
  if(st.idleT>5){const x=st.idleT-5,n=Math.floor(x/7);gt=x%7;ge=heroSm(gt/0.5)*(1-heroSm((gt-2.7)/0.6));gz=n%3;}ge*=iw*(1-cw);
  const sway=Math.sin(t*0.55)*0.022*iw*(1-cw),hI=0.832-0.004*(1+br)-0.24*cw-0.27*le,iL=heroIK(0.035,hI),iR=heroIK(-0.045,hI);
  if(gz===2){iR.a+=0.22*ge;iR.k+=0.12*ge;}
  // 止まるとき：うしろの足を少し持ち上げて引きよせる
  const pull=v<0.25?4*gw*(1-gw)*0.35:0,pL=(st.gL.za||0)<(st.gR.za||0)?pull:0,pR=pull-pL;
  let aL=heroMix(iL.a,L.a,gw)+pL*0.6,kL=heroMix(iL.k,L.k,gw)+pL*1.5,gf=gw*gw*gw*(1-st.br),fL=L.f*gf,aR=heroMix(iR.a,Q.a,gw)+pR*0.6,kR=heroMix(iR.k,Q.k,gw)+pR*1.5,fR=Q.f*gf+(gz===2?ge*(-0.12-0.22*Math.max(0,Math.sin(gt*13))):0);
  // 体の高さ：地面にいる足が地面にのるように
  const fk=Math.max(heroFootDrop(aL,kL),heroFootDrop(aR,kR));let drop=heroMix(fk,Hg,heroSm(gw*1.2-0.1));
  // 腕（地上）：歩きは大きくのびやかに、走りは肘を曲げて前後に強く。肘は少し遅れてついてくる
  const cyc=Math.cos(TAU*(st.ph-0.03)),amp=st.armA=(st.armA||0)+((v>0.25?heroMix(0.20+0.16*Math.min(v,1.8),0.62+0.30*runF,joF):0)*(1-0.5*cw)-(st.armA||0))*Math.min(1,dt*7);
  const fw=q=>q>0?q:q*heroMix(0.62,0.70-0.12*runF,joF),sL=amp*fw(-cyc),sR=amp*fw(cyc),e0=heroMix(0.20,1.05+0.30*runF,joF)*gw+0.16*(1-gw)+0.35*cw,cl=Math.cos(TAU*(st.ph-0.09));
  let xL=-sL-0.02*br*iw,xR=-sR+0.02*br*iw,yL=0.32*Math.max(0,sL),yR=-0.32*Math.max(0,sR),zA=0.07+0.05*joF,zL=zA+0.55*le,zR=zA+0.55*le,eL=Math.max(0.1,e0-(0.10+0.28*heroMix(1,0.8,joF))*cl*gw),eR=Math.max(0.1,e0+(0.10+0.28*heroMix(1,0.8,joF))*cl*gw);
  xL+=0.35*le*(1-gw);xR+=0.35*le*(1-gw);eL+=0.5*le;eR+=0.5*le;
  // 上半身：前傾・加速と急停止のしなり・肩のひねり・体重をのせる側へのかたむき
  const accF=H.cape.accF||0;st.lean+=((0.02+heroMix(0.05*gw,0.15+0.24*runF,joF)+0.36*cw+heroCl(accF*0.016,-0.24,0.14)*(1-aw))-st.lean)*k;
  const side=Math.cos(TAU*(st.ph-beta/2)),tw=gw*heroMix(0.11,0.20+0.06*runF,joF)*(1-0.4*cw);let uX=st.lean+0.42*le*(1-0.6*gw)+(joF*0.03*wv)*gw,uY=-tw*Math.cos(TAU*st.ph),uZ=gw*heroMix(0.045,0.03,joF)*side;
  let hX=-st.lean*0.72-0.22*le,hY=-uY*0.9+heroCl(wT*0.05,-0.35,0.35)*gw,hZ=-uZ*0.8;
  // しばらく立っているときのしぐさ
  if(ge>0.001){if(gz===0){const q=Math.sin((gt-0.3)*2.3);hY+=0.75*q*ge;uY+=0.14*q*ge;hX-=0.04*ge;}else if(gz===1){xL=heroMix(xL,-2.75,ge);xR=heroMix(xR,-2.65,ge);zL=heroMix(zL,0.10,ge);zR=heroMix(zR,0.10,ge);eL=heroMix(eL,0.25+0.12*Math.sin(gt*3),ge);eR=heroMix(eR,0.45,ge);uX-=0.13*ge;hX-=0.26*ge;uZ+=0.06*Math.sin(gt*1.6)*ge;}else{hX+=0.24*ge;hY+=0.18*ge;}}
  // 空中
  if(aw>0.002){const vy=s.vy||0;let p=vy/7.2;if(!st.jump)p=Math.min(p,-0.35);if(p>1)p=1;const A=heroKey(HERO_JS,p),B=heroKey(HERO_JR,p),J=A.map((q,i)=>heroMix(q,B[i],st.jr||0)),ld=st.lead?1:0;
    // 高い所から落ちるとき：腕をばたつかせる
    const fall=heroSm((-vy-8.5)/3),fl=Math.sin(t*19)*0.45*fall;J[7]=heroMix(J[7],-1.9,fall)+fl;J[8]=heroMix(J[8],-1.8,fall)-fl;J[9]=heroMix(J[9],1.0,fall);
    const l=ld?[4,5,6]:[1,2,3],r=ld?[1,2,3]:[4,5,6];aL=heroMix(aL,J[l[0]],aw);kL=heroMix(kL,J[l[1]],aw);fL=heroMix(fL,J[l[2]],aw);aR=heroMix(aR,J[r[0]],aw);kR=heroMix(kR,J[r[1]],aw);fR=heroMix(fR,J[r[2]],aw);
    // 前へ出る足と反対の腕が前
    xL=heroMix(xL,J[ld?7:8],aw);xR=heroMix(xR,J[ld?8:7],aw);yL*=1-aw;yR*=1-aw;zL=heroMix(zL,J[9],aw);zR=heroMix(zR,J[9],aw);eL=heroMix(eL,J[10],aw);eR=heroMix(eR,J[10],aw);
    uX=heroMix(uX,J[11],aw);uY=heroMix(uY,(ld?1:-1)*0.18*(st.jr||0),aw);uZ=heroMix(uZ,0,aw);hX=heroMix(hX,-J[11]*0.6+(p<-0.2?0.16:-0.10),aw);hY=heroMix(hY,-uY,aw);hZ*=1-aw;}
  // 脚へ反映（腿は前がマイナス、膝は後ろへ曲がるのがプラス、足首は f＝0 で足裏が地面と平行）。体を左右へよせたぶん、脚を反対へかたむけて足は動かさない
  const dx=-(gw*(1-aw)*heroMix(0.026,0.016,joF)*side)+sway,lz=-dx/0.84,nr=0.055*joF*gw*(1-aw);
  R.legL.rotation.x=-aL;R.kneeL.rotation.x=kL;R.legR.rotation.x=-aR;R.kneeR.rotation.x=kR;R.ankleL.rotation.x=heroCl(aL-kL+fL,-1.0,0.95);R.ankleR.rotation.x=heroCl(aR-kR+fR,-1.0,0.95);
  R.legL.rotation.z=lz+nr;R.legR.rotation.z=lz-nr;R.ankleL.rotation.z=-lz-nr;R.ankleR.rotation.z=-lz+nr;
  R.body.position.y=heroMix(drop-0.84,0,aw);R.body.position.x=dx;st.bank=(st.bank||0)+(heroCl(-wT*spd*0.0075,-0.17,0.17)*(1-0.5*aw)-(st.bank||0))*Math.min(1,dt*9);R.body.rotation.z=st.bank;
  R.upper.rotation.set(uX,uY,uZ);R.upper.position.y=HERO.HIP+iw*br*0.005;R.head.rotation.x=hX;R.head.rotation.z=hZ-st.bank*0.5;R.head.rotation.y+=(hY-R.head.rotation.y)*Math.min(1,dt*18);
  R.armL.rotation.set(xL,yL,-zL);R.armR.rotation.set(xR,yR,zR);R.elbowL.rotation.x=-eL;R.elbowR.rotation.x=-eR;
  heroPuffTick(dt);heroCape(c,dt,t,v);}
// はしご：手と足を交互に。上げる側の膝を深く曲げ、体を反対の足へ少しよせる
function heroClimb(c,dt,ph){const R=c.hero.rig,sn=Math.sin(ph),q=0.5+0.5*sn,L=heroIK(0.30,heroMix(0.74,0.46,q)),Q=heroIK(0.30,heroMix(0.46,0.74,q)),st=c.hero.st;st.airW=0;st.gw=0;st.wasAir=false;st.land=0;st.idleT=0;
  R.legL.rotation.set(-L.a,0,0);R.kneeL.rotation.x=L.k;R.legR.rotation.set(-Q.a,0,0);R.kneeR.rotation.x=Q.k;R.ankleL.rotation.set(L.a-L.k-0.10,0,0);R.ankleR.rotation.set(Q.a-Q.k-0.10,0,0);
  R.armL.rotation.set(-(1.95+0.85*(1-q)),0,-0.10);R.armR.rotation.set(-(1.95+0.85*q),0,0.10);R.elbowL.rotation.x=-(0.18+1.15*q);R.elbowR.rotation.x=-(0.18+1.15*(1-q));
  R.body.rotation.z=0;R.body.position.x=0.025*sn;R.upper.rotation.set(0.06,0.07*sn,-0.05*sn);R.upper.position.y=HERO.HIP;R.body.position.y=-0.10+0.02*Math.cos(ph*2);R.head.rotation.set(-0.30,-0.07*sn,0.04*sn);heroPuffTick(dt);heroCape(c,dt,0,0);}

/* ---------- 足もとの土けむり（ふみきり・着地・ダッシュの一歩ごと） ---------- */
const HPUFF={n:28,i:0,m:null,p:[],live:0,d:new THREE.Object3D(),c:new THREE.Color()};
function heroPuff(c,n,s){const m=G.map;if(!m||m.interior||G.mode==='title')return;const F=HPUFF;if(!F.m){F.m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),M(0xffffff,{roughness:1}),F.n);F.m.frustumCulled=false;F.m.castShadow=false;for(let i=0;i<F.n;i++){F.p.push({t:1,l:1});F.d.scale.setScalar(0);F.d.updateMatrix();F.m.setMatrixAt(i,F.d.matrix);F.m.setColorAt(i,F.c.set(0xffffff));}fieldScene.add(F.m);}
  const p=c.grp.position,ry=c.grp.rotation.y,road=typeof onRoad==='function'&&onRoad(m,p.x,p.z,0.1),sv=c.st.v||[0,0];
  for(let j=0;j<n;j++){const a=n>2?j/n*6.283+Math.random()*0.5:ry+Math.PI+(Math.random()-0.5)*1.2,q=F.p[F.i],r=n>2?0.16:0.10,w=(n>2?0.9:0.5)*(0.7+Math.random()*0.6)*s;Object.assign(q,{t:0,l:0.34+Math.random()*0.18,x:p.x+Math.sin(a)*r,y:p.y+0.05,z:p.z+Math.cos(a)*r,vx:Math.sin(a)*w+sv[0]*0.12,vz:Math.cos(a)*w+sv[1]*0.12,vy:0.35+Math.random()*0.4,s:(0.07+Math.random()*0.05)*s,r:Math.random()*6});
    F.m.setColorAt(F.i,F.c.set(road?0xd9ccb0:0xcfd9ac).convertSRGBToLinear());F.i=(F.i+1)%F.n;}if(F.m.instanceColor)F.m.instanceColor.needsUpdate=true;F.live=1;}
function heroPuffTick(dt){const F=HPUFF;if(!F.live)return;let on=0;for(let i=0;i<F.n;i++){const q=F.p[i];if(q.t<1){q.t+=dt/q.l;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-3*dt;q.vz*=1-3*dt;q.vy-=1.2*dt;on++;}const e=q.t<1?q.s*(q.t<0.25?0.4+2.4*q.t:1-heroSm((q.t-0.25)/0.75)):0;F.d.position.set(q.x||0,q.y||0,q.z||0);F.d.rotation.set(q.r||0,(q.r||0)+q.t*2,0);F.d.scale.setScalar(e);F.d.updateMatrix();F.m.setMatrixAt(i,F.d.matrix);}F.m.instanceMatrix.needsUpdate=true;F.live=on;}

/* ---------- マント（リアルタイム物理） ---------- */
function heroCape(c,dt,t,v){const H=c.hero,C=H.cape,R=H.rig;if(H.capeK!==(G.capeT||G.flags&&G.flags.cape||'red'))heroCapeColor(H);if(!C.on||dt<=0)return;const p=c.grp.position;
  // 体の速さ・加速度（世界）→ 上半身から見た向きへ。ゲームの重力は20なので、物理の9.81に合わせて縮める
  if(!C.prevP||p.distanceTo(C.prevP)>2.5){C.prevP=p.clone();C.velS.set(0,0,0);C.accS.set(0,0,0);C.ryPrev=c.grp.rotation.y;C.w=C.wS=0;C.sim.reset();C.acc=0;heroCapeApply(H);return;}
  const vel=C.tmp.copy(p).sub(C.prevP).divideScalar(dt);C.prevP.copy(p);const ks=Math.min(1,dt*20);
  const ax=(vel.x-C.velS.x)/dt,ay=(vel.y-C.velS.y)/dt,az=(vel.z-C.velS.z)/dt;C.velS.lerp(vel,ks);
  C.accS.x+=(ax*ks-C.accS.x)*0.5;C.accS.y+=(ay*ks-C.accS.y)*0.5;C.accS.z+=(az*ks-C.accS.z)*0.5;
  let dr=c.grp.rotation.y-C.ryPrev;dr=Math.atan2(Math.sin(dr),Math.cos(dr));C.ryPrev=c.grp.rotation.y;const w=dr/dt;const al=(w-C.wS)/dt;C.wS+=(w-C.wS)*ks;
  const ry=c.grp.rotation.y,cy=Math.cos(ry),sy=Math.sin(ry),kk=9.81/HERO.G_GAME,lim=v=>Math.max(-25,Math.min(25,v));
  // 世界→体（向き）：右= (cos,-sin)、前= (sin,cos)
  // 前後の急な減速はマントが頭の上まで回らないよう少し強めに抑える
  const aR=lim(C.accS.x*cy-C.accS.z*sy),aF=Math.max(-14,Math.min(18,C.accS.x*sy+C.accS.z*cy)),aU=lim(C.accS.y);C.accF=aF;
  const vF=C.velS.x*sy+C.velS.z*cy,vR=C.velS.x*cy-C.velS.z*sy;
  // 上半身の前傾 θ：重力と加速度を上半身の向きへ回す（キャラクター空間 X右・Y後ろ・Z上）
  const th=R.upper.rotation.x,ct=Math.cos(th),stt=Math.sin(th);
  const toUp=(f,u)=>[f*ct-u*stt,f*stt+u*ct];// 前・上 → 上半身の前・上
  const [gF,gU]=toUp(0,-9.81),[aF2,aU2]=toUp(aF*kk,aU*kk);
  const acc=[aR*kk,-aF2,aU2];acc[0]+=0-0;acc[1]+=-(-gF);acc[2]+=-9.81-gU;// acc = [0,0,-9.81] - g(上半身) + a(上半身)
  // 急に向きを変えるとマントがめくれて頭の上に残ることがある：すそが肩より上に来たら、下へ引いて早くもどす
  let hz=0;const HP=C.sim.points,n0=HP.length-23;for(let i=n0;i<HP.length;i++)hz+=HP[i][2]/23;if(hz>0.05)acc[2]+=Math.min(26,(hz-0.05)*60);
  const br=0.35;acc[0]-=lim(al)*br*0.15;acc[1]-=C.wS*C.wS*br*0.6;
  const airflow=1.25*Math.max(0,vF)+0.4*Math.abs(vR)+0.6*Math.max(0,-C.velS.y)*0;
  // 腕・膝のあたり：毎フレーム、上半身から見た位置を入れる
  const col=C.col,up=R.upper,m4=C.m4.copy(up.matrixWorld).invert(),q=new THREE.Vector3();
  const put=(o,i,off)=>{q.set(0,off||0,0);o.localToWorld(q);q.applyMatrix4(m4);col[i].center[0]=q.x;col[i].center[1]=-q.z;col[i].center[2]=q.y;};
  c.grp.updateMatrixWorld(true);put(R.elbowL,2);put(R.elbowR,3);put(R.elbowL,4,-0.27);put(R.elbowR,5,-0.27);put(R.kneeL,6);put(R.kneeR,7);put(R.armL,8,-0.2);put(R.armR,9,-0.2);put(R.armL,11,-0.06);put(R.armR,12,-0.06);
  C.acc+=Math.min(dt,0.1);let n=0;while(C.acc>=HERO.TICK&&n<3){C.sim.step(HERO.TICK,{acceleration:acc,airflow,colliders:col});C.acc-=HERO.TICK;n++;}if(n>=3)C.acc=0;
  heroCapeApply(H);}
/* マントと えりまきの 色（デパートの 3階で 買う。G.flags.cape） */
const HERO_CAPE={red:{n:'くれないの マント',c:null},blue:{n:'るりいろの マント',c:0x2a5cc8,p:6000},green:{n:'わかばの マント',c:0x2f9450,p:6000},purple:{n:'ふじいろの マント',c:0x7c4cb8,p:6000},orange:{n:'ゆうやけの マント',c:0xe8792a,p:6000},pink:{n:'さくらの マント',c:0xf08ab0,p:12000},white:{n:'ゆきしろの マント',c:0xe6ebf4,p:12000},black:{n:'よぞらの マント',c:0x232a48,p:12000},gold:{n:'おうごんの マント',c:0xe0a020,p:50000,m:0.55},hero:{n:'ヒーローの マント',c:0x14a89c},kuro:{n:'黒服の マント',c:0x1c1822},quiz:{n:'クイズ王の マント',c:0xe0406a,m:0.35}};
function heroCapeColor(H){const k=G.capeT||G.flags&&G.flags.cape||'red',o=HERO_CAPE[k]||HERO_CAPE.red;H.capeK=k;H.root.traverse(q=>{const m=q.isMesh&&q.material;if(!m||m.name!=='Crimson wool')return;if(!m.cap0)m.cap0=[m.color.clone(),m.metalness,m.roughness];if(o.c==null)m.color.copy(m.cap0[0]);else m.color.copy(lin(o.c));m.metalness=o.m||m.cap0[1];m.roughness=o.m?0.38:m.cap0[2];});}
function heroCapeApply(H){const C=H.cape,P=C.sim.points,HIP=HERO.HIP,v=new THREE.Vector3();
  C.maps.forEach(({m,idx,toLocal})=>{const pos=m.geometry.attributes.position;for(let i=0;i<idx.length;i++){const g=P[idx[i]];v.set(g[0],g[2],-g[1]).applyMatrix4(toLocal);pos.setXYZ(i,v.x,v.y,v.z);}
    pos.needsUpdate=true;m.geometry.computeVertexNormals();});}
