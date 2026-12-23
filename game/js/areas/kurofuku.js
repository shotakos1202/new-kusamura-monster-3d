// areas/kurofuku：黒服の集団の イベント（村の襲撃・ユノハマ・ひびきの どうくつ・7ばんどうろ）と ブラックタワー
// 各エリアの buildXxx の 最後から kfXxx(mp) を 呼ぶ。場面は「まだ 終わって いなければ、その場所に 入ると 始まる」作り（kfZone）なので、負けても 中断しても やり直せる
/* ---------- 道具 ---------- */
function kfZone(mp,r,cond,go){if(!mp.kz){mp.kz=[];const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);kfTick(mp);};}mp.kz.push({r,cond,go});}
function kfTick(mp){if(mp!==G.map||G.mode!=='field'||dlg.open||!G.party)return;const p=player.grp.position;for(const z of mp.kz||[])if(inR(z.r,p.x,p.z)&&z.cond()){kfHold();z.go();break;}}
function kfHold(){G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;player.st.v=[0,0];}
function kfEnd(){setFace(player,'normal');G.noFol=false;if(G.map&&G.map.cam0)G.map.camOff=G.map.cam0;G.camAt=null;G.camZoom=1;kfDark(G.map&&G.map.dim||0);G.mode='field';}
function kfDark(k){const e=$('kfDark');if(e)e.style.opacity=k;}
function kfFlash(){const e=$('flash');if(!e)return;e.style.transition='none';e.style.opacity=0.8;setTimeout(()=>{e.style.transition='opacity .6s';e.style.opacity=0;setTimeout(()=>{e.style.transition='';},650);},70);}
function kfCam(x,z,zoom,y){if(G.map&&G.map.cam0)G.map.camOff=G.map.cam0;G.camAt=[x,y||0.75,z];G.camZoom=(zoom||0.8)*0.78;}/* 表情が 見えるように 寄る */
// 人を 立たせる。ry の 向きを 保つ（c.kfRy を 変えると 向きが 変わる）
function kfCast(mp,model,x,z,ry){const c=addNPC(mp,model==='tatsuya'?kfTatsuya():model==='elder'?{model:'elder',style:'bald',beard:true,top:0x6a5a8a,topD:0x4a3a6a,dress:true,pants:0xffd2a8,boot:0x5a3a1e,scale:0.95}:TRAINERS.yg_hibana&&model==='hibana'?TRAINERS.yg_hibana.look:model==='shirasato'?TRAINERS.og_shirasato.look:kfLook(model),x,z,ry,null,(c,dt)=>turnTo(c,c.kfRy,dt,6));c.kfRy=ry||0;return c;}
function kfGone(mp,c){c.grp.visible=false;mp.npcs=mp.npcs.filter(n=>n!==c);}
async function kfRun(mp,c,pts,spd){c.talking=false;for(const [x,z] of pts)await walkTo(c,x,z,spd||5.5);kfGone(mp,c);}
function kfFaceTo(a,b){a.kfRy=faceAngle(a,b.grp?b.grp.position:b);a.st.faceT=a.kfRy;}
// 表情つきの セリフ
async function kfSay(c,face,lines,name){if(c)setFace(c,face);dlg.who=c||null;await say(lines,name);dlg.who=null;}
async function kfAlert(c){const ex=exclaim(c);sfx('enc');await wait(650);c.grp.remove(ex);}
// トレーナー戦。もう 勝って いれば（途中で 中断した とき）そのまま 続きへ
async function kfBattle(c,id){if(trainerDone(id))return true;const T=TRAINERS[id],o=Object.assign({},c.trainer);c.trainer=Object.assign({id},T);delete c.trainer.onWin;const r=await trainerBattle(c);c.trainer=o.id?o:null;if(r!=='win')return false;kfHold();return true;}
function kfBox(mp,x,z,s,ry,rz){const b=pkPut(mp.g,'kfbox',K=>{K.push(0,0,0,0,0,0,1.38);PROP.crate.f(K);K.pop();},x,rz?0.35:0,z);b.scale.setScalar(s||1);b.rotation.set(0,ry||0,rz||0);mp.circles.push([x,z,0.55*(s||1)]);}
function kfSmoke(mp,x,z){mk(CY(0.9,1.1,0.03,12),M(0x2a2420),x,0.03,z,mp.g,false);mp.smk=mp.smk||[];for(let i=0;i<5;i++){const m=mk(SP(0.42,8,6),M(0x4a464a,{transparent:true,opacity:0.5,flatShading:false}),x,0.5,z,mp.g,false);mp.smk.push({m,x,z,p:i/5});}
  if(!mp.smkOn){mp.smkOn=1;const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);mp.smk.forEach(q=>{const k=(t*0.22+q.p)%1;q.m.position.set(q.x+Math.sin(t+q.p*9)*0.2+k*0.7,0.3+k*3.4,q.z);q.m.scale.setScalar(0.5+k*1.8);q.m.material.opacity=0.5*(1-k);});};}}
/* 紋章：黒い 盾の 中に、赤い 三つの 刃と 金の 笛（人物モデルの 紋章と 同じ 形） */
function kfEmblem2D(g,cx,cy,s){const P=(L,c)=>{g.fillStyle=c;g.beginPath();L.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](cx+x*s,cy-y*s));g.closePath();g.fill();};
  P([[0,1.12],[0.86,0.42],[0.62,-0.56],[0,-1.18],[-0.62,-0.56],[-0.86,0.42]],'#c8ccd6');P([[0,0.98],[0.74,0.37],[0.53,-0.49],[0,-1.02],[-0.53,-0.49],[-0.74,0.37]],'#121016');
  const bl=(a,K,dx)=>{const c=Math.cos(a),n=Math.sin(a),q=K.map(([x,y])=>[x*c-y*n+dx,x*n+y*c-0.08]);P(q,'#d8243c');P([q[0],q[2],q[3]],'#a01428');};
  bl(0.84,[[0,0.72],[0.17,0.26],[0,-0.2],[-0.17,0.26]],-0.10);bl(-0.84,[[0,0.72],[0.17,0.26],[0,-0.2],[-0.17,0.26]],0.10);bl(0,[[0,0.92],[0.19,0.30],[0,-0.22],[-0.19,0.30]],0);
  P([[0.07,-0.22],[0.055,-0.88],[-0.055,-0.88],[-0.07,-0.22]],'#e0b850');g.fillStyle='#4a3208';[-0.4,-0.55,-0.7].forEach(y=>{g.beginPath();g.arc(cx,cy-y*s,0.026*s,0,6.3);g.fill();});}
const kfFlagT=()=>tex(128,320,(g,w,h)=>{g.fillStyle='#8a1428';g.fillRect(0,0,w,h);g.fillStyle='#17141c';g.fillRect(9,0,w-18,h);g.fillStyle='#d8b050';g.fillRect(13,0,2,h);g.fillRect(w-15,0,2,h);kfEmblem2D(g,w/2,118,46);
  g.fillStyle='#d8b050';g.fillRect(34,200,w-68,3);g.fillStyle='#8a1428';for(let i=0;i<3;i++){g.beginPath();g.moveTo(w/2,216+i*24);g.lineTo(w/2+18,228+i*24);g.lineTo(w/2,240+i*24);g.lineTo(w/2-18,228+i*24);g.fill();}});
const kfPlateT=()=>tex(256,256,(g,w,h)=>{g.fillStyle='#17141c';g.fillRect(0,0,w,h);kfEmblem2D(g,w/2,h/2+4,96);});
function kfFlagM(){return M(0xffffff,{map:kfFlagT(),flatShading:false,side:THREE.DoubleSide,emissive:0x2a0a10,emissiveIntensity:0.35});}
// 下が とがった 旗（w×h）。上の ふちが y
function kfFlag(par,x,y,z,w,h,mat,ry){const g=new THREE.Group(),geo=new THREE.PlaneGeometry(w,h,4,5),p=geo.attributes.position;if(p&&p.count)for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i);if(Y<-h/2+0.01)p.setY(i,Y+Math.abs(X)/w*h*0.22);p.setZ(i,Math.sin((X/w+0.5)*6.3)*w*0.03);}if(geo.computeVertexNormals)geo.computeVertexNormals();
  mk(geo,mat,0,-h/2,0,g);const r=mk(CY(0.05,0.05,w+0.3,6),M(0xd8b050,{metalness:0.5,roughness:0.4}),0,0.02,0,g);r.rotation.z=Math.PI/2;g.position.set(x,y,z);g.rotation.y=ry||0;par.add(g);return g;}
