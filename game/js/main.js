// main
/* ---------- main loop ---------- */
let titleAng=0;
const PF={acc:0,n:0,pr:Math.min(devicePixelRatio,2)};
// 1フレームの処理で例外が出ても、次のフレームを止めない（止まると画面が固まる）
function loop(){try{loop0();}catch(e){errLog(e,'loop');requestAnimationFrame(loop);}}
function loop0(){const dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;if(window.MAPTOOL&&typeof mtFrame==='function'){gUni.time.value=t;mtFrame(dt,t);requestAnimationFrame(loop);return;}/* マップ管理ツール（maptool.html）のときはツール側で描く */PF.acc+=dt;PF.n++;if(PF.acc>2.5){if(PF.acc/PF.n>1/48&&PF.pr>1){PF.pr=Math.max(1,PF.pr-0.25);R.setPixelRatio(PF.pr);}PF.acc=0;PF.n=0;}gUni.time.value=t;gUni.gpon.value=0;/* 草の押し分けはフィールドのときだけ */let tdt=dt*bspd();if(B.on&&B.freeze>0){B.freeze-=dt;tdt=0;}
for(let i=tweens.length-1;i>=0;i--){const tw=tweens[i];tw.t+=tdt;const k=Math.min(1,tw.t/tw.d);let bad=false;try{tw.fn(k);}catch(e){bad=true;errLog(e,'tween');}if(k>=1||bad){tweens.splice(i,1);tw.res();}}
if(B.on){const bdt=tdt;if(B.em)idleMon(B.em,t,1);if(B.pm)idleMon(B.pm,t,2);
for(let i=B.ems.length-1;i>=0;i--){const e=B.ems[i];e.t+=bdt;e.acc+=e.rate*bdt;let bad=false;try{while(e.acc>=1){e.acc--;e.fn(Math.min(1,e.t/e.dur));}}catch(er){bad=true;errLog(er,'emit');}if(e.t>=e.dur||bad){B.ems.splice(i,1);e.res();}}
for(let i=B.parts.length-1;i>=0;i--){const p=B.parts[i];try{p.life-=(isFinite(bdt)&&bdt>0?bdt:dt);const k=Math.min(1,1-p.life/p.max);p.v.y+=p.g*bdt;if(p.drag)p.v.multiplyScalar(Math.max(0,1-p.drag*bdt));p.o.position.addScaledVector(p.v,bdt);if(p.s0!=null)p.o.scale.setScalar(p.s0+(p.s1-p.s0)*k);
if(p.mesh){p.o.rotation.x+=p.spin*bdt;p.o.rotation.y+=p.spin*0.7*bdt;if(p.o.material.transparent)p.o.material.opacity=1-k*k;}else{p.o.material.opacity=p.op*(1-k)*(k<0.08?k/0.08:1);if(p.rs)p.o.material.rotation+=p.rs*bdt;if(p.c1)p.o.material.color.copy(p.c0).lerp(p.c1,k);}
}catch(e){p.life=0;}if(!(p.life>0)){battleScene.remove(p.o);try{p.o.material.dispose();if(p.mesh)p.o.geometry.dispose();}catch(e){}B.parts.splice(i,1);}}
B.fl.intensity*=Math.exp(-B.flD*dt);B.shake=Math.max(0,B.shake-dt*1.4);const sk=B.shake;
const base=B.camBase.clone().add(V(Math.sin(t*0.3)*0.25,Math.sin(t*0.5)*0.08,0));const intro=B.intro||0;base.lerp(EPOS.clone().add(V(0.9,0.9,2.6)),intro*intro);const lk=B.look.clone().lerp(EPOS.clone().add(V(0,0.55,0)),intro*intro);
const c=B.cam,cr=1-Math.exp(-9*dt);c.pos.lerp(c.tp,cr);c.look.lerp(c.tl,cr);base.lerp(c.pos,c.w);lk.lerp(c.look,c.w);B.lastPos.copy(base);B.lastLook.copy(lk);
bcam.position.copy(base).add(V(rnd(-sk,sk)*0.35,rnd(-sk,sk)*0.35,0));bcam.lookAt(lk);
R.render(battleScene,bcam);}
else if(MENU.open){}else{if(G.map){if(G.mode==='title'||G.mode==='narr'){titleAng+=dt*0.08;cam.position.set(Math.sin(titleAng)*20,14,Math.cos(titleAng)*20);cam.lookAt(0,0,0);sun.position.set(10,18,8);sun.target.position.set(0,0,0);G.map.npcs.forEach(n=>{if(n.behave)n.behave(n,dt,t);});}else{fieldUpdate(dt,t);folUpdate(dt,t);grassPushTick(t);areaTick(dt);trainerSight();}}R.render(fieldScene,cam);}
requestAnimationFrame(loop);}
window.__dbg={fxPlay,throwBall,makeBall2,itemAnim,ballAnim,evoAnim,stat,SET,BUILD,TRAINERS,choose,goMap,inA,onRoad,say,menuOpenAt,dexSyncTeam,showField,fxOf,TRAINERS,trainerSight,openBox,openShop,ITEMS,applyItem,MENU,menuOpen,menuClose,menuGo,saveGame,loadGame,readSave,exportCode,importCode,areaName,FOL,DEV,devOpen,devPreview,devRender,useMove,MV,MON,get DEX(){return DEX;},loadModel,evolveMon,endTurn,MV_NEW,walkable,groundAt,isWater,G,goMap,startBattle,newMon,pickStarter,player,B};
if(!window.MAPTOOL)goMap('village','title',true).then(()=>{G.mode='title';player.grp.visible=true;fade(0);});
requestAnimationFrame(loop);
