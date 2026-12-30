// areas/ura：裏エンディング。図鑑 150体 → 長老が 池の ひみつを 話す → 最初の 相棒と ユイラを 連れて 話す → ムービー（assets/video/ura-ending.mp4。作り方は tools/ura/）→ 151体目 ミナモリが 仲間に なる（バトルは なし）
const UR_ID='minamori';
/* 進化した あとも 同じ 相棒と 見なす */
function urLine(id){const L=[];while(id&&MON[id]&&!L.includes(id)){L.push(id);id=MON[id].evo&&MON[id].evo.to;}return L;}
const urFull=()=>DEX.length>1&&DEX.every(id=>id===UR_ID||G.dex.caught[id]);
function urNeed(){const s=G.flags.starter,L=MON[s]?urLine(s):['hinokon','mizutama','happaru'].flatMap(urLine);return {st:G.team.some(m=>L.includes(m.id)),yu:G.team.some(m=>m.id==='yuira'),n:MON[s]?MON[s].n:''};}
const urMovie=()=>{bgm('');return playOpening('video/ura-ending.mp4','裏エンディング',true);};
async function urElder(){const F=G.flags,E='長老',el=G.map&&G.map.elder;if(F.gameClear&&!G.bag.pocketbox){/* この しくみの 前に クリアした データ */kfHold();if(el)lookAt(player,el);await fsGiveBox(el);kfEnd();return;}if(F.minamoriGot)return urAfter(el);if(!urFull())return fsElderLines();
  if(!F.urTold){kfHold();if(el)lookAt(player,el);await kfSay(el,'surprise',['おお……！ その ずかんは……！','150体、すべて……。よくぞ、よくぞ やりとげた！'],E);if(!jingle('badge'))sfx('get');await say(['モンスターずかんが 完成した！']);
    await kfSay(el,'smile',['この 村から、これほどの 旅人が 出るとはのう。','わしは、うれしいぞ。……ほんとうに。'],E);await wait(500);
    await kfSay(el,'sad',['……ぜんぶ 話したと 言ったが、あれは うそじゃ。','ひとつだけ、まだ おまえに 話して おらん ことが ある。'],E);setFace(player,'surprise');
    await kfSay(el,'sad',['村の 池は、昔は もっと 大きかった。','その 深い 底で、いまも ひとり、おまえを 待って いる 者が おる。'],E);await say(['（ぼくを、待って いる……？）']);
    await kfSay(el,'normal',['名前は、わしの 口からは 言えん。','思い出すのは、おまえで なければ ならんのじゃ。'],E);F.urTold=1;await urAsk(el);kfEnd();if(el)setFace(el,'normal');return;}
  const q=urNeed();if(!q.st||!q.yu){await urAsk(el);if(el)setFace(el,'normal');return;}
  kfHold();if(el)lookAt(player,el);await kfSay(el,'normal',['……そろった ようじゃな。','村の 池の 前で、その 縦笛を 吹いて みなさい。','小さい ころ、おまえが いつも 吹いて いた あの 曲を。'],E);
  if(await choose(['池へ 行く','あとに する'])!==0){await kfSay(el,'normal',['うむ。心の 準備が できたら、おいで。'],E);kfEnd();return;}
  await kfSay(el,'sad',['……ずっと 黙って いて、すまなんだ。','さあ、行って おあげ。'],E);await urGo();}
/* 足りない 相棒を 教える */
async function urAsk(el){const q=urNeed(),L=[];if(!G.flags.urYu){G.flags.urYu=1;await kfSay(el,'normal',['あの子を 起こせるのは、ユイラだけじゃ。','ユイラはな……おまえの 父さんが 消えた、あの 雨の 夜に 生まれた。'],'長老');await kfSay(el,'sad',['あの夜、わしは 見たんじゃ。','泣いて おる おまえの 前で、池から ひとつ、光が のぼるのをな。'],'長老');await kfSay(el,'normal',['しっぽの 種に 宿る 願いは、ひとつ。','じゃが……それを 願った 者は、ふたり おる。'],'長老');setFace(player,'surprise');await say(['（ふたり……？ ぼくと、もう ひとり……？）']);}if(!q.st)L.push(q.n?'最初の 相棒 '+q.n:'最初に もらった 相棒');if(!q.yu)L.push('願いの 子 ユイラ');
  await kfSay(el,'normal',L.length?[L.join('と、')+'。','手持ちに 入れて、もう一度 わしに 話しかけて おくれ。']:['心の 準備が できたら、もう一度 わしに 話しかけて おくれ。'],'長老');}
