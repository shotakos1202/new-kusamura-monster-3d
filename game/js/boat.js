// boat：特別な 道具「かんいボート」と、それで 進む 3つの 水路（2026-12-27 本人「原作通り、簡易ボートで 水路を 進むと 島が ある 設定に」）
// ・買う場所：ミライポートの どうぐや（ジムに 勝った あと）。items.js の boat
// ・乗り場：boatDock(mp,{x,z,d:'n'|'s'|'e'|'w',sign})。乗り場の 近くで A ボタン → 乗る／おりる
// ・ボートで 進める 所：mp.boat＝true（水の 上 ぜんぶ）か、[形,…]（inA の 形）。水の 上の 出入口（spawns）に 出ると、自動で 乗っている（セーブからの 再開も 同じ）
// ・水の 上の 野生：mp.boatArea の 名前の 出現表（無ければ その場所の 名前）
function boatHas(){return (G.bag.boat||0)>0;}
/* 海の 先まで 進んでいる 前の セーブと シナリオワープには、はじめから 持たせる（ボートが 無いと 戻れなく なるため） */
function boatFix(){const F=G.flags,b=F.badges||{},t=F.trainers||{},v=G.visited||{};if(boatHas())return false;if(b.yunohama||F.minezouSeen||t.yh_kodama||F.gameClear||['5ばんどうろ（うみ）','ユノハマシティ','タカネシティ','オオアミシティ'].some(a=>v[a])){G.bag.boat=1;return true;}return false;}
function boatZone(x,z,m){const b=G.map&&G.map.boat;return !!b&&(b===true||b.some(a=>inA(a,x,z,m||0)));}
function boatWet(x,z){return inWaterM(G.map,x,z,0.02)/* となり合う 水の 四角の さかい目も 水 */&&solidTop(G.map,x,z)<0.05&&boatZone(x,z);}
function boatInit(){player.st.boat=!!(G.map&&G.map.boat)&&boatWet(player.grp.position.x,player.grp.position.z);if(player.st.boat)FOL.last=null;}

/* ---------- 形：折りたたみの ゴムボート（だいだい色の 筒・木の 腰かけ・両手の かい） ---------- */
function boatHull(K,c,c2){const P=[[-0.52,-1.12],[-0.60,-0.55],[-0.60,0.25],[-0.46,0.86],[0,1.22],[0.46,0.86],[0.60,0.25],[0.60,-0.55],[0.52,-1.12]],Y=[0.20,0.19,0.19,0.23,0.32,0.23,0.19,0.19,0.20],tube={k:'cloth',c,j:0,b:0};
  K.box(1.08,0.05,1.9,0,0.10,-0.18,{k:'cloth',c:0x4a525c,b:0.02,j:0});K.face([[-0.5,0.125,0.76],[0.5,0.125,0.76],[0.02,0.16,1.15],[-0.02,0.16,1.15]],K.M,[0,-3,0.9],pkCol(0x4a525c),PKM.cloth+0.3);
  for(let i=0;i<P.length-1;i++)K.bar([P[i][0],Y[i],P[i][1]],[P[i+1][0],Y[i+1],P[i+1][1]],0.185,12,tube);
  P.forEach(([x,z],i)=>K.ball(0.186,x,Y[i],z,tube));K.bar([-0.52,0.20,-1.12],[0.52,0.20,-1.12],0.15,12,{k:'cloth',c:c2,j:0,b:0});
  /* 白い 帯と ロープ */[-1,1].forEach(s=>{K.box(0.014,0.10,1.05,s*0.782,0.20,-0.15,{k:'cloth',c:0xf6f2e6,b:0,j:0});const R=[[s*0.70,0.37,-0.95],[s*0.80,0.31,-0.62],[s*0.79,0.37,-0.28],[s*0.80,0.31,0.06],[s*0.76,0.38,0.38],[s*0.60,0.38,0.78]];for(let i=0;i<5;i++)K.bar(R[i],R[i+1],0.016,5,{k:'cloth',c:0xf2ecd8,b:0});R.forEach((q,i)=>{if(i%2===0)K.ball(0.034,q[0],q[1]-0.01,q[2],{k:'paint',c:0x2a2e36});});});
  K.box(1.02,0.055,0.27,0,0.335,-0.34,{c:0xa8743e,b:0.02});K.lathe([[0.11,0],[0.13,0.03],[0.11,0.06],[0.06,0.06]],12,0.26,0.13,0.44,{k:'cloth',c:0xc8b07a,b:0});
  K.lathe([[0.05,0],[0.05,0.03],[0.035,0.05],[0,0.05]],10,0,0.47,1.20,{k:'metal',c:0xd8dce0,b:0});}
function boatPaddle(K){K.bar([-0.98,0,0],[0.98,0,0],0.021,8,{c:0x8a5a2e});[-1,1].forEach(s=>{K.push(s*1.12,0,0,0,0,0);K.box(0.36,0.17,0.026,0,0,0,{k:'paint',c:0xf0e4c4,b:0.012,j:0});K.box(0.08,0.172,0.030,s*0.10,0,0,{k:'paint',c:0xe07a2a,b:0.006,j:0});K.pop();});}
function boatMesh(par,c,c2,pd){const g=new THREE.Group();pkPut(g,'kboat'+c,K=>boatHull(K,c,c2),0,0,0);if(pd){const p=new THREE.Group();pkPut(p,'kpaddle',boatPaddle,0,0,0);p.position.set(0,0.86,0.16);g.add(p);g.userData.pd=p;}par.add(g);return g;}
const BOAT={g:null,ph:0,bob:0,tilt:0,wk:null,wi:0,wd:0,enc:0};
function boatG(){if(!BOAT.g){BOAT.g=boatMesh(player.grp,0xf07a26,0x2f4a7a,true);BOAT.g.visible=false;}else if(BOAT.g.parent!==player.grp)player.grp.add(BOAT.g);return BOAT.g;}

