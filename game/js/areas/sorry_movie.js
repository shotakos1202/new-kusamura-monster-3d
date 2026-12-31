// sorry_movie：クリアの あと。父さんが、村の みんなに あやまる ムービー（2026-12-27 オーナー採用）
/* タツヤの お祝いの あと、つぎに 村へ 出た ときに 1回だけ。終わると F.faSorry＝1、襲撃で ちらばった 木箱も かたづく */
async function smSorry(mp){const TO='父さん',GE='大工の ゲンさん',UM='ウメばあさん',P=player,g=mp.g;kfHold();bgm('');await fade(1);
  mp.npcs.slice().forEach(c=>kfGone(mp,c));if(!window.__fsAuto)await Promise.race([Promise.resolve(npcLoad('konishi')).catch(()=>0),new Promise(r=>setTimeout(r,6000))]);
  const put=(o,x0,z0,x,z,ry)=>{const c=addNPC(mp,o,x0,z0,ry,null,(q,dt)=>turnTo(q,q.kfRy,dt,6));fmPut(c,x,z,ry);return c;},W=-Math.PI/2,E=Math.PI/2,bow=(c,a,h,hd,sec)=>{const q=c.grp.position,x0=q.x,x1=c.bx-h*Math.sin(a);cT(sec,k=>{q.x=cMix(x0,x1,k);},cE);return cinePose(c,a?{root:[0,h*(1-Math.cos(a)),0],rootR:[a,0,0],legL:-a,legR:-a,head:[hd,0,0]}:{},sec);};/* 足は まっすぐの まま、腰から おじぎ（東を 向いて いる とき） */
  const fa=kfCast(mp,'konishi',-1.5,16.2,E),ge=put(sL('gramp',{band:true,top:0xc87a3a,topD:0xa05a2a}),12.4,9,1.35,15.9,W),um=put(sL('gran'),-2.7,1.5,2.0,17.1,W-0.25),ha=put(sL('boy',{hair:0x6a4a2a,top:0x5a9a5a,topD:0x3a7a3a}),-3.6,9.6,2.5,15.0,W+0.2),mn=put({style:'short',hair:0x3a2a1a,top:0x5aa84a,topD:0x3a8a3a,cap:0x3a6ad0,pants:0x5a4a3a},0.4,7,3.3,16.3,W);
  fa.bx=-1.5;setFace(fa,'sad');[ge,um,ha,mn].forEach(c=>setFace(c,'normal'));player.st.y=null;player.st.v=[0,0];fmPut(P,-6.4,16.7,E);setFace(P,'normal');
  cineStart(mp);await cineWarm();bgm('kizuna');const TL=()=>W0()<0.85,W0=()=>innerWidth/innerHeight,far=(a,b,sec)=>cineCam(...[a,b].map(q=>TL()?Object.assign({},q,{p:[-5.0,q.p[1],22.0],l:[0.1,1.0,16.2],w:2.2}):q),sec);/* たて長：南の 森に カメラが 入らない ように、ななめから */
  far({p:[-0.4,3.0,24.4],l:[0.5,1.1,15.8],f:36,w:3.7},{p:[-0.2,2.5,23.2],l:[0.6,1.0,15.9],f:34,w:3.6},6.0);await fade(0);await cineCap('','村の 広場。\n父さんが、村の みんなの 前に 立って いた。',{sec:4.4});
  // 1 つげる
  cineCam({p:[0.95,1.52,18.2],l:[-1.45,1.42,16.2],f:26,w:0.66},{p:[0.70,1.52,17.9],l:[-1.45,1.45,16.2]},7.5);await cineCap(TO,'……この 村を おそった、黒服の 集団。',{c:fa,face:'sad'});await cineCap(TO,'つくったのは……わたしです。',{c:fa,face:'sad',sec:3.6});
  cineSfx('heart');[ge,um,ha,mn].forEach(c=>setFace(c,'surprise'));cineCam({p:[-1.0,1.55,19.8],l:[2.2,0.98,15.9],f:32,w:1.65},{p:[-0.8,1.50,19.5],l:[2.2,1.0,15.9]},4);await cineCap(GE,'コニシ……。おまえが……！？',{c:ge,face:'surprise',sec:2.8});
  // 2 あやまる
  cineCam({p:[1.0,1.30,19.6],l:[-1.2,1.12,16.2],f:30,w:1.0},{p:[0.8,1.22,19.4],l:[-1.15,1.06,16.2]},8.5);await cineCap(TO,'こわい 思いを させました。\n家も、畑も、めちゃくちゃに して……。',{c:fa,face:'sad'});await bow(fa,0.72,0.66,0.30,1.2);setFace(fa,'shut');await cineCap(TO,'本当に……申しわけ ありませんでした。',{mute:1,sec:4.0});
  cineCam({p:[-0.3,1.35,18.5],l:[1.35,1.08,15.9],f:27,w:0.62},{p:[-0.1,1.35,18.3],l:[1.35,1.10,15.9]},7);await cW(0.8);await cineCap(GE,'……ばかやろう。',{c:ge,face:'angry',sec:2.0});await cineCap(GE,'あの 日から しばらく、\n村の 子は ひとりじゃ ねむれなかったんだぞ。',{c:ge,face:'angry'});
  // 3 となりに 立つ
  cineCam({p:[-2.4,1.7,21.4],l:[-2.0,0.95,16.3],f:32,w:1.7},{p:[-1.9,1.5,20.4],l:[-1.7,0.92,16.4],w:1.3},4.4);await cineWalk(P,-1.7,17.15,2.0);P.st.faceT=E;P.grp.rotation.y=E;await cineCap('','きみは、父さんの となりに 立った。',{sec:2.8});
  fa.kfRy=E-0.55;bow(fa,0,0,0,0.9);setFace(fa,'surprise');cineCam({p:[1.2,1.45,20.0],l:[-1.55,1.18,16.6],f:28,w:1.05},{p:[1.0,1.42,19.7],l:[-1.55,1.18,16.6]},8);await cineCap(TO,'……おまえは、いいんだ。\nこれは、わたしが……',{c:fa,face:'sad',sec:3.6});setFace(P,'sad');await cineCap('','（ぼくも、いっしょに あやまる。）',{sec:2.8});
  fa.kfRy=E;setFace(P,'shut');P.bx=-1.7;bow(P,0.60,0.42,0.22,1.0);await bow(fa,0.72,0.66,0.30,1.2);setFace(fa,'shut');await cW(1.4);
  // 4 こたえ
  [ha,mn].forEach(c=>setFace(c,'sad'));cineCam({p:[-0.4,1.40,19.6],l:[1.95,1.10,17.0],f:27,w:0.72},{p:[-0.2,1.38,19.4],l:[1.95,1.12,17.0]},9.5);await cineCap(UM,'……コニシ。小さい ころ、うちの 柿を とって、\nあやまりに 来た ことが あったねえ。',{c:um,face:'normal'});await cineCap(UM,'あのときと、おんなじ 顔を しとるよ。',{c:um,face:'smile'});
  bow(fa,0,0,0,1.2);bow(P,0,0,0,0.9);setFace(P,'normal');setFace(fa,'sad');
  cineCam({p:[-0.3,1.35,18.5],l:[1.35,1.08,15.9],f:27,w:0.62},{p:[-0.1,1.35,18.3],l:[1.35,1.10,15.9]},12);await cineCap(GE,'すぐに ゆるせるとは、言わねえ。',{c:ge,face:'normal'});await cineCap(GE,'だが、直す 所は まだ いくらでも ある。\n……手を 貸せ、コニシ。',{c:ge,face:'normal'});await cineCap(GE,'人の ために うごくのは、\nむかしから 得意だったろうが。',{c:ge,face:'smile'});
  cineCam({p:[0.95,1.55,17.6],l:[-1.45,1.46,16.2],f:24,w:0.56},{p:[0.75,1.55,17.4],l:[-1.45,1.50,16.2]},6);await cineCap(TO,'……はい。\n何年 かかっても。',{c:fa,face:'sad',sec:4.0});
  // 5 その日から
  far({p:[-0.2,2.3,22.8],l:[0.6,1.0,15.9],f:34,w:3.6},{p:[-0.5,3.4,24.4],l:[0.4,1.4,15.2],f:40,w:3.8},7);[ha,mn,um,ge].forEach(c=>setFace(c,'smile'));setFace(P,'smile');cW(1.2).then(()=>cW(0).then(async()=>{for(let i=0;i<5&&!CINE.skip&&CINE.on;i++){cineSfx('cane');await cW(0.62);}}));await cineCap('','その 日から、村には\n父さんの かなづちの 音が ひびくように なった。',{sec:5.4});
  await fade(1);$('fade').style.opacity=1;[fa,P].forEach(c=>{CINE.poses.delete(c);cineRest(c);});player.st.auto=null;cineEnd();G.flags.faSorry=1;await goMap('village','title',true);kfHold();await fade(0);kfEnd();saveGame('auto');}
