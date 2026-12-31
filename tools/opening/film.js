// オープニングの 3Dの場面を 撮る（film.py が ゲームの ページに 読みこませる）。
// 時計を 1コマずつ 進めて 描くので、おそい パソコンでも なめらかに 撮れる。場面は FILM の 一覧、1小節＝40コマ（24fps・144BPM）
const VT={on:false,now:0,q:[],raf:[],id:1e6};
{const st=window.setTimeout.bind(window),ct=window.clearTimeout.bind(window),ra=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);VT.real=st;VT.pn=pn;
window.setTimeout=(f,d,...a)=>{if(!VT.on)return st(f,d,...a);const id=VT.id++;VT.q.push({id,t:VT.now+(d||0),f:()=>f(...a)});return id;};
window.clearTimeout=id=>{VT.q=VT.q.filter(x=>x.id!==id);ct(id);};
window.requestAnimationFrame=f=>{if(!VT.on)return ra(()=>{if(VT.on)VT.raf.push(f);else f(performance.now());});VT.raf.push(f);return 0;};
performance.now=()=>VT.on?VT.now:pn();}
const nap=ms=>new Promise(r=>VT.real(r,ms));
const SH={cam:null,pose:null,k:0,f:0};
function hookFilm(){const r0=POST.render;POST.render=(sc,c)=>{if(SH.skip)return;if(typeof LKB!=='undefined')LKB.pl.value.w=0;/* 主人公の 手前を すかす しくみは 撮影では 使わない */if(SH.pose)SH.pose(SH.k,SH.f);if(SH.cam){const q=SH.cam(SH.k,SH.f);c.position.set(...q.p);if(q.f&&c.fov!==q.f){c.fov=q.f;c.updateProjectionMatrix();}c.up.set(Math.sin(q.r||0),Math.cos(q.r||0),0);c.lookAt(...q.l);if(sc===fieldScene&&q.s!==0)sunFollow(new THREE.Vector3(q.s?q.s[0]:q.l[0],0,q.s?q.s[1]:q.l[2]));motes.material.uniforms.c.value.set(c.position.x,0,c.position.z-6);c.updateMatrixWorld();hudTick();}r0(sc,c);};SET.gfx='high';lookQuality();folSync2();}
function folSync2(){window.wildEncounter=async()=>{};window.sfx=()=>{};window.bgm=()=>{};window.toast=()=>{};}
async function vstep(ms){VT.now+=ms;for(let i=0;i<6;i++){const due=VT.q.filter(x=>x.t<=VT.now).sort((a,b)=>a.t-b.t);VT.q=VT.q.filter(x=>x.t>VT.now);due.forEach(x=>x.f());await Promise.resolve();await Promise.resolve();if(!due.length)break;}
  await nap(0);const r=VT.raf;VT.raf=[];r.forEach(f=>f(VT.now));}
const grab=()=>R.domElement.toDataURL('image/jpeg',0.94);
const L3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),eo=k=>1-Math.pow(1-k,3),io=k=>k*k*(3-2*k);
// カメラ：はじめ → おわり（p=位置, l=見る 所, f=画角, r=かたむき）
const cam2=(a,b,e)=>k=>{const q=(e||(x=>x))(k);return{p:L3(a.p,b.p,q),l:L3(a.l,b.l,q),f:a.f+((b.f||a.f)-a.f)*q,r:(a.r||0)+((b.r||0)-(a.r||0))*q,s:a.s};};
async function setMap(m,sp,x,z,yaw,team,fl){if(B.on){B.on=false;[B.em,B.pm].forEach(q=>q&&battleScene.remove(q));B.em=B.pm=null;}SH.cam=SH.pose=null;hudClear();cam.up.set(0,1,0);G.devScene=true;G.flags=Object.assign({elderMet:true,starter:'hinokon',items:{},trainers:{},badges:{},firstWin:true},fl||{});
  G.team=(team||[]).map(([i,l])=>newMon(i,l));G.party=G.team[0];folRemove();FOL.want=null;const oe=null;const b0=BUILD[m];BUILD[m]=()=>{const q=b0();q.onEnter=null;q.triggers.forEach(t=>t.go=()=>{});return q;};
  await goMap(m,sp,true);BUILD[m]=b0;G.mode='field';player.grp.visible=true;inp.jx=inp.jz=0;inp.dash=false;player.st.auto=null;if(x!=null){player.grp.position.set(x,0,z);player.grp.rotation.y=yaw||0;player.st.y=null;player.st.v=[0,0];}camT.copy(player.grp.position);G.camAt=null;setFace(player,'normal');
  for(const t of G.team)await loadModel(t.id);heroTone();await nap(500);if(team&&team.length&&FOL.g)folPlace();return G.map;}