/* ---------- 水の あと（うしろに のこる 波） ---------- */
function boatWake(dt,x,z,ry,sp){let W=BOAT.wk;if(!W){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),q=k.createRadialGradient(32,32,8,32,32,31);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(0.62,'rgba(255,255,255,.12)');q.addColorStop(0.80,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=q;k.fillRect(0,0,64,64);const T=new THREE.CanvasTexture(c);
    W=BOAT.wk=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.renderOrder=3;m.visible=false;fieldScene.add(m);W.push({m,t:9});}}
  if(sp>0.6){BOAT.wd+=sp*dt;if(BOAT.wd>0.62){BOAT.wd=0;const q=W[BOAT.wi=(BOAT.wi+1)%W.length],s=BOAT.wi%2?1:-1;q.t=0;q.k=Math.min(1,sp/6);q.m.position.set(x-Math.sin(ry)*1.0+Math.cos(ry)*0.42*s,0.085,z-Math.cos(ry)*1.0-Math.sin(ry)*0.42*s);}}
  W.forEach(q=>{q.t+=dt;const u=q.t/1.5;if(u>=1){q.m.visible=false;return;}q.m.visible=true;const s=0.5+u*1.9;q.m.scale.set(s,s,1);q.m.material.opacity=(1-u)*(1-u)*0.75*q.k;});}
function boatWakeOff(){if(BOAT.wk)BOAT.wk.forEach(q=>{q.t=9;q.m.visible=false;});}

/* ---------- すわって こぐ 姿勢 ---------- */
function boatPose(c,dt,ph,k){const sw=Math.sin(ph)*k,cw=Math.cos(ph)*k;
  if(c.hero){const R=c.hero.rig,st=c.hero.st;st.airW=0;st.gw=0;st.wasAir=false;st.land=0;st.idleT=0;
    R.legL.rotation.set(-1.42,0.12,0);R.legR.rotation.set(-1.42,-0.12,0);R.kneeL.rotation.x=0.62;R.kneeR.rotation.x=0.62;R.ankleL.rotation.set(-0.12,0,0);R.ankleR.rotation.set(-0.12,0,0);
    R.armL.rotation.set(-0.95-0.42*sw,0,-0.24);R.armR.rotation.set(-0.95+0.42*sw,0,0.24);R.elbowL.rotation.x=-(0.62-0.25*sw);R.elbowR.rotation.x=-(0.62+0.25*sw);
    R.body.rotation.z=0;R.body.position.x=0;R.body.position.y=-0.44;R.upper.rotation.set(0.10,0.20*sw,0.05*cw);R.upper.position.y=HERO.HIP;R.head.rotation.set(-0.04,-0.14*sw,-0.04*cw);heroPuffTick(dt);heroCape(c,dt,0,0);}
  else{const r=c.rig;r.legL.rotation.x=r.legR.rotation.x=-1.4;r.armL.rotation.x=-1.0-0.4*sw;r.armR.rotation.x=-1.0+0.4*sw;}}

/* ---------- 動き（fieldUpdate から。歩きの かわりに よばれる） ---------- */
function boatStep(dt,t,c,ix,iz,mag,au){const s=c.st,p=c.grp.position,g=boatG();g.visible=true;inp.jumpQ=0;if(inp.crouch){inp.crouch=false;refreshPills();}
  const ox=p.x,oz=p.z,L=Math.hypot(ix,iz)||1,top=au?3.2:(inp.dash?7.4:5.0)*mag;let tx=ix/L*top,tz=iz/L*top;
  /* 流れ */const F=G.mode==='field'&&!au&&G.map.flows?G.map.flows.find(q=>inA(q.a,p.x,p.z)):null;if(F){tx+=F.v[0];tz+=F.v[1];}
  const a=Math.min(1,dt*(mag>0?3.0:1.7));s.v[0]+=(tx-s.v[0])*a;s.v[1]+=(tz-s.v[1])*a;
  const ok=(x,z)=>{if(!walkable(x,z,c))return false;if(G.map.npcs.some(n=>n.boatRide&&Math.hypot(x-n.grp.position.x,z-n.grp.position.z)<1.7&&Math.hypot(x-n.grp.position.x,z-n.grp.position.z)<Math.hypot(p.x-n.grp.position.x,p.z-n.grp.position.z)))return false;for(let i=0;i<8;i++){const an=i*0.7854;if(!boatWet(x+Math.cos(an)*0.55,z+Math.sin(an)*0.55))return G.map.triggers.some(q=>inR(q.r,x,z))&&boatWet(x,z);}return true;};
  const nx=p.x+s.v[0]*dt,nz=p.z+s.v[1]*dt;/* 岸に 当たったら、岸に そって すべる（向きを 少しずつ かえて、進める 向きを さがす） */let go=ok(nx,nz);if(go){p.x=nx;p.z=nz;}else for(const an of [0.35,-0.35,0.7,-0.7,1.05,-1.05,1.35,-1.35]){const c0=Math.cos(an),s0=Math.sin(an),vx=(s.v[0]*c0-s.v[1]*s0)*c0,vz=(s.v[0]*s0+s.v[1]*c0)*c0;if(ok(p.x+vx*dt,p.z+vz*dt)){p.x+=vx*dt;p.z+=vz*dt;s.v[0]=s.v[0]*0.7+vx*0.3;s.v[1]=s.v[1]*0.7+vz*0.3;go=true;break;}}if(!go){s.v[0]*=-0.25;s.v[1]*=-0.25;}
  const spd=Math.hypot(s.v[0],s.v[1]);if(mag>0.05){s.faceT=null;turnTo(c,Math.atan2(ix,iz),dt,6);}
  BOAT.ph+=dt*(mag>0.05?(inp.dash&&!au?8.2:5.6):0);const k=mag>0.05?1:0.25;BOAT.pk=(BOAT.pk||0)+(k-(BOAT.pk||0))*Math.min(1,dt*5);
  BOAT.bob=Math.sin(t*1.9)*0.028;s.y=0;s.vy=0;s.sq=1;s.cr=1;s.climb=false;c.inner.scale.set(1,1,1);
  const roll=Math.sin(BOAT.ph)*0.045*BOAT.pk+Math.sin(t*1.3)*0.018,pit=-Math.min(0.07,spd*0.010)+Math.sin(t*1.7+1)*0.014;g.rotation.set(pit,0,roll);g.position.y=0.02+BOAT.bob;c.inner.rotation.z=roll;c.inner.position.y=BOAT.bob+0.04;
  const pd=g.userData.pd;if(pd){pd.rotation.set(0.25*Math.cos(BOAT.ph)*BOAT.pk,0.30*Math.sin(BOAT.ph)*BOAT.pk,0.42*Math.sin(BOAT.ph+1.1)*BOAT.pk);pd.position.z=0.30;pd.position.y=0.78;}
  boatPose(c,dt,BOAT.ph,BOAT.pk);boatWake(dt,p.x,p.z,c.grp.rotation.y,spd);
  if(G.mode==='field'&&!dlg.open&&G.party){const mv=Math.hypot(p.x-ox,p.z-oz);if(mv>0){BOAT.enc+=mv;if(BOAT.enc>0.6){BOAT.enc=0;if(Math.random()<0.030)boatEncounter();}}}}
