// battle_flow
async function hpTo(mon,to){if(B.god&&B.on)to=Math.max(1,to);/* 神さまとの戦いでは どちらも倒れない */const from=mon.hp;await tween(0.55,k=>{mon.hp=from+(to-from)*k;updB();});mon.hp=to;updB();}
const STN={atk:'攻撃',def:'防御',acc:'命中率',eva:'回避率',spd:'素早さ'};
function bName(side){const m=side==='p'?B.p:B.e;return (side==='e'?(B.tr?'相手の ':B.boss||B.god?'':'野生の '):'')+mName(m);}
async function changeStat(side,k,dv){const S=side==='p'?B.ps:B.es,cur=S[k]||0;if((dv>0&&cur>=6)||(dv<0&&cur<=-6)){await bmsg(bName(side)+'の '+STN[k]+'は もう '+(dv>0?'上がらない！':'下がらない！'),900);return;}
S[k]=Math.max(-6,Math.min(6,cur+dv));await bev('stat',side,k,dv);await bmsg(bName(side)+'の '+STN[k]+'が '+(Math.abs(dv)>1?'ぐーんと ':'')+(dv>0?'上がった！':'下がった！'),1000);}
async function inflict(side,st,quiet){const m=side==='p'?B.p:B.e;if(m.hp<=0)return false;if(side==='p'&&B.mods&&B.mods.p&&Math.random()<(B.mods.p.res||0)){if(!quiet)await bmsg('まもりの 光が、'+mName(m)+'を まもった！',900);return false;}if(m.st){if(!quiet)await bmsg(bName(side)+'には 効果がないようだ……',900);return false;}
const imm={brn:'fire',par:'elec',psn:'poison',frz:'ice'}[st];if(imm&&hasType(m,imm)){if(!quiet)await bmsg(bName(side)+'には 効果がないようだ……',900);return false;}
m.st=st;if(st==='slp')m.slp=1+Math.floor(Math.random()*3);const mm=side==='p'?B.pm:B.em;flashMon(mm,new THREE.Color(STATUS_NM[st][1]).getHex(),0.35);updB();await bev('status',side,st);
await bmsg(bName(side)+'は '+{brn:'やけどを 負った！',par:'まひして 技が出にくくなった！',psn:'毒に おかされた！',slp:'眠ってしまった！',frz:'凍りついた！'}[st],1100);return true;}
// こんらん：2〜5ターン。自分を攻撃してしまうことがある（交代すると治る）
async function confuse(side,quiet){const m=side==='p'?B.p:B.e,S=side==='p'?B.ps:B.es;if(m.hp<=0)return false;if(S.conf>0){if(!quiet)await bmsg(bName(side)+'は すでに 混乱している！',900);return false;}
S.conf=2+Math.floor(Math.random()*4);flashMon(side==='p'?B.pm:B.em,0xd080e0,0.35);updB();await bev('conf',side);await bmsg(bName(side)+'は 混乱した！',1000);return true;}
async function healSide(side,amt,msg){const m=side==='p'?B.p:B.e,mx=stat(m).hp;if(m.hp>=mx){if(msg)await bmsg(bName(side)+'の 体力は 満タンだ！',900);return;}bev('heal',side);await hpTo(m,Math.min(mx,m.hp+Math.max(1,Math.floor(amt))));if(msg)await bmsg(bName(side)+'は 体力を 回復した！',900);}
async function useMove(side,mvId){const o=side==='p'?'e':'p',att=side==='p'?B.p:B.e,def=side==='p'?B.e:B.p,aS=side==='p'?B.ps:B.es,dS=side==='p'?B.es:B.ps,aM=side==='p'?B.pm:B.em,dM=side==='p'?B.em:B.pm;const mv=MV[mvId];if(!mv)return;const who=bName(side);
aS.acted=true;
if(aS.recharge){aS.recharge=false;await bev('recharge',side);await bmsg(who+'は 反動で 動けない！',1000);return;}
if(aS.flinch){aS.flinch=false;await bev('flinch',side);await bmsg(who+'は ひるんで 技が出せない！',1000);return;}
if(att.st==='slp'){att.slp=(att.slp||1)-1;if(att.slp>0){for(let i=0;i<5;i++)sp({tex:'glow',color:0xc8d0ff,pos:aM.position.clone().add(V(0.2+i*0.12,1+i*0.18,0)),vel:V(0.2,0.4,0),life:0.8,s0:0.12+i*0.03,s1:0.02});await bmsg(who+'は ぐうぐう 眠っている。',1000);return;}att.st=null;updB();await bev('wake',side);await bmsg(who+'は 目を覚ました！',900);}
// こおり：毎ターン 1/4 で とける。ほのおの技を使うと とける
if(att.st==='frz'){if(mv.t==='fire'||Math.random()<0.25){att.st=null;updB();await bev('thaw',side);await bmsg(who+'の 氷が とけた！',900);}else{flashMon(aM,0x9ad8f8,0.3);await bev('frozen',side);await bmsg(who+'は 凍って 動けない！',1000);return;}}
if(aS.conf>0){if(--aS.conf<=0){updB();await bmsg(who+'の 混乱が 解けた！',900);}else{await bmsg(who+'は 混乱している！',800);if(Math.random()<1/3){const s=stat(att),d=Math.max(1,Math.floor((((2*att.lv/5+2)*40*s.atk*mult(aS.atk||0)/(s.def*mult(aS.def||0)))/50+2)*rnd(0.85,1)));painFace(aM,0.6);sfx('hit');flashMon(aM,0xffffff,0.2);await bev('selfHit',side);await hpTo(att,Math.max(0,att.hp-d));await bmsg('わけも わからず 自分を 攻撃した！',1000);return;}}}
if(att.st==='par'&&Math.random()<0.25){flashMon(aM,0xffe040,0.3);await bev('parFail',side);await bmsg(who+'は 体が しびれて 動けない！',1000);return;}
await bmsg(who+'の '+mv.n+'！',700);
// ユイラ：技を使うと、その技のタイプに変わる（次の技を使うまで）
if(MON[att.id].shift&&typesOf(att)[0]!==mv.t||MON[att.id].shift&&typesOf(att)[1]){att.tsh=mv.t;if(typeof shiftFx==='function')await shiftFx(aM,mv.t);updB();await bmsg(who+'は '+TYPES[mv.t][0]+'タイプに かわった！',900);}
const selfOnly=mv.p===0&&(mv.self||mv.heal);
if(!selfOnly&&!mv.sure){const acc=(mv.acc||100)/100*mult(aS.acc||0)/mult(dS.eva||0);if(Math.random()>acc){await bev('miss',o);await bmsg('しかし、攻撃は外れた！',900);return;}}
const eff=mv.p>0?effOf(mv.t,def):1;
B.curMv=mv;await fxPlay(fxOf(mv),aM,dM,mv.col||typeColInt(mv.t),eff);
if(mv.p>0){const as=stat(att),ds=stat(def);const mA=B.mods?B.mods[side]||{}:{},mD=B.mods?B.mods[o]||{}:{};const A=as.atk*mult(aS.atk||0)*(att.st==='brn'?0.5:1)*(mA.atk||1)*(1+((mA.typ||{})[mv.t]||0)),D=ds.def*mult(dS.def||0)*(mD.def||1);const stab=hasType(att,mv.t)?1.5:1;
const P=mv.p+(mv.stackP?mv.stackP*(aS.stack||0):0);const nh=mv.hits?mv.hits[0]+Math.floor(Math.random()*(mv.hits[1]-mv.hits[0]+1)):1;let total=0,anyCrit=false,n=0;
for(let h=0;h<nh&&def.hp>0;h++){const crit=Math.random()<(mv.crit?0.25:1/16)+(mA.crit||0)?1.5:1;anyCrit=anyCrit||crit>1;let dmg=Math.floor((((2*att.lv/5+2)*P*A/D)/50+2)*stab*eff*crit*rnd(0.85,1));dmg=Math.max(1,dmg);if(mD.guard>0&&h===0){mD.guard--;dmg=Math.max(1,Math.floor(dmg/2));await bmsg('ひかりの まくが、ダメージを やわらげた！',900);}if(mD.tough&&def.hp>=ds.hp&&dmg>=def.hp&&ds.hp>1){dmg=def.hp-1;mD.tq=1;}total+=dmg;n++;
if(h>0){painFace(dM,0.5);battleImpactSound(eff);flashMon(dM,0xffffff,0.15);}await hpTo(def,Math.max(0,def.hp-dmg));if(nh>1&&h<nh-1)await wait(120);}
if(nh>1)await bmsg(n+'回 当たった！',800);if(anyCrit){await bev('crit',o);await bmsg('急所に当たった！',800);}if(eff!==1&&eff>0)await bev('eff',o,eff);if(eff>=4)await bmsg('効果は ばつぐんだ！！',1000);else if(eff>1)await bmsg('効果は抜群だ！',900);else if(eff<1)await bmsg('効果は今ひとつのようだ……',900);
if(mD.tq){mD.tq=0;await bmsg(mName(def)+'は ふんばって もちこたえた！',1000);}if(mA.drain&&att.hp>0&&att.hp<as.hp)await hpTo(att,Math.min(as.hp,att.hp+Math.max(1,Math.floor(total*mA.drain))));
if(mv.drain&&att.hp>0){await bev('drain',o,side);await hpTo(att,Math.min(as.hp,att.hp+Math.max(1,Math.floor(total/2))));await bmsg(mName(def)+'から 体力を 吸い取った！',900);}
if(mv.stackP)aS.stack=(aS.stack||0)+1;
if(def.hp>0){if(def.st==='frz'&&mv.t==='fire'){def.st=null;updB();await bmsg(bName(o)+'の 氷が とけた！',900);}
if(mv.status&&Math.random()<(mv.chance==null?1:mv.chance))await inflict(o,mv.status,true);
if(mv.conf&&Math.random()<mv.conf)await confuse(o,true);
if(mv.hitStat&&Math.random()<(mv.hitStat.chance==null?1:mv.hitStat.chance))await changeStat(o,mv.hitStat.stat,mv.hitStat.st);
if(mv.flinch&&!dS.acted&&Math.random()<mv.flinch)dS.flinch=true;
if(mv.trap&&!dS.trap){dS.trap={n:2+Math.floor(Math.random()*3),nm:mv.trapNm||mv.n};await bmsg(bName(o)+'は '+dS.trap.nm+'に とらわれた！',1000);}}
if(mv.selfHit&&att.hp>0)await changeStat(side,mv.selfHit.stat,mv.selfHit.st);
if(mv.recharge)aS.recharge=true;return;}
// 変化技
let did=false;
if(mv.stat){await changeStat(mv.self?side:o,mv.stat,mv.st);did=true;}
if(mv.stats){for(const [k,dv] of mv.stats)await changeStat(mv.self===false?o:side,k,dv);did=true;}
if(mv.status){await inflict(o,mv.status,false);did=true;}
if(mv.conf){await confuse(o,false);did=true;}
if(mv.selfSleep){att.st=null;await healSide(side,stat(att).hp,false);att.st='slp';att.slp=3;updB();await bmsg(who+'は 眠って 体力を 回復した！',1100);did=true;}
else if(mv.heal){await healSide(side,stat(att).hp*mv.heal,true);did=true;}
if(mv.cure&&att.st){att.st=null;updB();await bev('cure',side);await bmsg(who+'の 状態異常が 治った！',900);did=true;}
if(mv.seed){if(dS.seed)await bmsg('しかし、うまく決まらなかった！',900);else{dS.seed=true;await bev('seed',o);await bmsg(bName(o)+'に 根っこが 絡みついた！',1000);}did=true;}
if(!did)await bmsg('しかし、なにも起こらなかった……',900);}
// ターン終わりの処理（やけど・どく・しめつけ・根っこ）
async function endTurn(){B.tn=(B.tn||0)+1;for(const sd of ['p','e']){const m=sd==='p'?B.p:B.e,S=sd==='p'?B.ps:B.es,mm=sd==='p'?B.pm:B.em,o=sd==='p'?B.e:B.p;S.flinch=false;S.acted=false;if(!m||m.hp<=0)continue;const mx=stat(m).hp;
if(m.st==='brn'||m.st==='psn'){flashMon(mm,new THREE.Color(STATUS_NM[m.st][1]).getHex(),0.3);painFace(mm,0.6);await bev('tick',sd,m.st);await hpTo(m,Math.max(0,m.hp-Math.max(1,Math.floor(mx/(m.st==='brn'?16:8)))));await bmsg(bName(sd)+'は '+(m.st==='brn'?'やけどの':'毒の')+' ダメージを 受けている！',900);if(m.hp<=0)continue;}
if(S.trap){await bev('trap',sd);await hpTo(m,Math.max(0,m.hp-Math.max(1,Math.floor(mx/16))));await bmsg(bName(sd)+'は '+S.trap.nm+'の ダメージを 受けている！',900);if(--S.trap.n<=0){S.trap=null;await bmsg(bName(sd)+'は 解放された！',800);}if(m.hp<=0)continue;}
if(S.seed&&o&&o.hp>0){const d=Math.max(1,Math.floor(mx/8));await bev('drain',sd,sd==='p'?'e':'p');await hpTo(m,Math.max(0,m.hp-d));await hpTo(o,Math.min(stat(o).hp,o.hp+d));await bmsg(bName(sd)+'は 根っこに 体力を 吸われた！',900);}}}
function spdOf(side){const m=side==='p'?B.p:B.e,S=side==='p'?B.ps:B.es;return stat(m).spd*mult(S.spd||0)*(m.st==='par'?0.5:1)*(B.mods&&B.mods[side]&&B.mods[side].spd||1);}
async function faint(m){painFace(m,5);sfx('run');flashMon(m,0xffffff,0.35);await wait(220);for(let i=0;i<26;i++)sp({tex:'glow',color:0xffffff,pos:m.position.clone().add(V(rnd(-0.45,0.45),rnd(0.1,0.9),rnd(-0.45,0.45))),vel:V(rnd(-0.6,0.6),rnd(1,2.6),rnd(-0.6,0.6)),life:rnd(0.6,1),s0:0.16,s1:0.02});const y0=m.position.y;await tween(0.6,k=>{m.position.y=y0-k*0.6;m.scale.setScalar(1-k*0.85);});m.visible=false;}
async function sendOut(mon,pos,face){const mk0=mon.mdl||mon.id;await loadModel(mk0);const mi=GLB[mk0]?mk0:mon.id,m=makeMon(mi,monSize(mi));m.position.copy(pos);m.rotation.y=face;m.scale.setScalar(0.01);battleScene.add(m);flashL(0xffffff,5,pos.clone().add(V(0,1,0)),3);groundRing(pos,0xffffff,2.2,0.6);for(let i=0;i<22;i++)sp({tex:'glow',color:0xfff4c0,pos:pos.clone().add(V(rnd(-0.5,0.5),0.1,rnd(-0.5,0.5))),vel:V(0,rnd(2,4.2),0),life:0.5,s0:0.22,s1:0.02});sp({tex:'star',color:0xffffff,pos:pos.clone().add(V(0,0.6,0)),life:0.32,s0:0.3,s1:2.4});
await tween(0.35,k=>m.scale.setScalar(Math.sin(k*Math.PI/2)*1.08));m.scale.setScalar(1);return m;}
// 水辺の出会い：マップの waterEnc（決まった水辺の区画）を歩くと、ごくまれに出る（ウミボウズ：セセラギシティの運河の岸）
function waterEncounter(w){if(G.noEnc||G.flags.quiet>0)return;if(typeof DEV!=='undefined'&&DEV.noEnc)return;const lv=w.lo+Math.floor(Math.random()*(w.hi-w.lo+1));const area=areaAt(G.map,player.grp.position.x,player.grp.position.z);
  startBattle(newMon(w.id,lv),false,null,{wild:w.msg||('水面が もりあがった！ 野生の '+(MON[w.id]?MON[w.id].n:'')+'が あらわれた！')}).then(r=>{if(typeof qWild==='function')qWild(area,w.id,r);});}