async function person(model,x,z,yaw,face,o){const c=addNPC(G.map,Object.assign({model,style:'short',hair:0x2a2a2a,top:0x1a1a1e,topD:0x0e0e12,pants:0x1a1a1e,boot:0x111111},o||{}),x,z,yaw,null,c=>{});for(let i=0;i<80&&!c.glbModel;i++)await nap(100);if(face)setFace(c,face);c.grp.rotation.y=yaw;c.bl=99;return c;}
const hideNpc=(...keep)=>{G.map.npcs.forEach(n=>{if(!keep.includes(n))n.grp.visible=false;});G.map.g.children.filter(o=>o.isSprite&&o.renderOrder===9).forEach(o=>G.map.g.remove(o));};
// 主人公の 色を アニメの 絵に 近づける（ゲームの 光では 明るく 出るので、撮影のときだけ 暗くする）
function heroTone(){if(heroTone.d)return;heroTone.d=1;const T={'Warm hair':.30,'Chestnut highlights':.34,'Chestnut':.4,'Indigo jacket':.34,'Crimson wool':.62,'Trousers':.42,'Boot leather':.5,'Dark leather':.6,'Skin':.86,'Ear':.86,'Linen':.92},sn=new Set();player.grp.traverse(o=>{const m=o.material;if(m&&T[m.name]&&!sn.has(m)){sn.add(m);m.color.multiplyScalar(T[m.name]);}});}
const P=player.grp.position;
let BKEEP=null;async function battleSet(venue,me,foe,ml){tweens.length=0;if(BKEEP)battleScene.children.slice().forEach(o=>{if(!BKEEP.has(o)&&!Object.values(battleVenues).includes(o))battleScene.remove(o);});else BKEEP=new Set(battleScene.children);await loadModels([me,foe]);setBattleVenue(venue);G.mode='battle';B.on=true;B.es={};B.ps={};(B.parts||[]).forEach(p=>battleScene.remove(p.o));B.parts=[];B.ems=[];B.cam.w=0;B.intro=0;B.e=newMon(foe==='minezouJ'?'minezou':foe,40);B.p=newMon(me,40);[B.em,B.pm].forEach(q=>q&&battleScene.remove(q));
  B.em=await sendOutSilent({id:foe},EPOS,Math.atan2(PPOS.x-EPOS.x,PPOS.z-EPOS.z));B.pm=await sendOutSilent(B.p,PPOS,Math.atan2(EPOS.x-PPOS.x,EPOS.z-PPOS.z));if(ml)B.pm.scale.setScalar(ml);await nap(300);}
const doMove=(mv,s)=>{const m=MV[mv];B.curMv=m;const a=s==='e'?B.em:B.pm,d=s==='e'?B.pm:B.em;fxPlay(fxOf(m),a,d,m.col||typeColInt(m.t),2);};
// 名前の 帯・大きな 漢字の 背景（人物の 紹介カット）
const FT='"Noto Sans CJK JP"',FS='"Noto Serif CJK JP"';
function flat(w,h,W0,H0,draw,o){const c=document.createElement('canvas');c.width=W0;c.height=H0;draw(c.getContext('2d'),W0,H0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map:t,transparent:true,fog:false,toneMapped:false,depthWrite:false},o||{})));m.frustumCulled=false;return m;}
// 画面に はりつく 帯（camの 前 1m）
function hud(m,px,py){m.renderOrder=999;m.material.depthTest=false;fieldScene.add(m);SH.hud=SH.hud||[];SH.hud.push(m);m.userData.p=[px,py];return m;}
function hudTick(){(SH.hud||[]).forEach(m=>{const h=2*Math.tan(cam.fov*Math.PI/360),[x,y]=m.userData.p;m.position.set(x*h,y*h,-1).applyMatrix4(cam.matrixWorld);m.quaternion.copy(cam.quaternion);m.scale.setScalar(h);});}
function hudClear(){(SH.hud||[]).forEach(m=>fieldScene.remove(m));SH.hud=[];}
// 名札：肩書き と 名前（高さ 1＝画面の たて）
function nameTag(role,name,col,side){return hud(flat(0.78,0.26,1170,390,(g,w,h)=>{g.save();g.translate(side>0?0:60,0);g.fillStyle='rgba(12,10,20,.86)';g.beginPath();g.moveTo(70,120);g.lineTo(w-60,120);g.lineTo(w-130,h-40);g.lineTo(0,h-40);g.fill();g.fillStyle=col;g.beginPath();g.moveTo(112,60);g.lineTo(560,60);g.lineTo(530,138);g.lineTo(82,138);g.fill();g.fillStyle='#fff';g.font='900 50px '+FT;g.textBaseline='middle';g.fillText(role,132,101);g.font='900 150px '+FT;g.fillText(name,110,246);g.restore();}),side*0.46,-0.33);}
// 正体を 見せない：からだを ほとんど まっ黒に して、目だけ 光らせる（色は 毎コマ かけなおす＝わざの 白い 光りでも 見えないように）
function shadowMon(m){const L=[];m.traverse(o=>{if(!o.isMesh)return;const one=q=>{let h=o;while(h&&!/head/i.test(h.name))h=h.parent;const c=q.emissive,e=!!(h&&c&&c.b>.3&&c.g>.2&&c.r<.2),n=new THREE.MeshLambertMaterial({name:q.name,color:e?0xffffff:0x06050a,fog:false,side:q.side});if(e){n.emissive=new THREE.Color(0x9fe8ff);}n.userData.e=e;L.push(n);return n;};o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);});
  return ()=>L.forEach(n=>{n.color.setHex(n.userData.e?0xc8f4ff:0x06050a);n.emissive.setHex(n.userData.e?0x8fe4ff:0x000000);n.emissiveIntensity=1;});}
const FILM={};