function boatOff(){if(BOAT.g&&BOAT.g.visible){BOAT.g.visible=false;boatWakeOff();const i=player.inner;i.rotation.z=0;i.position.y=0;if(player.hero){const R=player.hero.rig;R.body.position.set(0,0,0);R.legL.rotation.y=R.legR.rotation.y=0;}}}
/* 水の 上の 野生。水路は クリアの あと 強く なる */
function boatEncounter(){if(G.noEnc||(typeof DEV!=='undefined'&&DEV.noEnc))return;const p=player.grp.position,area=G.map.boatArea||areaAt(G.map,p.x,p.z),tb=wildTable(area);const e=pickWildEntry(tb);if(!e)return;let lv=e.lo+Math.floor(Math.random()*(e.hi-e.lo+1));if(G.flags.gameClear&&/水路/.test(area))lv=60+Math.floor(Math.random()*6);
  startBattle(newMon(e.id,lv),false,null,{wild:'水しぶきが あがった！ 野生の '+MON[e.id].n+'が あらわれた！'}).then(r=>{if(typeof qWild==='function')qWild(area,e.id,r);});}

/* ---------- 乗り場 ---------- */
/* x,z＝岸の まん中（板の つけ根）、d＝水の ある 向き、len＝板の 長さ。sign＝[題,副題] を つけると 看板も 立つ */
function boatDock(mp,o){const D={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[o.d],len=o.len||2.0,ex=o.x+D[0]*len,ez=o.z+D[1]*len,h=0.85,r=D[0]?[Math.min(o.x-D[0]*0.7,ex),Math.max(o.x-D[0]*0.7,ex),o.z-h,o.z+h]:[o.x-h,o.x+h,Math.min(o.z-D[1]*0.7,ez),Math.max(o.z-D[1]*0.7,ez)];
  yhDeck(mp,r,o.top||0.3);const land=[ex-D[0]*0.7,ez-D[1]*0.7],wet=[ex+D[0]*1.25,ez+D[1]*1.25];
  /* 目じるし：だいだい色の 浮き輪を かけた 柱と 小さな 旗 */const px=o.x-D[0]*0.35+D[1]*1.15,pz=o.z-D[1]*0.35-D[0]*1.15;pkPut(mp.g,'boatPost',K=>{K.lathe([[0.075,0],[0.06,1.75],[0.075,1.78],[0,1.86]],8,0,0,0,{c:0x8a5a2e});for(let i=0;i<12;i++){const a=i/12*6.283,b=(i+1)/12*6.283;K.bar([Math.cos(a)*0.24,1.02+Math.sin(a)*0.24,0.11],[Math.cos(b)*0.24,1.02+Math.sin(b)*0.24,0.11],0.062,8,{k:'cloth',c:i%3?0xf07a26:0xf8f4ea,j:0,b:0});}K.box(0.06,0.05,0.12,0,1.30,0.06,{k:'metal',c:0x9aa2aa});K.face([[0.05,1.72,0],[0.05,1.42,0],[0.62,1.57,0]],K.M,[0,1.5,-3],pkCol(0xf07a26),PKM.cloth+0.2);K.face([[0.05,1.72,0],[0.05,1.42,0],[0.62,1.57,0]],K.M,[0,1.5,3],pkCol(0xd86a1c),PKM.cloth+0.2);},px,o.py||0,pz);mp.circles.push([px,pz,0.22]);
  if(o.sign){const sx=o.sign[2]!=null?o.sign[2]:o.x-D[0]*1.2-(D[1]?2.3:0),sz=o.sign[3]!=null?o.sign[3]:o.z-D[1]*1.0-(D[0]?2.0:0);yhSign(mp,sx,sz,0,o.sign[0],o.sign[1],o.lines||['看板に 書いてある。','「ボート乗り場」 かんいボートを お持ちの 方は、板の 先から どうぞ。','乗る・おりる：板の 先で A ボタン']);}
  const act=()=>boatToggle(land,wet,Math.atan2(D[0],D[1]));mp.inter.push({x:ex,z:ez,fx:wet[0],fz:wet[1],r:1.75,act,boat:1});(mp.docks=mp.docks||[]).push({land,wet});return {land,wet};}
async function boatToggle(land,wet,ry){const s=player.st,p=player.grp.position;
  if(!s.boat&&!boatHas()){await say(G.flags.badges&&G.flags.badges.mirai?['ボートの 乗り場だ。','「かんいボート」が あれば、ここから 水の 上へ 出られる。','（たしか、ミライポートの どうぐやで 売っていたはず……）']:['ボートの 乗り場だ。','「かんいボート」が あれば、ここから 水の 上へ 出られるらしい。']);return;}
  if(G.mode!=='field')return;G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;s.v=[0,0];const on=!s.boat,A=[p.x,p.z],B=on?wet:land,y0=on?groundAt(A[0],A[1]):0,y1=on?0:groundAt(B[0],B[1]);sfx('sel');
  if(on){const q=boatMesh(G.map.g,0xf07a26,0x2f4a7a,false);q.position.set(B[0],0.02,B[1]);q.rotation.y=ry;s.hop=1;await tween(0.42,k=>{p.x=A[0]+(B[0]-A[0])*k;p.z=A[1]+(B[1]-A[1])*k;s.y=y0+(y1-y0)*k+Math.sin(k*Math.PI)*0.75;p.y=s.y;player.grp.rotation.y=ry;});G.map.g.remove(q);s.hop=0;s.boat=true;s.y=0;}
  else{s.boat=false;boatOff();const f=Math.atan2(B[0]-A[0],B[1]-A[1]);s.hop=1;await tween(0.42,k=>{p.x=A[0]+(B[0]-A[0])*k;p.z=A[1]+(B[1]-A[1])*k;s.y=y0+(y1-y0)*k+Math.sin(k*Math.PI)*0.75;p.y=s.y;player.grp.rotation.y=f;});s.hop=0;s.y=groundAt(p.x,p.z);s.safe=[p.x,p.z];}
  s.vy=0;G.mode='field';if(on&&!G.flags.boatTip){G.flags.boatTip=1;toast('ボートに 乗った！ B（ダッシュ）で 速く こげる',2600);}}

/* 水の 上の トレーナー：自分の ボートに 乗っている。目の前の 広い はばを 見ている */
function addBoatTrainer(mp,id,x,z,ry,sight,c){const n=addTrainer(mp,id,x,z,ry,sight);n.boatRide=1;n.trainer.wide=2.6;n.home=[x,z];/* 勝負の あとは もとの 所へ もどる（せまい 所を ふさがない） */const g=boatMesh(n.grp,c||0x2f86c8,0xf4f0e4,false);g.position.y=0.02;return n;}

/* ---------- 水路の 地形：水の 道（カプセルと だ円）から はなれるほど 高く なる 岸 ---------- */
function suiDist(W,x,z){let d=1e9;for(const w of W){let q;if(w.e){const a=(x-w.e[0])/w.e[2],b=(z-w.e[1])/w.e[3],r=Math.hypot(a,b);q=(r-1)*Math.min(w.e[2],w.e[3]);}else{const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-w.a[0])*dx+(z-w.a[1])*dz)/L));q=Math.hypot(x-w.a[0]-dx*t,z-w.a[1]-dz*t)-w.w;}if(q<d)d=q;}return d;}
function suiN(x,z){return Math.sin(x*0.71+z*0.37)*0.5+Math.sin(x*0.23-z*0.61+1.7)*0.35+Math.sin(x*1.43+z*1.19+0.6)*0.15;}
function buildSuiro(key){const o=SUIRO[key],mp=newMap(),g=mp.g,F=G.flags;mp.area=o.n;mp.boatArea=o.n;mp.bounds=[o.b[0],o.b[1],o.b[2],2];mp.nature=false;mp.natureCap=0;mp.sky=o.sky;mp.fog=o.fog;mp.light=o.light;mp.noBirds=true;mp.battleVenue='sea';mp.boat=true;
  const W=o.w,IS=o.isles||[],dw=(x,z)=>suiDist(W,x,z)-0.55-0.55*suiN(x*0.9+3,z*0.9-5)/* 岸の 線を ゆらす（見た目だけ 広め） */,di=(x,z)=>IS.reduce((m,q)=>Math.min(m,Math.hypot(x-q[0],z-q[1])-q[2]),1e9);
  mp.water.push(...W.map(w=>w.e?{e:w.e}:w));mp.seaFn=(x,z)=>dw(x,z)<0&&di(x,z)>0;mp.sea=()=>o.kind!=='gorge';mp.walk.push(...W);IS.forEach(q=>{mp.solids.push({c:[q[0],q[1],q[2]],top:0.22});mp.walk.push({e:[q[0],q[1],q[2]*0.88,q[2]*0.88]});});
  /* 岸の 高さ */const H=(x,z)=>{const d=dw(x,z),e=di(x,z),n=suiN(x,z);if(e<1.4&&d<e+0.01&&e<1.4&&e<=0)return 0.20;let h;if(d<0)h=Math.max(-1.1,d*0.55);else if(o.kind==='gorge')h=Math.min(o.h+n*0.18+Math.min(2.2,Math.max(0,d-5)*0.16),d*0.55);else{const w=4.4+n*2.4;h=d<w?Math.sin(Math.min(1,d/w)*Math.PI*0.62)*(o.h+n*0.5):(o.h+n*0.5)*0.93-(d-w)*0.75;h=Math.min(h,d*0.8);}if(e<1.4)h=Math.max(h,0.20-Math.max(0,e)*0.9);return h;};mp.suiH=H;
  {const m=20,x0=o.b[0]-m,x1=o.b[1]+m,z0=o.b[2]-14,z1=14,st=1,nx=Math.round((x1-x0)/st),nz=Math.round((z1-z0)/st),P=[],U=[],C=[],I=[],a=new THREE.Color(o.c[0]).convertSRGBToLinear(),b=new THREE.Color(o.c[1]).convertSRGBToLinear();
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*st,z=z0+j*st,y=H(x,z),k=Math.max(0,Math.min(1,(y-0.12)/(o.h*0.75)))*(0.8+0.2*suiN(x*2.1,z*1.7));P.push(x,y,z);U.push(x/4,z/4);const w=y<0.08?0.62:1;C.push((a.r+(b.r-a.r)*k)*w,(a.g+(b.g-a.g)*k)*w,(a.b+(b.b-a.b)*k)*w);}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i,r=q+nx+1;if(Math.max(P[q*3+1],P[q*3+4],P[r*3+1],P[r*3+4])<-0.25)continue;I.push(q,r,q+1,q+1,r,r+1);}
    const G0=new THREE.BufferGeometry();G0.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G0.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G0.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G0.setIndex(I);G0.computeVertexNormals();
    const T=o.kind==='gorge'?grassClone():rockMap(o.tex,1,1);T.repeat.set(1,1);mk(G0,M(0xffffff,{map:T,vertexColors:true,flatShading:false,roughness:1}),0,0,0,g);}
  {const s=mk(new THREE.PlaneGeometry(300,320),yhWaterM(),0,0.03,o.b[2]/2,g,false);s.rotation.x=-Math.PI/2;}
  /* 岸の かざり */const rng=(i=>()=>{i=(i*16807)%2147483647;return i/2147483647;})(o.seed);o.deco.forEach(([k,n,lo,hi,s0,s1])=>{for(let i=0,t=0;i<n&&t<n*50;t++){const x=o.b[0]-6+rng()*(o.b[1]-o.b[0]+12),z=o.b[2]-4+rng()*(-o.b[2]+4),d=dw(x,z);if(d<lo||d>hi||di(x,z)<1.5)continue;/* 水路の すぐ 南（手前）には 背の 高い 物を 置かない */if((k==='spire'||k==='crys')&&dw(x,z-2.6)<0)continue;const y=H(x,z);if(y<0.12)continue;const q=pkPut(g,'p_'+k+(i%3),PROP[k].f,x,y-0.04,z,rng()*6.28,s0+rng()*(s1-s0));if(q)q.castShadow=true;i++;}});
  if(o.trees){const T=[];for(let i=0,t=0;i<o.trees&&t<o.trees*60;t++){const x=o.b[0]-14+rng()*(o.b[1]-o.b[0]+28),z=o.b[2]-8+rng()*(-o.b[2]+14),d=dw(x,z);if(d<2.4||dw(x,z-3.4)<1.2||dw(x,z-5.5)<0.2||T.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.5))continue;T.push([x,z,0.85+rng()*0.35]);i++;}addForest(mp,T,false);}
  /* 宝の 小島 */(o.docks||[]).forEach(d=>boatDock(mp,Object.assign({len:1.5},d)));yhItems(mp,o.items||[]);
  o.build(mp,o,H,dw);
  /* 入口と 島への 出口 */mp.triggers.push({r:[-4.5,4.5,1.0,2.4],go:()=>goMap(o.back[0],o.back[1])});const ez=o.b[2];mp.triggers.push({r:[-4.5,4.5,ez-0.4,ez+1.6],go:()=>goMap(o.isle,'boat')});
  if(!F.gameClear){const wz=ez+9;mp.blocks.push([-6,6,wz-0.9,wz-0.3]);mp.triggers.push({r:[-5,5,wz,wz+2.2],go:async()=>{if(G.mode!=='field')return;G.mode='trans';player.st.v=[0,0];await say(o.stop);G.mode='trans';await walkPlayer(0,wz+5.2,1);G.mode='field';}});o.wall(mp,wz-0.6);}
  mp.spawns={south:[0,-1.4,Math.PI],isle:[0,ez+4.2,0]};mp.camOff=[0,11,12];mp.song=o.song;return mp;}
