// main
/* ---------- main loop ---------- */
let titleAng=0;
/* タイトル：村の 広場で 主人公と 最初の 3びきが こちらを 向いて いる。低い カメラで ゆっくり 動く */
const TS={g:null,ms:[],loading:false};
function titleScene(){if(TS.g||TS.loading||typeof THREE.GLTFLoader!=='function')return;TS.loading=true;DATA_READY.then(()=>loadModels(['hinokon','mizutama','happaru'])).then(()=>{if(G.mode!=='title'&&G.mode!=='narr')return;TS.g=new THREE.Group();[['hinokon',-1.25,6.0,0.25],['mizutama',1.2,6.1,-0.25],['happaru',2.15,5.0,-0.45]].forEach(([id,x,z,ry])=>{const m=makeMon(id);m.position.set(x,0,z);m.rotation.y=ry;m.scale.setScalar(0.92);TS.g.add(m);TS.ms.push(m);});fieldScene.add(TS.g);}).catch(()=>{}).then(()=>TS.loading=false);}
function titleOff(){if(TS.g){fieldScene.remove(TS.g);TS.g=null;TS.ms=[];}}
function titleShot(dt,t){titleScene();titleAng+=dt;const pt=W/H<0.8,a=Math.sin(titleAng*0.13)*0.16,d=pt?10.2:W/H<1.2?8.6:6.6;cam.position.set(0.3+Math.sin(a)*d,1.55+Math.sin(titleAng*0.2)*0.1,5+Math.cos(a)*d);cam.lookAt(0.3,pt?1.35:1.02,4.4);G.map.npcs.forEach(n=>{n.grp.visible=n.grp.position.z<3.5;});sunFollow(new THREE.Vector3(0,0,4));player.grp.position.set(0,0,5);player.grp.rotation.y=0.05;if(player.hero)heroAnim(player,dt,t,0,false,false,false);TS.ms.forEach((m,i)=>{const q=(pt?[[-0.95,6.0],[1.25,5.7],[0.55,7.1]]:[[-1.25,6.0],[1.2,6.1],[2.15,5.0]])[i];m.position.x=q[0];m.position.z=q[1];idleMon(m,t,i*1.7);const h=Math.max(0,Math.sin(t*1.1+i*2.3)-0.9)*10;m.position.y=Math.sin(Math.min(1,h)*Math.PI)*0.22;});}
const PF={acc:0,n:0,pr:Math.min(devicePixelRatio,2)};
// 1フレームの処理で例外が出ても、次のフレームを止めない（止まると画面が固まる）
function loop(){try{loop0();}catch(e){errLog(e,'loop');requestAnimationFrame(loop);}}
function loop0(){const dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;if(window.MAPTOOL&&typeof mtFrame==='function'){gUni.time.value=t;mtFrame(dt,t);requestAnimationFrame(loop);return;}/* マップ管理ツール（maptool.html）のときはツール側で描く */PF.acc+=dt;PF.n++;if(PF.acc>2.5){PF.slow=PF.acc/PF.n>1/48?(PF.slow||0)+1:0;/* 5秒 つづけて 重い ときだけ（読みこみ直後の 一時的な 重さでは 下げない） */if(SET.gfx!=='high'&&PF.slow>1){PF.slow=0;/* 重いとき：解像度を 1.5 まで → 仕上げを 切る → さらに 解像度 */if(PF.pr>1.5){PF.pr=Math.max(1.5,PF.pr-0.25);R.setPixelRatio(PF.pr);}else if(POST.on){POST.on=false;POST.free();}else if(PF.pr>1){PF.pr=Math.max(1,PF.pr-0.25);R.setPixelRatio(PF.pr);}}PF.acc=0;PF.n=0;}gUni.time.value=t;LK.time.value=t;skySync();gUni.gpon.value=0;/* 草の押し分けはフィールドのときだけ */let tdt=dt*bspd();if(B.on&&B.freeze>0){B.freeze-=dt;tdt=0;}
elGate(tdt);ELG.tw=true;for(let i=tweens.length-1;i>=0;i--){const tw=tweens[i];tw.t+=tdt;const k=Math.min(1,tw.t/tw.d);let bad=false;try{tw.fn(k);}catch(e){bad=true;errLog(e,'tween');}if(k>=1||bad){tweens.splice(i,1);tw.res();}}ELG.tw=false;
if(B.on){const bdt=tdt;if(B.em)idleMon(B.em,t,1);if(B.pm)idleMon(B.pm,t,2);
for(let i=B.ems.length-1;i>=0;i--){const e=B.ems[i];e.t+=bdt;e.acc+=e.rate*bdt;let bad=false;try{while(e.acc>=1){e.acc--;e.fn(Math.min(1,e.t/e.dur));}}catch(er){bad=true;errLog(er,'emit');}if(e.t>=e.dur||bad){B.ems.splice(i,1);e.res();}}
for(let i=B.parts.length-1;i>=0;i--){const p=B.parts[i];try{p.life-=(isFinite(bdt)&&bdt>0?bdt:dt);const k=Math.min(1,1-p.life/p.max);p.v.y+=p.g*bdt;if(p.drag)p.v.multiplyScalar(Math.max(0,1-p.drag*bdt));p.o.position.addScaledVector(p.v,bdt);if(p.s0!=null)p.o.scale.setScalar(p.s0+(p.s1-p.s0)*k);if(p.st&&typeof fxStreak==='function')fxStreak(p);
if(p.fn)p.fn(p,k,bdt);else if(p.mesh){p.o.rotation.x+=p.spin*bdt;p.o.rotation.y+=p.spin*0.7*bdt;if(p.o.material.transparent)p.o.material.opacity=1-k*k;}else{p.o.material.opacity=p.op*(1-k)*(k<0.08?k/0.08:1);if(p.rs)p.o.material.rotation+=p.rs*bdt;if(p.c1)p.o.material.color.copy(p.c0).lerp(p.c1,k);}
}catch(e){p.life=0;}if(!(p.life>0)){battleScene.remove(p.o);try{if(p.end)p.end(p);else{p.o.material.dispose();if(p.mesh)p.o.geometry.dispose();}}catch(e){}B.parts.splice(i,1);}}
B.fl.intensity*=Math.exp(-B.flD*dt);B.shake=Math.max(0,B.shake-dt*1.4);const sk=B.shake;
const base=B.camBase.clone().add(V(Math.sin(t*0.3)*0.25,Math.sin(t*0.5)*0.08,0));const intro=B.intro||0;base.lerp(EPOS.clone().add(V(0.9,0.9,2.6)),intro*intro);const lk=B.look.clone().lerp(EPOS.clone().add(V(0,0.55,0)),intro*intro);
const c=B.cam,cr=1-Math.exp(-9*dt);c.pos.lerp(c.tp,cr);c.look.lerp(c.tl,cr);base.lerp(c.pos,c.w);lk.lerp(c.look,c.w);B.lastPos.copy(base);B.lastLook.copy(lk);
bcam.position.copy(base).add(V(rnd(-sk,sk)*0.35,rnd(-sk,sk)*0.35,0));bcam.position.y=Math.max(.30,bcam.position.y);bcam.lookAt(lk);
bvTick(dt,t);elFrame(dt);if(B.actor){if(B.sayT>0)B.sayT-=dt;faceTick(B.actor,dt);}POST.render(battleScene,bcam);}
else if(MENU.open){}else{if(G.map){if(G.mode==='title'||G.mode==='narr'){titleShot(dt,t);G.map.npcs.forEach(n=>{if(n.behave)n.behave(n,dt,t);});}else{if(TS.g)titleOff();fieldUpdate(dt,t);folUpdate(dt,t);if(CINE.on)cineTick(dt,t);grassPushTick(t);areaTick(dt);trainerSight();}}seeTick();motes.material.uniforms.c.value.set(cam.position.x,0,cam.position.z-9);motes.material.uniforms.px.value=PF.pr*H/420;if(!G.noDraw)POST.render(fieldScene,cam);if(CINE.snap){const f=CINE.snap;CINE.snap=null;f();}}
requestAnimationFrame(loop);}
window.__dbg={fxPlay,throwBall,makeBall2,itemAnim,ballAnim,evoAnim,stat,SET,BUILD,TRAINERS,choose,goMap,inA,onRoad,say,menuOpenAt,dexSyncTeam,showField,fxOf,TRAINERS,trainerSight,openBox,openShop,ITEMS,applyItem,MENU,menuOpen,menuClose,menuGo,saveGame,loadGame,readSave,exportCode,importCode,areaName,FOL,DEV,devOpen,devPreview,devRender,useMove,MV,MON,get DEX(){return DEX;},loadModel,evolveMon,endTurn,MV_NEW,walkable,groundAt,isWater,G,goMap,startBattle,newMon,pickStarter,player,B};
if(!window.MAPTOOL)goMap('village','title',true).then(()=>{G.mode='title';player.grp.visible=true;fade(0);});
lookQuality();
requestAnimationFrame(loop);