function kfPole(mp,x,z,mat,h){h=h||4.4;const g=new THREE.Group();pkPut(g,'kfpole'+h,K=>{const m={k:'metal',c:0x26262e,j:0.05};K.box(0.70,0.12,0.70,0,0.06,0,{k:'stone',c:0x4a4a54,b:0.03});K.lathe([[0.30,0.12],[0.26,0.24],[0.13,0.32],[0.10,0.50]],8,0,0,0,m);K.lathe([[0.075,0.4],[0.055,h]],8,0,0,0,m);[0.9,h*0.5].forEach(y=>K.lathe([[0.07,-0.05],[0.105,0],[0.07,0.05]],8,0,y,0,{k:'gold',c:0xc89a48}));K.lathe([[0.05,h],[0.12,h+0.05],[0.05,h+0.10],[0.10,h+0.18],[0,h+0.42]],6,0,0,0,{k:'gold',c:0xc89a48});},0,0,0);const f=kfFlag(g,0,h-0.2,0.1,1.2,2.8,mat);g.position.set(x,0,z);mp.g.add(g);mp.circles.push([x,z,0.4]);(mp.kfFlags=mp.kfFlags||[]).push(f);return g;}
function kfBrazier(mp,x,z,par){const g=new THREE.Group();pkPut(g,'kfbraz',K=>{const m={k:'metal',c:0x2a2a32,j:0.05};for(let i=0;i<3;i++){const a=i/3*6.283+0.5;K.bar([Math.cos(a)*0.36,0,Math.sin(a)*0.36],[Math.cos(a)*0.10,0.62,Math.sin(a)*0.10],0.035,5,m);K.bar([Math.cos(a)*0.10,0.62,Math.sin(a)*0.10],[Math.cos(a)*0.34,1.12,Math.sin(a)*0.34],0.030,5,m);K.ball(0.055,Math.cos(a)*0.36,0.04,Math.sin(a)*0.36,m);}K.lathe([[0.09,0.57],[0.14,0.62],[0.09,0.67]],8,0,0,0,{k:'gold',c:0xc89a48});K.lathe([[0.12,0.96],[0.32,1.04],[0.44,1.22],[0.47,1.24],[0.43,1.25],[0.34,1.14]],10,0,0,0,Object.assign({in:[4]},m));K.lathe([[0.36,0],[0.36,0.01]],10,0,1.15,0,{k:'glow',c:0x8a1408,b:0});for(let i=0;i<9;i++)K.rock(K.r(0.07,0.12),K.r(0.06,0.10),K.r(0.07,0.11),K.r(-0.24,0.24),1.18,K.r(-0.24,0.24),{c:i%3?0x2a2422:0x8a2a1a});},0,0,0);const f=spFlame(g,0,1.48,0,1,0xff3a28,0xffc0a0);f.scale.y=1.6;g.position.set(x,0,z);(par||mp.g).add(g);mp.circles.push([x,z,0.45]);(mp.kfFire=mp.kfFire||[]).push(f);}
function kfLive(mp){const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);(mp.kfFlags||[]).forEach((f,i)=>{f.rotation.x=Math.sin(t*1.5+i)*0.06;});(mp.kfFire||[]).forEach((f,i)=>{f.scale.y=1.6+Math.sin(t*9+i*2)*0.25;f.rotation.y=t*2;});};}
/* 邪神ミネゾーウ（大きな 黒い 鳥）。乗り手は rider(名前) で 背中に 立つ */
async function kfMinezou(mp,s){await loadModel('minezouJ');const g=new THREE.Group();let m;if(GLB.minezouJ)m=makeMon('minezouJ');else{m=new THREE.Group();m.userData={id:'minezouJ',P:{}};mk(SP(0.6,8,6),M(0x1a1024),0,0.8,0,m);}m.scale.setScalar(s||3.2);g.add(m);mp.g.add(g);if(GLB.minezouJ)(mp.mons=mp.mons||[]).push(m);
  const q=[];g.userData.rider=(model)=>{const c=makePerson(model==='elder'?{model:'elder',style:'bald',beard:true,top:0x6a5a8a}:kfLook(model));const i=q.length,k=s||3.2;c.grp.position.set((i%2?0.20:-0.16)*k,(0.80+(i?0.02:0))*k,(-0.20-0.05*i)*k);g.add(c.grp);q.push(c);return c;};g.userData.clear=()=>{q.forEach(c=>g.remove(c.grp));q.length=0;};
  g.userData.fly=async(a,b,sec,e)=>{await tween(sec,k=>{const t=e==='in'?k*k:e==='out'?1-(1-k)*(1-k):k;g.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);g.rotation.z=Math.sin(k*9)*0.06;});g.rotation.z=0;};return g;}
function kfHeal(){G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});sfx('healAll');updHud();}

/* ---------- 5ばんどうろ：村の 人が 追いかけてくる → とよっちょむらへ ---------- */
// 5ばんどうろを 先に 通りすぎた セーブでも 話が 始まるように、ユノハマ・7ばんどうろ・オオアミにも 置く
function kfMessenger(mp,r){const F=G.flags;if(F.villageAttack)return;kfZone(mp,r,()=>!G.flags.villageAttack,()=>kfRaidCall(mp));}
async function kfRaidCall(mp){const F=G.flags,p=player.grp.position,N='村の 人',from={map:G.mapName,x:p.x,z:p.z};
  const v=addNPC(mp,{style:'short',hair:0x3a2a1a,top:0x5aa84a,topD:0x3a8a3a,cap:0x3a6ad0,pants:0x5a4a3a},p.x+0.4,p.z+7,Math.PI,null,null);
  if(!F.raidSeen){await say(['おーい！ 待ってくれー！'],'？？？');lookAt(player,v);await walkTo(v,p.x+0.2,p.z+1.5,5);v.talking=true;setFace(player,'surprise');
    await say(['はあ、はあ……。やっと 追いついた！','大変なんだ！ 黒い 服の 連中が 村に 押しかけてきて……','長老さまが、連れていかれそうなんだ！'],N);
    await say(['（おじいちゃんが……！？）']);setFace(player,'angry');await say(['村も めちゃくちゃに されて しまって……','頼む！ いっしょに 村へ 来てくれ！'],N);}
  else{lookAt(player,v);await walkTo(v,p.x+0.2,p.z+1.5,5);v.talking=true;await say(['まだ 連中は 村に いる！','頼む、もう一度 いっしょに 来てくれ！'],N);}
  F.raidOn=1;F.raidFrom=from;setFace(player,'normal');await goMap('village','title');}

/* ---------- とよっちょむら：襲撃（キヨシ戦） ---------- */
function kfVillage(mp){const F=G.flags;if(F.raidOn&&!F.villageAttack){kfRaidMap(mp);return;}
  if(F.villageAttack){/* 襲撃の あと：みんなで 片づけ中 */kfBox(mp,-12.6,5.2,1,0.4);kfBox(mp,-13.4,6,0.8,1.1);if(!F.towerDone){addNPC(mp,{style:'short',hair:0x6a4a2a,top:0xd08a4a,topD:0xb06a2a,pants:0x4a4a5a,band:true},-12,6.8,Math.PI/2,['こわされた 柵は、もう 直したぞ！','長老さまが 帰ってきたとき、びっくり させて やるんだ。']);
    addNPC(mp,{style:'bun',hair:0xdddddd,top:0x8a6ab0,topD:0x6a4a90,dress:true,pants:0xffd2a8},4.6,3.9,Math.PI*0.6,['長老さまの 家、しんと しちゃって……','あの 人の 小言が、こんなに 恋しく なるなんてねえ。']);}}}
function kfElderHouse(mp){const F=G.flags;if(!F.villageAttack||!mp.elder||F.ending)return;kfGone(mp,mp.elder);
  addNPC(mp,{style:'bun',hair:0x8a4a2a,top:0x5a8ad0,topD:0x3a6ab0,dress:true,apron:0xffffff,pants:0xffd2a8},2.6,1.2,-Math.PI/2,['長老さまが いつ 帰ってきても いいように、おそうじ してるの。','……どうか、長老さまを 助けて あげてね。']);
  mp.inter.push({x:0,z:-0.4,fz:-1.6,r:1.2,act:()=>say(['机の 上が 荒らされて いる……','引き出しの おくに、細長い 箱が ある。','……中は からっぽだ。笛でも 入って いたような、細長い くぼみだけが 残っている。'])});}
function kfRaidMap(mp){const F=G.flags;mp.npcs.slice().forEach(c=>kfGone(mp,c));mp.song='shadow';mp.dim=0.24;kfDark(0.24);mp.sky=0xc08a78;mp.fog=[0xc08a78,24,54];mp.light=[0.5,0.95];mp.noBirds=true;
  mp.triggers=[];mp.blocks.push([-3,3,-14.6,-13.2]);mp.inter=[];
  [[-3.4,6.2,1,0.4],[-4.2,5.2,0.8,1.2,1.57],[2.6,9.6,1,0.2,1.57],[10.6,3.0,0.9,0.7],[-13,12.8,1,0.3,1.57],[3.4,-8,1,0.5,1.57]].forEach(a=>kfBox(mp,...a));[[-11,4.6],[12.4,2.2],[-5.2,13.2],[9.6,-6]].forEach(([x,z])=>kfSmoke(mp,x,z));
  for(let i=0;i<14;i++){const b=mk(BX(rnd(0.5,1.1),0.08,0.14),M(0xa07650),rnd(-12,12),0.05,rnd(3,14),mp.g,false);b.rotation.y=rnd(0,3);}
  const fm=kfFlagM();kfPole(mp,-2.2,-6,fm,4.0);kfPole(mp,2.2,-6,fm,4.0);kfLive(mp);
  const N='黒服の 男',N2='黒服の 女';
  const ki=kfCast(mp,'kiyoshi',4.4,4.6,-Math.PI/2),el=kfCast(mp,'elder',6.6,3.8,-Math.PI/2),a=kfCast(mp,'kuro_m',7.8,3.4,-Math.PI/2),b=kfCast(mp,'kuro_f',6.0,5.4,-Math.PI/2),kd=kfCast(mp,'kodama',-2.0,7.2,Math.PI*0.8),os=kfCast(mp,'osugi',-5.8,4.6,Math.PI*0.4),g3=kfCast(mp,'kuro_m',0,-12.6,0);
  setFace(el,'angry');[kd,os,ki].forEach(c=>setFace(c,'normal'));mp.raid={ki,el,a,b,kd,os,g3};
  a.lines=['……じいさん、おとなしく しろ。'];b.lines=['森の 神の モンスターは、まよいの もりに いるのね……'];g3.lines=['村からは だれも 出さねえ！'];
  kd.onTalk=async()=>{await kfSay(kd,'sad',['おれさまは コダマ！ 今 いそがしいんだよ！','……って、この 箱、いもしか 入って ねえぞ！','まって？ これ、おれ悪い？'],'下っ端の コダマ');};
  os.onTalk=async()=>{await kfSay(os,'angry',['神の モンスターって やつは どこだ！ ツボの 中か！？','くそっ、こんな 下っ端の 仕事、元 幹部の オレが なんで……！','カチカチカチ……'],'下っ端の オオスギ');setFace(os,'normal');};
  el.onTalk=async()=>kfRaid(mp);ki.onTalk=async()=>kfRaid(mp);
  mp.onEnter=async()=>{if(F.raidSeen)return;kfHold();await wait(300);setFace(player,'surprise');await say(['とよっちょむらは、めちゃくちゃに 荒らされて いた……']);kfCam(5.4,4.4,0.72);await wait(900);a.talking=b.talking=false;
    await say(['森の 神の モンスターは どこに いる！'],N);await say(['この じいさん、ちっとも 口を 割らないわ。'],N2);await kfSay(el,'angry',['……おまえたちに 話す ことなど、何も ない。'],'長老');
    await kfSay(ki,'normal',['かまわん。アジトで ゆっくり 聞けば いい。','すべては……あの方の ために。'],'なぞの 男');await kfSay(el,'sad',['……「あの方」、か。','……そうか。やはり、おまえたちの 後ろに いるのは……'],'長老');F.raidSeen=1;await say(['（おじいちゃんを 助けなきゃ！）']);setFace(el,'angry');kfEnd();};
  kfZone(mp,[1.0,8.6,2.2,7.4],()=>G.flags.raidOn&&!G.flags.villageAttack,()=>kfRaid(mp));}