/* 当たると、さっき 通った 所まで もどされる */
function suiBack(mp,msg){if(G.mode!=='field'||mp.hurt)return;mp.hurt=1;G.mode='trans';sfx('bump');toast(msg,1800);G.shakeT=0.4;(async()=>{await fade(1);const c=mp.cp||[0,-1.4];player.grp.position.set(c[0],0,c[1]);player.st.y=null;player.st.v=[0,0];camT.set(c[0],0,c[1]);await fade(0);G.mode='field';mp.hurt=0;})();}
function suiCps(mp,L){const p=player.grp.position;L.forEach(([x,z])=>{if(Math.hypot(p.x-x,p.z-z)<3.4)mp.cp=[x,z];});}

/* いなずま */
function suiBoltGeo(seed){const K=new PK(seed);let x=0,z=0,y=0;const c={k:'glow',c:0xfff2a0,b:0,j:0};while(y<11){const nx=(K.rn()-0.5)*1.1,nz=(K.rn()-0.5)*0.7,ny=y+1.1+K.rn()*0.7;K.bar([x,y,z],[nx,ny,nz],0.075,4,c);if(K.rn()<0.35)K.bar([nx,ny,nz],[nx+(K.rn()-0.5)*2.4,ny-1.2,nz],0.04,4,c);x=nx;z=nz;y=ny;}return K;}
/* 流れの 印：動く やじるし */
let SUI_FLOW=null;function suiFlowTex(){if(!SUI_FLOW){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.strokeStyle='rgba(255,255,255,.85)';k.lineWidth=5;k.lineCap='round';k.lineJoin='round';k.beginPath();k.moveTo(16,40);k.lineTo(32,24);k.lineTo(48,40);k.stroke();k.strokeStyle='rgba(255,255,255,.35)';k.lineWidth=3;[[8,10,24],[56,34,52]].forEach(([x,a,b])=>{k.beginPath();k.moveTo(x,a);k.lineTo(x,b);k.stroke();});SUI_FLOW=new THREE.CanvasTexture(c);SUI_FLOW.wrapS=SUI_FLOW.wrapT=THREE.RepeatWrapping;}const t=SUI_FLOW.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function suiFlow(mp,r,v){const w=r[1]-r[0],d=r[3]-r[2],t=suiFlowTex(),L=Math.hypot(v[0],v[1]),z=Math.abs(v[1])>=Math.abs(v[0]);(mp.flows=mp.flows||[]).push({a:r,v});const a=z?w:d,b=z?d:w;t.repeat.set(Math.max(1,Math.round(a/1.7)),Math.max(1,Math.round(b/1.7)));const m=mk(new THREE.PlaneGeometry(a,b),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0.55,depthWrite:false}),(r[0]+r[1])/2,0.075,(r[2]+r[3])/2,mp.g,false);m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(-v[0],-v[1]);m.receiveShadow=false;m.renderOrder=2;(mp.ticks=mp.ticks||[]).push(dt=>{t.offset.y-=dt*L*0.34;});}
/* 水の 上の 明かり（とうろう） */
function suiLamp(mp,x,z,c){pkPut(mp.g,'suiLamp'+c,K=>{K.lathe([[0.34,0],[0.40,0.10],[0.30,0.20]],12,0,0,0,{c:0x7a5230,b:0});K.lathe([[0.05,0.2],[0.05,0.5]],6,0,0,0,{c:0x5a3a20,b:0});K.lathe([[0.20,0.5],[0.27,0.62],[0.27,0.98],[0.20,1.10]],10,0,0,0,{k:'glow',c:pkTone(c,1.25,0.80),b:0});for(let i=0;i<5;i++){const a=i/5*6.283;K.bar([Math.cos(a)*0.28,0.5,Math.sin(a)*0.28],[Math.cos(a)*0.28,1.10,Math.sin(a)*0.28],0.018,4,{c:0x3a2a1c});}K.lathe([[0.34,1.08],[0.10,1.32],[0,1.34]],10,0,0,0,{k:'paint',c:0x3a3030,b:0});},x,0.03,z);const h=mk(new THREE.PlaneGeometry(4.2,4.2),new THREE.MeshBasicMaterial({map:suiHalo(),color:c,transparent:true,opacity:0.42,depthWrite:false,blending:THREE.AdditiveBlending}),x,0.095,z,mp.g,false);h.rotation.x=-Math.PI/2;h.renderOrder=3;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:suiHalo(),color:c,transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(2.1,2.1,1);s.position.set(x,0.85,z);mp.g.add(s);mp.circles.push([x,z,0.45]);}
let SUI_HALO=null;function suiHalo(){if(!SUI_HALO){const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),q=k.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(0.35,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=q;k.fillRect(0,0,64,64);SUI_HALO=new THREE.CanvasTexture(c);}return SUI_HALO;}
/* ふき出す 炎：外が だいだい、中が 黄色 */
function suiJet(mp,x,z){const g=new THREE.Group();mk(spJetGeo(),M(0xff6a1a,{emissive:0xff4a00,emissiveIntensity:0.9,transparent:true,opacity:0.62,flatShading:false}),0,0,0,g,false);const q=mk(spJetGeo(),M(0xffe070,{emissive:0xffc030,emissiveIntensity:1.2,transparent:true,opacity:0.95,flatShading:false}),0,-0.14,0,g,false);q.scale.set(0.58,0.86,0.58);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:suiHalo(),color:0xff8a30,transparent:true,opacity:0.65,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(3.0,3.4,1);g.add(s);g.position.set(x,1.2,z);mp.g.add(g);return g;}

