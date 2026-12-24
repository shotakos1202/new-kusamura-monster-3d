// areas/raid_movie：とよっちょむらの 襲撃の ムービー。rdArrive＝村に 着いた とき、rdTaken＝キヨシに 勝った あと、長老が 連れ去られる。道具は movie.js、前後の 流れは kurofuku.js の kfRaidMap・kfRaid
const RD_AIR=[0xa0604c,16,78,0.80,0xff9a68,0.42,0xb88078],RD_DUSK=[0x5a4658,14,80,0.62,0xe89a88,0.44,0x9080a8];
const RD_V='radial-gradient(circle at 50% 50%,rgba(70,14,0,.12) 40%,rgba(24,6,8,.66))';
/* 燃える 音（ぱちぱち） */
function rdCrackle(n){for(let i=0;i<n;i++)cT(rnd(0,n*0.22)).then(()=>cineSfx('spark'));}
/* 炎と 火の粉、屋根の むこうに のぼる 黒い 煙。off() で 消す */
function rdFire(mp){const g=mp.g,F=[],S=[],m=cineMotes(g,0,0.2,2,0xff9a50,80,13,6,0.032);
  if(!window.__fsAuto){[[-11,4.6,1],[12.4,2.2,1],[-5.2,13.2,0.8],[9.6,-6,1.1],[2.7,9.5,0.75],[-13,12.8,0.9]].forEach(([x,z,k])=>{const w=cineGlow(0xff3008,4.5*k);w.position.set(x,1.1,z);w.material.opacity=0.34;g.add(w);F.push({s:w,w:1});for(let i=0;i<20;i++){const q=cineGlow([0xff2a06,0xff4a10,0xff8020][i%3],0.6);g.add(q);F.push({s:q,x,z,k,p:Math.random(),v:rnd(0.8,1.4),dx:rnd(-0.55,0.55),dz:rnd(-0.4,0.4)});}});
    [[-9,-9,1.2],[8,-13,1.4],[-17,-3,1.0],[17,-2,1.1]].forEach(([x,z,k])=>{for(let i=0;i<15;i++){const q=cineGlow(0x040203,1);q.material.blending=THREE.NormalBlending;g.add(q);S.push({s:q,x,z,k,p:(i+Math.random()*0.5)/15,a:rnd(0,6)});}});}
  CINE.ticks.push((dt,t)=>{F.forEach((o,i)=>{if(o.w){o.s.material.opacity=0.30+Math.sin(t*13+i)*0.06;return;}const u=(t*0.95*o.v+o.p)%1;o.s.position.set(o.x+o.dx*(1-u*0.7)+Math.sin(t*5+i)*0.06,0.45+u*1.8*o.k,o.z+o.dz*(1-u*0.7));o.s.scale.set((0.95-0.6*u)*o.k,(1.35-0.7*u)*o.k,1);o.s.material.opacity=0.50*(1-u)*Math.min(1,u*7);});
    S.forEach(o=>{const u=(t*0.055+o.p)%1;o.s.position.set(o.x+u*3.4+Math.sin(o.a+t*0.3)*0.5*u,1.5+u*13*o.k,o.z);o.s.scale.setScalar((2.4+u*7)*o.k);o.s.material.opacity=0.95*Math.min(1,u*8)*(1-u*u);});});
  return{off(){F.concat(S).forEach(o=>{g.remove(o.s);o.s.material.dispose();});m.off();}};}
function rdBegin(mp){cineStart(mp);const f=fieldScene.fog,S=CINE.sav,DAY=[f&&f.color&&f.color.getHex?f.color.getHex():0xc08a78,f?f.near:24,f?f.far:54,S.sun,S.sunC,S.hemi,S.hemiC];kfDark(0);G.camAt=null;player.st.v=[0,0];player.st.y=null;return DAY;}
function rdFinish(DAY){cineAir(DAY);CINE.poses.delete(player);cineRest(player);player.st.y=null;player.st.v=[0,0];cineEnd();}