async function kfRaid(mp){const F=G.flags,{ki,el,a,b,kd,os,g3}=mp.raid,N='なぞの 男';if(F.villageAttack)return;kfHold();F.raidSeen=1;
  if(!trainerDone('kf_kiyoshi1')){kfFaceTo(ki,player);kfFaceTo(el,player);lookAt(player,ki);await kfAlert(ki);kfCam((player.grp.position.x+ki.grp.position.x)/2,4.6,0.66);
    await kfSay(ki,'normal',['……ん？ なんだ、おまえは。'],N);await kfSay(el,'surprise',['お、おまえ……！ なぜ 来た！','逃げるんじゃ！ こやつは、おまえの かなう 相手では……！'],'長老');
    await kfSay(ki,'angry',['ほう……。じじいの 孫か。','おれは 人の 心が 読める。……おまえ、森の 神に 会ったな？'],N);setFace(player,'angry');}
  const r=await kfBattle(ki,'kf_kiyoshi1');if(!r){delete F.raidOn;return;}
  ki.talking=false;kfFaceTo(ki,player);kfCam(4.6,4.6,0.7);await kfSay(ki,'smile',['……おもしろい。','子どもの くせに、いい 目を している。'],N);
  await kfSay(ki,'normal',['おれの 名は キヨシ。おぼえて おけ。'],N);await kfSay(ki,'normal',['ひきあげるぞ。じじいを 連れていけ！'],'キヨシ');
  await kfSay(el,'sad',['わしの ことは 心配するな！','……すまん。おまえには、話しておくべき ことが あった……'],'長老');setFace(player,'sad');
  const run=(c,d,s)=>wait(d).then(()=>kfRun(mp,c,[[0.4,1.2],[0.2,-11.4],[0.2,-14.6]],s));G.camAt=[1.6,0.6,-1];G.camZoom=1;mp.blocks=[];
  await Promise.all([run(a,0,5),run(el,250,4.8),run(b,500,5),run(ki,900,4.6),(async()=>{await wait(700);await Promise.all([kfRun(mp,os,[[-0.6,2.4],[-0.6,-14.6]],5.6),kfRun(mp,kd,[[-0.2,4],[0,-14.6]],4.8)]);})(),wait(1600).then(()=>kfRun(mp,g3,[[0,-14.6]],5))]);
  await wait(300);F.villageAttack=1;delete F.raidOn;
  await fade(1);await goMap('village','title',true);kfHold();await fade(0);await say(['黒服の 集団は 去っていった……','でも、おじいちゃんの 姿は どこにも ない。']);
  const mom=addNPC(G.map,{style:'bun',hair:0x6b3e22,top:0xe86a8a,topD:0xc85070,dress:true,apron:0xffffff,pants:0xffd2a8,boot:0x8a5a32},-6.6,3,Math.PI/2,null,null);mom.talking=true;await say(['……！ けがは ない！？'],'ママ');await walkTo(mom,-1.3,5.0,4.6);lookAt(player,mom);
  await say(['よかった……本当に よかった……','村の みんなも、ちょっと すりむいた くらいで 済んだわ。','あら……？ 足もとに 何か 落ちてる。'],'ママ');F.oldMap=1;sfx('get');await say(['なぞの 地図を 拾った！','ひとつの 町に しるしが ついている……','「アジト：オオアミシティ」と 書いてある！','……わなかも しれない。でも、行くしか ない！']);setFace(player,'angry');
  await say(['……止めても、行くのよね。','その 顔、お父さんに そっくり。','でも、約束して。必ず 帰ってくるのよ。'],'ママ');F.momRaid=1;await fade(1);kfHeal();await wait(500);
  const o=F.raidFrom||{map:'route5',x:-6,z:-78};delete F.raidFrom;await goMap(BUILD[o.map]?o.map:'route5',null,true);player.grp.position.set(o.x,0,o.z);camT.copy(player.grp.position);kfHold();await fade(0);await say(['ママに モンスターを 休ませて もらって、元の 道へ もどった。','（オオアミシティ……。まずは 船で ユノハマシティへ 渡ろう！）'].slice(0,G.visited['ユノハマシティ']?1:2));if(G.visited['ユノハマシティ'])await say(['（目指すは、オオアミシティの アジトだ！）']);kfEnd();}

/* ---------- ユノハマシティ：コダマ戦／ミネゾーウ出現・ヒバナの昔話／タツヤ戦2 ---------- */
// 北の 山道が 通れるか（昔話の 場面で ヒバナが 岩を ふきとばす。先に 通った セーブは そのまま 通れる）
function kfNorthOpen(){const F=G.flags;return !!(F.badges&&F.badges.yunohama&&(F.minezouSeen||(G.visited&&G.visited['6ばんどうろ'])));}
function kfYunohama(mp){const F=G.flags;kfMessenger(mp,[-39,39,-17,-5]);
  if(F.villageAttack&&!trainerDone('yh_kodama')){const kd=kfCast(mp,'kodama',-1.2,-37.4,0),os=kfCast(mp,'osugi',1.4,-38,-0.4);mp.kd=kd;kfZone(mp,[-11,11,-41.5,-32],()=>!trainerDone('yh_kodama'),()=>kfYunoKodama(mp,kd,os));kd.onTalk=()=>kfYunoKodama(mp,kd,os);os.onTalk=()=>kfYunoKodama(mp,kd,os);}
  if(F.badges&&F.badges.yunohama&&F.villageAttack){
    if(!F.minezouSeen)kfZone(mp,[-39,39,-78,-5],()=>!G.flags.minezouSeen,()=>kfYunoMinezou(mp));
    else if(!trainerDone('yh_tatsuya')){const t=kfCast(mp,'tatsuya',-1.8,-72,0);t.onTalk=()=>kfYunoTatsuya(mp,t);kfZone(mp,[-5,5,-74.5,-69],()=>!trainerDone('yh_tatsuya'),()=>kfYunoTatsuya(mp,t));}}}
async function kfYunoKodama(mp,kd,os){const K='下っ端の コダマ',O='下っ端の オオスギ';kfHold();if(!trainerDone('yh_kodama')){const p=player.grp.position;kfCam(0,-37,0.72);
    await kfSay(os,'angry',['だから！ 黒い 鳥の ことは 聞きこむなって 言われただろ！'],O);await kfSay(kd,'surprise',['えっ、まって？ もう 5人に 聞いちゃったけど、おれ悪い？'],K);kfFaceTo(kd,player);kfFaceTo(os,player);await kfAlert(kd);
    await walkPlayer(Math.max(-2.4,Math.min(2.4,p.x)),-35.2,0.8);lookAt(player,kd);await kfSay(kd,'surprise',['げっ！ おまえ、あの 村の……！'],K);await kfSay(os,'angry',['チッ、オレは モリタに 知らせてくる！ ここは まかせたぞ！'],O);setFace(player,'angry');kfRun(mp,os,[[3,-42.6],[9,-43.2],[24,-43]],6);await wait(700);
    await kfSay(kd,'surprise',['ええっ！？ おれ ひとり！？'],K);await kfSay(kd,'angry',['ま、まあ いいか！ ガキ ひとり くらい！'],K);}
  if(!await kfBattle(kd,'yh_kodama'))return;kfGone(mp,os);
  await kfSay(kd,'sad',['ま、まけた……。負けたなんて 知られたら、キヨシさまに……','まって？ おれ悪い？ 悪いの、置いてった オオスギじゃね！？'],K);await kfSay(kd,'angry',['お、おぼえてろよ～！'],K);await kfRun(mp,kd,[[3,-42.6],[9,-43.2],[24,-43]],6.4);await say(['コダマは あわてて 逃げていった……']);kfEnd();}
async function kfYunoMinezou(mp){const F=G.flags,H='ヒバナ',p=player.grp.position,back=!!(G.visited&&G.visited['6ばんどうろ']);kfHold();await wait(300);G.shakeT=1.6;sfx('bump');setFace(player,'surprise');await say(['……！？','急に あたりが 暗く なった……！']);if(p.z<-20&&!blockedPt(mp,p.x,p.z+4,0.5))await walkPlayer(p.x,p.z+4,1);player.st.faceT=Math.PI;
  kfDark(0.55);bgm('legend');const mz=await kfMinezou(mp,3.4);mz.userData.rider('kiyoshi');const x=p.x,z=p.z;const off0=mp.camOff;mp.camOff=[0,2.2,13];camT.set(x,3.4,z-1);G.camAt=[x,3.4,z-1];G.camZoom=1.05;mz.rotation.y=-Math.PI/2;const sh=mk(CY(3,3,0.02,20),M(0x000000,{transparent:true,opacity:0.35}),x,0.1,z,mp.g,false);
  kfFlash();const f=mz.userData.fly([x+20,4.4,z-4.4],[x-22,3.2,z-3.6],4.6);const s=tween(4.6,k=>sh.position.set(x+22-46*k,0.1,z-8));await wait(1400);kfFlash();G.shakeT=1.2;await Promise.all([f,s]);mp.g.remove(mz);mp.g.remove(sh);mp.mons=(mp.mons||[]).filter(m=>m.parent!==mz);kfFlash();mp.camOff=off0;camT.copy(player.grp.position);G.camAt=null;G.camZoom=0.8;kfDark(0.25);
  await say(['空高くを、黒い 鳥の ような モンスターが 飛んでいった……','背中に、人が 乗っていた ように 見えた。']);
  const side=x>0?-1:1,hb=kfCast(mp,'hibana',x+side*7,z+1.2,-side*Math.PI/2);await walkTo(hb,x+side*1.6,z+0.4,5.4);kfFaceTo(hb,player);lookAt(player,hb);hb.talking=true;kfDark(0);kfCam(x+side*0.7,z+0.6,0.72);
  await kfSay(hb,'surprise',['はあ、はあ……！ 今の、見た！？','あの 黒い つばさ……まちがい ない。','邪神 ミネゾーウ……！'],H);bgm(mp.song);await kfSay(hb,'normal',['ユノハマに、昔から 伝わる 話が あるの。','少し 長く なるけど、聞いて くれる？'],H);
  kfDark(0.6);await wait(700);await say(['……昔々。この 地方の 空には、光り かがやく 鳥が すんでいた。','その 羽は ほのおの 色。もえつきても、また よみがえる。','人々は その 鳥を、空の 神と あがめた。','けれど ある とき、人々は よみがえりの 力を ほしがり、鳥の すみかを 荒らした。','怒った 鳥の 羽は、まっ黒に そまった……','黒い ほのおは 七日間、山も 町も もやし続けた。','その ほのおの あとから わきだしたのが、今の ユノハマの 温泉だという。','最後に 人々は わびて、歌を ささげた。','その 歌は、笛の 調べ だったとも 言われている。','鳥は 静かに 目を とじ、深い ねむりに ついた……']);kfDark(0);
  await kfSay(hb,'normal',['……って お話。おとぎ話だと 思ってた。','でも あの 姿……。だれかが ミネゾーウを あやつっているのかも。'],H);await kfSay(hb,'sad',['ユノハマには、もうひとつ 言い伝えが あるの。','森の 神、空の 神、海の 神。三つの 神を 従えた 者は……','世界の 天気さえ、思いのままに できる……って。'],H);
  if(!back){await kfSay(hb,'smile',['……なーんてね！ 今は 目の前の ことから！','あいつが 飛んだのは、北の 山の 向こう。','山道の 岩は まかせて！ あたしの 子たちで ふきとばすよ！'],H);await wait(400);kfFlash();G.shakeT=1.4;sfx('bump');await say(['ドーーン！！','遠くで、岩の くだける 音が ひびいた！']);await kfSay(hb,'smile',['これで 山道を 通れる はず！','その先の ひびきの どうくつを ぬければ、タカネシティに 着くよ。','気を つけてね！'],H);}
  else await kfSay(hb,'normal',['くれぐれも 気を つけてね。','何か あったら、すぐ 知らせて！'],H);
  F.minezouSeen=1;G.camAt=null;G.camZoom=0.8;await kfRun(mp,hb,[[x+side*9,z+0.8]],4.6);
  await say(['おーい！ いた いたー！'],'？？？');const t=kfCast(mp,'tatsuya',x-side*8,z+0.6,side*Math.PI/2);await walkTo(t,x-side*1.7,z+0.3,5.6);await kfYunoTatsuya(mp,t,true);}
