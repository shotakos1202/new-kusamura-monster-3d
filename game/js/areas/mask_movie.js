// areas/mask_movie：マウントフジ 山頂の ムービー「仮面が 外れる」。仮面を 外す 手（顔は まだ 見せない）→ 7ばんどうろの 思い出の 続き（今度は 兄が ふりむく）→ 同じ 構図で 今の 兄の 顔 → 肩に 手
// 道具は movie.js・route7_movie.js（rmMemory）・raid_movie.js（rdBegin）。前後の 流れは shumaku.js の fsTerui。返り値：えらんだ 答えまで 進んだら true（スキップで 答えて いなければ false）
const MK_AIR=[0x3e4260,16,64,0.74,0xd8dcff,0.58,0xa6b0dc],MK_WARM=[0x6a6680,20,80,1.02,0xffe0b8,0.70,0xc8c4e0];
const MK_V='radial-gradient(circle at 50% 48%,rgba(10,10,28,0) 46%,rgba(8,8,22,.74))',MK_W='radial-gradient(circle at 50% 48%,rgba(238,242,244,0) 46%,rgba(238,242,244,.88) 88%)';
const MK_UP={armR:[-1.24,-0.55,-0.40],elbowR:[-1.39,0.09,0]},MK_MID={armR:[-0.67,-0.05,-0.08],elbowR:[-1.0,0,-0.48]},MK_LOW={armR:[0.08,0,0.06],elbowR:[-0.62,0,-0.10]};
/* 仮面を 手に うつす（顔に あった ときの 向きの まま、手と いっしょに 動く） */
function mkGrab(km){let m=null;if(km.grp.traverse)km.grp.traverse(o=>{if(o.name==='Mask')m=o;});setPart(km,'Mask',false);const e=cineJoint(km,'elbowR');if(!m||!m.clone||!m.parent||!e||!e.attach)return null;const c=m.clone();c.name='MaskHand';c.visible=true;m.parent.add(c);c.updateWorldMatrix(true,true);e.attach(c);return c;}

