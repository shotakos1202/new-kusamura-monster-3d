// オープニングの 3Dの 場面（n＝24fpsでの コマ数。40コマ＝1小節、20コマ＝2拍）。撮るときは film.py
const go=(jx,jz)=>{inp.jx=jx;inp.jz=jz;inp.dash=true;};
const roll=(k,f)=>Math.sin(k*3)*f;
/* 町の人：手を ふったり、とびはねたり。w＝手を ふる 腕（L・R・B） */
const TOWN=(look,x,z,ry,face,w)=>{const c=addNPC(G.map,look,x,z,ry,null,()=>{});setFace(c,face||'joy');c.grp.rotation.y=ry;c.wv=w;c.sd=Math.random()*6;return c;};
const cheer=(L,f)=>L.forEach(c=>{const t=f/24*7+c.sd,r=c.rig;if(c.wv==='R'||c.wv==='B'){r.armR.rotation.x=-2.75;r.armR.rotation.z=0.25+Math.sin(t)*0.30;}if(c.wv==='L'||c.wv==='B'){r.armL.rotation.x=-2.75;r.armL.rotation.z=-0.25-Math.sin(t+0.6)*0.30;}if(c.wv==='B')c.grp.position.y=Math.abs(Math.sin(t*0.75))*0.13;const p=c.grp.position,d=Math.atan2(P.x-p.x,P.z-p.z)-c.grp.rotation.y;r.head.rotation.y=Math.max(-0.9,Math.min(0.9,Math.atan2(Math.sin(d),Math.cos(d))));});
/* 旅：3びきの 相棒と 走る */
FILM.a1={n:20,warm:12,set:async()=>{const tf=twFlies;twFlies=()=>{};await setMap('village','homeDoor',-8.3,2.7,Math.PI/2,[['hinokon',12]],{viArrive:1});twFlies=tf;hideNpc();SH.cam=k=>({p:[P.x+3.9-k*0.3,0.72+k*0.25,P.z+2.5-k*0.2],l:[P.x-0.55,1.45,P.z-0.35],f:46,r:0.05-k*0.05});go(1,0);}};/* 2026-12-31 里山の 村に 撮り直し */
FILM.a2={n:20,warm:12,set:async()=>{await setMap('beach','shore',-6,-50,-Math.PI/2,[['mizutama',12]]);hideNpc();SH.cam=k=>({p:[P.x-1.6+k*0.9,0.75,P.z+4.4],l:[P.x-0.1,1.0+(player.st.y||0)*0.55,P.z],f:40,r:0.03});go(-1,0);},at:i=>{if(i===3)inp.jumpQ=0.2;}};
/* 花の 町：町の人に 見おくられる */
FILM.a5={n:40,warm:14,set:async()=>{const tf=twFlies;twFlies=()=>{};/* ちょうが レンズの 前を 横切らない ように */await setMap('hanasaki','center',0,-24.6,Math.PI,[['hinokon',12]]);twFlies=tf;hideNpc();const D=0xffd2a8;SH.T=[
  TOWN({style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,apron:0xffffff,pants:D},-2.2,-27.2,2.3,'joy','R'),TOWN({style:'short',hair:0xdddddd,top:0x6a8a5a,topD:0x4a6a3a,beard:true,pants:0x4a4a3a},2.3,-27.8,-2.3,'smile','R'),
  TOWN({style:'spiky',hair:0x2a1a12,top:0xffd84a,topD:0xe0b830,pants:0x3a7ad0,scale:0.8},-1.9,-29.4,2.2,'joy','B'),TOWN({style:'bun',hair:0xe0b060,top:0x5ab0ff,topD:0x3a90df,dress:true,pants:D,scale:0.8},2.0,-29.9,-2.2,'joy','B'),
  TOWN({style:'short',hair:0x5a3a1e,top:0xe07a3a,topD:0xc05a20,pants:0x5a4a3a,cap:0xd8c090},-2.3,-31.3,2.2,'joy','L'),TOWN({style:'bun',hair:0x3a2a1a,top:0x3ab0a0,topD:0x2a9080,dress:true,pants:D},2.3,-31.6,-2.2,'joy','R'),
  TOWN({style:'short',hair:0x2a2a2a,top:0x7a5ac0,topD:0x5a3aa0,pants:0x3b3b5c},-2.3,-34.9,2.2,'joy','R'),TOWN({style:'spiky',hair:0x9a5a30,top:0xe05a4a,topD:0xc04030,pants:0x3a5a3a,scale:0.8},2.0,-35.3,-2.2,'joy','B'),
  TOWN({style:'bun',hair:0x3a2a1a,top:0xf0a0c0,topD:0xd880a0,dress:true,pants:D},-2.1,-37.4,2.2,'joy','L'),TOWN({style:'short',hair:0x4a3a2a,top:0x4a8ad0,topD:0x3a6ab0,pants:0x3b3b5c},2.1,-38.0,-2.2,'joy','R')];
  SH.pose=(k,f)=>cheer(SH.T,f);SH.cam=k=>({p:[P.x+0.7-k*1.0,0.95+io(k)*1.0,P.z-4.4-k*0.6],l:[P.x-0.05,1.15,P.z+0.4],f:46,r:0.03-k*0.05});go(0,-1);}};