async function kfYunoTatsuya(mp,t,first){const F=G.flags,N='タツヤ';kfHold();kfFaceTo(t,player);lookAt(player,t);t.talking=true;setFace(player,'smile');kfCam((player.grp.position.x+t.grp.position.x)/2,Math.max(player.grp.position.z,t.grp.position.z)+0.3,0.72);
  if(!trainerDone('yh_tatsuya')){if(first){await kfSay(t,'smile',['よっ！ 久しぶり！ 元気に してたか？'],N);await kfSay(t,'normal',['なあなあ！ 今の 話、ぜんぶ 聞いてたぜ！','邪神 ミネゾーウ！ 黒い ほのおの 鳥……'],N);await kfSay(t,'smile',['くーっ！ そういう 伝説、たまんねえ！！','よし、決めた！ 邪神を 倒すのは おれだ！！','まずは 腕だめしだ！'],N);await kfSay(t,'normal',['……っと、待った。ジムの あとで へとへとだろ？','ほら、元気に してやるよ！ さいきょーは フェアに いくぜ！'],N);}
    else await kfSay(t,'smile',['おっ、もう一回 やるか？','さいきょーは いつでも 受けて立つぜ！ まずは 回復 な！'],N);
    await healAll({map:'yunoC',spawn:'nurse'});await say(['モンスターたちは 元気に なった！']);}
  if(!await kfBattle(t,'yh_tatsuya'))return;t.talking=true;lookAt(player,t);
  await kfSay(t,'angry',['くーっ！ また 負けた！ くやしーっ！'],N);await kfSay(t,'normal',['……父ちゃんと 兄ちゃんの 手がかりは？'],N);setFace(player,'sad');await kfSay(t,'sad',['そっか……。長老の じいちゃんまで……','……おれも 旅の 先で 探すよ。ぜったいに。'],N);
  await kfSay(t,'normal',['そういや、黒服の 中に 仮面を つけた やつが いたんだ。','なんか、ほかの やつらと ふんいきが ちがってた……'],N);await kfSay(t,'smile',['先に どうくつを ぬけて 待ってるぜ！ さいきょー！'],N);await kfRun(mp,t,[[0,Math.min(t.grp.position.z-1,-50)],[0,-77.6]].filter((q,i)=>i||Math.abs(t.grp.position.x)<4),6.5);kfEnd();}

/* ---------- ひびきの どうくつ：オオスギ → モリタ（幹部） ---------- */
function kfCave(mp){const F=G.flags;if(!F.villageAttack||trainerDone('c_morita')||G.visited['タカネシティ'])return;
  addTrainer(mp,'c_osugi',-7,-91,Math.PI/2,4.5);addTrainer(mp,'c_kuro',9,-98,-Math.PI/2,4);
  const mo=kfCast(mp,'morita',0,-105.2,0);mp.morita=mo;const wall=[-2.6,2.6,-106.4,-105.6];mp.blocks.push(wall);mo.onTalk=()=>kfMorita(mp,mo,wall);kfZone(mp,[-4,4,-104.6,-101.4],()=>!trainerDone('c_morita'),()=>kfMorita(mp,mo,wall));}
async function kfMorita(mp,mo,wall){const N='幹部の モリタ';kfHold();if(!trainerDone('c_morita')){kfCam(0,-104,0.72);lookAt(player,mo);await kfAlert(mo);await kfSay(mo,'normal',['……止まれ。','わたしは モリタ。この先へは 行かせん。'],N);await kfSay(mo,'normal',['ほう……きさまか。','とよっちょむらで、キヨシさまを てこずらせた 子どもは。'],N);
    await kfSay(mo,'sad',['キ、キヨシさま……。あの お方の 前では、わたしは いつも……'],N);await kfSay(mo,'angry',['……だが！ 今 ここに キヨシさまは いない！！','ふるえる わたしと 思うなよ、小僧ッ！！','空を ゆく 黒い つばさを 見たか。あれこそ、あの方の 望み……！'],N);setFace(player,'angry');}
  if(!await kfBattle(mo,'c_morita'))return;mo.talking=true;lookAt(player,mo);await kfSay(mo,'sad',['……ばかな。わたしの 岩が……'],N);await kfSay(mo,'normal',['まあ いい。どれだけ あがこうと、あの方の 計画は 止まらん。'],N);
  await say(['モリタ！ 相棒！ 負けたのか！？ オレが かたきを……'],'オオスギの 声');await kfSay(mo,'angry',['だれが 相棒だッ！！'],N);await kfSay(mo,'surprise',['……はっ。い、今のは キヨシさまには ないしょだぞ。'],N);
  mp.blocks=mp.blocks.filter(b=>b!==wall);await kfRun(mp,mo,[[0,-112.6]],4.6);mp.npcs.filter(n=>n.trainer&&(n.trainer.id==='c_osugi')).forEach(n=>kfGone(mp,n));await say(['モリタは、どうくつの 闇に 消えていった……']);kfEnd();}

/* ---------- 7ばんどうろ：仮面の男（初戦）→ ミネゾーウに 乗った キヨシ ---------- */
function kfRoute7(mp){const F=G.flags;kfMessenger(mp,[-29,29,-9,-5]);if(F.r7done||F.towerDone)return;kfZone(mp,[-29,29,-71,-68],()=>G.flags.villageAttack&&!G.flags.r7done,()=>kfKamen(mp));}
async function kfKamen(mp){const F=G.flags,M='仮面の男',p=player.grp.position;kfHold();const km=kfCast(mp,'kamen',p.x,p.z-7,0);
  if(!trainerDone('r7_kamen')){await say(['……待て。'],'？？？');player.st.faceT=Math.PI;await walkTo(km,p.x,p.z-2.0,3.4);km.kfRy=0;kfCam(p.x,p.z-1,0.72);
    if(!F.r7seen){await say([F.masked1?'（あの 仮面……4番道路で 見かけた 人だ！）':'（黒い 服に 仮面……。あやしい 人だ……）']);await kfSay(km,'normal',['この先は オオアミシティ。','おまえの ような 子どもが 行く ところでは ない。','……ひきかえせ。'],M);setFace(player,'angry');await say(['（おじいちゃんが 待ってるんだ！ 引きかえす もんか！）']);
      await say(['…………','……その 目。昔と 同じ だな……'],M);await say(['仮面の男は、一瞬 言葉を つまらせた……']);await say(['……っ！ 迷っている 場合か！'],M);F.r7seen=1;}
    else await say(['……また 来たのか。何度 来ても 同じだ。'],M);}
  if(!await kfBattle(km,'r7_kamen'))return;km.talking=true;lookAt(player,km);kfCam(p.x,p.z-1.2,0.72);await say(['……強く なったな。','ほら、モンスターを 休ませて やる。'],M);kfHeal();await wait(500);await say(['モンスターたちは 元気に なった！']);setFace(player,'surprise');
  await say(['いいか、よく 聞け。','あの 黒い 塔には 近づくな。','おまえが 探している ものは……'],M);
  G.shakeT=1.4;sfx('bump');kfDark(0.5);bgm('legend');await say(['……！？','空が 急に まっ暗に なった……！']);const mz=await kfMinezou(mp,3.4),ax=Math.max(-22,Math.min(22,p.x+3.4)),az=p.z-6.4;const kr=mz.userData.rider('kiyoshi');mz.rotation.y=-0.35;G.camAt=[p.x+1.4,1.2,p.z-3];G.camZoom=1.05;kfFlash();
  await mz.userData.fly([ax+8,20,az-16],[ax,0.2,az],2.6,'out');G.shakeT=1.0;sfx('bump');kfFlash();await say(['黒い ほのおを まとった、巨大な 鳥が 舞い降りた！']);await say(['ギャオオオ……ッ！！'],'ミネゾーウ');
  kr.grp.visible=false;const ki=kfCast(mp,'kiyoshi',ax-1.4,az+2.6,0);km.talking=false;await walkTo(ki,p.x+1.7,p.z-2.6,4);kfFaceTo(ki,km);kfFaceTo(km,ki);await kfSay(ki,'normal',['……テルイ。'],'キヨシ');setFace(player,'surprise');/* 顔が 見えるように 手前を 向いて 寄る */player.st.faceT=0.25;kfCam(p.x,p.z,0.42);await wait(500);await say(['（……え？）','（テルイ……？ いま、テルイって 言った……？）','（それは……兄さんの 名前だ。）']);setFace(player,'normal');lookAt(player,km);G.camAt=[p.x+1.4,1.2,p.z-3];G.camZoom=1.05;await kfSay(ki,'normal',['遅いと 思って 来てみれば……こんな ところで 何を している。'],'キヨシ');await say(['キヨシさま……。これは……'],M);
  await kfSay(ki,'angry',['言い訳は 聞かん！！','小僧 ひとり 止められんとは……あの方の 命令を 忘れたか！'],'キヨシ');await say(['…………'],M);await kfSay(ki,'normal',['乗れ。アジトで たっぷり 話を 聞く。'],'キヨシ');
  await walkTo(km,ax-0.6,az+2.0,2.6);kfGone(mp,km);mz.userData.rider('kamen');await say(['仮面の男は だまって、ミネゾーウの 背中に 乗った……','最後まで、こちらを 見ようと しなかった。']);kfFaceTo(ki,player);lookAt(player,ki);
  await kfSay(ki,'normal',['小僧。じじいを 取りもどしに 来る つもりだろう？'],'キヨシ');await kfSay(ki,'smile',['望む ところだ。オオアミシティの ブラックタワーで 待っている！','来てみるが いい。絶望を 教えて やろう！'],'キヨシ');setFace(player,'angry');await walkTo(ki,ax-0.4,az+2.2,4);kfGone(mp,ki);kr.grp.visible=true;
  sfx('bump');G.shakeT=0.8;await mz.userData.fly([ax,0.2,az],[ax-6,22,az-22],2.6,'in');mp.g.remove(mz);mp.mons=(mp.mons||[]).filter(m=>m.parent!==mz);kfDark(0);bgm(mp.song);G.camAt=null;G.camZoom=1;
  F.r7done=1;await say(['ミネゾーウは、オオアミシティの ほうへ 飛びさった……']);setFace(player,'surprise');player.st.faceT=0.25;kfCam(p.x,p.z,0.42);await wait(500);await say(['（テルイ……。あの 仮面の 人が、兄さん……？）']);setFace(player,'sad');await say(['（ちがう。兄さんが 黒服に いる はず ない。同じ 名前の、別の 人だ。）','（でも……「昔と 同じ 目だ」って、言ってた……）','（……ちがうよね。おねがいだから、ちがって いて……）']);setFace(player,'angry');await say(['（ブラックタワー……。そこに おじいちゃんが いるんだ！）','（行けば、きっと 本当の ことも わかる。）']);setFace(player,'normal');kfEnd();}