/* ---------- 1 村に 着く ---------- */
async function rdArrive(mp){const {ki,el,a,b,kd,os}=mp.raid,N='黒服の 男',N2='黒服の 女',M='なぞの 男',E='長老';await fade(1);bgm('');const DAY=rdBegin(mp);await rmReady(ki,el,a,b,kd,os);const F=rdFire(mp);cineAir(RD_AIR);cineTone(RD_V,1,0);fmPut(player,0,19,Math.PI);setFace(player,'normal');
  // 煙の 空 → 走ってくる 主人公
  cineSfx('wind',8);rdCrackle(26);cineCam({p:[3.2,1.6,15.6],l:[-1.5,6.8,-2],f:44,w:2.6},{p:[3.0,1.7,15.2],l:[-1.0,2.2,-2]},3.6);await cF(0);bgm('shadow');await cW(3.0);
  cineCam({p:[0.9,0.75,7.6],l:()=>[0,1.22,Math.max(9.4,player.grp.position.z)],f:38,w:0.9},{p:[0.75,1.0,7.5]},3.0);const run=cineWalk(player,0,10.0,4.4);await cW(1.0);setFace(player,'surprise');await run;cinePose(player,{rootR:[0.08,0,0],head:[-0.08,0,0],armL:[-0.35,0,-0.2],armR:[-0.35,0,0.2],elbowL:-0.7,elbowR:-0.7},0.3);await cineCap('','（村が……！？）',{sec:1.5,gap:0.1});
  // 荒らされた 村
  cineCam({p:[0.5,2.1,12.6],l:[0,1.2,3],f:48,w:3.0},{p:[0.3,2.9,13.4],l:[0,1.6,0]},4.2);await cineCap('','とよっちょむらは、\nめちゃくちゃに 荒らされて いた……',{sec:3.2});
  cineCam({p:[-0.4,1.25,5.0],l:[-2.0,1.18,7.2],f:34,w:0.9},{p:[-0.7,1.25,4.9],l:[-2.1,1.18,7.2]},1.9);cineSfx('cane');await cW(1.5);
  // 長老を かこむ 黒服
  fmPut(el,6.4,3.9,-Math.PI/2);fmPut(a,7.5,3.3,-1.0);fmPut(b,5.9,5.5,2.6);fmPut(ki,4.2,4.4,Math.PI/2-0.2);setFace(el,'angry');setFace(a,'angry');cineCam({p:[3.2,1.55,6.9],l:[6.2,1.15,4.0],f:34,w:1.5},{p:[3.6,1.45,6.5],l:[6.2,1.18,4.0]},7);await cineCap(N,'森の 神の モンスターは\nどこに いる！',{c:a});await cineCap(N2,'この じいさん、\nちっとも 口を 割らないわ。',{c:b});
  cineCam({p:[5.05,1.22,4.25],l:[6.4,1.30,3.9],f:30,w:0.45},{p:[5.20,1.24,4.20],l:[6.4,1.32,3.9]},4);await cineCap(E,'……おまえたちに 話す ことなど、\n何も ない。',{c:el,face:'angry'});
  cineCam({p:[5.9,0.80,5.1],l:[4.25,1.42,4.4],f:33,w:0.6},{p:[5.7,1.05,5.0],l:[4.25,1.50,4.4]},6.5);await cineCap(M,'かまわん。\nアジトで ゆっくり 聞けば いい。',{c:ki,face:'normal'});await cineCap(M,'すべては……あの方の ために。',{c:ki});
  cineSfx('heart');cineCam({p:[5.25,1.24,4.18],l:[6.4,1.33,3.9],f:26,w:0.36},{p:[5.50,1.27,4.11],l:[6.4,1.35,3.9]},8);setFace(el,'surprise');await cW(0.7);await cineCap(E,'……「あの方」、か。',{c:el,face:'sad'});await cineCap(E,'……そうか。やはり、おまえたちの\n後ろに いるのは……',{c:el});
  setFace(player,'angry');cineCam({p:[0.55,1.36,8.2],l:[0,1.46,10.0],f:28,w:0.42},{p:[0.35,1.38,8.4],l:[0,1.48,10.0]},3);await cineCap('','（おじいちゃんを 助けなきゃ！）',{sec:2.2,gap:0.1});await cF(1);
  F.off();fmPut(ki,4.4,4.6,-Math.PI/2);fmPut(el,6.6,3.8,-Math.PI/2);fmPut(a,7.8,3.4,-Math.PI/2);fmPut(b,6.0,5.4,-Math.PI/2);setFace(el,'angry');setFace(ki,'normal');setFace(a,'normal');fmPut(player,0,10.0,Math.PI);rdFinish(DAY);bgm(mp.song);if(typeof camT!=='undefined'&&camT.set)camT.set(0,0,10.0);await fade(0);}