async function urGo(){const F=G.flags,E='長老';G.fsScene=1;await fade(1);const r=await urMovie();
  await goMap('village','elderDoor',true);kfHold();const mp=G.map,g=await fsMon(mp,UR_ID,0.95,9.40,0,12.35,-0.45),el=kfCast(mp,'elder',10.75,12.55,-1.0),yu=await fsMon(mp,'yuira',0.62,7.35,0,13.05,1.1);const p=player.grp.position;p.set(8.20,0,12.40);player.st.y=null;player.st.faceT=0.8;player.grp.rotation.y=0.8;G.noFol=true;camT.copy(p);kfCam(9.2,12.95,0.62);bgm('village');await fade(0);
  if(r==='error')await say(['（ムービーを 読みこめませんでした。','あとで 長老に 話すと、もう一度 見られます）']);
  await wait(500);await say(['リィ……ン……♪'],'ミナモリ');setFace(player,'smile');await say(['ひんやりした、でも あたたかい 手が、そっと ぼくの 手を にぎった。']);
  if(yu){await say(['ユイッ！'],'ユイラ');await urWalk(yu,8.95,12.95);await say(['ユイラが かけよると、しっぽの 種が、あたたかく 光りだした。']);const sk=fsSparks(mp,9.15,0,12.7,0xffd890,20,1.4);yu.userData.sk=sk;sfx('reveal');await wait(700);await say(['「だれかに、会いたい」','「もう一度、会いたい」'],'種の 声');await say(['ふたりの 願いは、ずっと 前から ひとつだった。','そして 今、その 願いが かなった！']);}
  kfFaceTo(el,player);await kfSay(el,'sad',['……おかえり、ミナモリ。','長い あいだ、ひとりに して すまなんだな。'],E);await kfSay(el,'smile',['もう 池の 底で 待たんでも よい。','これからは、ふたりで どこへでも 行って おいで。'],E);
  F.minamoriGot=1;await fsJoin(UR_ID,85);await say(['ずかんに、151番目の ページが ふえた！']);await fade(1);fsGone(mp,g);if(yu){if(yu.userData.sk)yu.userData.sk.off();fsGone(mp,yu);}kfGone(mp,el);G.fsScene=0;kfEnd();G.mode='trans';await fade(0);G.mode='field';}
/* ユイラが 歩く */
async function urWalk(m,x,z){const a=m.position.x,b=m.position.z;m.rotation.y=Math.atan2(x-a,z-b);await tween(0.8,k=>{m.position.x=a+(x-a)*k;m.position.z=b+(z-b)*k;m.position.y=Math.abs(Math.sin(k*9.4))*0.12;});m.position.y=0;m.rotation.y=0.9;}
/* 図鑑の 説明：裏エンディングの あとは、ユイラの ひみつが 書きたされる */
function dexDesc(id){return id==='yuira'&&G.flags.minamoriGot?'雨の 夜、池の 上と 底で 重なった「会いたい」と いう 願いから 生まれた。しっぽの 種は、願いが かなった 今も あたたかく 光って いる。放つ 技の タイプに 合わせて、姿の 色を 変える。':MON[id].ds;}
async function urAfter(el){const E='長老';await kfSay(el,'smile',['おお、来たか。','ミナモリは、元気に して おるかの。'],E);const c=await choose(['あの日を 思い出す（ムービー）','話を する']);
  if(c===0){kfHold();await fade(1);const r=await urMovie();bgm(G.map.song||'inside');await fade(0);if(r==='error')await say(['（ムービーを 読みこめませんでした。','電波の よい 所で、もう一度 ためして ください）']);kfEnd();return;}
  await kfSay(el,'smile',['ユイラと ミナモリは、仲よう して おるか。','同じ 願いから つながった ふたりじゃ。……きょうだいの ような ものかも しれんのう。'],E);await kfSay(el,'smile',['池の 水が、前より すんで 見えるのう。','……おまえの 笛が、毎朝 聞こえて いた ころの ようじゃ。'],E);if(el)setFace(el,'normal');}