/* ---------- オオアミシティ：ブラックタワーの 外の 飾りと 見はり ---------- */
function kfOami(mp){const F=G.flags,g=mp.g;kfMessenger(mp,[-39,37,-9,-4]);const fm=kfFlagM(),trim=M(0xd8b050,{metalness:0.5,roughness:0.4}),bm=M(0x18181e,{metalness:0.4,roughness:0.4}),red=M(0x8a1a2a,{emissive:0xc02030,emissiveIntensity:0.55});
  const tw=new THREE.Group();tw.position.set(0,0,-84);g.add(tw);
  // 正面：大きな 紋章・長い 旗・入口の わく・ひさし
  [-5.6,5.6].forEach(x=>kfFlag(tw,x,3.8,6.1,2.0,3.5,fm));[-3.6,3.6].forEach(x=>kfFlag(tw,x,15.4,3.72,2.4,10,fm));
  mk(BX(4.6,0.3,2.0),bm,0,3.3,6.6,tw);mk(BX(4.7,0.1,2.1),red,0,3.12,6.6,tw,false);[-1.9,1.9].forEach(x=>{mk(BX(0.5,3.2,0.5),M(0x2a2a34),x,1.6,6.3,tw);mk(BX(0.12,2.8,0.04),red,x,1.6,6.57,tw,false);});
  {const pl=mk(new THREE.PlaneGeometry(2.6,2.6),M(0xffffff,{map:kfPlateT(),flatShading:false,emissive:0x301018,emissiveIntensity:0.4}),0,5.4,3.7,tw,false);const fr=mk(BX(3.0,3.0,0.12),trim,0,5.4,3.6,tw);pl.rotation.x=0;fr.castShadow=false;}
  [[-8.0,6.0],[8.0,6.0],[-8.0,-6.0],[8.0,-6.0]].forEach(([x,z])=>{mk(BX(0.9,5.2,0.9),M(0x24242e),x,2.6,z,tw);const c=mk(new THREE.ConeGeometry(0.7,1.4,4),bm,x,5.9,z,tw);c.rotation.y=Math.PI/4;});for(let x=-7;x<=7;x+=2)mk(BX(0.8,0.6,0.5),bm,x,4.3,5.8,tw);
  // 参道：黒い しき石・赤い じゅうたん・旗ざお・赤い 火
  mk(BX(9,0.09,8),M(0x2c2c36),0,0.045,-73.9,g,false);mk(BX(2.4,0.03,8),M(0x8a1428),0,0.1,-73.9,g,false);[-1.25,1.25].forEach(x=>mk(BX(0.1,0.035,8),trim,x,0.104,-73.9,g,false));
  [-71.6,-75.2].forEach(z=>[-3.6,3.6].forEach(x=>kfPole(mp,x,z,fm,4.2)));[-2.3,2.3].forEach(x=>kfBrazier(mp,x,-77.0));
  // 黒い さくと 立ち入り禁止の 看板
  for(const s of [-1,1])for(let x=5.4;x<=11;x+=1.4){mk(CY(0.05,0.05,1.3,5),bm,s*x,0.65,-70.4,g);mk(new THREE.ConeGeometry(0.1,0.24,4),trim,s*x,1.4,-70.4,g);if(x<10.6)[0.4,1.05].forEach(y=>mk(BX(1.4,0.06,0.06),bm,s*(x+0.7),y,-70.4,g));}
  mp.blocks.push([-11.2,-5.2,-70.6,-70.2],[5.2,11.2,-70.6,-70.2]);yhSign(mp,6.6,-68.8,0,'立入禁止','ブラックタワー',['看板が ある。','「ブラックタワー 関係者 以外 立ち入り 禁止」','すみに 小さく「あの方の ために」と 書いてある。']);kfLive(mp);
  if(F.towerDone){mp.triggers.push({r:[-1.2,1.2,-78,-77.2],go:()=>goMap('tower1','door')});mp.blocks=mp.blocks.map(b=>b[0]===-8.2&&b[2]===-90.2?[-8.2,8.2,-90.2,-78]:b);addNPC(mp,{style:'short',hair:0x2a2a2a,top:0x3a5a8a,topD:0x2a4a7a,cap:0x2a3a6a,pants:0x2a2a3a},3.0,-68.6,0,['ブラックタワーの 黒服たちは、みんな どこかへ 消えた。','中は もぬけの からだよ。落とし物くらい 残っている かもな。']);}
  else{const gd=kfCast(mp,'kuro_m',0,-76.4,0);const open=()=>{mp.triggers.push({r:[-1.2,1.2,-78,-77.2],go:()=>goMap('tower1','door')});G.lastTrig.push(false);};if(trainerDone('oa_guard')){kfGone(mp,gd);mp.triggers.push({r:[-1.2,1.2,-78,-77.2],go:()=>goMap('tower1','door')});}
    gd.onTalk=async()=>{const N='黒服の 男';if(!F.r7done){await say(['ここは ブラックタワー。','子どもの 来る ところじゃ ねえ！ 帰った 帰った！'],N);return;}
      kfHold();await kfSay(gd,'normal',['ここは ブラックタワー。','子どもの 来る ところじゃ……'],N);await say(['（おじいちゃんを 返せ！）']);await kfSay(gd,'surprise',['……って おまえ、キヨシさまが 言ってた……！'],N);setFace(gd,'angry');
      if(!await kfBattle(gd,'oa_guard'))return;await kfSay(gd,'sad',['く、くそっ……。す、好きに しやがれ！'],N);await kfRun(mp,gd,[[2.6,-73.4],[12,-68]],5.4);open();await say(['塔の 入口が 開いた！']);kfEnd();};
    // 赤い じゅうたんを 進むと 見はりが 気づく
    kfZone(mp,[-1.6,1.6,-75.4,-73.6],()=>G.flags.r7done&&!trainerDone('oa_guard'),()=>gd.onTalk());}}
// 塔の 事件が 終わるまで、シラサトは ジムを 留守に している
function kfGym6(){const F=G.flags;if(F.towerDone||(F.badges&&F.badges.oami))return goMap('oamiG','door');return say(['ジムの とびらに 張り紙が ある。','「黒服を 追っている。しばらく 留守に する。 リーダー シラサト」']);}