FILM.a3={n:20,warm:12,set:async()=>{await setMap('route7','south',0,-30,Math.PI,[['happaru',12]]);hideNpc();SH.cam=k=>({p:[P.x-2.4,0.8,P.z-3.4],l:[P.x+0.2,1.0,P.z+0.3],f:42,r:-0.06});go(0,-1);}};
FILM.a4={n:20,warm:12,set:async()=>{const mp=await setMap('mirai','south',0,-105.5,Math.PI,[['hinokon',12]],{mrArrive:1,masked1:1});hideNpc();mp.g.children.forEach(o=>{if(Math.hypot(o.position.x-1.35,o.position.z+108.6)<0.3)o.visible=false;});/* とめた 車 */SH.T=[TOWN({style:'short',hair:0x2a2a2a,top:0x3a6ad0,topD:0x2a4ab0,pants:0x3b3b5c},-2.9,-113.0,0.5,'smile','R'),TOWN({style:'bun',hair:0x9a5a30,top:0xe05a6a,topD:0xc04050,dress:true,pants:0xffd2a8},2.9,-112.4,-0.5,'joy','L')];SH.pose=(k,f)=>cheer(SH.T,f);SH.cam=k=>({p:[P.x-1.5+k*0.3,0.75+io(k)*0.35,P.z+4.0],l:[P.x+0.5,3.0+k*0.3,P.z-6],f:58,r:-0.03});go(0,-1);},go:()=>{G.map.mrTo(4,0.75);}};/* 2026-12-31 未来の 港町に 撮り直し：頭の 上を モノレールが 走りぬける */
/* ライバル */
FILM.b1={n:40,set:async()=>{await setMap('route8','west',20,0,0,[]);player.grp.visible=false;hideNpc();const c=await person('tatsuya',20,0,0.1,'normal');SH.c=c;
  SH.pose=k=>{if(k>0.42)setFace(c,'smile');const q=eo(Math.min(1,Math.max(0,k*2.4-0.7)));c.rig.armR.rotation.x=-1.45*q;c.rig.armR.rotation.z=-0.15*q;};SH.cam=cam2({p:[21.7,0.9,4.2],l:[20.5,1.3,0],f:36,r:0.08},{p:[20.8,1.5,2.7],l:[20.3,1.55,0],f:34,r:0.02},eo);nameTag('ライバル','タツヤ','#e0641c',1);}};