async function kmMask(mp,km){const g=mp.g,M0='仮面の男',NI='兄さん',NP=[0,-12.6],NK=[0,-14.9],LIE=[0.62,0.075,-14.25];let ans=false;
  await fade(1);bgm('');const DAY=rdBegin(mp);await rmReady(km);cineAir(MK_AIR);cineTone(MK_V,1,0);km.talking=false;fmPut(player,NP[0],NP[1],Math.PI);fmPut(km,NK[0],NK[1],0);setFace(player,'normal');setFace(km,'sad');
  const layMask=c=>{if(!c)return;g.attach(c);c.position.set(...LIE);c.rotation.set(-1.32,0.05,0.5);};
  // 1 雪の 山頂。勝負の あと
  cineSfx('wind',10);cineCam({p:[4.3,0.75,-11.6],l:[0,1.0,-13.8],f:36,w:1.9},{p:[3.7,0.85,-11.9],l:[0,1.05,-13.8]},4.6,{e:k=>k});await cF(0);await cW(2.6);
  cineCam({p:[0.55,1.32,-13.1],l:[0,1.34,-14.9],f:27,w:0.45},{p:[0.36,1.34,-13.4],l:[0,1.35,-14.9]},5.2);cinePose(km,{head:[0.14,0,0]},1.2);await cineCap(M0,'……強く なったな。本当に。',{c:km,sec:2.9,gap:0.3});
  // 2 手が、仮面に かかる
  cinePose(km,Object.assign({head:[0.05,0,0]},MK_UP),1.3);cineCam({p:[0.42,1.30,-13.8],l:[0.02,1.36,-14.9],f:25,w:0.34},{p:[0.32,1.32,-13.95],l:[0.03,1.36,-14.9]},2.6);await cW(1.35);cineSfx('heart');await cW(0.9);
  // 3 うしろから：仮面が 外れる。主人公だけが、その 顔を 見る
  let hm=mkGrab(km);cineSfx('step');cineCam({p:[1.30,1.42,-16.3],l:[-0.22,1.20,-13.6],f:34,w:1.15},{p:[1.15,1.42,-16.15],l:[-0.20,1.22,-13.5]},4.2,{e:k=>k});cinePose(km,Object.assign({head:[0.02,0,0]},MK_MID),1.1).then(()=>cinePose(km,Object.assign({head:[0.0,0,0]},MK_LOW),1.1));await cW(1.5);setFace(player,'surprise');cinePose(player,{head:[-0.05,0,0],armL:[-0.2,0,-0.16],armR:[-0.2,0,0.16],elbowL:-0.35,elbowR:-0.35},0.3);cineSfx('heart');await cW(1.3);
  // 雪に 落ちる 仮面
  cineCam({p:[0.95,0.34,-13.45],l:[LIE[0],0.12,LIE[2]],f:28,w:0.42},{p:[0.85,0.30,-13.58]},2.8);if(hm&&!CINE.skip){g.attach(hm);const T=[-1.32,0.05,0.5];hm.position.set(LIE[0],1.1,LIE[2]);await cT(0.38,k=>{hm.position.y=cMix(1.1,LIE[1],k);hm.rotation.set(cMix(-0.5,T[0],k),cMix(0.6,T[1],k),cMix(-0.4,T[2],k));},cIn);}else await cW(0.38);cineSfx('cane');await cT(0.26,k=>{if(hm){hm.position.y=LIE[1]+0.07*Math.sin(k*3.14);hm.rotation.z=0.5+0.12*Math.sin(k*3.14);}});await cW(1.7);
  // 4 思い出の 続き：今度は、兄が ふりむく
  cineTone('#eef2f4',1,0.6);await cW(0.65);const D0=CINE.skip||window.__fsAuto?null:await rmMemory(mp);
  if(D0){const te=D0.te,X=D0.X,q=te.grp.position;cineCam({p:[X-0.10,1.00,3.0],l:[X-0.10,0.95,-3.5],f:36,w:2.1},{p:[X-0.06,1.04,2.6],l:[X-0.02,1.0,-5.0]},4,{e:k=>k});cineTone(MK_W,1,0.7);await cW(0.9);await cineCap('','兄さん……！',{sec:1.3,gap:0});
    te.st.goto=null;const z=q.z;cinePose(te,{head:[-0.05,0.35,0]},0.5);cineCam({p:[X+0.62,1.24,z+2.1],l:[X+0.25,1.32,z],f:27,w:0.5},{p:[X+0.44,1.28,z+1.75],l:[X+0.25,1.36,z]},5.6,{e:cOut});player.grp.visible=false;await cW(0.7);bgm('kizuna');const r0=te.grp.rotation.y;cT(1.25,k=>{te.grp.rotation.y=te.st.faceT=te.kfRy=cMix(r0,0.08,k);},cE);setFace(te,'smile');cinePose(te,{head:[0.06,0,0]},0.9);await cW(1.0);
    await cineCap(NI,'父さんを 見つけて、\nすぐ 帰って くるよ。',{c:te,face:'smile',sec:3.0,gap:0.1});cineTone('#eef2f4',1,0.55);await cW(0.6);player.grp.visible=true;D0.off();}
  // 5 同じ 構図で、今の 顔
  layMask(hm);cineAir(MK_AIR);cineTone(MK_V,1,1.1);if(!D0)bgm('kizuna');fmPut(player,NP[0],NP[1],Math.PI);fmPut(km,NK[0],NK[1],0.08);setFace(km,'sad');setFace(player,'surprise');cinePose(km,{head:[0.06,0,0]},0.01);cineCam({p:[0.19,1.28,-13.15],l:[0,1.36,-14.9],f:27,w:0.5},{p:[0.10,1.32,-13.45],l:[0,1.37,-14.9]},4.2,{e:k=>k});cineSfx('wind',9);await cW(2.6);
  cineCam({p:[-0.30,1.34,-14.4],l:[0,1.38,-12.6],f:25,w:0.36},{p:[-0.16,1.36,-13.9],l:[0,1.39,-12.6]},5.4);cinePose(player,{head:[-0.05,0,0]},0.4);await cineCap('','（……え……！？）',{sec:1.5,gap:0.15});await cineCap('','（兄……さん……！？）',{sec:2.1,gap:0.2});
  // 6 再会
  cineCam({p:[2.5,1.15,-12.5],l:[0,1.12,-13.8],f:35,w:1.5},{p:[2.15,1.18,-12.6],l:[0,1.14,-13.8]},4.2);await cineCap(NI,'……久しぶりだな。',{c:km,face:'smile',sec:2.4});cineCam({p:[0.50,1.33,-13.35],l:[0,1.35,-14.9],f:26,w:0.42},{p:[0.38,1.34,-13.5],l:[0,1.36,-14.9]},9);cinePose(km,{head:[0.26,0,0]},0.6);await cineCap(NI,'ずっと だましてて、ごめんな。',{c:km,face:'sad',sec:2.7});cinePose(km,{head:[0.04,0,0]},0.7);await cineCap(NI,'父さんを 捜す 旅の 途中で、\n黒服の 計画を 知ってしまったんだ。',{c:km,face:'normal',sec:4.2});
  cineCam({p:[-1.15,0.50,-12.5],l:[0.0,0.74,-14.9],f:50,w:1.05},{p:[-1.0,0.54,-12.6],l:[0.02,0.76,-14.9]},4.6);await cineCap(NI,'だから 仮面を つけて、\nやつらの 中に もぐりこんだ。',{c:km,face:'normal',sec:3.8});
  cineCam({p:[-0.75,1.40,-11.4],l:[0.05,1.28,-14.6],f:32,w:0.85},{p:[-0.65,1.40,-11.7],l:[0.05,1.29,-14.6]},8.5);await cineCap(NI,'4番道路で おまえを 見たときは、\nあせったよ。',{c:km,face:'smile',sec:3.4});await cineCap(NI,'……おまえだけは、\n巻きこみたく なかったんだ。',{c:km,face:'sad',sec:3.4,gap:0.1});
  // 7 主人公の 答え
  setFace(player,'sad');cinePose(player,{head:[0.20,0,0],armL:[-0.12,0,-0.05],armR:[-0.12,0,0.05],elbowL:-0.35,elbowR:-0.35},0.9);cineCam({p:[0.45,1.22,-14.0],l:[0,1.33,-12.6],f:26,w:0.40},{p:[0.32,1.24,-13.9],l:[0,1.35,-12.6]},5);await cW(1.5);
  if(!CINE.skip){const sk=cineDom().sk;sk.style.display='none';const c=await choose(['ずっと 捜してたんだよ！','……ちがってて ほしかった。']);sk.style.display='block';ans=true;
    // 8 歩みよる 兄。肩に 手を おく
    setFace(player,c===0?'angry':'sad');const hd=cineJoint(player,'head'),tear=hd&&hd.add?mk(SP(0.018,8,6),M(0xbfe6ff,{emissive:0x5a9ad0}),0.105,0.20,0.205,hd,false):null;cinePose(player,{head:[-0.06,0,0]},0.3);cineSfx('drop');cT(2.2,k=>{if(tear){tear.position.y=0.20-0.13*k;tear.position.z=0.205-0.012*k;}},cIn);await cW(1.0);setFace(player,'sad');
    cineAirTo(MK_AIR,MK_WARM,6);cineTone(MK_V,0.35,5);cineCam({p:[2.3,1.22,-12.2],l:[0,1.14,-13.4],f:34,w:1.2},{p:[1.75,1.28,-12.35],l:[0,1.20,-12.95]},4.6);await cineWalk(km,0,-13.12,1.0);cinePose(km,{head:[0.10,0,0],armR:[-1.35,0,-0.40],elbowR:[-0.20,0,0]},0.7);await cW(0.75);cineSfx('shine');cinePose(player,{head:[0.16,0,0]},0.8);
    cineCam({p:[0.98,1.42,-12.2],l:[0.06,1.34,-13.0],f:30,w:0.55},{p:[0.86,1.42,-12.12],l:[0.04,1.35,-13.0]},8);const L=c===0?['……うん。知ってる。\nぜんぶ、見てた。','ひとりで よく がんばったな。']:['……そうだよな。\n敵の 中に いたんだ。','こわかったろ。……ごめんな。'];await cineCap(NI,L[0],{c:km,face:c===0?'smile':'sad',sec:3.0});await cineCap(NI,L[1],{c:km,face:c===0?'smile':'sad',sec:2.8,gap:0.1});
    setFace(player,'smile');cinePose(player,{head:[-0.06,0,0]},0.8);const b=fsLight(mp,0,-12.9,0xffe6b8,1.3,18);cT(2.5,k=>{b.material.opacity=0.10*k;});cineCam({p:[-2.5,1.15,-12.0],l:[0,1.12,-12.9],f:36,w:1.1},{p:[-4.4,1.35,-11.2],l:[0,1.35,-13.0],f:40,w:1.9},4.2);await cW(3.4);await cF(1);g.remove(b);if(tear&&tear.parent)tear.parent.remove(tear);}
  // しあげ（スキップしても 同じ 形）。仮面は 雪の 上に のこる
  await cF(1);if(!hm)setPart(km,'Mask',false);CINE.poses.delete(km);cineRest(km);if(hm)layMask(hm);player.grp.visible=true;fmPut(player,NP[0],NP[1],Math.PI);fmPut(km,0,-14.6,0);km.kfRy=0;km.st.goto=null;setFace(player,ans?'normal':'surprise');setFace(km,'normal');rdFinish(DAY);if(ans===false)bgm('kizuna');fsHim(km,1.3);await fade(0);return ans;}