/* ---------- ブラックタワー：1階 → エレベーター → 50階〜55階 → 屋上 ---------- */
// #＝かべ、U＝上の 階段、D＝下の 階段、=＝じゅうたん。1マス＝2m。元の くさモンの 間取り
const TOWER={
  tower1:{n:'1F',rows:['####EE####','#........#','#...==...#','#...==...#','#...==...#','#...==...#','#...==...#','####DD####'],tr:[['t1_kuro',7,3,-Math.PI/2,4]],
    npc:[{m:'kuro_f',x:2,y:2,ry:0.4,l:['ようこそ、ブラックタワーへ……','……って、子どもじゃない！','上の 階へは エレベーターよ。勝手に しなさい。'],n:'黒服の 女'}],deco:[['desk',2,1],['plant',1,6],['plant',8,6],['plant',8,1],['statue',3,4],['statue',6,4]]},
  tower50:{n:'50F',up:'tower51',rows:['##########','#......U.#','#........#','#........#','#........#','#........#','#........#','####EE####'],tr:[['t50_kuro',2,3,Math.PI/2,5]],deco:[['heal',1,6],['desk',4,2],['plant',8,6],['locker',2,1],['locker',3,1]]},
  tower51:{n:'51F',down:'tower50',up:'tower52',rows:['############','#D...#....U#','#....#.....#','#....#.....#','#....#.....#','#....###.###','#..........#','#..........#','#.####.###.#','#..........#','#..........#','############'],tr:[['t51_kodama',8,5,Math.PI,2.4],['t51_kuro',1,9,Math.PI/2,6]],items:[['t51a',3,3,'ballultra',3]],deco:[['locker',7,1],['locker',8,1],['desk',4,4],['box',10,10],['box',9,10]]},
  tower52:{n:'52F',down:'tower51',up:'tower53',rows:['############','#U...#....D#','#...#.##.#.#','#...#..#.#.#','#.####.#...#','#......#.###','####.###...#','#........#.#','#.######.#.#','#........#.#','#..........#','############'],tr:[['t52_a',3,2,-Math.PI/2,3],['t52_b',8,5,Math.PI,1.6],['t52_osugi',2,9,Math.PI/2,6]],items:[['t52a',10,10,'candy',1],['t52b',1,10,'hyperpotion',2]],deco:[['box',4,1]]},
  tower53:{n:'53F',down:'tower52',up:'tower54',gas:true,rows:['############','#U#........#','#.#........#','#.####.###.#','#.....#....#','#.###.#.##.#','#...#...#..#','###.#.#.#.##','#...#.#....#','#.###.####.#','#.........D#','############'],tr:[['t53_ueno',1,3,0,2.4],['t53_kuro',5,8,Math.PI,3]],items:[['t53a',10,1,'revive',2]],deco:[['tank',4,1],['tank',5,1],['tank',8,1]]},
  tower54:{n:'54F',down:'tower53',up:'tower55',rows:['############','#........#U#','#........#.#','#.###.####.#','#....#.....#','#.##.#.###.#','#..#...#...#','##.#.#.#.###','#....#.#...#','#.####.###.#','#D.........#','############'],tr:[['t54_morita',10,3,0,2.4],['t54_a',4,4,-Math.PI/2,3],['t54_b',6,8,Math.PI,2.4]],items:[['t54a',1,1,'maxrevive',1]],deco:[['heal',3,2],['desk',6,1]]},
  tower55:{n:'55F',down:'tower54',up:'towerRoof',rows:['#####U######','#....=.....#','#....=.....#','#.#..=..#..#','#....=.....#','#.#..=..#..#','#....=.....#','#.#..=..#..#','#....=.....#','#....=.....#','#....D.....#','############'],tr:[['t55_a',2,6,Math.PI/2,3],['t55_b',10,6,-Math.PI/2,4]],deco:[['statue',3,1],['statue',7,1],['fire',3,9],['fire',7,9]]}
};
function buildTower(key){const D=TOWER[key],F=G.flags,mp=newMap(),g=mp.g,H=D.rows.length,Wd=D.rows[0].length,X=x=>(x-(Wd-1)/2)*2,Z=y=>(y-(H-1)/2)*2,at=(x,y)=>(D.rows[y]||'')[x]||'#';mp.interior=true;mp.battleVenue='gym';mp.area='ブラックタワー '+D.n;mp.bounds=[X(0),X(Wd-1),Z(0),Z(H-1)];mp.light=[0.62,0.55];mp.noBirds=true;
  const ft=tex(128,128,(c,w,h)=>{c.fillStyle='#34323e';c.fillRect(0,0,w,h);c.fillStyle='#3c3a48';c.fillRect(0,0,64,64);c.fillRect(64,64,64,64);c.strokeStyle='#22202a';c.lineWidth=3;c.strokeRect(0,0,64,64);c.strokeRect(64,64,64,64);c.fillStyle='rgba(190,40,60,.55)';[[64,64],[0,0],[128,0],[0,128],[128,128]].forEach(([x,y])=>{c.beginPath();c.moveTo(x,y-7);c.lineTo(x+7,y);c.lineTo(x,y+7);c.lineTo(x-7,y);c.fill();});},Wd/2,H/2);
  const fl=mk(new THREE.PlaneGeometry(Wd*2,H*2),M(0xffffff,{map:ft,flatShading:false}),0,0,0,g,false);fl.rotation.x=-Math.PI/2;
  const wm=M(0x24222e),tm=M(0x9a1c30,{emissive:0xb02038,emissiveIntensity:0.45}),top=M(0x3a3746);
  for(let y=0;y<H;y++){let s=null;for(let x=0;x<=Wd;x++){const w=x<Wd&&at(x,y)==='#';if(w&&s===null)s=x;if(!w&&s!==null){const n=x-s,cx=(X(s)+X(x-1))/2,cz=Z(y),h=y===0?3.4:y===H-1?0.7:0.9;mp.blocks.push([X(s)-1,X(x-1)+1,cz-1,cz+1]);mk(BX(n*2,h,2),wm,cx,h/2,cz,g);mk(BX(n*2,0.08,2),top,cx,h+0.04,cz,g,false);if(at(s,y+1)!==undefined&&y<H-1)mk(BX(n*2-0.1,0.09,0.05),tm,cx,h-0.16,cz+1.02,g,false);s=null;}}}
  const fm=kfFlagM(),L=new THREE.PointLight(D.gas?0xc8a0ff:0xffd8d0,0.9,40,1.3);L.position.set(0,7,0);g.add(L);
  const near=(x,y)=>[[0,1],[1,0],[-1,0],[0,-1]].map(([a,b])=>[x+a,y+b,a,b]).find(([a,b])=>/[.=]/.test(at(a,b)));const sp={};
  const label=(t,c)=>tex(128,128,(q,w)=>{q.fillStyle=c;q.fillRect(0,0,w,w);q.strokeStyle='#f0d890';q.lineWidth=7;q.strokeRect(6,6,w-12,w-12);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='bold 40px sans-serif';q.fillText(t[0],w/2,44);q.font='bold 34px sans-serif';q.fillText(t[1],w/2,88);});
  let ev=[];for(let y=0;y<H;y++)for(let x=0;x<Wd;x++){const c=at(x,y),wx=X(x),wz=Z(y);if(c==='='||(key==='tower55'&&/[UD]/.test(c)))mk(BX(key==='tower1'?2:2.2,0.03,2),M(0x8a1428),wx,0.02,wz,g,false);
    if(c==='E')ev.push([x,y]);if(c!=='U'&&!(c==='D'&&key!=='tower1'))continue;const to=c==='U'?D.up:D.down,nm=to==='towerRoof'?'屋上':TOWER[to].n,pn=mk(new THREE.PlaneGeometry(1.7,1.7),M(0xffffff,{map:label([c==='U'?'▲':'▼',nm],c==='U'?'#a02038':'#2a4468'),flatShading:false,emissive:c==='U'?0x501018:0x101c30,emissiveIntensity:0.6}),wx,0.05,wz,g,false);pn.rotation.x=-Math.PI/2;
    if(c==='U')for(let i=0;i<4;i++)mk(BX(1.6,0.25*(i+1),0.22),M(0x5a5668),wx,0.125*(i+1),wz-0.62-0.2*i,g);/* 上の 階段は 段が 見える */
    const n=near(x,y)||[x,y+1,0,1];sp[c==='U'?'up':'down']=[X(n[0]),Z(n[1]),Math.atan2(n[2],n[3])];mp.triggers.push({r:[wx-0.75,wx+0.75,wz-(c==='U'?0.3:0.75),wz+0.75],go:()=>{if(c==='U'&&key==='tower55'&&!G.flags.towerK)return;goMap(to,c==='U'?'down':'up');}});}
  if(key==='tower1'){mp.triggers.push({r:[-1.9,1.9,Z(H-1)-0.4,Z(H-1)+1],go:()=>goMap('oami','tower')});sp.door=[0,Z(H-2)+0.2,Math.PI];mk(BX(3.6,0.05,1.2),M(0x8a1428),0,0.03,Z(H-1)-0.2,g,false);}
  if(ev.length){const y=ev[0][1],north=y===0,z=north?Z(0)+0.7:Z(H-1)-0.6;mk(BX(3.4,north?2.8:0.12,0.3),M(0x6a6a7a,{metalness:0.6,roughness:0.3}),0,north?1.4:0.06,z,g);if(north){mk(BX(0.06,2.7,0.32),M(0x18181e),0,1.35,z+0.01,g,false);mk(BX(3.8,0.3,0.4),tm,0,2.95,z,g,false);}mp.blocks.push([-2,2,north?Z(0)-1:Z(H-1)-0.8,north?Z(0)+1:Z(H-1)+1]);
    sp.elev=[0,north?Z(1)+0.4:Z(H-2),north?0:Math.PI];mp.inter.push({x:0,z:north?Z(0)+1.7:Z(H-1)-1.3,fz:z,r:1.6,act:async()=>{await say([north?'エレベーターだ。50階まで 直通の ようだ。':'エレベーターだ。1階へ もどれる。']);const i=await choose([north?'50階へ 上がる':'1階へ 下りる','やめておく']);if(i!==0)return;sfx('open');await goMap(north?'tower50':'tower1','elev');}});
    if(!north){const pn=mk(new THREE.PlaneGeometry(2.4,1.2),M(0xffffff,{map:label(['EV','1F'],'#3a3a4a'),flatShading:false}),0,0.05,Z(H-2)+0.3,g,false);pn.rotation.x=-Math.PI/2;}}
  mp.spawns=Object.assign(sp.door?{door:sp.door}:{},sp);
  // 北の かべの 旗と、床の 大きな 紋章
  for(let x=1;x<Wd-1;x+=(Wd>10?2:3))if(at(x,0)==='#'&&at(x,1)!=='U'&&at(x,1)!=='D')kfFlag(g,X(x),3.1,Z(0)+1.12,1.15,2.5,fm);
  if(key==='tower55'||key==='tower1'){const e=mk(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshStandardMaterial({map:tex(256,256,(q,w)=>{q.clearRect(0,0,w,w);kfEmblem2D(q,w/2,w/2+4,100);}),transparent:true,roughness:0.8}),0+(key==='tower55'?X(5):0),0.06,key==='tower55'?Z(6):Z(4),g,false);e.rotation.x=-Math.PI/2;}
  (D.deco||[]).forEach(([k,x,y])=>kfDeco(mp,k,X(x),Z(y)));
  if(D.gas){mp.gasM=[];for(let i=0;i<16;i++){const m=mk(SP(0.7,8,6),M(0x9a5ad0,{transparent:true,opacity:0.16,flatShading:false}),X(1+i%10),0.4,Z(1+(i*7)%10),g,false);mp.gasM.push({m,x:m.position.x||0,z:m.position.z||0,p:i});}const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);mp.gasM.forEach(q=>{q.m.position.set(q.x+Math.sin(t*0.4+q.p)*0.8,0.4+Math.sin(t*0.7+q.p*2)*0.15,q.z+Math.cos(t*0.35+q.p)*0.8);});};}
  yhItems(mp,(D.items||[]).map(([id,x,y,k,n])=>[id,X(x),Z(y),0,k,n]));
  if(!F.towerDone){(D.tr||[]).forEach(([id,x,y,ry,s])=>{if(trainerDone(id)&&TRAINERS[id].onWin)return;addTrainer(mp,id,X(x),Z(y),ry,s);});(D.npc||[]).forEach(q=>{const c=kfCast(mp,q.m,X(q.x),Z(q.y),q.ry);c.onTalk=()=>say(q.l,q.n);});}
  if(key==='tower55')kfTop(mp,X,Z);
  kfLive(mp);mp.camOff=[0,11,9];mp.song='shadow';return mp;}