/* ジムリーダー 8人 */
const L=(name,model,nm,kan,c1,c2,face,s,pose)=>{FILM[name]={n:20,warm:3,set:async()=>{const mp=await setMap('hanasakiG',null,0,8,0,[]);player.grp.visible=false;const c=await person(model,0,0,0.10*s,face);SH.c=c;c.grp.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});
  mp.g.traverse(o=>{if(o.isMesh)o.visible=false;});c.grp.traverse(o=>{if(o.isMesh)o.visible=true;});setFace(c,'normal');setFace(c,face);fieldScene.background=new THREE.Color(c2);sun.intensity=1.05;hemi.intensity=0.75;
  const bg=flat(16,9,1600,900,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,0,w,h);g.globalAlpha=.16;g.fillStyle='#fff';for(let i=-4;i<14;i++){const x=i*170+(i%3)*26,d=26+(i*37%5)*16;g.beginPath();g.moveTo(x,h);g.lineTo(x+d,h);g.lineTo(x+d+420,0);g.lineTo(x+420,0);g.fill();}g.globalAlpha=.20;g.fillStyle='#000';g.beginPath();g.moveTo(0,h);g.lineTo(w,h*.62);g.lineTo(w,h);g.fill();},{transparent:false});bg.position.set(0,1.3,-5);mp.g.add(bg);
  const kj=flat(3.5,3.5,900,900,(g,w)=>{g.font='900 760px '+FS;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.92)';g.fillText(kan,w/2,w/2);},{opacity:0.5});mp.g.add(kj);nameTag('ジムリーダー',nm,c2,s);const x=0,z=0;SH.kj=kj;SH.bg=bg;
  SH.cam=cam2({p:[s*1.5,1.05,3.9],l:[s*0.62,1.45,0],f:32,r:-0.12*s},{p:[s*0.75,1.55,2.55],l:[s*0.52,1.66,0],f:32,r:-0.05*s},eo);SH.pose=(k,f)=>{const r=c.rig,q=eo(Math.min(1,k*2.2));if(r&&r.armR)pose(r,q);kj.position.set(s*1.35-s*k*0.2,1.95,-2.6);bg.position.x=-s*k*1.2;(SH.hud||[]).forEach(m=>{m.userData.p[0]=s*(0.46+0.5*Math.pow(1-Math.min(1,k*3.2),3));});};}};};
const up=(r,q)=>{r.armR.rotation.x=-2.6*q;},point=(r,q)=>{r.armR.rotation.x=-1.5*q;},both=(r,q)=>{r.armL.rotation.x=r.armR.rotation.x=-1.1*q;r.armL.rotation.z=0.5*q;r.armR.rotation.z=-0.5*q;},stand=(r,q)=>{r.armL.rotation.x=0.25*q;r.armR.rotation.x=-0.25*q;};
L('l1','iwai','イワイ','岩','#c98f4a','#5a3a1c','angry',1,point);L('l2','shizuku','シズク','水','#5cc4f5','#1b4fb0','smile',-1,stand);L('l3','satori','サトリ','念','#c58bf5','#4a2590','normal',1,both);L('l4','hibana','ヒバナ','炎','#ff9a3c','#c01f14','angry',-1,up);
L('l5','fuuka','フウカ','風','#9ff0d8','#1f8f86','smile',1,stand);L('l6','shirasato','シラサト','雷','#ffd93b','#c97a00','smile',-1,point);L('l7','matsunaga','マツナガ','竜','#9a6bd8','#2a1250','angry',1,both);L('l8','wakashio','わかしお','海','#35c9d8','#0b3a80','smile',-1,up);
/* 黒服 */
FILM.k1={n:40,warm:14,set:async()=>{await setMap('tower1','door',0,6,0,[]);player.grp.visible=false;hideNpc();const q=[];for(const [m,x,z] of[['kiyoshi',0,-0.6],['kodama',-1.5,-1.3],['morita',1.5,-1.3],['kuro_m',-2.9,-2.2],['kuro_f',2.9,-2.2],['kuro_m',-0.9,-2.9],['kuro_f',1.0,-2.9]])q.push(await person(m,x,z,0,'normal'));
  q.forEach(c=>c.behave=(n,dt)=>{n.grp.position.z+=1.5*dt;});const z0=-0.6;SH.cam=k=>({p:[0.5-k*0.3,0.55,z0+5.6+k*0.4],l:[0,1.35,z0],f:40,r:-0.04+k*0.04});}};
FILM.k2={n:20,set:async()=>{await setMap('route7','south',2,-66,0,[]);player.grp.visible=false;hideNpc();const c=await person('kamen',2,-66,-0.35,'normal');SH.cam=cam2({p:[0.2,1.2,-62.6],l:[1.6,1.5,-66],f:34,r:0.08},{p:[0.9,1.6,-63.7],l:[1.7,1.65,-66],f:32,r:0.03},eo);
  fieldScene.fog=new THREE.Fog(0x3a2f55,8,38);hemi.intensity=0.35;sun.intensity=0.75;}};