/* ---------- 2 長老が 連れ去られる ---------- */
async function rdTaken(mp){const {ki,el,a,b,kd,os,g3}=mp.raid,M='なぞの 男',K='キヨシ',E='長老',p=player.grp.position;await fade(1);bgm('');const DAY=rdBegin(mp);await rmReady(ki,el,a,b);const F=rdFire(mp);cineAir(RD_AIR);cineTone(RD_V,1,0);mp.blocks=[];kfGone(mp,g3);[kd,os].forEach(c=>kfGone(mp,c));
  fmPut(player,1.0,4.9,Math.PI/2+0.1);fmPut(ki,4.2,4.5,-Math.PI/2);fmPut(el,6.4,3.5,-Math.PI/2);fmPut(a,6.9,2.85,-Math.PI/2);fmPut(b,6.3,4.4,-Math.PI/2);setFace(ki,'normal');setFace(el,'sad');setFace(player,'angry');
  // 1 キヨシが 名のる
  cineSfx('wind',7);rdCrackle(16);cineCam({p:[-0.5,1.5,6.0],l:[3.6,1.25,4.5],f:32,w:1.2},{p:[-0.2,1.45,5.8],l:[3.8,1.28,4.5]},6);await cF(0);await cineCap(M,'……おもしろい。\n子どもの くせに、いい 目を している。',{c:ki,face:'smile'});
  cineSfx('cane');cineCam({p:[2.75,0.62,5.15],l:[4.2,1.42,4.5],f:32,w:0.55},{p:[2.60,0.70,5.05],l:[4.2,1.46,4.5]},4);await cineCap(M,'おれの 名は キヨシ。\nおぼえて おけ。',{c:ki,face:'normal'});
  bgm('shadow');cinePose(ki,{armR:[-1.45,0,0.5],elbowR:-0.1},0.25);await cineCap(K,'ひきあげるぞ。\nじじいを 連れていけ！',{c:ki,face:'angry',sec:2.6,gap:0.1});cinePose(ki,{},0.3);
  // 2 かけよる 主人公。つえの ひとふり
  cinePose(a,{armL:[-0.9,0,0.35],elbowL:-0.5},0.3);cinePose(b,{armR:[-0.9,0,-0.35],elbowR:-0.5},0.3);cineCam({p:[4.9,1.35,6.3],l:[6.45,1.15,3.6],f:32,w:0.95},{p:[4.7,1.35,6.1],l:[6.2,1.15,3.6]},2.2);setFace(el,'surprise');cineSfx('step');await cW(1.3);
  cineCam({p:[1.3,0.95,8.3],l:[2.6,1.02,4.7],f:44,w:1.9},{p:[1.2,0.9,8.0],l:[2.3,1.0,4.7]},2.6);cineCap('','（おじいちゃん！！）',{sec:1.2,gap:0});await cineWalk(player,2.75,4.75,4.6);
  cinePose(ki,{armR:[-2.5,0,0.25],elbowR:-0.3},0.12);await cW(0.12);cinePose(ki,{armR:[-0.35,0,0.12],elbowR:0,rootR:[0.12,0,0]},0.09);await cW(0.08);cineSfx('boom');CINE.shake=0.07;cT(0.6,k=>{CINE.shake=0.07*(1-k);});cineTone('rgba(255,240,230,1)',0.5,0);cinePuff(mp.g,3.6,4.6,0x8a7060,18,4.2,1.5);cT(0.06).then(()=>cineTone(RD_V,1,0.4));setFace(player,'surprise');
  cinePose(player,{root:[0,0.02,0],rootR:[-0.55,0,0],armL:[-1.5,0,-0.7],armR:[-1.5,0,0.7],elbowL:-0.3,elbowR:-0.3,legL:-0.7,legR:-0.4,kneeL:0.5,kneeR:0.7,head:[0.3,0,0]},0.1);await cT(0.42,k=>{p.x=cMix(2.75,0.7,k);},cOut);cineSfx('step');const KN={root:[0,-0.36,0],rootR:[0.18,0,0],legL:-1.5,kneeL:1.62,ankleL:0,legR:0.05,kneeR:1.60,ankleR:0.6,armL:[-0.75,0,0.05],elbowL:-0.5,armR:[-0.45,0,0.12],elbowR:-0.15,head:[0.30,0,0]};cinePose(player,KN,0.22);cinePuff(mp.g,0.7,4.8,0x8a7060,10,1.4,1.0);await cW(1.0);cinePose(ki,{},0.4);
  // 3 長老が ふりむく
  fmPut(el,0.5,0.8,0);fmPut(a,1.25,0.35,Math.PI-0.4);fmPut(b,-0.25,0.35,Math.PI+0.4);cinePose(player,Object.assign({},KN,{head:[-0.18,0,0]}),0.5);player.st.faceT=Math.PI-0.05;player.grp.rotation.y=Math.PI-0.05;cineCam({p:[-0.55,1.05,2.9],l:[0.5,1.18,0.8],f:32,w:0.8},{p:[-0.35,1.10,2.6],l:[0.5,1.22,0.8]},4.5);await cineCap(E,'わしの ことは 心配するな！',{c:el,face:'angry',sec:2.4});
  bgm('kizuna');cineCam({p:[0.10,1.20,2.35],l:[0.5,1.28,0.8],f:27,w:0.40},{p:[0.28,1.22,2.05],l:[0.5,1.30,0.8]},7);await cineCap(E,'……すまん。おまえには、\n話しておくべき ことが あった……',{c:el,face:'sad'});
  // 4 走る。手を のばす
  const go=(c,x,z,s,d)=>cT(d||0).then(()=>cineWalk(c,x,z,s));el.kfRy=Math.PI;fmPut(ki,1.0,-1.6,Math.PI);fmPut(el,0.1,-2.6,Math.PI);fmPut(a,0.75,-3.1,Math.PI);fmPut(b,-0.55,-3.1,Math.PI);cinePose(a,{},0.01);cinePose(b,{},0.01);const W=Promise.all([go(ki,0.7,-19,1.9),go(el,0.1,-21,2.0),go(a,0.75,-21.5,2.0),go(b,-0.55,-21.5,2.0)]);
  cineAirTo(RD_AIR,RD_DUSK,7);cineCam({p:[-0.75,1.0,7.3],l:[0.35,1.05,-3],f:38,w:1.3},{p:[-0.6,1.05,6.8],l:[0.25,1.05,-6]},2.6);setFace(player,'sad');await cW(1.0);cinePose(player,{},0.4);await cW(0.5);const rn=cineWalk(player,0.1,-6.6,4.3);cinePose(player,{armR:[-1.75,0,0.05],elbowR:-0.1},0.5);await cW(0.55);
  cineCam({p:()=>[-0.55,0.95,p.z-2.9],l:()=>[0.1,1.12,p.z],f:36,w:0.8},null,2.2);cineCap('','（待って……！　おじいちゃんを……！）',{sec:1.7,gap:0});await rn;
  // 5 とどかない
  cineSfx('step');cinePose(player,{root:[0,-0.20,0],rootR:[0.75,0,0],armR:[-2.4,0,0.05],elbowR:-0.05,armL:[-1.3,0,-0.4],elbowL:-0.4,legL:-0.8,kneeL:1.3,legR:0.5,kneeR:0.9,head:[-0.55,0,0]},0.22);await cT(0.32,k=>{p.z=cMix(-6.6,-7.5,k);},cOut);cinePuff(mp.g,0.1,-7.6,0x8a7060,12,1.5,1.1);cineSfx('boom');CINE.shake=0.02;cT(0.4,k=>{CINE.shake=0.02*(1-k);});cinePose(player,Object.assign({},KN,{root:[0,-0.38,0],rootR:[0.34,0,0],armR:[-1.95,0,0.02],elbowR:-0.05,head:[-0.42,0,0]}),0.25);
  cineCam({p:[0.75,0.62,-5.0],l:[0.05,1.05,-9.5],f:34,w:0.9},{p:[0.60,0.70,-5.3],l:[0.05,1.10,-12]},4.4);await cW(2.6);bgm('');cineSfx('wind',9);await cW(0.8);
  cineCam({p:[0.66,0.80,-9.65],l:[0.1,1.02,-7.6],f:30,w:0.5},{p:[0.42,0.70,-9.5],l:[0.1,0.95,-7.6]},6);cinePose(player,Object.assign({},KN,{root:[0,-0.38,0],rootR:[0.40,0,0],armR:[-0.85,0,0.10],elbowR:-0.25,armL:[-0.85,0,-0.10],elbowL:-0.25,head:[0.28,0,0]}),1.6);await cineCap('','（おじいちゃん……っ！！）',{sec:2.2});
  setFace(player,'shut');const hj=cineJoint(player,'head');await cW(0.5);cinePose(player,Object.assign({},KN,{root:[0,-0.38,0],rootR:[0.40,0,0],armR:[-1.7,0,0.10],elbowR:-0.7,armL:[-0.85,0,-0.10],elbowL:-0.25,head:[0.45,0,0]}),0.35);await cW(0.38);cinePose(player,Object.assign({},KN,{root:[0,-0.38,0],rootR:[0.46,0,0],armR:[-0.72,0,0.10],elbowR:-0.05,armL:[-0.85,0,-0.10],elbowL:-0.25,head:[0.55,0,0]}),0.09);await cW(0.08);cineSfx('cane');CINE.shake=0.02;cT(0.3,k=>{CINE.shake=0.02*(1-k);});await cW(0.8);
  // 6 引いて いく
  [ki,el,a,b].forEach(c=>{c.grp.visible=false;});cineCam({p:[0.8,1.6,-3.4],l:[0.1,0.8,-8.2],f:42,w:1.8},{p:[2.2,6.2,3.0],l:[0.1,0.9,-9.0],f:46},7.5,{e:cE});rdCrackle(16);await cW(1.2);await cineCap('','黒服の 集団は 去っていった……\nでも、おじいちゃんの 姿は どこにも ない。',{sec:4.4});await cF(1);
  // しあげ
  F.off();[ki,el,a,b].forEach(c=>kfGone(mp,c));fmPut(player,0,5,Math.PI);rdFinish(DAY);}