function kfDeco(mp,k,x,z){const g=new THREE.Group();mp.g.add(g);g.position.set(x,0,z);const st=M(0x5a5868,{metalness:0.4,roughness:0.5});
  if(k==='desk'){pkPut(g,'kfdesk',K=>{K.box(1.7,0.07,0.8,0,0.79,0,{c:0x4a3038});K.box(1.74,0.03,0.84,0,0.745,0,{k:'gold',c:0xb08a44,b:0.008});[-1,1].forEach(a=>{K.box(0.42,0.70,0.66,a*0.58,0.36,0,{c:0x3a262c});for(let i=0;i<3;i++){K.box(0.36,0.19,0.03,a*0.58,0.14+i*0.22,0.34,{c:0x563a42});K.box(0.12,0.025,0.03,a*0.58,0.14+i*0.22,0.365,{k:'gold',c:0xc89a48,b:0});}});K.box(0.68,0.46,0.05,0,1.12,-0.17,{k:'paint',c:0x15151b});K.box(0.10,0.12,0.05,0,0.86,-0.18,{k:'paint',c:0x15151b});K.box(0.30,0.02,0.18,0,0.835,-0.17,{k:'paint',c:0x15151b});K.box(0.46,0.022,0.16,0,0.836,0.12,{k:'paint',c:0x24242c,b:0.006});[[0.55,0.1],[0.52,-0.1]].forEach(([a,b],i)=>{for(let e=0;e<4;e++)K.box(0.26,0.012,0.34,a+K.r(-0.02,0.02),0.832+e*0.013,b*0.5,{k:'cloth',c:0xe8e0cc,b:0,ry:K.r(-0.2,0.2)});});RK.cup(K,-0.55,0.825,0.15,0x8a1a2a);},0,0,0);mk(BX(0.58,0.36,0.02),M(0xff5a6a,{emissive:0xd02a40,emissiveIntensity:0.8}),0,1.12,-0.14,g,false);mp.blocks.push([x-0.9,x+0.9,z-0.45,z+0.45]);mp.inter.push({x,z:z+0.9,fz:z,r:1.1,act:()=>say(G.flags.towerDone?['画面は 消えている。']:['パソコンの 画面に、日誌が 開いたまま だ。','「森の 神、発見できず。空の 神は キヨシさまに 従う。」','「残るは 海の 神。じいさんが 笛を 吹けば、すべてが そろう。」'])});}
  else if(k==='locker'){pkPut(g,'kflock',K=>{const m={k:'metal',c:0x5c5a6a,j:0.04};K.box(1.36,0.10,0.74,0,0.05,-0.5,{k:'metal',c:0x34323e});K.box(1.32,1.92,0.68,0,1.05,-0.5,m);[-1,1].forEach(a=>{K.box(0.60,1.80,0.03,a*0.325,1.05,-0.145,{k:'metal',c:0x72708a,j:0.05,b:0.012});for(let i=0;i<5;i++)K.box(0.34,0.018,0.02,a*0.325,1.62+i*0.05,-0.125,{k:'metal',c:0x24222c,b:0});K.box(0.05,0.18,0.05,a*0.10,1.0,-0.115,{k:'gold',c:0xc89a48});K.box(0.20,0.10,0.012,a*0.325,1.45,-0.125,{k:'paint',c:0xe8e0cc,b:0});});K.box(0.5,0.30,0.4,-0.25,2.17,-0.5,{k:'cloth',c:0x8a7048,ry:0.15});},0,0,0);mp.blocks.push([x-0.75,x+0.75,z-1,z-0.1]);}
  else if(k==='box'){pkPut(g,'kfcrates',K=>{K.push(-0.15,0,-0.12,0.1);PROP.crate.f(K);K.pop();K.push(0.42,0,0.26,0.5,0,0,0.85);PROP.crate.f(K);K.pop();K.push(-0.05,0.58,-0.08,0.4,0,0,0.85);PROP.crate.f(K);K.pop();},0,0,0);mp.circles.push([x,z,0.75]);}
  else if(k==='plant'){pkPut(g,'kfplant',K=>RK.plant(K,0x3a3644),0,0,0);mp.circles.push([x,z,0.45]);}
  else if(k==='statue'){pkPut(g,'kfbird',K=>{const b={k:'stone',c:0x2a2634,j:0.06};K.box(1.0,0.14,1.0,0,0.07,0,{k:'stone',c:0x4a4656});K.box(0.84,0.34,0.84,0,0.30,0,{k:'stone',c:0x3a3746});K.box(0.92,0.05,0.92,0,0.485,0,{k:'gold',c:0xa8803c});K.box(0.84,0.05,0.84,0,0.53,0,{k:'stone',c:0x3a3746});[-1,1].forEach(s=>{for(let i=0;i<3;i++)K.bar([s*0.12,0.62,0.05],[s*0.12+(i-1)*0.07,0.55,0.22],0.022,4,b);K.bar([s*0.12,0.56,0.05],[s*0.10,0.86,0],0.04,5,b);});K.lathe([[0.03,0.78],[0.17,0.90],[0.22,1.14],[0.16,1.38],[0.09,1.50]],9,0,0,0,b);K.ball(0.13,0,1.60,0.06,Object.assign({s:[0.9,1,1.15]},b));K.lathe([[0.05,0],[0,0.20]],5,0,1.58,0.19,{rx:Math.PI/2+0.25,k:'gold',c:0xc89a48,b:0});for(let i=0;i<3;i++)K.bar([0,1.70,-0.02],[(i-1)*0.10,1.98-Math.abs(i-1)*0.06,-0.16],0.026,4,Object.assign({r2:0.004},b));[-1,1].forEach(s=>{for(let i=0;i<7;i++){const a=0.15+i*0.20,L=0.95-i*0.07;K.push(s*0.16,1.30-i*0.03,-0.08-i*0.012,0,0,-s*(1.35-a));K.box(0.15,L,0.035,0,L/2,0,Object.assign({t:0.35,b:0.01},b));K.pop();}});for(let i=0;i<3;i++)K.box(0.10,0.42,0.03,(i-1)*0.10,0.80,-0.20,Object.assign({rx:-0.6,rz:(i-1)*0.25},b));},0,0,0);mk(new THREE.OctahedronGeometry(0.13,0),M(0x9a1c30,{emissive:0xc02038,emissiveIntensity:0.9}),0,1.16,0.21,g,false);mp.blocks.push([x-0.5,x+0.5,z-0.5,z+0.5]);mp.inter.push({x,z:z+0.9,fz:z,r:1,act:()=>say(['黒い 鳥の 像だ。','台座に「空を 従えし 日」と 刻まれている。'])});}
  else if(k==='fire'){mp.g.remove(g);kfBrazier(mp,x,z);}
  else if(k==='tank'){pkPut(g,'kftank',K=>{const m={k:'metal',c:0x5a3f76,j:0.05};K.lathe([[0.60,0],[0.60,0.12],[0.52,0.16]],14,0,0,0,{k:'metal',c:0x34323e});K.lathe([[0.54,0.14],[0.54,1.55],[0.46,1.74],[0.24,1.86],[0.10,1.88]],14,0,0,0,m);[0.34,1.42].forEach(y=>K.lathe([[0.57,0],[0.57,0.07]],14,0,y,0,{k:'metal',c:0x3a3846,open:true}));for(let i=0;i<14;i++)K.box(0.20,0.20,0.02,Math.cos(i/14*6.283)*0.545,0.98,Math.sin(i/14*6.283)*0.545,{k:'paint',c:i%2?0xe0b83a:0x24242a,b:0,ry:-i/14*6.283+Math.PI/2,j:0});K.lathe([[0.05,1.85],[0.05,2.02]],7,0,0,0,{k:'metal',c:0x8a8a98});for(let i=0;i<6;i++){const a=i/6*6.283;K.bar([0,2.04,0],[Math.cos(a)*0.16,2.04,Math.sin(a)*0.16],0.014,4,{k:'metal',c:0xb03040});K.bar([Math.cos(a)*0.16,2.04,Math.sin(a)*0.16],[Math.cos(a+1.05)*0.16,2.04,Math.sin(a+1.05)*0.16],0.020,4,{k:'metal',c:0xb03040});}K.bar([0.40,1.5,0.2],[0.62,1.2,0.3],0.045,6,{k:'metal',c:0x8a8a98});K.bar([0.62,1.2,0.3],[0.62,0.06,0.3],0.045,6,{k:'metal',c:0x8a8a98});K.lathe([[0.13,0],[0.13,0.04]],12,0,1.24,0.55,{rx:Math.PI/2,k:'gold',c:0xb8904a});K.lathe([[0.11,0],[0.11,0.01]],12,0,1.24,0.59,{rx:Math.PI/2,k:'paint',c:0xf4f0e4,b:0});K.bar([0,1.24,0.605],[0.06,1.30,0.605],0.008,3,{k:'paint',c:0xc02030});},0,0,0);mp.circles.push([x,z,0.65]);mp.inter.push({x,z:z+1.1,fz:z,r:1,act:()=>say(['「ウエノ特製 毒ガス 取りあつかい注意」','……すきまから、鼻が まがりそうな ニオイが する。'])});}
  else if(k==='heal'){{const hg=rmHealer({g},0,0,0x8a2a3a);hg.scale.set(0.8,0.95,0.95);}mp.blocks.push([x-0.6,x+0.6,z-0.4,z+0.4]);mp.inter.push({x,z:z+(z>4?-1:1),fz:z,r:1.3,act:async()=>{await say(['黒服用の 回復マシンだ。','こっそり 使っちゃおうか？']);if(await choose(['使う','やめておく'])!==0)return;await healAll();await say(['モンスターたちは 元気に なった！']);}});}}