function wildEncounter(deep){if(G.noEnc||G.flags.quiet>0)return;if(typeof DEV!=='undefined'&&DEV.noEnc)return;const area=areaAt(G.map,player.grp.position.x,player.grp.position.z)||'1ばんどうろ';let tb=wildTable(deep?(G.map&&G.map.deepArea)||'まよいの もり':area);if(!tb.length)tb=wildTable('1ばんどうろ');
const e=pickWildEntry(tb);if(!e)return;const lv=e.lo+Math.floor(Math.random()*(e.hi-e.lo+1));startBattle(newMon(e.id,lv),deep).then(r=>qWild(area,e.id,r));}
function showBattleTrainer(tr,face){
  if(B.em)B.em.visible=false;
  if(B.pm)B.pm.visible=false;
  $('ebox').style.visibility='hidden';
  $('pbox').style.visibility='hidden';
  const trainer=makePerson(tr.look);if(tr.look.bare)setPart(trainer,'Hood',false);setFace(trainer,face||(trainer.mob?(['smile','angry','normal'])[(tr.name||'').charCodeAt(0)%3]:'normal'));B.actor=trainer;B.sayT=0;
  trainer.grp.traverse(mesh=>{if(mesh.isMesh)mesh.receiveShadow=false;});
  const pos=EPOS.clone();
  const camera=pos.clone().add(V(-0.62,1.42,2.65));
  trainer.grp.position.copy(pos);
  trainer.grp.rotation.y=Math.atan2(camera.x-pos.x,camera.z-pos.z)+0.12;
  battleScene.add(trainer.grp);
  const arm=trainer.rig.armR.rotation;
  tween(0.65,t=>{arm.x=-0.6*Math.sin(t*Math.PI);});
  return {grp:trainer.grp,ready:camGo(camera,pos.clone().add(V(0,0.97,0)),0.38,false)};
}
function removeBattleTrainer(actor){
  battleScene.remove(actor.grp);const mob=B.actor&&B.actor.grp===actor.grp&&B.actor.mob;if(B.actor&&B.actor.grp===actor.grp)B.actor=null;
  if(mob)return;/* 街の人の 形と 質感は みんなで 使い回すので、捨てない */
  const materials=new Set();
  actor.grp.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.geometry.dispose();
    materials.add(mesh.material);
  });
  for(const material of materials)material.dispose();
}
async function startBattle(enemy,deep,tr,opt){opt=opt||{};B.ally=opt.ally||null;B.allyN=0;B.mods=opt.mods||null;B.noBag=opt.noBag||null;B.bossMsg=opt.bossMsg||null;if(opt.hpx&&!opt.boss){enemy.hpx=opt.hpx;enemy.hp=stat(enemy).hp;}/* hpx：捕まえられる 強敵の HP倍率、ally：味方の えんご（hazama.js）、mods：塔の 強化（hztower.js）、noBag：バッグ禁止の ことば */B.god=!!opt.god;B.boss=!!opt.boss;if(opt.boss){enemy.hpx=opt.boss;enemy.hp=stat(enemy).hp;}/* boss：三神との 勝負（HP倍率。逃げる・ボールは できない） */B.gt=0;beginBattleSuspend();G.mode='battle';enemy.knw=!!G.dex.seen[enemy.id];dexSeen(enemy.id);B.tr=tr||null;const ld=loadModels((tr?tr.team.map(m=>m.id):[enemy.id]).concat(G.team.map(m=>m.id)));inp.jx=inp.jz=0;showField(false);bgm(opt.bgm?opt.bgm:opt.god||opt.boss?'legend':!tr?'battle':tr.bgm?tr.bgm:tr.cls==='ジムリーダー'?'leader':tr.cls==='ライバル'?'rival':/^(黒服|下っ端)/.test(tr.cls||'')?'kuro':'trainer');sfx('enc');
const fl=$('flash');for(let i=0;i<3;i++){fl.style.opacity=0.9;await wait(70);fl.style.opacity=0;await wait(70);}
const wp=$('wipe');wp.style.display='block';await tween(0.5,k=>wp.style.setProperty('--r',(150*(1-k))+'%'));
await ld;/* 背景は 画面が かくれている あいだに 作る */setBattleVenue(battleVenueFor(G.map,deep));B.on=true;B.tn=0;B.lastCmd=0;G.team.forEach(m=>{m.lastMv=0;m.tsh=null;});enemy.tsh=null;B.e=enemy;B.p=G.party;B.es={};B.ps={};(B.parts||[]).forEach(p=>battleScene.remove(p.o));B.parts=[];B.ems=[];B.cam.w=0;B.em=null;$('bui').style.display='block';$('ebox').style.visibility='hidden';$('pbox').style.visibility='hidden';$('bSpeaker').textContent='';$('bmT').textContent='';updB();
const introTrainer=tr?showBattleTrainer(tr):null;
if(!tr)B.em=await sendOutSilent(enemy,EPOS,Math.atan2(B.camBase.x-EPOS.x,B.camBase.z-EPOS.z));
B.intro=tr?0:1;
await tween(0.5,k=>wp.style.setProperty('--r',(150*k)+'%'));
wp.style.display='none';
if(introTrainer){
  await introTrainer.ready;
  await bmsg(tr.who+'が 勝負を しかけてきた！',1400);
  for(const line of tr.pre||[])await bmsg(line,Math.max(1600,line.length*72),tr.who);
  $('bSpeaker').textContent='';
  removeBattleTrainer(introTrainer);
  await camBack(0.32);
  B.em=await sendOut(enemy,EPOS,Math.atan2(B.camBase.x-EPOS.x,B.camBase.z-EPOS.z));
  $('ebox').style.visibility='visible';
  await bmsg(tr.who+'は '+mName(enemy)+'を 繰り出した！',1100);
}else{
  await tween(1.1,k=>{B.intro=1-k;});
  $('ebox').style.visibility='visible';
  if(B.god||B.boss)await bmsg(opt.intro||(mName(enemy)+'が あらわれた！'),1800);else await bmsg(opt&&opt.wild?opt.wild:(deep?'背の高い草むらから…… ':'')+'あ！ 野生の '+mName(enemy)+'が飛び出してきた！',1600);
  if(B.boss)await bmsg('倒せば 仲間に なる。ボールは いらない！',1500);else if(!B.god&&RARE_ID.test(enemy.id))await bmsg('弱らせて、ボールで 捕まえよう！（倒しても また 会える）',1800);
}
await bmsg('行けっ！ '+mName(G.party)+'！',700);B.pm=await sendOut(G.party,PPOS,Math.atan2(EPOS.x-PPOS.x,EPOS.z-PPOS.z)-0.25);$('pbox').style.visibility='visible';updB();
let result=null;
const afterP=async()=>{if(B.p.hp>0)return null;if(B.mods&&B.mods.onFaint&&await B.mods.onFaint())return null;await faint(B.pm);await bmsg(mName(B.p)+'は倒れた！',1100);if(!G.team.some(m=>m.hp>0))return 'lose';$('bmT').textContent='次のモンスターを選んでください';await switchMenu(true);return null;};
const settle=async()=>{if(B.e.hp<=0){if(B.tr&&await trainerNext())return 'switched';return 'win';}if(B.p.hp<=0){const r=await afterP();return r||'switched';}return null;};
const enemyOnly=async()=>{await useMove('e',pick(B.e));let r=await settle();if(r==='switched')return null;if(r)return r;await endTurn();if(B.ally)await hzAssist();r=await settle();return r==='switched'?null:r;};
while(!result){let pmv=null;
if(B.ps.recharge){pmv=B.p.moves[0];}
else{await camSafe();$('bmT').textContent=mName(B.p)+'は どうする？';const c=await showMenu($('cmd'),[{label:'戦う'},{label:'バッグ'},{label:'交代'},{label:'逃げる'}],2,B.lastCmd||0);B.lastCmd=c;
if(B.god&&(c===1||c===3)){await bmsg(c===3?'ふしぎな まなざしに 足が すくんで 逃げられない！':'ふしぎな 力で バッグが 開かない……',1200);continue;}
if(c===1&&B.noBag){await bmsg(B.noBag,1200);continue;}if(c===3){if(B.boss){await bmsg(B.bossMsg?B.bossMsg[0]:'三神の まなざしが、「逃げるな」と 言っている……！',1300);continue;}if(B.tr){await bmsg('トレーナーとの 勝負からは 逃げられない！',1100);continue;}if(B.ps.trap){await bmsg('とらわれていて 逃げられない！',900);continue;}if(Math.random()<0.5+0.5*(spdOf('p')/Math.max(1,spdOf('e')))){sfx('run');await bmsg('うまく逃げ切れた！',1000);result='run';break;}await bmsg('逃げられない！',900);result=await enemyOnly();continue;}
if(c===1){const r=await bagMenu();if(r==='back')continue;if(r==='caught'){result='catch';break;}result=await enemyOnly();continue;}
if(c===2){const r=await switchMenu(false);if(r==='back')continue;result=await enemyOnly();continue;}
const opts=B.p.moves.map(id=>({label:MV[id].n,mark:mvMark(id),sub:mvSub(MV[id]),info:mvInfoH(id)})).concat([{label:'戻る',back:true}]);
const mi=await showMenu($('moves'),opts,2,B.p.lastMv||0);if(mi===opts.length-1)continue;B.p.lastMv=mi;pmv=B.p.moves[mi];}
const emv=pick(B.e);const pp=MV[pmv].pri||0,ep=MV[emv].pri||0;const pf=pp!==ep?pp>ep:(spdOf('p')===spdOf('e')?Math.random()<0.5:spdOf('p')>spdOf('e'));const order=pf?[['p',pmv],['e',emv]]:[['e',emv],['p',pmv]];let sw=false;
for(const [sd,mv] of order){await useMove(sd,mv);const r=await settle();if(r==='switched'){sw=true;break;}if(r){result=r;break;}}
if(!result&&!sw){await endTurn();if(B.ally)await hzAssist();const r=await settle();if(r&&r!=='switched')result=r;}
if(!result&&B.god){B.gt++;if(B.gt>=3||B.p.hp<=Math.max(1,stat(B.p).hp*0.15))result='god';}}
if(result==='god'){for(const l of opt.end||[])await bmsg(l,1700);if(B.em){const e0=B.em.scale.x;await tween(1.2,k=>{B.em.scale.setScalar(e0*(1-k));B.em.position.y=EPOS.y+k*1.2;});}if(opt.vanish)await bmsg(opt.vanish,1600);}
if(result==='win'&&B.boss){for(const l of opt.end||[])await bmsg(l,1700);bgm('victory');}else if(result==='win'&&!B.tr){await faint(B.em);await bmsg('野生の '+mName(B.e)+'は倒れた！',1200);bgm('victory');await gainExp();await benchEvolve();}
let closingTrainer=null;
if(B.tr){
  const tr=B.tr;
  if(result==='win'){
    await benchEvolve();
    bgm('victory');
    await bmsg(tr.who+'との 勝負に 勝った！',1400);
    G.money+=tr.prize;
    if(tr.prize)await bmsg('賞金として '+tr.prize.toLocaleString()+'円 もらった！',1300);
    G.flags.trainers=G.flags.trainers||{};
    G.flags.trainers[tr.id]=1;
  }
  closingTrainer=showBattleTrainer(tr,result==='win'?'sad':'smile');
  await closingTrainer.ready;
  await bmsg(result==='win'?tr.win:(tr.loss||'また 勝負しよう。'),2200,tr.who);
}
if(result==='lose'&&opt.safe)await bmsg(opt.safe,1800);else if(result==='lose'){await bmsg('目の前が真っ暗になった……',1400);const lost=losePenalty();if(lost>0)await bmsg('あわてて '+lost.toLocaleString()+'円を 落としてしまった……',1500);}
await fade(1);if(closingTrainer)removeBattleTrainer(closingTrainer);battleScene.remove(B.em);if(B.pm)battleScene.remove(B.pm);B.em=B.pm=null;B.parts.forEach(p=>battleScene.remove(p.o));B.parts=[];B.ems=[];B.cam.w=0;B.fl.intensity=0;G.team.forEach(m=>m.tsh=null);B.on=false;$('bui').style.display='none';endBattleVenue();
if(result==='lose'&&opt.safe){G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});B.tr=null;G.mode='trans';endBattleSuspend();return result;}/* 塔：お金も 場所も そのまま。続きは よんだ 側が 決める */
if(result==='lose'&&G.lastHeal&&G.lastHeal.map!=='home'&&BUILD[G.lastHeal.map]){G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});B.tr=null;await goMap(G.lastHeal.map,G.lastHeal.spawn,true);G.mode='trans';showField(true);await fade(0);await say(['……',/^(hazama|hz)/.test(G.mapName)?'目を 覚ますと、水晶の そばに いた。':'目を 覚ますと、かいふくセンターに いた。','モンスターたちは、すっかり 元気に なっている。']);G.mode='field';endBattleSuspend();return result;}
if(result==='lose'){G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});await goMap('home','mom',true);G.mode='trans';showField(true);const mom=G.map.mom;mom.talking=true;mom.style='face';lookAt(player,mom);await fade(0);await say(['まあ！ 大丈夫？','無理はしないでね。'+mName(G.party)+'は、もう元気になったわよ。'],'ママ');mom.talking=false;mom.style='glance';G.mode='field';}
else{/* 明るく なるまで 'trans' の まま。'field' に すると、その 間に 同じ イベントや 出入口が もう一度 はじまって しまう（2026-12-31 ヴォイドレムの あと 止まる 不具合） */G.mode='trans';showField(true);bgm(G.map.song);updHud();await fade(0);G.mode='field';if(result==='win'&&!G.flags.firstWin){G.flags.firstWin=true;}B.tr=null;}endBattleSuspend();return result;}
async function sendOutSilent(mon,pos,face){await loadModel(mon.id);const m=makeMon(mon.id,monSize(mon.id));m.position.copy(pos);m.rotation.y=face;battleScene.add(m);return m;}
async function bagMenu(){const ks=ITEM_ORDER.filter(k=>(G.bag[k]||0)>0&&(ITEMS[k].ball||ITEMS[k].heal||ITEMS[k].cure||ITEMS[k].revive));
if(!ks.length){await bmsg('使える道具がない。',900);return 'back';}
const c=await showMenu($('moves'),ks.map(k=>({label:ITEMS[k].n,sub:'×'+G.bag[k]+'　'+(ITEMS[k].ball?'捕まえる':ITEMS[k].revive?'復活':ITEMS[k].cure?'状態を 治す':ITEMS[k].candy?'Lvを 上げる':'回復')})).concat([{label:'戻る',back:true}]),2,Math.min(B.lastBag||0,ks.length-1));if(c===ks.length)return 'back';B.lastBag=c;const k=ks[c],it=ITEMS[k];
if(it.ball){if(B.tr){await bmsg('人の モンスターは 捕まえられない！',1100);return 'back';}if(B.boss){await bmsg(B.bossMsg?B.bossMsg[1]:'神さまに ボールは 投げられない！',1200);return 'back';}return await throwBall(k);}
const its=G.team.map(m=>({label:mName(m),sub:(it.cure&&m.st?STATUS_NM[m.st][0]+'　':'')+'HP '+Math.ceil(m.hp)+'/'+stat(m).hp,dis:!!canUseOn(k,m)})).concat([{label:'戻る',back:true}]);
if(its.every(x=>x.dis||x.back)){await bmsg('使える相手がいない。',900);return 'back';}
const t=await showMenu($('moves'),its,2,0);if(t===G.team.length)return 'back';const m=G.team[t],before=m.hp;await bmsg(it.n+'を 使った！',600);const msg=applyItem(k,m);if(!(m===B.p&&msg))sfx('heal');const after=m.hp;
if(m===B.p&&msg){m.hp=before;try{await itemAnim(k,B.pm);}catch(e){console.warn('item',e);}await camSafe();await hpTo(m,after);}
updB();await bmsg(msg||'しかし、効果がなかった……',1000);if(G.learnQ)for(const q of G.learnQ.splice(0))await learnMove(q.m,q.id,q.learned);return 'used';}
async function throwBall(k){k=k||'ball';G.bag[k]--;await bmsg('きみは '+ITEMS[k].n+'を 投げた！',500);
const s=stat(B.e),cr=(MON[B.e.id].cr||0.4)*(ITEMS[k].ball||1)*(ITEMS[k].mul?ITEMS[k].mul(B.e):1)*({slp:2,frz:2,par:1.5,psn:1.5,brn:1.5}[B.e.st]||1);const pr=Math.min(1,cr*(3*s.hp-2*B.e.hp)/(3*s.hp)*1.9+0.05);const ok=Math.random()<pr;const shakes=ok?3:Math.floor(Math.random()*3);
let ball=null;try{ball=await ballAnim(k,ok,shakes);}catch(e){console.warn('ball',e);}
if(ok){await bmsg('やった！ '+mName(B.e)+'を 捕まえた！',1600);
const caught=B.e;caught.lastMv=0;if(ITEMS[k].fr)caught.fr=Math.max(caught.fr==null?40:caught.fr,ITEMS[k].fr);if(caught.hpx){delete caught.hpx;caught.hp=Math.min(caught.hp,stat(caught).hp);}const isNew=!G.dex.caught[caught.id];dexCaught(caught.id);if(G.team.length<6){G.team.push(caught);await bmsg(mName(caught)+'は 手持ちに 加わった！',1200);}else{caught.hp=stat(caught).hp;caught.st=null;G.box.push(caught);await bmsg('手持ちが いっぱいなので、'+mName(caught)+'は ボックスに 送られた。',1400);}if(ball)battleScene.remove(ball);await menuShowCaught(caught,isNew);await camBack(0.3);return 'caught';}
sfx('run');await bmsg(['ああ！ 出てきてしまった！','うーん、もうちょっと！','おしい！ もう少しだったのに！'][shakes],1100);await camBack(0.3);return 'used';}
async function recall(m){flashMon(m,0xff4040,0.3);for(let i=0;i<10;i++)sp({tex:'glow',color:0xff6060,pos:m.position.clone().add(V(0,0.5,0)),vel:V(rnd(-1,1),rnd(0,2),rnd(-1,1)),life:0.35,s0:0.15,s1:0.02});await tween(0.3,k=>m.scale.setScalar(1-k));m.visible=false;}
async function switchMenu(forced){const its=G.team.map(m=>({label:mName(m),sub:'Lv'+m.lv+'　'+(m.hp<=0?'ひんし':'HP '+Math.ceil(m.hp)+'/'+stat(m).hp+(m===B.p?'　戦っている':'')),dis:m.hp<=0||m===B.p})).concat(forced?[]:[{label:'戻る',back:true}]);
if(!forced&&its.every(x=>x.dis||x.back)){await bmsg('交代できるモンスターがいない！',900);return 'back';}
const c=await showMenu($('moves'),its,2,its.findIndex(x=>!x.dis));if(!forced&&c===G.team.length)return 'back';const nm=G.team[c];
if(!forced){await bmsg(mName(B.p)+'、もどれ！',600);await recall(B.pm);}battleScene.remove(B.pm);B.p.tsh=null;B.p=nm;B.ps={};await bmsg('行けっ！ '+mName(nm)+'！',600);B.pm=await sendOut(nm,PPOS,Math.atan2(EPOS.x-PPOS.x,EPOS.z-PPOS.z)-0.25);updB();return 'ok';}
// 相手の技選び：実際のダメージ式と現在の状態を評価する。野生は判断にばらつきを残す。
function scoreEnemyMove(v,m,p,aS,dS){
  const a=stat(m),d=stat(p),hp=m.hp/a.hp,ph=p.hp/d.hp;
  const acc=v.sure||(!v.p&&(v.self||v.heal))?1:Math.min(1,(v.acc||100)/100*mult(aS.acc||0)/mult(dS.eva||0));
  const immune={brn:'fire',par:'elec',psn:'poison',frz:'ice'};
  const canStatus=v.status&&!p.st&&!(immune[v.status]&&hasType(p,immune[v.status]));
  const stageValue=(k,dv,self)=>{
    const cur=(self?aS:dS)[k]||0,change=Math.abs(Math.max(-6,Math.min(6,cur+dv))-cur);
    const useful=k==='spd'?(self?spdOf('e')<=spdOf('p'):spdOf('p')>=spdOf('e')):true;
    return change*(useful?12:4)*(Math.abs(cur)>=2?.45:1);
  };
  let s=0;
  if(v.p>0){
    const A=a.atk*mult(aS.atk||0)*(m.st==='brn'?.5:1),D=d.def*mult(dS.def||0);
    const power=v.p+(v.stackP||0)*(aS.stack||0);
    const hits=v.hits?(v.hits[0]+v.hits[1])/2:1;
    const dmg=Math.max(1,Math.floor(((2*m.lv/5+2)*power*A/D/50+2)*(hasType(m,v.t)?1.5:1)*effOf(v.t,p)*.925))*hits;
    s=65*Math.min(dmg,p.hp)/d.hp+(dmg>=p.hp?35:0);
    if(v.recharge&&dmg<p.hp)s*=.65;
    if(v.drain)s+=Math.min(a.hp-m.hp,dmg/2)/a.hp*35;
    if(v.pri&&(spdOf('e')<spdOf('p')))s+=dmg>=p.hp?18:4;
    if(canStatus)s+=14*(v.chance??1);
    if(v.conf&&!dS.conf)s+=8*v.conf;
    if(v.trap&&!dS.trap)s+=7;
    if(v.hitStat)s+=stageValue(v.hitStat.stat,v.hitStat.st,false)*(v.hitStat.chance??1)*.5;
    if(v.selfHit)s-=stageValue(v.selfHit.stat,v.selfHit.st,true)*.6;
  }else{
    if(v.heal&&hp<.85)s+=Math.min(1-hp,v.heal)*100*(hp<.35?1.45:hp<.6?1:.45);
    if(v.selfSleep)s*=.7;
    if(v.cure&&m.st)s+=20;
    if(canStatus)s+=(v.status==='slp'?29:v.status==='brn'?24:19)*Math.max(.25,ph);
    if(v.conf&&!dS.conf)s+=20*ph;
    if(v.seed&&!dS.seed)s+=24*ph;
    if(v.stat)s+=stageValue(v.stat,v.st,!!v.self)*ph;
    if(v.stats)for(const [k,dv] of v.stats)s+=stageValue(k,dv,v.self!==false)*ph;
    if(hp<.3&&!v.heal)s*=.45;
  }
  if(m.st==='frz'&&v.t==='fire')s+=22;
  return Math.max(0,s)*acc;
}
function pick(m){
  const ids=m.moves.filter(k=>MV[k]);if(!ids.length)return m.moves[0];
  const p=B.p,aS=B.es||{},dS=B.ps||{},rank=ids.map(k=>({k,s:scoreEnemyMove(MV[k],m,p,aS,dS)})).sort((a,b)=>b.s-a.s);
  // 野生は約35%で有効な技の中からランダム、トレーナーは上位の技を優先。
  const viable=rank.filter(x=>x.s>0);
  if(!viable.length)return rank[0].k;
  if(Math.random()<(B.tr?.12:.35)){
    const pool=B.tr?viable.filter(x=>x.s>=rank[0].s*.65):viable;
    return pool[Math.floor(Math.random()*pool.length)].k;
  }
  return rank[0].k;
}
// トレーナーの次のモンスター（いなければ false）
async function trainerNext(){const tr=B.tr;const last=tr.i+1>=tr.team.length;await faint(B.em);await bmsg(tr.who+'の '+mName(B.e)+'は 倒れた！',1100);sfx('win');await gainExp(last);if(last)return false;
tr.i++;battleScene.remove(B.em);const nx=tr.team[tr.i];B.e=nx;B.es={};nx.knw=!!G.dex.seen[nx.id];dexSeen(nx.id);await loadModel(nx.mdl||nx.id);await bmsg(tr.who+'は '+mName(nx)+'を 繰り出した！',1000);B.em=await sendOut(nx,EPOS,Math.atan2(B.camBase.x-EPOS.x,B.camBase.z-EPOS.z));updB();return true;}
async function learnMove(p,id,learned=false){
  if(!MV[id]||(!learned&&p.moves.includes(id)))return;
  const nm=mName(p),name=MV[id].n,info=$('learnInfo');
  info.innerHTML=learnMoveInfo(id);
  info.hidden=false;
  $('bui').classList.add('learning');
  try{
    if(learned||p.moves.length<4){
      if(!learned)p.moves.push(id);
      sfx('lvl');
      await bmsg(nm+'は 新しく '+name+'を 覚えた！',2200);
      return;
    }
    await bmsg(nm+'は '+name+'を 覚えたい……',1300);
    let c,old;
    while(true){
      $('bmT').textContent='どの技を 忘れさせる？';
      const opts=p.moves.map(k=>({label:MV[k].n,sub:mvSub(MV[k]),info:mvInfoH(k)}));
      c=await showMenu($('moves'),opts.concat([{label:'覚えない',back:true}]),2,0);
      if(c>=p.moves.length){await bmsg(nm+'は '+name+'を 覚えずに 終わった。',1300);return;}
      old=p.moves[c];
      $('bmT').textContent='「'+MV[old].n+'」を 忘れますか？';
      const yes=await showMenu($('moves'),[{label:'キャンセル',back:true},{label:'忘れる'}],2,0);
      if(yes===1)break;
    }
    p.moves[c]=id;
    p.lastMv=0;
    await bmsg('1、2の…… ポカン！',900);
    await bmsg(nm+'は '+MV[old].n+'を 忘れて、'+name+'を 覚えた！',1700);
  }finally{
    info.hidden=true;
    $('bui').classList.remove('learning');
  }
}
async function evolveMon(p){const M0=MON[p.id];if(!M0.evo||p.lv<M0.evo.lv||!MON[M0.evo.to])return;const to=M0.evo.to,oldN=M0.n;
await bmsg('おや！？ '+oldN+'の 様子が……！',1600);const bg0=bgmName;bgm('');
const ok=await evoAnim(p,to);
if(!ok){await bmsg('あれ……？ '+oldN+'の 変化が 止まった！',1500);bgm(bg0);return;}
const before=stat(p);p.id=to;dexCaught(to);const after=stat(p);p.hp=Math.min(after.hp,p.hp+after.hp-before.hp);updB();
await bmsg('おめでとう！ '+oldN+'は '+MON[to].n+'に 進化した！',2000);await camBack(0.4);bgm(bg0);
for(const [l,id] of MON[to].ls)if(l===p.lv)await learnMove(p,id);}
// 経験値：戦ったモンスター（先頭）は今まで通り。ほかの手持ち（元気で、戦っていない仲間）は基本経験値の3分の1（前作と同じ）
// トレーナー戦は さらに1.5倍（前作どおり。仲間の分にもかかる）
const EXP_RATE=1.5,EXP_SHARE=1/3,EXP_TRAINER=1.5;
async function gainExp(evo){const p=B.p,e=B.e;const g0=MON[e.id].x*e.lv/7*EXP_RATE*(B.tr?EXP_TRAINER:1)*(G.bag.hzCrown?1.5:1);const g=Math.max(1,Math.floor(g0*(p.ot?1.5:1)));p.fr=Math.min(255,(p.fr==null?40:p.fr)+1);await bmsg(mName(p)+'は '+(p.ot?'多めに ':'')+g+' の経験値をもらった！',1100);const target=p.exp+g;
while(p.exp<target&&p.lv<100){const hi=(p.lv+1)**3,step=Math.min(target,hi);const from=p.exp;await tween(0.5,k=>{p.exp=from+(step-from)*k;updB();});p.exp=step;
if(p.exp>=hi){const before=stat(p);p.lv++;p.fr=Math.min(255,(p.fr==null?40:p.fr)+2);const after=stat(p);p.hp+=after.hp-before.hp;sfx('lvl');updB();await showLevelUp(p,before,after);
for(const [l,id] of MON[p.id].ls)if(l===p.lv)await learnMove(p,id);}}
await shareExp(g0);if(evo!==false)await evolveMon(p);}
async function shareExp(g0){const os=G.team.filter(o=>o!==B.p&&o.hp>0&&o.lv<100);if(!os.length)return;const amt=o=>Math.max(1,Math.floor(g0*EXP_SHARE*(o.ot?1.5:1)));
await bmsg('手持ちの 仲間も '+amt(os[0])+' の 経験値を もらった！',1000);
for(const o of os){o.exp+=amt(o);while(o.lv<100&&o.exp>=(o.lv+1)**3){const b=stat(o);o.lv++;const a=stat(o);o.hp+=a.hp-b.hp;o.fr=Math.min(255,(o.fr==null?40:o.fr)+1);sfx('lvl');await showLevelUp(o,b,a);
for(const [l,id] of MON[o.id].ls)if(l===o.lv)await learnMove(o,id);const M0=MON[o.id];if(M0.evo&&o.lv>=M0.evo.lv)o._evoP=1;}}}
// 仲間の進化：勝負のあと、その仲間を場に出して進化させる
async function benchEvolve(){if(!B.pm)return;for(const o of G.team){if(o===B.p||!o._evoP)continue;delete o._evoP;const M0=MON[o.id];if(o.hp<=0||!M0.evo||o.lv<M0.evo.lv||!MON[M0.evo.to])continue;
const keep=B.p,km=B.pm,pos=km.position.clone(),ry=km.rotation.y;km.visible=false;B.pm=await sendOutSilent(o,pos,ry);B.p=o;updB();await evolveMon(o);battleScene.remove(B.pm);B.pm=km;km.visible=true;B.p=keep;updB();}}