FILM.k3={n:40,warm:10,set:async()=>{await setMap('towerRoof','down',0,5,0,[],{towerK:1});player.grp.visible=false;hideNpc();const c=await person('anokata',0,-1.2,Math.PI,'normal');SH.cam=cam2({p:[1.1,0.45,3.6],l:[0.2,1.7,-1.2],f:44,r:0.05},{p:[0.2,0.75,2.2],l:[0,1.85,-1.2],f:42,r:0});}};
FILM.k4={n:60,warm:6,set:async()=>{const mp=await setMap('towerRoof','down',0,5,0,[],{towerK:1});player.grp.visible=false;hideNpc();const m=await kfMinezou(mp,3.4);m.position.set(1,-4,-22);SH.m=m;SH.sh=shadowMon(m);hemi.intensity=0.16;sun.intensity=0.2;fieldScene.fog=new THREE.Fog(0x281b3a,40,130);SH.cam=k=>({p:[0.8,1.0,4.2],l:L3([0.4,2.2,-20],[0,2.3,-6],eo(k)),f:50,r:Math.sin(k*9)*0.02});},
  at:(i,k)=>{const q=io(Math.min(1,k*1.05));SH.m.position.set(1.2-1.6*q,-4+6.6*Math.sin(Math.min(1,k*1.5)*Math.PI/2)-2.6*q,-22+18.6*q*q);SH.m.rotation.z=Math.sin(k*8)*0.08;SH.sh();}};
/* バトル */
const BT=(name,n,pre,venue,me,foe,mv,cam,ml,fl)=>{FILM[name]={n,pre,warm:4,set:async()=>{await battleSet(venue,me,foe,ml);if(fl)B.em.scale.setScalar(fl);SH.cam=cam;},go:()=>doMove(mv)};};
const bc=(a,b,e)=>cam2(Object.assign({f:44},a),Object.assign({f:44},b),e||io);
BT('m1',20,6,'field','glencon','iwamogu','kazandan',bc({p:[0.9,0.55,0.4],l:[-1.6,1.15,1.6],f:48,r:0.08},{p:[1.6,0.7,-0.2],l:[-1.3,1.5,1.4],f:54,r:0.02}),1.15);
BT('m2',20,37,'sea','uzushion','kagaribi','tsunami',bc({p:[3.0,1.1,2.4],l:[0.7,0.8,-0.7]},{p:[3.4,1.2,1.0],l:[1.5,0.7,-1.5]}),1.1);
BT('m3',20,20,'forest','hanamiru','namitama','sakurafubuki',bc({p:[2.4,0.7,3.0],l:[-0.9,0.95,0.9],r:-0.05},{p:[3.0,1.0,2.0],l:[0.5,0.8,-0.5]}),1.1);
BT('m4',20,46,'gym_elec','raidenga','kazandori','raimei',bc({p:[-0.6,0.6,1.6],l:[1.8,1.0,-1.8],f:50,r:0.06},{p:[0.1,0.7,0.6],l:[1.9,0.95,-1.9],f:50}));
FILM.m4.at=()=>B.parts.forEach(p=>{if(p.mesh)p.o.visible=false;});/* 石の かけらが 相手に かぶるので かくす */
BT('m5',40,15,'cave','glencon','minezouJ','inferno',bc({p:[3.0,0.6,3.6],l:[-0.4,1.1,0.4],f:50,r:-0.06},{p:[3.6,1.0,2.4],l:[1.0,1.5,-1.0],f:54,r:0.03}),1.2,2.0);
{const q=FILM.m5.set;FILM.m5.set=async()=>{await q();SH.sh=shadowMon(B.em);};FILM.m5.at=()=>{SH.sh();bLights.sun.intensity=0.36;bLights.hemi.intensity=0.36;};}/* 邪神ミネゾーウは 影だけ */
/* 決意 */
FILM.z1={n:40,warm:30,set:async()=>{await setMap('fuji1','south',0,-14,0.0,[]);hideNpc();setFace(player,'normal');SH.cam=cam2({p:[1.5,0.9,-10.6],l:[0.25,1.0,-14],f:36,r:-0.07},{p:[0.5,1.28,-12.35],l:[0.12,1.27,-14],f:30,r:0},io);SH.pose=()=>{player.hero.st.idleT=0;};}};