/* 幹部たちの 去りぎわ（TRAINERS の onWin から） */
async function kfLeaveUp(c,after){const mp=G.map;c.talking=false;await tween(0.4,k=>c.inner.scale.setScalar(1));const p=c.grp.position;await walkTo(c,p.x,p.z-2.2,5);kfGone(mp,c);await say([after]);}
async function towerKodama(c){const N='下っ端の コダマ';await kfSay(c,'sad',['また 負けた……！ この 階を まかされた、おれの 立場は……！','キヨシさまに おこられる～！'],N);await kfSay(c,'angry',['まって？ これ、強すぎる おまえが 悪くね！？'],N);await kfLeaveUp(c,'コダマは 上の 階へ 逃げていった……');}
async function towerUeno(c){const N='幹部の ウエノ';await kfSay(c,'surprise',['ぐおお……！ 小さい くせに、とんでもねえ 力だ！'],N);await kfSay(c,'smile',['ガハハ！ まあ いい。上には モリタが いる。','あいつが 負けりゃ、オレさまと 引き分けだからな！'],N);await kfLeaveUp(c,'ウエノは ニオイを 残して、上の 階へ 消えていった……');}
async function towerMorita(c){const N='幹部の モリタ';await kfSay(c,'sad',['……認めよう。おまえは 強い。','だ、だが……キヨシさまは、わたしとは ちがう……','あの方に 認められた、ただ ひとりの お方……'],N);await kfSay(c,'surprise',['ひっ……！ い、今、上から 足音が……！'],N);await kfLeaveUp(c,'モリタは ふるえながら 去っていった……');}
/* 55階：キヨシと 長老 */
function kfTop(mp,X,Z){const F=G.flags;if(F.towerK||F.towerDone)return;const ki=kfCast(mp,'kiyoshi',X(5),Z(1)+0.4,0),el=kfCast(mp,'elder',X(7),Z(2),-0.3);setFace(el,'sad');mp.boss={ki,el};ki.onTalk=()=>kfTopScene(mp,X,Z);el.onTalk=()=>kfTopScene(mp,X,Z);kfZone(mp,[X(3)-1,X(7)+1,Z(1),Z(3)+0.8],()=>!G.flags.towerK,()=>kfTopScene(mp,X,Z));}
async function kfTopScene(mp,X,Z){const F=G.flags,{ki,el}=mp.boss,K='キヨシ',E='長老';if(F.towerK)return;kfHold();if(!trainerDone('t55_kiyoshi')){kfCam(X(5.4),Z(2)+0.9,0.78);await walkPlayer(X(5),Z(3),0.8);lookAt(player,ki);await kfSay(ki,'normal',['……来たか、小僧。','よくぞ ここまで 上って きた。'],K);await kfSay(el,'surprise',['おまえ……！ どうして ここに……！','逃げろ！ そいつは 本気じゃ！'],E);await kfSay(ki,'angry',['だまれ、じじい！'],K);setFace(player,'angry');}
  if(!await kfBattle(ki,'t55_kiyoshi'))return;ki.talking=false;kfCam(X(5.4),Z(2)+0.9,0.78);await kfSay(ki,'surprise',['……この おれが、また 小僧に……'],K);await kfSay(ki,'angry',['だが もう 遅い！ 準備は とうに 整っているのだ！','じじい！ 来い！！'],K);await kfSay(el,'angry',['は、放せ！ 放さんか！'],E);F.towerK=1;
  await Promise.all([walkTo(ki,X(5),Z(0)+0.6,5).then(()=>kfGone(mp,ki)),wait(250).then(()=>walkTo(el,X(5.6),Z(1),4)).then(()=>walkTo(el,X(5),Z(0)+0.6,4)).then(()=>kfGone(mp,el))]);await say(['キヨシは 長老を 連れて、屋上へ かけあがっていった！','（追いかけなきゃ！）']);kfEnd();}

/* ---------- 屋上：マウントフジへ ---------- */
function buildTowerRoof(){const mp=newMap(),g=mp.g,F=G.flags;mp.area='ブラックタワー 屋上';mp.bounds=[-13,13,-7,6.6];mp.sky=0x5a3258;mp.fog=[0x5a3258,46,130];mp.light=[0.55,0.75];mp.noBirds=true;mp.nature=false;mp.battleVenue='field';
  mk(BX(28,1,16),M(0x24222c),0,-0.5,0,g);const pl=mk(new THREE.PlaneGeometry(5,5),new THREE.MeshStandardMaterial({map:tex(256,256,(q,w)=>{q.clearRect(0,0,w,w);kfEmblem2D(q,w/2,w/2+4,100);}),transparent:true,roughness:0.8}),0,0.03,0.4,g,false);pl.rotation.x=-Math.PI/2;
  const bm=M(0x34323e),rd=M(0x9a1c30,{emissive:0xc02038,emissiveIntensity:0.6});[[0,-7.6,28,0.6],[-13.7,0,0.6,15.6],[13.7,0,0.6,15.6]].forEach(([x,z,w,d])=>{mk(BX(w,0.9,d),bm,x,0.45,z,g);mk(BX(w+0.04,0.08,d+0.04),rd,x,0.82,z,g,false);});[-8.4,8.4].forEach(x=>mk(BX(11,0.6,0.5),bm,x,0.3,7.4,g));
  const fm=kfFlagM();[-11.6,11.6].forEach(x=>{kfPole(mp,x,-5.6,fm,4.4);kfBrazier(mp,x,4.6);});
  // 雲海と マウントフジ
  const cl=M(0x8a5a7a,{flatShading:false});for(let i=0;i<34;i++){const a=i*2.4,r=26+i*1.6,s=mk(SP(rnd(4,8),8,6),cl,Math.sin(a)*r,-9-rnd(0,3),-18-Math.abs(Math.cos(a))*r,g,false);s.scale.y=0.45;}
  const f1=mk(new THREE.ConeGeometry(30,26,9),M(0x3a2848),16,-1,-92,g,false),f2=mk(new THREE.ConeGeometry(8.2,7.1,9),M(0xe8e0f0),16,8.6,-91.8,g,false);f1.rotation.y=f2.rotation.y=0.3;
  mk(BX(2.2,0.05,1.6),M(0x8a1428),0,0.03,6.4,g,false);mp.triggers.push({r:[-1.1,1.1,6.0,7.2],go:()=>goMap('tower55','up')});mp.spawns={down:[0,4.6,Math.PI]};mp.camOff=[0,4.6,10.5];mp.song='shadow';
  mp.inter.push({x:0,z:-6.4,fz:-7,r:3,act:()=>say(['雲の 向こうに、大きな 山が 見える……','終末の 山、マウントフジ。'])});kfLive(mp);
  if(!F.towerDone)mp.onEnter=()=>kfRoof(mp);return mp;}
async function kfRoof(mp){const F=G.flags,K='キヨシ',E='長老';kfHold();const mz=await kfMinezou(mp,3.4);mz.position.set(0.6,0,-4.6);const ki=kfCast(mp,'kiyoshi',-1.5,-1.6,0),el=kfCast(mp,'elder',1.9,-1.5,0);kfDark(0.15);bgm('legend');await walkPlayer(0,2.2,0.7);kfCam(0,-1.2,0.95,1.2);
  await say(['ビュウウウ……。強い 風が ふきつけて くる。','屋上では、黒い つばさの ミネゾーウが 待ちかまえていた！']);await kfSay(el,'surprise',['おまえ……！ 来て くれたのか……！'],E);await kfSay(ki,'normal',['ふん……しつこい 小僧だ。'],K);setFace(player,'angry');await say(['（おじいちゃんを 返せ！）']);
  await kfSay(ki,'normal',['返せ だと？ この じじいには、まだ やってもらう ことが ある。'],K);await kfSay(el,'angry',['わしは 何を されても、力は 貸さんぞ！'],E);ki.kfRy=Math.PI*0.86;await kfSay(ki,'normal',['……見ろ、小僧。遠くの 山が 見えるか？'],K);G.camAt=[9,9.5,-10];G.camZoom=1.1;mz.visible=false;await wait(1300);
  await say(['終末の 山、マウントフジ。','三神が 初めて 現れた 場所……','そして、この 世界が 生まれ変わる 場所だ。'],K);mz.visible=true;kfCam(0,-1.2,0.95,1.2);await kfSay(el,'angry',['……やめるんじゃ！ 三神の 力は、人が あつかえる ものでは ない！','昔 あの 山で 何が 起きたか……忘れた わけでは あるまい！'],E);
  ki.kfRy=0;G.shakeT=0.8;sfx('bump');await kfSay(ki,'angry',['だまれ！！'],K);await kfSay(ki,'sad',['……おれは ずっと、だれにも 認められなかった。','どれだけ 力を 見せても……だれも おれを 見ようと しなかった。','だが、あの方は ちがう。','あの方だけが、おれの 力を 認めて くださった。'],K);await kfSay(el,'sad',['キヨシ……。おまえも また、悲しい 男じゃな……'],E);await kfSay(ki,'angry',['……あわれむな！ ミネゾーウ！ 行くぞ！'],K);
  kfFlash();G.shakeT=1.2;await say(['ギャオオオ……ッ！！'],'ミネゾーウ');await Promise.all([walkTo(ki,-0.2,-3.4,4.4),walkTo(el,1.2,-3.4,3.6)]);kfGone(mp,ki);kfGone(mp,el);mz.userData.rider('kiyoshi');mz.userData.rider('elder');setFace(player,'surprise');
  await say(['わしの ことは 心配するな！','……すまん。本当の ことを 話せなくて……','おまえは、おまえの 信じる 道を 行け！'],E);await say(['小僧！ 追いかけて 来るなら 来るが いい！','終末の 山で、すべてが 終わる！ そして……あの方の 世界が 始まるのだ！'],K);
  G.camAt=[4,6.4,-6];G.camZoom=1.25;sfx('bump');tween(1.0,k=>{mz.rotation.y=Math.PI*k;});await mz.userData.fly([0.6,0,-4.6],[2,6,-14],1.6,'in');await mz.userData.fly([2,6,-14],[14,5.4,-70],3.2);mp.g.remove(mz);mp.mons=(mp.mons||[]).filter(m=>m.parent!==mz);setFace(player,'sad');
  await say(['（おじいちゃーーん！！）','ミネゾーウは、終末の 山の ほうへ 消えていった……']);G.camAt=null;G.camZoom=0.7;await wait(500);await say(['……あれ……？ 体に 力が 入らない……','戦いの 疲れが、一気に 押しよせて きた……']);setFace(player,'shut');kfDark(1);await wait(1500);await fade(1);
  F.towerDone=1;kfHeal();G.lastHeal={map:'oamiC',spawn:'nurse'};await goMap('oamiC','door',true);kfDark(0);kfHold();player.grp.position.set(0,0,0.6);camT.copy(player.grp.position);player.st.faceT=Math.PI/2;setFace(player,'shut');const m2=G.map,sr=kfCast(m2,'shirasato',1.5,0.6,-Math.PI/2),S='シラサト';await fade(0);await wait(500);await say(['……お、目が 覚めたか。'],'？？？');setFace(player,'surprise');lookAt(player,sr);await wait(400);setFace(player,'normal');
  await kfSay(sr,'smile',['ぼくは シラサト。この 町の ジムリーダーさ。'],S);await kfSay(sr,'normal',['ブラックタワーの 屋上から、黒い 鳥が 飛び立つのが 見えてね。','かけつけたら、きみが 倒れていたんだ。','……何が あったのか、聞かせて くれるかい？'],S);await fade(1);await wait(700);await fade(0);await say(['シラサトに、これまでの ことを 話した……']);
  await kfSay(sr,'sad',['……そうか。おじいさんが 終末の 山へ……','マウントフジは けわしい 山だ。簡単には 近づけない。'],S);await kfSay(sr,'normal',['でも、あきらめちゃ だめだ。','きみは ひとりで、あの 塔を 上りきったんだろう？','その 強さが あれば、道は 必ず ひらける。'],S);
  await kfSay(sr,'smile',['……そうだ、ぼくの ジムで 待ってるよ。','もっと 強く なって、いどんで 来い！ じゃあな！'],S);await walkTo(sr,1.5,2.4,3);await kfRun(m2,sr,[[0.3,3.4]],3);await say(['（おじいちゃん……必ず 助けに 行くからね！）']);kfEnd();}
