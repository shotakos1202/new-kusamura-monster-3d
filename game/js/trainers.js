// trainers: トレーナー（目が合ったら勝負）
// team は [モンスターid, レベル]。rate は賞金の倍率（賞金＝いちばん高いレベル × rate）
const TRAINERS={
  r1_kenta:{cls:'むしとり',name:'ケンタ',rate:20,team:[['denmushi',3],['piyotto',3]],look:{style:'short',hair:0x3a2a1a,top:0x8ad04a,topD:0x6ab03a,pants:0x6a5a3a,cap:0xf0c040},
    pre:['あ！ きみ、トレーナーだね！','つかまえたばかりの むしモンスターで 勝負だ！'],win:'うわー！ まけちゃった！',after:['むしモンスターは 進化すると すごいんだぞ。','もっと 草むらで さがしてみよう！']},
  r1_takumi:{cls:'しょうねん',name:'タクミ',rate:30,team:[['piyotto',4],['koroishi',4]],look:{style:'spiky',hair:0x2a2a2a,top:0x2f6fd1,topD:0x2457a8,pants:0x3b3b5c},
    pre:['目と目が あったら 勝負の 合図！','いくぞ！'],win:'くっそー、きみ 強いな！',after:['タイプの 相性を 考えて 戦うと いいよ。','ほのおは くさに、みずは ほのおに 強いんだ。']},
  r1_miho:{cls:'おねえさん',name:'ミホ',rate:40,team:[['mizutama',5],['happaru',5]],look:{style:'bun',hair:0x8a4a2a,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8,boot:0x8a5a32},
    pre:['あら、かわいい モンスターね。','わたしの 子たちと 勝負しましょ！'],win:'まあ、お見事！',after:['この先は ハナサキタウン。','町には モンスターを 回復できる 施設が あるのよ。']},
  r1_test:{cls:'テスト用',name:'トレーナー',rate:20,team:[['piyotto',4],['denmushi',4]],look:{style:'short',hair:0x2a2a2a,top:0xff8a3a,topD:0xe06a1a,pants:0x3b3b5c,cap:0xff8a3a},
    pre:['テスト用の トレーナーだよ。','手持ちと レベルは、開発モードの「トレーナー」で 変えられるよ！'],win:'テスト おわり！',after:['開発モードの「トレーナー」で「倒した記録を消す」と、また 戦えるよ。']},
  hs_gorou:{cls:'ジムトレーナー',name:'ゴロウ',rate:40,team:[['koroishi',7],['kirakoro',8]],look:{style:'short',hair:0x3a2a1a,top:0x8a7a5a,topD:0x6a5a3a,pants:0x4a3a2a,band:true},
    pre:['イワイさんに 挑む 前に、おれの 岩を 砕いてみろ！'],win:'くっ……！ 砕かれたか！',after:['イワイさんの いわは、おれより ずっと かたいぞ。','みずや くさの 技を 用意しておけ！']},
  hs_iwai:{cls:'ジムリーダー',name:'イワイ',rate:100,team:[['kirakoro',9],['koroishi',10],['iwamogu',12]],look:{style:'short',hair:0x5a4a3a,top:0xa0805a,topD:0x806040,pants:0x4a3a2a,boot:0x3a2a1a,beard:true},
    pre:['よく来たな。わしが ハナサキジムの リーダー、イワイだ。','岩は かたく、動じない。','おまえの モンスターとの きずな、この岩で ためさせてもらおう！'],win:'……見事！ わしの 岩が 砕かれるとはな。',
    after:['ガンセキバッジは、おまえが 一人前の トレーナーに なった 証だ。','北の まよいの もりは、道が 入り組んでおる。','モンスターと 力を 合わせて 進むのだぞ。'],
    onWin:async()=>{const N='ジムリーダーの イワイ';G.flags.badges=G.flags.badges||{};G.flags.badges.hanasaki=1;await say(['見事な 戦いだった。','この ガンセキバッジを 受け取るがよい。'],N);sfx('get');await say(['ガンセキバッジを 手に入れた！']);
      G.bag.superpotion=(G.bag.superpotion||0)+2;await say(['それと、これも 持っていけ。']);sfx('get');await say(['いいくすりを 2個 もらった！']);await say(['バッジが 増えるほど、どうぐやの 品ぞろえも 増える。','また 強くなったら、いつでも 顔を 見せに来い。'],N);}},
};
function trainerDone(id){return !!(G.flags.trainers&&G.flags.trainers[id]);}
// マップにトレーナーを置く。ry はトレーナーが向いている方向（この方向に視線が伸びる）
function addTrainer(mp,id,x,z,ry,sight){const T=TRAINERS[id];const c=addNPC(mp,T.look,x,z,ry,null,(c,dt)=>{if(!c.trWalking)turnTo(c,c.trRy,dt,4);});
  c.trainer=Object.assign({id,sight:sight||5.5},T);c.trRy=ry;c.onTalk=async()=>trainerTalk(c);return c;}
async function trainerTalk(c){const T=c.trainer;if(trainerDone(T.id)){await say(T.after,T.cls+'の '+T.name);return;}await trainerBattle(c);}
// 「！」の吹き出し
function exclaim(c){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#fff';g.strokeStyle='#222';g.lineWidth=4;g.beginPath();g.arc(32,30,24,0,6.3);g.fill();g.stroke();g.fillStyle='#e23';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('！',32,31);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));s.scale.set(0.6,0.6,1);s.position.set(0,2.2,0);s.renderOrder=10;c.grp.add(s);return s;}
// 視線のチェック（フィールドの毎フレーム）
function trainerSight(){if(G.mode!=='field'||dlg.open||!G.map||!G.team.some(m=>m.hp>0))return;const p=player.grp.position;
  for(const c of G.map.npcs){const T=c.trainer;if(!T||trainerDone(T.id)||c.trBusy)continue;const dx=p.x-c.grp.position.x,dz=p.z-c.grp.position.z;const fx=Math.sin(c.trRy),fz=Math.cos(c.trRy);
    const along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);if(along>0.3&&along<T.sight*(inp.crouch?0.55:1)&&side<0.9&&Math.abs((player.st.y||0)-(c.grp.position.y||0))<1){c.trBusy=true;trainerSpot(c);return;}}}
async function trainerSpot(c){G.mode='trans';inp.keys.clear();inp.jx=inp.jz=0;const ex=exclaim(c);sfx('enc');await wait(700);c.grp.remove(ex);
  const p=player.grp.position,d=Math.hypot(p.x-c.grp.position.x,p.z-c.grp.position.z);if(d>1.3){c.trWalking=true;const k=(d-1.1)/d;await walkTo(c,c.grp.position.x+(p.x-c.grp.position.x)*k,c.grp.position.z+(p.z-c.grp.position.z)*k,3.2);c.trWalking=false;}
  lookAt(player,c);c.talking=true;await trainerBattle(c);c.talking=false;c.trBusy=false;}
async function trainerBattle(c){const T=c.trainer;G.mode='trans';await say(T.pre,T.cls+'の '+T.name);
  const team=T.team.map(([id,lv])=>newMon(id,lv));const who=T.cls+'の '+T.name;const res=await startBattle(team[0],false,{id:T.id,who,cls:T.cls,name:T.name,team,i:0,win:T.win,prize:Math.max(...T.team.map(x=>x[1]))*T.rate});
  if(res==='win'&&T.onWin){G.mode='trans';c.talking=true;lookAt(player,c);await T.onWin(c);c.talking=false;G.mode='field';}}