const SUIRO={
  /* 雷の 島（コウメ）：セセラギビーチの 北の 沖から */
  suiA:{n:'いかずち水路',back:['beach','sui'],isle:'isleA',kind:'reef',b:[-24,24,-114],h:1.5,seed:77,sky:0x8a98b8,fog:[0x94a2c0,26,66],light:[0.66,0.95],song:'routeSea',tex:'#7c8494',c:[0xb4b0a4,0xffffff],
    w:[{a:[0,4],b:[0,-14],w:3.4},{a:[0,-14],b:[-12,-28],w:3.2},{a:[-12,-28],b:[-12,-42],w:3.4},{a:[-12,-34],b:[9,-34],w:3.0},{a:[-12,-42],b:[7,-56],w:3.2},{a:[7,-56],b:[9,-68],w:3.4},{a:[8.4,-62],b:[4,-73],w:4.2},{a:[8.4,-62],b:[10,-73],w:3.8},{e:[3,-78,13,10]},{a:[0,-92],b:[5,-82],w:3.8},{a:[0,-92],b:[-4,-82],w:3.8},{a:[0,-84],b:[0,-118],w:3.5}],isles:[[11.6,-34,2.4]],docks:[{x:9.8,z:-34,d:'w'}],items:[['suiA1',12.4,-34.4,0.22,'ballultra',3]],
    deco:[['spire',16,1.6,4.6,0.7,1.3],['cairn',5,1.2,3.4,0.8,1.2],['wild',16,1.0,4.0,0.8,1.3]],
    stop:['バリバリバリ……ッ！','この先は、ものすごい 雷の あらしだ。小さな ボートでは 進めそうに ない……。','（三つの 神の 力が、みだれて いるせい かもしれない）'],
    build(mp){const S=[[5,-73],[-3,-78],[9,-80],[2,-83],[-1,-92],[1,-99]].map(([x,z],i)=>{const rg=mk(new THREE.RingGeometry(1.10,1.48,28),new THREE.MeshBasicMaterial({color:0xffa800,transparent:true,opacity:0,depthWrite:false}),x,0.09,z,mp.g,false);rg.rotation.x=-Math.PI/2;rg.renderOrder=4;const b=suiBoltGeo(11+i).mesh(mp.g,x,0,z);b.visible=false;b.castShadow=false;return {x,z,ph:i*0.83,rg,b};});mp.bolts=S;
      /* 5.4秒ごと：1.6秒 光る 輪 → 0.35秒 雷 */mp.boltState=(s,t)=>{const u=(t+s.ph)%5.0;return u<1.7?1:u<2.05?2:0;};
      mp.update=(dt,t)=>{const p=player.grp.position;suiCps(mp,[[0,-10],[-12,-38],[8,-64],[0,-88]]);S.forEach(s=>{const k=mp.boltState(s,t),u=(t+s.ph)%5.0;s.rg.material.opacity=k===1?0.45+0.45*Math.abs(Math.sin(t*9)):k===2?1:0;s.rg.scale.setScalar(k===1?1.25-0.25*u/1.7:1);s.b.visible=k===2;if(k===2&&s.k!==2&&Math.hypot(p.x-s.x,p.z-s.z)<14)G.shakeT=Math.max(G.shakeT||0,0.18);s.k=k;if(k===2&&Math.hypot(p.x-s.x,p.z-s.z)<1.6)suiBack(mp,'ビリビリッ！ 雷に 打たれて 流されてしまった！');});};
      yhBuoy(mp,-3.0,-1.5,0);yhBuoy(mp,3.0,-1.5,1);suiSign(mp,0,-7.6,'いかずち水路','黄色い 輪に 注意',['浮いている 看板に 書いてある。','「いかずち水路」 黄色い 輪が 光ったら、すぐに 雷が 落ちます。輪から はなれて！']);},
    wall(mp,z){suiCloud(mp,z,0x5a6074,14);const b=[-2.6,0.2,2.8].map((x,i)=>{const q=suiBoltGeo(41+i).mesh(mp.g,x,0,z);q.castShadow=false;return q;});(mp.ticks=mp.ticks||[]).push((dt,t)=>b.forEach((q,i)=>{q.visible=(t*1.3+i*0.37)%1<0.28;}));}},
  /* 霧の 島（サスケ）：7ばんどうろの 湖の 西から */
  suiB:{n:'かすみ水路',back:['route7','sui'],isle:'isleB',kind:'gorge',b:[-26,26,-118],h:0.55,seed:131,sky:0xc4ccdc,fog:[0xc8d0de,17,46],light:[0.80,0.86],song:'forest',c:[0xa8a890,0xe6f0e4],trees:120,
    w:[{a:[0,4],b:[0,-16],w:3.1},{a:[0,-16],b:[-14,-28],w:2.9},{a:[-14,-28],b:[-14,-38],w:3.0},{a:[0,-16],b:[14,-28],w:2.9},{a:[14,-28],b:[14,-44],w:3.0},{a:[14,-44],b:[0,-56],w:2.9},{a:[0,-56],b:[14,-68],w:2.9},{a:[14,-68],b:[14,-76],w:3.0},{a:[0,-56],b:[-14,-68],w:2.9},{a:[-14,-68],b:[-14,-82],w:3.0},{a:[-14,-82],b:[0,-94],w:2.9},{a:[0,-94],b:[0,-122],w:3.3}],isles:[[-14,-42.6,2.3],[14,-80.6,2.3]],docks:[{x:-14,z:-40.8,d:'s'},{x:14,z:-78.8,d:'s'}],items:[['suiB1',-14.4,-43.2,0.22,'candy',1],['suiB2',14.3,-81.2,0.22,'maxrevive',1]],
    deco:[['mush',14,1.0,3.6,0.8,1.4],['wild',26,0.9,4.0,0.8,1.3],['cairn',6,1.2,3.4,0.8,1.2],['crys',5,1.6,4.2,0.6,1.0]],
    stop:['まっしろな 霧の かべが、行く手を ふさいで いる……。','こいで みたが、いつのまにか もとの 場所に もどって きてしまう。','（三つの 神の 力が、みだれて いるせい かもしれない）'],
    build(mp){[[3.4,-19.2],[5.6,-24.6],[11.4,-31.6],[16.6,-37.4],[11.4,-42.6],[7.6,-47.2],[-3.4,-59.2],[-7.4,-59.8],[-11.4,-71.6],[-16.6,-77.4],[-11.6,-81.4],[-4.0,-87.2],[-2.8,-97],[2.8,-103]].forEach(([x,z])=>suiLamp(mp,x,z,0x3aa8ff));
      const T=[];for(let i=0;i<16;i++){const s=suiPuff(mp.g,0.50,0xf4f7ff);s.scale.set(11,3.6,1);T.push({s,x:((i*37)%46)-23,z:-6-((i*53)%104),v:0.25+(i%4)*0.12});}
      mp.update=(dt,t)=>{T.forEach((q,i)=>{const x=((q.x+t*q.v+26)%52)-26;q.s.position.set(x,1.5+Math.sin(t*0.4+i)*0.3,q.z);});};
      suiSign(mp,0,-9.6,'かすみ水路','青い 明かりを たどれ',['浮いている 看板に 書いてある。','「かすみ水路」 分かれ道では、青い 明かりの ともる ほうへ。','明かりの ない ほうは 行き止まり。……でも、何か あるかも？']);},
    wall(mp,z){suiCloud(mp,z,0xffffff,20);}},
  /* 炎の 島（コタロー）：とよっちょむらの 西の 入り江から */
  suiC:{n:'ほむら水路',back:['village','sui'],isle:'isleC',kind:'reef',b:[-24,24,-114],h:1.35,seed:59,sky:0xf0b890,fog:[0xeab08c,28,70],light:[0.68,1.10],song:'routeSea',tex:'#5a4c4a',c:[0x8a7a74,0xe0d4d0],
    w:[{a:[0,4],b:[0,-14],w:3.6},{a:[0,-14],b:[-6,-28],w:4.6},{a:[-6,-28],b:[6,-46],w:5.2},{a:[6,-46],b:[0,-62],w:4.6},{a:[8,-44],b:[16,-44],w:2.6},{a:[0,-59],b:[6,-71],w:4.6},{a:[0,-59],b:[-6,-71],w:4.6},{e:[0,-76,13.5,11]},{a:[0,-92],b:[5,-82],w:3.8},{a:[0,-92],b:[-5,-82],w:3.8},{a:[0,-84],b:[0,-118],w:3.6}],isles:[[17.6,-44,2.3],[0,-76,4.2]],docks:[{x:15.8,z:-44,d:'w',len:1.5}],items:[['suiC1',18.4,-44.4,0.22,'hyperpotion',3]],
    deco:[['obsid',22,1.2,4.6,0.7,1.3],['cairn',4,1.2,3.4,0.8,1.2],['wild',10,1.0,4.0,0.7,1.1]],
    stop:['ゴオオオ……！','海の 上に、炎の 柱が 立ちならんで いる。熱くて、とても 近づけない……。','（三つの 神の 力が、みだれて いるせい かもしれない）'],
    build(mp){/* 流れ：強い 流れを さけて、おだやかな 側を 進む。追い風の 流れも ある */suiFlow(mp,[-10,-4.4,-31,-20],[0,4.6]);suiFlow(mp,[-3.8,0.6,-30,-20],[0,-2.2]);suiFlow(mp,[2.6,10.4,-50,-38],[0,4.6]);suiFlow(mp,[-4,1.8,-50,-38],[0,-2.2]);suiFlow(mp,[-13,-5,-84,-68],[0,4.4]);suiFlow(mp,[5,13,-84,-68],[0,-2.6]);
      /* まん中の 岩山と、海から ふき出す 炎 */pkPut(mp.g,'suiVol',K=>{K.lathe([[4.3,-0.4],[4.1,0.3],[3.2,1.3],[2.3,2.6],[1.5,3.4],[1.1,3.3]],13,0,0,0,{k:'stone',c:0x3c3234,b:0});for(let i=0;i<16;i++){const a=i/16*6.283+K.r(-0.1,0.1);K.rock(K.r(0.5,1.0),K.r(0.4,0.8),K.r(0.5,0.9),Math.cos(a)*4.0,0.1,Math.sin(a)*4.0,{c:0x2e2628,j:0.12});}for(let i=0;i<5;i++){const a=i*1.3+0.4;K.bar([Math.cos(a)*1.3,3.25,Math.sin(a)*1.3],[Math.cos(a+0.15)*3.3,1.2,Math.sin(a+0.15)*3.3],0.09,5,{k:'glow',c:0xff6a20});}},0,0,-76);mk(CY(1.36,1.36,0.10,18),lkFx(M(0xff6a20,{emissive:0xff4a00,flatShading:false}),'lava'),0,3.42,-76,mp.g,false);mp.circles.push([0,-76,4.5]);
      const J=[[-1.6,-57,0],[1.8,-60,1.5],[8.2,-72,0.6],[8.6,-80,2.4],[-1.4,-91,0.4],[1.4,-95,1.9],[-1.4,-99,3.4]].map(([x,z,ph])=>{const m=suiJet(mp,x,z);const r=mk(new THREE.RingGeometry(0.60,0.90,20),new THREE.MeshBasicMaterial({color:0xff2a08,transparent:true,opacity:0.75,depthWrite:false}),x,0.09,z,mp.g,false);r.rotation.x=-Math.PI/2;return {x,z,ph,m,r};});mp.jets=J;mp.jetOn=(j,t)=>Math.sin(t*1.5+j.ph)>0.25;
      mp.update=(dt,t)=>{const p=player.grp.position;suiCps(mp,[[0,-10],[0,-34],[0,-52],[11,-68],[0,-87]]);J.forEach(j=>{const on=mp.jetOn(j,t),h=on?1.35:0.04;j.k=(j.k||0)+(h-(j.k||0))*Math.min(1,dt*9);j.m.scale.set(1.1,j.k,1.1);j.m.position.y=1.2*j.k;j.r.material.opacity=0.6+0.3*Math.sin(t*6+j.ph);if(on&&j.k>0.7&&Math.hypot(p.x-j.x,p.z-j.z)<1.05)suiBack(mp,'あちち！ 炎に おされて 流されてしまった！');});};
      suiSign(mp,0,-7.6,'ほむら水路','流れを 読め',['浮いている 看板に 書いてある。','「ほむら水路」 やじるしは 水の 流れ。向かい風の 流れを よけて、追い風の 流れに 乗ろう。','赤い 輪からは、ときどき 炎が ふき出します。']);},
    wall(mp,z){const L=[-3.4,-2.3,-1.2,0,1.2,2.3,3.4].map(x=>suiJet(mp,x,z));(mp.ticks=mp.ticks||[]).push((dt,t)=>L.forEach((m,i)=>{const k=1.5+Math.sin(t*5+i*1.7)*0.28;m.scale.set(1.25,k,1.25);m.position.y=1.2*k;}));}}
};
let SUI_PUFF=null;function suiPuff(par,op,c){if(!SUI_PUFF){const v=document.createElement('canvas');v.width=v.height=96;const k=v.getContext('2d');[[48,52,34],[28,54,22],[68,54,23],[40,38,22],[60,40,20]].forEach(([x,y,r])=>{const q=k.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,'rgba(255,255,255,.62)');q.addColorStop(0.55,'rgba(255,255,255,.30)');q.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=q;k.fillRect(0,0,96,96);});SUI_PUFF=new THREE.CanvasTexture(v);}const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SUI_PUFF,color:c,transparent:true,opacity:op,depthWrite:false}));s.renderOrder=6;par.add(s);return s;}
function suiCloud(mp,z,c,n){const L=[];for(let i=0;i<n;i++){const s=suiPuff(mp.g,0.92,c),q=2.9+(i%3)*0.9;s.scale.set(q*1.25,q,1);L.push([s,-5.4+(i*2.39)%10.8,0.6+(i%4)*0.95,z-0.4-(i%3)*0.9]);}(mp.ticks=mp.ticks||[]).push((dt,t)=>L.forEach(([s,x,y,zz],i)=>s.position.set(x+Math.sin(t*0.5+i)*0.5,y+Math.sin(t*0.7+i*2)*0.15,zz)));}
/* 浮きの 上の 看板。両わきを 通れる */
function suiSign(mp,x,z,a,b,lines){const s=makeSign(a,b);s.scale.setScalar(0.82);s.position.set(x,0.16,z);mp.g.add(s);pkPut(mp.g,'suiFloat',K=>{[-0.62,0.62].forEach(q=>K.lathe([[0.24,0],[0.30,0.05],[0.30,0.20],[0.24,0.25]],12,q,-0.05,0,{k:'metal',c:0x4a7ab0,b:0}));K.box(1.9,0.07,0.72,0,0.20,0,{c:0x94683c,b:0.02});},x,0,z);mp.blocks.push([x-1.0,x+1.0,z-0.45,z+0.45]);mp.inter.push({x,z:z+0.9,fz:z,r:1.5,act:()=>say(lines)});}
function yhBuoy(mp,x,z,i){pkPut(mp.g,'yhBuoy'+(i%2),K=>{const c=i%2?0x3ab060:0xe04a38;K.lathe([[0.30,-0.05],[0.40,0.08],[0.36,0.24],[0.16,0.40],[0.11,0.95],[0,1.0]],12,0,0,0,{k:'paint',c,b:0,j:0});K.lathe([[0.37,0.10],[0.35,0.20]],12,0,0,0,{k:'paint',c:0xf6f2e8,b:0});K.ball(0.10,0,1.05,0,{k:'glow',c:i%2?0x9affb0:0xffb0a0});},x,0,z);mp.circles.push([x,z,0.42]);}
function buildSuiA(){return buildSuiro('suiA');}function buildSuiB(){return buildSuiro('suiB');}function buildSuiC(){return buildSuiro('suiC');}
