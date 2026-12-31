// areas/side：各地の お願いごと（サブミッション）と 追加シナリオ。しくみは js/quests.js
// 書き方：QUESTS に 題名・場所・段階ごとの「やること」・ごほうびを 書き、qOn('マップ',mp=>{…}) で 人と 物を 置く
const sB=()=>(G.flags.badges||{});
const SL={girl:{model:'mob_girl',style:'bun',hair:0x3a2414,top:0xe86a8a,topD:0xc85070,dress:true,pants:0xffd2a8,scale:0.8},boy:{model:'mob_boy',style:'spiky',hair:0x3a2414,top:0x4ab0e0,topD:0x2a90c0,scale:0.8},
  gran:{style:'bun',hair:0xdddddd,top:0x8a6ab0,topD:0x6a4a90,dress:true,pants:0xffd2a8},gramp:{style:'bald',beard:true,hair:0xdddddd,top:0x7a8a5a,topD:0x5a6a3a,pants:0x4a4a3a},
  man:{style:'short',hair:0x4a2e1a,top:0xd08a4a,topD:0xb06a2a,pants:0x4a4a5a},lady:{style:'bun',hair:0x8a4a2a,top:0x5ab0a0,topD:0x3a9080,dress:true,pants:0xffd2a8}};
const sL=(k,o)=>Object.assign({},SL[k],o||{});
// 見た目の 部品
const sTh=(k,f)=>g=>pkPut(g,'th_'+k,f||TH[k],0,0,0);
const sPlank=sTh('plank'),sMush=sTh('mush'),sBox=g=>pkPut(g,'p_crate',PROP.crate.f,0,0,0,0.2,1.2),sPaper=sTh('paper'),sPearl=sTh('pearl'),sStone=sTh('stone');
const sFlower=c=>sTh('fl'+c,thFlower(c)),sBag=c=>sTh('bag'+c,thBag(c)),sValve=c=>sTh('vl'+c,thValve(c)),sMask=c=>sTh('mk'+c,thMask(c));
const sLamp=g=>{thLampBody(g);const l=mk(SP(0.17,10,8),M(0x5a5a60),0,2.51,0,g);g.userData.lamp=l;};
// 集める 場所を まとめて 置く：全部 集まったら 段階2へ
function sPick(mp,id,spots,m,line,all,o){spots.forEach(([x,z],i)=>qThing(mp,x,z,Object.assign({m,show:()=>qS(id)===1&&!qHas(id,i+((o&&o.off)||0)),act:async()=>{if(o&&o.need){const ok=await o.need();if(!ok)return;}sfx('get');const total=(o&&o.total)||spots.length,n=qBit(id,i+((o&&o.off)||0));await say([].concat(typeof line==='function'?line(i):line,n>=total?all:['（'+n+'／'+total+'）']));if(n>=total)qGo(id,2);}},o&&o.th||{})));}
async function sTrBattle(c,id){kfHold();lookAt(player,c);const r=await kfBattle(c,id);if(r)G.mode='field';return r;}

/* ===== 第1章 ===== */
QUESTS.v_hide={t:'村の かくれんぼ',a:'とよっちょむら',w:'女の子 ミナ',ch:1,st:['村の どこかに かくれた 3人の 子を 見つける。（{b}／3）','ミナに 報告する。'],rw:{ball:5,potion:2}};
qOn('village',mp=>{const id='v_hide',N='ミナ',S=[[-14.4,6.4,'boy',{}],[20.6,7.4,'girl',{hair:0xe0b060}],[13.4,12.8,'boy',{hair:0x8a4a2a,top:0xe0a030}]];
  qNpc(mp,sL('girl'),3.6,12.6,Math.PI,async()=>{const s=qS(id);
    if(!s){if(!qReady(id)){await say(['長老さまの ところに 行くの？ いいなあ。'],N);return;}await qAsk(id,N,['あっ、いいところに！','いま みんなで かくれんぼ してるんだけど、だれも 見つからないの！','3人とも かくれるのが 上手 すぎるのよ……。いっしょに さがして くれない？'],['やった！ 家の うらとか、村の はしっこが あやしいと 思う！'],['えー。ひとりじゃ 見つからないよう。']);return;}
    if(s===1){await say(['まだ '+(3-qBits(id))+'人 かくれてる！','家の うらや、木の かげを 見てみて！'],N);return;}
    if(s===2){await say(['すごーい！ 3人とも 見つけちゃった！','かくれんぼの 達人だね！ これ、みんなから！'],N);await qEnd(id);return;}
    await say(['つぎは かけっこで 勝負だからね！'],N);},qMk(id,()=>qS(id)===2));
  S.forEach(([x,z,k,o],i)=>{const T=[['うわっ、見つかった！','ここなら ぜったい だいじょうぶだと 思ったのに～！'],['しーっ！ ……あれ？ ミナちゃんじゃない。','なーんだ、もう 出ていって いいのね。'],['zzz……はっ！','かくれてる うちに ねちゃってた！']][i];
    const c=qNpc(mp,sL(k,o),x,z,[Math.PI/2,-Math.PI/2,Math.PI][i],async()=>{await say(T,'かくれていた 子');sfx('get');const n=qBit(id,i);await say([n>=3?'3人 ぜんぶ 見つけた！ ミナに 知らせよう。':'かくれていた 子を 見つけた！（'+n+'／3）']);if(n>=3)qGo(id,2);},null,()=>qS(id)===1&&!qHas(id,i));});});

QUESTS.r1_race={t:'風より 速く！',a:'1ばんどうろ',w:'かけっこ好きの ソウ',ch:1,st:['ソウに 話しかけて、輪を ぜんぶ くぐる。（ダッシュを 使おう）'],rw:{potion:3,money:500}};
qOn('village',mp=>{const id='r1_race',N='ソウ',P=[[0,-31],[6,-38],[0,-47],[0,-56],[-7,-63],[0,-72],[0,-84]];
  qNpc(mp,sL('boy',{top:0xf0c030,hair:0x8a4a2a}),-3.4,-21.5,Math.PI/2,async()=>{const s=qS(id);
    if(!s){if(!qReady(id)){await say(['ぼくは この 道で いちばん 足が 速いんだ！'],N);return;}if(!await qAsk(id,N,['ねえ、きみ 足 速い？','ぼくが 並べた 輪を、時間内に ぜんぶ くぐれるか 勝負しない？'],['よーし！ ダッシュを 使わないと 間に合わないよ！']))return;}
    if(s>=99){await say(['きみには まいったよ！','ぼくも 毎日 練習して、もっと 速く なるんだ！','……もう一回 走る？'],N);}
    else await say(['準備は いい？ 光る 輪を 順番に くぐってね！'],N);
    if(await choose(['走る！','やめておく'])!==0)return;kfHold();for(const n of ['3','2','1']){toast(n,600);sfx('sel');await wait(700);}toast('スタート！',900);sfx('badge');G.mode='field';qRace(mp,P,24).then(async t=>{if(G.map!==mp)return;while(G.mode!=='field'||dlg.open)await wait(200);if(!t){await say(['時間切れ！ おしい！','ソウの ところへ もどれば、もう一度 走れるよ。']);return;}sfx('badge');await say(['ゴール！ タイムは '+t.toFixed(1)+'秒！']);if(!qDone(id)){await say(['おーい！ すごいよ！ ぼくより 速いや！','約束の ごほうび、受け取って！'],N);await qEnd(id);}});},qMk(id));});

QUESTS.h_honey={t:'消えた 花みつの びん',a:'ハナサキタウン',w:'お菓子屋の マルコ',ch:1,ready:()=>true,st:['町に のこされた 手がかりを 3つ 調べる。（{b}／3）','町の 東の 木かげが あやしい。犯人を さがす。','マルコに 花みつを とどける。'],rw:{superpotion:2,ball:5}};
qOn('hanasaki',mp=>{const id='h_honey',N='お菓子屋の マルコ';
  qNpc(mp,sL('man',{top:0xffffff,topD:0xe0e0e0,apron:0xf0a0b0,hair:0x2a1a10}),6.4,-13,-Math.PI/2,async()=>{const s=qS(id);
    if(!s){await qAsk(id,N,['ああ、なんてこった！','花まつりの お菓子に 使う、だいじな 花みつの びんが 消えたんだ！','だれかが 持っていったのかも しれない。手がかりを さがして くれないか？'],['たのもしい！ 店の まわりと、噴水の 近くを 調べてみてくれ。'],['うう……お祭りに 間に合わない……']);return;}
    if(s===1){await say(['手がかりは 見つかったかい？','町の あちこちに、何か 光る ものが 落ちている 気がするんだ。'],N);return;}
    if(s===2){await say(['小さな 足あとが いっぱいで、あまい においが 東へ……？','まさか、犯人は……！'],N);return;}
    if(s===3){await say(['おおっ、花みつだ！ しかも ひとしずくも へってない！','……え？ アリの モンスターが 巣へ はこぼうと してた？','ははは！ それだけ おいしそうだったって ことだな！'],N);await say(['あの子たちには、あとで お菓子の かけらを 届けておくよ。','本当に ありがとう！'],N);await qEnd(id);return;}
    await say(['きみの おかげで、花まつりの お菓子は 大評判さ！','アリの 子たちも、毎朝 店の 前で 待ってるんだ。'],N);},qMk(id,()=>qS(id)===3));
  sPick(mp,id,[[2.6,-19],[-6,-28],[5.4,-36]],null,i=>[['石畳に、点々と 小さな 足あとが つづいている。','ひとつや ふたつじゃない。ものすごい 数だ！'],['花びらに、きらきらした しずくが ついている。','なめてみると……あまい！ 花みつだ！'],['あまい においの する 草が、東へ むかって 倒れている。','何かを ひきずった あとの ようだ。']][i],['犯人は 東の 木かげに いる！']);
  qThing(mp,16.6,-34,{show:()=>qS(id)===2,col:0xffb030,m:sBag(0xf0a820),act:async()=>{kfHold();await say(['花みつの びんが あった！','……！ びんが 動いている！？']);sfx('enc');await say(['ハコビアリが とびだしてきた！']);const r=await startBattle(newMon('hakobiari',12),false);if(r!=='win'&&r!=='catch')return;await say(['ハコビアリは びんを 置いて、巣へ 帰っていった。','花みつの びんを 取りもどした！']);qGo(id,3);}});});

QUESTS.h_letter={t:'五十年目の 手紙',a:'ハナサキタウン',w:'おじいさん トクゾウ',ch:1,ready:()=>!!sB().hanasaki,st:['セセラギシティの フミさんに 手紙を 届ける。','ハナサキタウンの トクゾウさんに 返事を 届ける。'],rw:{revive:2,money:2000}};
qOn('hanasaki',mp=>{const id='h_letter',N='おじいさん トクゾウ';qNpc(mp,sL('gramp'),-6.6,-13,Math.PI/2,async()=>{const s=qS(id);
  if(!s){if(!qReady(id)){await say(['若いころは、わしも モンスターと 旅を したもんじゃ。','あのころの 相棒は、元気に しておるかのう。'],N);return;}await qAsk(id,N,['おお、イワイに 勝ったのか。ならば 森の 向こうへ 行くんじゃな？','……たのみが ある。この 手紙を、セセラギシティの フミさんに 届けて ほしいんじゃ。','五十年前に 書いて、ずっと 出せなかった 手紙でな。'],['すまんのう。フミさんは、川の 見える ところに 住んでいる はずじゃ。','……読んで もらえるだけで、わしは それで いい。'],['そうか……。あわてる ことは ない。五十年も 待ったんじゃから。']);return;}
  if(s===1){await say(['フミさんは、むかし いっしょに 旅を した 仲間なんじゃ。','けんか別れを して、それきりでな……'],N);return;}
  if(s===2){await say(['なんと、フミさんから 返事が！？','……どれどれ……','…………'],N);await say(['「ばかね。怒ってなんか いませんよ。','　来年の 春、いっしょに 花を 見ましょう」']);await say(['……はは。五十年、わしは 何を おそれて いたんじゃろうな。','ありがとう。言えなかった ことは、早く 言うに かぎる。','おまえさんも、会いたい 人には ちゃんと 会うんじゃぞ。'],N);await qEnd(id);return;}
  await say(['春が 待ち遠しいのう。花壇の 手入れを せんとな！'],N);},qMk(id,()=>qS(id)===2));});
qOn('seseragi',mp=>{const id='h_letter',N='おばあさん フミ';qNpc(mp,sL('gran',{top:0x5a8ad0,topD:0x3a6ab0}),-8,-92,Math.PI/2,async()=>{const s=qS(id);
  if(s===1){await say(['あら、わたしに 手紙？ どなたから……','……トクゾウさん！？'],N);await say(['フミさんは、ゆっくりと 手紙を 読んだ……']);await say(['まったく、あの 人ったら。','「きみの モンスターが 足を けがした とき、きつい ことを 言って すまなかった」ですって。','そんなの、とっくに ゆるして いたのに。……五十年も。'],N);await say(['待っててね。いま 返事を 書くから。','……はい、これを お願い できるかしら？'],N);sfx('get');await say(['フミさんの 返事を あずかった！']);qGo(id,2);return;}
  await say(s?['春に なったら、ハナサキの お花を 見に 行くのよ。','新しい 帽子を 買わなくちゃ！']:['川の 音を きいていると、旅を していた ころを 思い出すの。'],N);},()=>qS(id)===1?'?':'');});

QUESTS.r2_hive={t:'さわがしい 花畑',a:'2ばんどうろ',w:'ようほう家の ハチロー',ch:1,ready:()=>!!sB().hanasaki,wild:['2ばんどうろ',3],st:['2ばんどうろの 草むらで、野生の モンスターに 3回 勝つか 捕まえる。（{n}／3）','ハチローに 報告する。'],rw:{ballplus:3,superpotion:1}};
qOn('hanasaki',mp=>{const id='r2_hive',N='ようほう家の ハチロー';qNpc(mp,sL('man',{top:0xf0d060,topD:0xc8a838,cap:0xf0e8c8}),17,-64,-Math.PI/2,async()=>{const s=qS(id);
  if(!s){if(!qReady(id)){await say(['この あたりの 花は、とびきり あまい みつを 出すんだ。'],N);return;}await qAsk(id,N,['こまったなあ。野生の モンスターたちが そわそわ していて、ハチが こわがって 巣から 出てこないんだ。','きみの モンスターで、すこし 相手を してやって くれないかい？ 遊べば 落ちつくと 思うんだ。'],['ありがとう！ この 道の 草むらで、3回ほど たのむよ。']);return;}
  if(s===1){await say(['まだ そわそわ しているなあ。あと '+(3-(qF(id).n||0))+'回、たのむよ。'],N);return;}
  if(s===2){await say(['おお！ ハチたちが 花畑へ 飛んでいったぞ！','モンスターも ハチも、元気が あまって いただけなんだな。'],N);await say(['最近、どこの モンスターも 落ちつきが ないらしい。','……空の 上で、何かが 起きて いるのかねえ。'],N);await qEnd(id);return;}
  await say(['きみに もらった 元気で、今年の みつは 最高の できだよ！'],N);},qMk(id,()=>qS(id)===2));});

QUESTS.f_lost={t:'森の まいご',a:'まよいの もり',w:'お姉ちゃん カエデ',ch:1,st:['森の まん中あたりで、弟の モミジを さがす。','モミジを、森の 入口の カエデの ところへ 連れて帰る。'],rw:{superpotion:3,ballplus:2}};
qOn('forest',mp=>{const id='f_lost',N='カエデ',M1='モミジ',sis=qNpc(mp,sL('lady',{hair:0xb0502a,top:0xc85030,topD:0xa03a20}),4.4,-12,-Math.PI/2,async()=>{const s=qS(id);
    if(!s){await qAsk(id,N,['どうしよう……。弟の モミジが、森の おくに 入ったまま 帰ってこないの！','「まぼろしの モンスターを 見るんだ」って……。まん中の 道の ほうへ 走っていったわ。','お願い、さがして くれない？'],['ありがとう……！ わたしは、モミジが もどってきた ときの ために ここで 待ってる。'],['そうよね……森は あぶないものね……']);return;}
    if(s===1||(s===2&&!near())){await say(['モミジ……。こわがりの くせに、強がるんだから……'],N);return;}
    if(s===2){await fin();return;}
    await say(['モミジったら、もう「次は ぼくが 助ける ばんだ」って はりきってるの。'],N);},qMk(id)),kid=qNpc(mp,sL('boy',{hair:0xb0502a,top:0xe08030}),6,-88,0,async()=>{const s=qS(id);
    if(s===1){setFace(kid,'sad');await say(['ひっ！ ……あ、人だ……！'],M1);await say(['ぼ、ぼく、まいごじゃ ないからな！','ちょっと、帰り道が どっちか わからなく なっただけで……','…………うう……お姉ちゃん……'],M1);await say(['モミジが ついてくる ことに なった！','森の 入口の カエデの ところまで 連れて帰ろう。']);setFace(kid,'normal');qGo(id,2);qFollow(mp,kid);return;}
    await say([['ね、ねえ、手は つながなくて いいからな！'],['まぼろしの モンスター？ ……大きな 葉っぱの 翼が 見えたんだ。ほんとだぞ！'],['きみの モンスター、かっこいいなあ。']][Math.floor(Math.random()*3)],M1);},null,()=>qS(id)===1||qS(id)===2);
  if(qS(id)===2)qFollow(mp,kid);
  const near=()=>Math.hypot(kid.grp.position.x-sis.grp.position.x,kid.grp.position.z-sis.grp.position.z)<7;
  async function fin(){kfHold();kid.behave=null;await walkTo(kid,sis.grp.position.x-1.1,sis.grp.position.z+0.4,3.6);await say(['モミジ！！'],N);setFace(kid,'sad');await say(['お姉ちゃーん！！ うわあああん！'],M1);await say(['もう……！ 心配したんだから！','……でも、無事で よかった。'],N);await say(['ふたりは しっかりと 手を つないだ。','（……お兄ちゃんも、こんなふうに さがしに 来てくれたっけ。）']);await say(['本当に ありがとう！ これ、使って！'],N);kid.gone=true;await qEnd(id);kfEnd();}
  kfZone(mp,[-6,9,-19,-6],()=>qS(id)===2&&near(),()=>fin());});

QUESTS.f_mush={t:'ひかりだけの 研究',a:'まよいの もり',w:'きのこ博士 シメジ',ch:1,ready:()=>!!sB().hanasaki,st:['森で 光る「ひかりだけ」を 5つ さがす。（{b}／5）','シメジ博士に 渡す。'],rw:{candy:1,superpotion:2}};
qOn('forest',mp=>{const id='f_mush',N='きのこ博士 シメジ';qNpc(mp,sL('man',{hair:0x8a8a8a,top:0xffffff,topD:0xe0e0e0,cap:0xc84838}),-4.6,-9,Math.PI/2,async()=>{const s=qS(id);
  if(!s){if(!qReady(id)){await say(['しーっ。きのこは 大きな 声が きらいなんだ。'],N);return;}await qAsk(id,N,['きみ！ 森で、青く 光る きのこを 見なかったかね？','あれは「ひかりだけ」。ふつうは 百年に 一度しか 生えない きのこだ。','それが 最近、森の あちこちで 見つかるらしい！ 5つ 集めて きてくれんか！'],['すばらしい！ 暗い ところほど よく 光るぞ！']);return;}
  if(s===1){await say(['いま '+qBits(id)+'つか。西の 道、東の 水辺、おくの ほうも さがしてくれ！'],N);return;}
  if(s===2){await say(['おおおっ！ 5つも！ この 光……まちがいない！','……ふむ。古い 本に よると、ひかりだけは「森の 神の 心が ゆれる とき」に 生えるそうだ。','三年ほど 前から、森は ずっと ゆれて いるのかも しれんな……'],N);await qEnd(id);return;}
  await say(['研究室が 青く 光って、ねむれんのだよ。うれしい なやみだ！'],N);},qMk(id,()=>qS(id)===2));
  sPick(mp,id,[[-38,-35],[-1,-38],[20,-61],[-35,-97],[-2,-136]],sMush,['青く 光る ひかりだけを 見つけた！'],['5つ 集まった！ シメジ博士に 渡そう。'],{th:{col:0x6ad8ff}});});

/* ===== 第2章 ===== */
QUESTS.r3_nushi={t:'川の ぬしを さがせ',a:'3ばんどうろ',w:'つりびとの ハゼオ',ch:2,st:['3ばんどうろの 川べりで、大きな あわが 出ている ところを 調べる。','ハゼオに 報告する。'],rw:{superpotion:3,money:1500}};
qOn('seseragi',mp=>{const id='r3_nushi',N='つりびとの ハゼオ';qNpc(mp,sL('man',{cap:0x3a6a4a,top:0x5a8a6a,topD:0x3a6a4a}),9.6,-20,Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['しっ！ しずかに！','この 川には「ぬし」が いるんだ。岩だと 思って すわったら、動きだしてな……','ぼくの 竿も 弁当も、ぜんぶ 持って いかれた！ たのむ、仇を とってくれ！'],['ぬしは 岩に そっくりだ。川べりで、あわが 出ている ところが あやしいぞ！']);return;}
  if(s===1){await say(['川べりを よく 見るんだ。大きな あわが 出ている はずだ！'],N);return;}
  if(s===2){await say(['ぬしに 勝った！？ す、すごい！','えっ、ぼくの 竿も 弁当箱も、きちんと 川べりに 並べて あった？'],N);await say(['……ぬしは、ぼくが 川に 落とした ものを 拾って くれてたのか……','今度は、弁当を 半分こ するよ。'],N);await qEnd(id);return;}
  await say(['ぬしと ならんで 昼寝を する。これが 最高の 休日さ。'],N);},qMk(id,()=>qS(id)===2));
  qThing(mp,12.4,-33,{show:()=>qS(id)===1,col:0x8ad8ff,m:g=>{[[0,0.2],[0.3,0.34],[-0.25,0.42]].forEach(([x,y])=>mk(SP(0.13,8,6),M(0xd8f4ff,{transparent:true,opacity:0.7}),x,y,0,g,false));},act:async()=>{kfHold();await say(['ブクブクブク……','大きな 岩が、ゆっくりと 持ちあがった！']);G.shakeT=1;sfx('enc');const r=await startBattle(newMon('yadoiwa',18),false);if(r!=='win'&&r!=='catch')return;await say(['川の ぬしは 満足そうに 目を ほそめた。','そばに、釣り竿と 弁当箱が きれいに 並べて ある……']);qGo(id,2);}});});

QUESTS.s_flyer={t:'あやしくない アルバイト',a:'セセラギシティ',w:'サングラスの 男',ch:2,ready:()=>!!sB().hanasaki,end:()=>!!G.flags.villageAttack,st:['セセラギシティの 3か所に ビラを はる。（{b}／3）','サングラスの 男の ところへ もどる。'],rw:{money:300,ballplus:3}};
qOn('seseragi',mp=>{const id='s_flyer',N='サングラスの 男',c=qNpc(mp,kfLook('kodama'),-6,-79,Math.PI/2,async()=>{const s=qS(id);kfFaceTo(c,player);
    if(!s){await qAsk(id,N,['お、おい そこの！ ちょっと いいか？','おれさまは……えーと、ふつうの 会社の ふつうの 社員だ！ あやしくない！','この ビラを はる 仕事なんだけどよ、100枚 あるのに ひとりで やれって……ひどくね？','3枚だけでいい！ 手伝ってくれ！'],['マジか！ いいやつだな おまえ！','町の 目立つ ところに たのむぜ！'],['ちぇーっ。まって？ おれの たのみ方 悪い？']);return;}
    if(s===1){await say(['あと '+(3-qBits(id))+'枚！ たのんだぜ！','……うう、のりが 手に くっついて とれねえ……'],N);return;}
    if(s===2){await say(['おおーっ！ 終わったのか！ おまえ、天才か！？'],N);kfHold();await say(['コラァ！ いつまで やってんだ！！','ビラに 会社の 名前も 場所も 書いてねえぞ！ どうやって 応募 すんだよ！'],'遠くからの どなり声');setFace(c,'surprise');await say(['えっ！？ まって？ それ、おれ悪い！？'],N);await say(['こ、これ やるから、ここで 会った ことは ひみつな！','おまえ、弟みたいで 話しやすかったわ。じゃあな！'],N);await qEnd(id);c.gone=true;await kfRun(mp,c,[[0,-79],[0,-62]],6);await say(['サングラスの 男は あわてて 走っていった……','（……けっきょく、何の 会社 だったんだろう？）']);kfEnd();return;}},qMk(id,()=>qS(id)===2),()=>!G.flags.villageAttack&&!qDone(id)&&!!sB().hanasaki);
  sPick(mp,id,[[-14,-84],[4,-94],[-24,-101]],g=>{sTh('poster')(g);},i=>['ビラを はった！',['「なかま ぼしゅう！ 黒い 服 支給！」','「力を ためしたい 若者へ。三食 昼寝つき（うそ）」','「あの方の ために 働こう！ ※あの方が だれかは ひみつ」'][i]],['ぜんぶ はった！ ……なんだか、すごく あやしい ビラだ。'],{th:{h:1.9}});});

QUESTS.b_melon={t:'スイカわり 名人',a:'セセラギビーチ',w:'ビーチの ナツ',ch:2,st:['ナツに 話しかけて、スイカを わる。（声を よく 聞こう）'],rw:{superpotion:2,ballplus:2}};
qOn('beach',mp=>{const id='b_melon',N='ビーチの ナツ';const g=new THREE.Group(),[gx,gz]=qSpot(mp,4,-36);g.position.set(gx,0,gz);sTh('melon')(g);mp.g.add(g);
  qNpc(mp,sL('girl',{scale:0.9,top:0xffd84a,topD:0xe0b030,hair:0x2a1a10}),1.6,-35,Math.PI/2,async()=>{const s=qS(id);
    if(s>=99){await say(['スイカ、おいしかったね！ もう一回 やる？'],N);}else if(!s){if(!await qAsk(id,N,['ねえねえ、スイカわり しない？','目かくしを して、わたしの 声の とおりに 歩くの！'],['じゃあ、いくよー！ 声を よく 聞いててね！']))return;}
    else await say(['もう一回 やる？ 声を よく 聞いてね！'],N);
    if(await choose(['目かくしを する','やめておく'])!==0)return;kfHold();kfDark(1);await wait(900);const D=['まえ','みぎ','ひだり'],mix=[['まえ','まえ！ まっすぐ！'],['みぎ','ひだり……じゃなくて、みぎ！'],['ひだり','みぎの 反対！'],['まえ','そのまま そのまま！'],['みぎ','おはしを 持つ ほう！ ……あ、わたしは 右ききね！'],['ひだり','みぎに 行きすぎ！ もどって！']];let miss=0;const L=mix.sort(()=>Math.random()-0.5).slice(0,4);
    for(const [a,t] of L){await say([t],N);const i=await choose(D);if(D[i]===a)sfx('sel');else{miss++;sfx('bump');await say(['あっ、そっちじゃ ない～！'],N);}}
    await say(['いまだっ！ そこーっ！！'],N);if(miss>1){sfx('bump');await say(['……ボフッ。','砂を たたいて しまった……']);kfDark(0);await say(['おしーい！ もう一回 やろうよ！'],N);kfEnd();return;}
    kfFlash();G.shakeT=0.6;sfx('bump');await say(['パッカーン！！','スイカが きれいに われた！']);kfDark(0);kfHeal();await say(['すごーい！ 名人だ！ みんなで 食べよう！'],N);await say(['つめたい スイカを みんなで 食べた。','モンスターたちも 元気に なった！']);if(!qDone(id))await qEnd(id);kfEnd();},qMk(id));});

QUESTS.r4_lamp={t:'まっくらな 街道',a:'4ばんどうろ',w:'電気工の ボルト',ch:2,st:['でんきタイプの モンスターを 連れて、4つの 街灯を ともす。（{b}／4）','ボルトに 報告する。'],rw:{superpotion:3,money:2000}};
qOn('mirai',mp=>{const id='r4_lamp',N='電気工の ボルト';qNpc(mp,sL('man',{cap:0xf0c030,top:0x3a6ad0,topD:0x2a4aa0}),-4,-9,Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['まいったなあ。4ばんどうろの 街灯が、ぜんぶ 消えちまった。','夜に なると まっくらで、町の 人が こまってるんだ。','でんきタイプの モンスターが いれば、ひとつずつ ともせるんだが……。手伝って くれないか？'],['助かる！ この あたりの 草むらなら、プラグルが でんきタイプだぜ。']);return;}
  if(s===1){await say(['街灯は 4つ。道ぞいに 立ってるぜ。','手持ちに 元気な でんきタイプが いれば OKだ！'],N);return;}
  if(s===2){await say(['おおーっ！ 道が ぱっと 明るく なった！','……じつはな、消えたんじゃなく、だれかが 線を 切ったんだ。','夜中に 黒い 荷車が 何台も 通るのを、見た やつが いるらしい。気を つけろよ。'],N);await qEnd(id);return;}
  await say(['明るい 道は いいもんだ。きみの モンスターに よろしくな！'],N);},qMk(id,()=>qS(id)===2));
  [[-4,-18],[4,-33],[-4,-47],[4,-57]].forEach(([x,z],i)=>{const g=qThing(mp,x,z,{m:sLamp,h:1.2,keep:()=>true,show:()=>qS(id)===1&&!qHas(id,i),act:async()=>{const m=qHasType('elec');if(!m){await say(['街灯が 消えている。','でんきタイプの モンスターが いれば、ともせそうだ。']);return;}sfx('heal');kfFlash();const n=qBit(id,i);lit();await say([mName(m)+'の でんきで、街灯に あかりが ともった！（'+n+'／4）']);if(n>=4){qGo(id,2);await say(['ぜんぶの 街灯が ともった！ ボルトに 知らせよう。']);}}});const lit=()=>{if(qDone(id)||qHas(id,i))g.userData.lamp.material=M(0xffe9a0,{emissive:0xffc850,emissiveIntensity:1.2});};lit();});});

QUESTS.m_cargo={t:'波止場の 黒い 荷物',a:'ミライポート',w:'見習い記者 スズ',ch:2,ready:()=>!!sB().mirai,st:['町で 3つの うわさを 調べる。（{b}／3）','フェリー乗り場の 近くの、黒服の 見はりを 止める。','スズに 報告する。'],rw:{candy:1,money:3000,ballplus:3}};
qOn('mirai',mp=>{const id='m_cargo',N='見習い記者 スズ';qNpc(mp,sL('lady',{hair:0x2a2a4a,top:0xd84848,topD:0xa82a2a,cap:0x8a5a32}),4.4,-86,-Math.PI/2,async()=>{const s=qS(id);
    if(!s){if(!qReady(id)){await say(['わたし、ミライ新聞の 記者……の 見習い！ 特ダネ 募集中です！'],N);return;}await qAsk(id,N,['あなた、サトリさんに 勝った 人よね！？ 力を かして！','最近、この 町で モンスターが いなくなる 事件が つづいてるの。','わたしは、波止場の 黒い 荷物が あやしいと にらんでる。いっしょに 調べて くれない？'],['決まりね！ 町に のこった 手がかりを 3つ さがしましょう！']);return;}
    if(s===1){await say(['公園の あたりと、大通りと、町の 北。','記者の カンが、そう 言ってるの！'],N);return;}
    if(s===2){await say(['荷物は 波止場！ 見はりが いるはずだから、気を つけて！','わたしは 写真の 準備を するわ！'],N);return;}
    if(s===3){await say(['ばっちり 撮ったわ！ モンスターたちも、みんな 家に 帰れたって！','「黒服の 集団、モンスターを さらう！」……明日の 一面よ！'],N);await say(['……でも、気に なる ことが あるの。','荷物の 送り先は 山の 向こうの 大きな 町。','「三つの 神を さがす ための 実験用」って 書いて あった。','あなたも、気を つけてね。'],N);await qEnd(id);return;}
    await say(['わたしの 記事、読んでくれた？ 編集長に はじめて ほめられたの！'],N);},qMk(id,()=>qS(id)===3));
  sPick(mp,id,[[-20,-90],[2.6,-104],[-8,-136]],sPaper,i=>[['公園の ベンチに、貼り紙が 落ちている。','「うちの モフタヌを さがしています。夜の あいだに いなくなりました」'],['道に、黒い 布きれが 落ちている。','赤い 刃と、金色の 棒の ような もようが ついている……'],['車輪の あとだ。町の 北から、波止場へ つづいている。','とても 重い ものを はこんだ ようだ。']][i],['手がかりが そろった！ 波止場へ 行ってみよう。']);
  const on=()=>qS(id)===2,a=qNpc(mp,kfLook('kuro_m'),17,-116,Math.PI,()=>go(),null,on),b=qNpc(mp,kfLook('kuro_f'),19.6,-114.6,Math.PI,()=>go(),null,on),bx=qThing(mp,18.4,-111.8,{plain:1,m:sBox,show:on,act:()=>go()});const bx2=qThing(mp,20.6,-112,{plain:1,m:sBox,show:on,act:()=>go()});
  async function go(){kfHold();[a,b].forEach(c=>kfFaceTo(c,player));if(!trainerDone('sq_cargo1')){await kfAlert(a);await kfSay(a,'angry',['なんだ、おまえ！ ここは 立入禁止だ！'],'黒服の 男');await say(['箱の 中から、かなしそうな 鳴き声が 聞こえる……！']);setFace(player,'angry');}
    if(!await kfBattle(a,'sq_cargo1'))return;if(!await kfBattle(b,'sq_cargo2'))return;await kfSay(b,'surprise',['ま、まずいわ……。荷物が ばれたら、幹部さまに……！'],'黒服の 女');await kfSay(a,'angry',['ずらかるぞ！'],'黒服の 男');a.gone=b.gone=true;await Promise.all([kfRun(mp,a,[[12,-118],[2,-118]],6),wait(200).then(()=>kfRun(mp,b,[[12,-118],[2,-118]],6))]);
    sfx('open');await say(['箱を 開けると、モフタヌと ミミナガたちが とびだしてきた！','みんな、うれしそうに 町の ほうへ 走っていった。','カシャッ！']);await say(['特ダネ、いただきっ！'],'スズの 声');qGo(id,3);kfEnd();}});

QUESTS.mh_star={t:'星を よむ 人',a:'ミライの おか',w:'天文学者 ステラ',ch:2,st:['ステラの 星の 問題に 3つ 正解する。（丘の 2つの 石板に ヒントが ある）'],rw:{ballplus:5,candy:1}};
qOn('miraiHill',mp=>{const id='mh_star',N='天文学者 ステラ';qNpc(mp,sL('lady',{hair:0x3a3a7a,top:0x2a3a7a,topD:0x1a2a5a}),17,-31,-Math.PI/2,async()=>{const s=qS(id);
    if(s>=99&&G.flags.hzDone){await say(['空の さけめを、閉じて くれたのね。','三つ星が、前より ずっと やさしく 光って いるわ。'],N);return;}if(s>=99&&G.flags.starNight){await say(['……見て。三つ星の 下で、空が われて いる。','千年に 一度の 夜。どうか、気を つけて……。'],N);return;}if(s>=99){await say(['今夜も 三つ星が きれいよ。','……でも、空の 星だけが 少し ゆれて いるの。なぜかしら。'],N);return;}
    if(!s){if(!await qAsk(id,N,['こんにちは。わたしは 星を しらべて いるの。','星の 言い伝えを、どれくらい 知っている？ 3つの 問題に 答えられたら、いいものを あげるわ。'],['むずかしかったら、丘に ある 2つの 石板を 読んでみて。']))return;}
    if(await choose(['問題に 答える','まだ 考える'])!==0)return;const Q=[['夜空の「三つ星」は、何を あらわして いる？',['三人の 王さま','森と 空と 海の 神','三びきの 相棒'],1],['三つ星が 一列に ならぶのは、何年に 一度？',['十年','百年','千年'],2],['三つ星が ならぶ 山の 名前は？',['マウントフジ','ミライタワー','とがった いわの やま'],0]];
    for(const [q,o,a] of Q){await say([q],N);if(await choose(o)!==a){sfx('bump');await say(['うーん、ざんねん。','石板を 読んで、もう一度 おいで。'],N);return;}sfx('get');await say(['正解！'],N);}
    await say(['ぜんぶ 正解！ すばらしいわ。','千年に 一度、三つ星は 終末の 山の 上に ならぶ。','……それが、今年 なの。何も 起きなければ いいけれど。'],N);await qEnd(id);},qMk(id));
  [[-18,-34,['古い 石板だ。','「三つ星は 三柱の 神の 目。森・空・海を 見守る」']],[8,-20,['古い 石板だ。','「千年に 一度、三つ星は 山の 上に ならぶ」','「その 山の 名は マウントフジ。はじまりと 終わりの 山」']]].forEach(([x,z,t])=>qThing(mp,x,z,{plain:1,m:g=>{sTh('stele')(g);},show:()=>true,act:()=>say(t)}));});

/* ===== 第3・4章 ===== */
QUESTS.v_fence={t:'村の 柵を なおそう',a:'とよっちょむら',w:'大工の ゲンさん',ch:3,ready:()=>!!G.flags.villageAttack,st:['村に ちらばった 材木を 4つ 集める。（{b}／4）','ゲンさんに 渡す。'],rw:{superpotion:5,money:2000}};
qOn('village',mp=>{const id='v_fence',N='大工の ゲンさん';qNpc(mp,sL('gramp',{band:true,top:0xc87a3a,topD:0xa05a2a}),12.4,9,Math.PI,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['黒服の やつら、好き放題 こわして いきやがって……','柵を なおしたいんだが、材木が 村じゅうに ちらばっちまった。',G.flags.ending?'すまねえ、集めて きてくれねえか。早く 元どおりに したいんだ。':'すまねえ、集めて きてくれねえか。長老さまが 帰って くる 前に、元どおりに したいんだ。'],['おう、ありがとよ！ 4つ あれば 足りる！']);return;}
  if(s===1){await say(['あと '+(4-qBits(id))+'つだ。村の はしっこまで とばされてる かもな。'],N);return;}
  if(s===2){await say(['よっしゃ！ これだけ ありゃ、前より がんじょうに できるぞ！'],N);kfHold();await fade(1);for(let i=0;i<3;i++){sfx('bump');await wait(350);}await fade(0);await say(['トンテンカン……','柵は、みごとに 元どおりに なった！']);await say(['おまえの 父ちゃんも、若い ころ よく 手伝って くれたっけなあ。','無口だが、人の ために うごく、いい 男だった。……'+(G.flags.ending?'むかしの 話だがな。':'どこで 何を しているんだか。')],N);await qEnd(id);kfEnd();return;}
  await say(G.flags.faSorry?['コニシの やつ、あいかわらず 無口だが……手つきは、むかしの ままだ。','村の ことは、おれたちに まかせとけ！']:G.flags.ending?['長老さまも 無事で、本当に よかった。村の ことは まかせとけ！']:['村の ことは まかせとけ。おまえは、長老さまを たのんだぞ。'],N);},qMk(id,()=>qS(id)===2),()=>!!G.flags.villageAttack);
  sPick(mp,id,[[-15,13],[20.4,10],[-14,-4],[-3,12.4]],sPlank,['材木を 拾った！'],['材木が そろった！ ゲンさんに 渡そう。']);});

// にげる モフタヌ：しゃがんで 近づかないと にげる（3回 にげたら つかれて 止まる）
QUESTS.v_mofu={t:'こわがりの モフタヌ',a:'とよっちょむら',w:'村の子 ハルト',ch:3,ready:()=>!!G.flags.villageAttack,st:['村の どこかに いる モフタヌに、しゃがんで そっと 近づく。','ハルトに 報告する。'],rw:{superpotion:4,candy:1}};
qOn('village',mp=>{const id='v_mofu',N='村の子 ハルト',S=[[-13.6,10.6],[18.6,11.6],[-16,-6],[8.6,14.2]];qNpc(mp,sL('boy',{hair:0x6a4a2a,top:0x5a9a5a,topD:0x3a7a3a}),-3.6,9.6,Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['ぼくの モフタヌが、黒服の 人たちに おどろいて にげちゃったんだ……。','村の 中に いるのは わかってる。でも、足音が するだけで、にげちゃうの。','お願い、つかまえて きて！'],['しゃがんで、そーっと 近づいてね。','モフタヌは、こわかった だけなんだ。おこらないで あげて。']);return;}
  if(s===1){await say(['走ったら だめだよ。しゃがんで、そーっとね。','家の うらとか、せまい 所が 好きなんだ。'],N);return;}
  if(s===2){await say(['モフタヌ！ ……ごめんね。あのとき、ぼくが さきに にげちゃったから……。'],N);await say(['モフタヌは、ハルトの 足に そっと 顔を すりよせた。']);await say(['ぼく、決めた。つぎは ぜったい、モフタヌの 前に 立つ。','おにいちゃんが、あの こわい 人の 前に 立ったみたいに！'],N);await qEnd(id);return;}
  await say(['モフタヌと とっくん してるんだ！ もう にげないよ。……たぶん！'],N);},qMk(id,()=>qS(id)===2),()=>!!G.flags.villageAttack);
  S.forEach(([x,z],i)=>qThing(mp,x,z,{col:0xffd0a0,m:g=>{loadModel('mofutanu').then(()=>{const m=makeMon('mofutanu');const bb=new THREE.Box3().setFromObject(m),v=new THREE.Vector3();bb.getSize(v);const k=0.75/Math.max(0.1,v.y||1);if(isFinite(k))m.scale.setScalar(k);g.add(m);(mp.mons=mp.mons||[]).push(m);}).catch(()=>null);},show:()=>qS(id)===1&&(qF(id).n||0)===i,act:async()=>{const o=qF(id);if(!inp.crouch&&i<S.length-1){sfx('run');await say(['ビクッ！','モフタヌは、足音に おどろいて にげて しまった！',i===0?'（しゃがんで 近づけば、だいじょうぶ かも……）':'（まだ、村の どこかに いる はずだ。）']);o.n=i+1;qRefresh();return;}
    await say([inp.crouch?'そーっと 手を さしだすと、モフタヌは ふるえながら においを かいだ。':'モフタヌは、もう にげなかった。つかれて しまった ようだ。','「……だいじょうぶ。もう、こわい 人は いないよ」']);sfx('get');await say(['モフタヌは、きみの うでの 中で 小さく 鳴いた。','ハルトの ところへ つれて いこう。']);qGo(id,2);}}));});

// 長老の 家の やぶれた 写真（3か所。長老が 何かを 知っている ことを、それとなく）
QUESTS.v_photo={t:'やぶれた 写真',a:'とよっちょむら',w:'となりの ウメばあさん',ch:3,ready:()=>!!G.flags.villageAttack&&!G.flags.ending,st:['やぶれた 写真の かけらを さがす。長老の 家と、家の まわり。（{b}／3）','長老の 家の ウメばあさんに 渡す。'],rw:{hyperpotion:1,money:2500}};
{const id='v_photo',N='ウメばあさん',P=['写真の かけらを 見つけた。わかい ころの 長老が、わらって いる。','写真の かけらを 見つけた。小さな 男の子が ふたり、うつって いる。','写真の かけらを 見つけた。……父さんの 手だ。男の子たちの かたに おかれて いる。'],one=(mp,x,z,i)=>qThing(mp,x,z,{m:sPaper,show:()=>qS(id)===1&&!qHas(id,i),act:async()=>{sfx('get');const n=qBit(id,i);await say([P[i],n>=3?'かけらが そろった！ ウメばあさんに 渡そう。':'（'+n+'／3）']);if(n>=3)qGo(id,2);}});
qOn('elder',mp=>{qNpc(mp,sL('gran'),-2.7,1.5,Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['長老さんの 部屋を かたづけて おったらね、からっぽの 写真立てが 出てきたんだよ。','中の 写真は、黒服の れんちゅうが やぶいて すてて しまった ようでねえ……。','長老さんが 毎ばん ながめて いた 写真なんだ。さがして くれないかい？'],['この 部屋に ひとつ、あとは 風で 外へ とんだかも しれないねえ。']);return;}
  if(s===1){await say(['あと '+(3-qBits(id))+'まいだよ。','この 部屋と、この 家の うら、それに おまえさんの 家の あたりも 見て おくれ。'],N);return;}
  if(s===2){await say(['ああ、これだ、これだ。のりで はって あげようね……。'],N);await say(['写真には、長老と 父さん、小さな 兄さんと きみが うつっている。','うらに、長老の 字が ある。','「この子たちに、重い ものを 背負わせとうない」']);setFace(player,'sad');await say(['（重い もの……？ おじいちゃん、なにを 知って いるの？）']);setFace(player,'normal');await say(['長老さんは、むかしから ひとりで かかえこむ 人だからねえ。','帰って きたら、ゆっくり 話を 聞いて おあげ。'],N);await qEnd(id);return;}
  await say(['写真は、長老さんの つくえに かざって おいたよ。','はやく、いつもの ように ながめて ほしいねえ。'],N);},qMk(id,()=>qS(id)===2),()=>!!G.flags.villageAttack&&(!G.flags.ending||qS(id)>0&&!qDone(id)));one(mp,3.4,2.2,0);});
qOn('village',mp=>{one(mp,9.6,-5.2,1);one(mp,-10.6,2.6,2);});}

QUESTS.r5_compass={t:'うばわれた 羅針盤',a:'5ばんどうろ',w:'船乗りの ハヤセ',ch:3,ready:()=>!!G.flags.villageAttack,st:['5ばんどうろに のこった 足あとを たどる。（{b}／3）','東の 高台に いる 黒服から、羅針盤を とりもどす。','ボート乗り場の ハヤセに 渡す。'],rw:{hyperpotion:2,ballplus:3,money:2000}};
qOn('route5',mp=>{const id='r5_compass',N='船乗りの ハヤセ';qNpc(mp,sL('man',{band:true,hair:0x2a3a5a,top:0xf4f4f4,topD:0xc8d0e0,pants:0x2a4a7a}),-25.4,-82.6,Math.PI/2,async()=>{const s=qS(id);
    if(!s){await qAsk(id,N,['くそっ、やられた！ 船の 羅針盤を、黒服の やつらに もって いかれた！','おやじの かたみなんだ。あれは ただの 羅針盤じゃない。','針が、北じゃなくて「海の 神」の いる ほうを さすって 言われてる。'],['足あとが、東の ほうへ つづいてる。たのむ、追いかけて くれ！']);return;}
    if(s===1){await say(['足あとは、この 道ぞいに のこってる はずだ。あと '+(3-qBits(id))+'つ さがして くれ！'],N);return;}
    if(s===2){await say(['東の 高台か！ 階段から のぼれるぞ。気を つけてな！'],N);return;}
    if(s===3){await say(['おお……！ まちがいない、おやじの 羅針盤だ！'],N);await say(['針は、くるくると まわって……やがて、東の 海の 底を さして とまった。']);await say(['なんだ、こりゃ。こんな うごき、はじめて 見たぜ。','……あんた、海の 神さまに 気に いられたのかもな！'],N);await qEnd(id);return;}
    await say(['羅針盤は、今日も 東の 海の 底を さしてる。','いつか、あんたの 行き先に なるのかもな。'],N);},qMk(id,()=>qS(id)===3),()=>!!G.flags.villageAttack);
  sPick(mp,id,[[-17,-79],[7,-60],[-10,-46]],sPaper,i=>[['ぬれた 足あとが、東へ つづいている。大きいのと 小さいの、ふたり分だ。'],['黒い 布きれが、えだに ひっかかっている。','そばに、メモが 落ちている。「しるしを たどれ。海の 神は 東」'],['足あとが、ここで まがっている。','東の 高台の ほうへ むかった ようだ。']][i],['足あとの 行き先が わかった！ 東の 高台へ 行こう。']);
  const on=()=>qS(id)===2,a=qNpc(mp,kfLook('kuro_m'),21.4,-42.6,0.3,()=>go(),null,on),b=qNpc(mp,kfLook('kuro_f'),23.8,-43.2,0,()=>go(),null,on);
  async function go(){kfHold();[a,b].forEach(c=>kfFaceTo(c,player));if(!trainerDone('sq_comp1')){await kfAlert(a);await kfSay(a,'surprise',['なっ、ここまで 追って きたのか！？'],'黒服の 男');setFace(player,'angry');}
    if(!trainerDone('sq_comp1')&&!await kfBattle(a,'sq_comp1'))return;if(!await kfBattle(b,'sq_comp2'))return;await kfSay(b,'sad',['……もう いいわ。どうせ、わたしたちには 使えないもの。','三つの 神の 居場所なら、あの方は とっくに ごぞんじ なのよ。'],'黒服の 女');await kfSay(a,'normal',['むかし、三神に 会った ことが あるって うわさだ。……にらまれて、すぐ 口を とじたけどな。'],'黒服の 男');setFace(player,'surprise');await say(['（「あの方」は、神に 会った ことが ある……？）']);setFace(player,'normal');a.gone=b.gone=true;await Promise.all([kfRun(mp,a,[[22,-36],[14,-36]],6),wait(200).then(()=>kfRun(mp,b,[[22,-36],[14,-36]],6))]);sfx('get');await say(['古い 羅針盤を とりもどした！','ボート乗り場の ハヤセに 渡そう。']);qGo(id,3);kfEnd();}});

QUESTS.r5_wild={t:'おべんとうを まもれ',a:'5ばんどうろ',w:'ピクニックの ツムギ',ch:4,wild:['5ばんどうろ',4],st:['5ばんどうろの 草むらで、野生の モンスターに 4回 勝つか 捕まえる。（{n}／4）','ツムギに 報告する。'],rw:{hyperpotion:2,ballplus:3}};
qOn('route5',mp=>{const id='r5_wild',N='ピクニックの ツムギ';qNpc(mp,sL('girl',{scale:0.9,hair:0xe0b060}),10,-9,Math.PI,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['おべんとうを ひろげたら、モンスターたちが 大さわぎ なの！','おなかが すいて いる だけだと 思うけど、近づけなくて……','すこし 相手を して、落ちつかせて くれない？'],['ありがとう！ その あいだに、みんなの 分の おにぎりを にぎるね！']);return;}
  if(s===1){await say(['あと '+(4-(qF(id).n||0))+'回 くらいで、落ちつきそう！','おにぎり、いっぱい できてきたよ！'],N);return;}
  if(s===2){await say(['しずかに なった！ さあ、みんなで 食べよう！'],N);kfHeal();await say(['野生の モンスターたちも いっしょに、おにぎりを 食べた。','手持ちの モンスターは 元気に なった！']);await qEnd(id);return;}
  await say(['ごはんは、みんなで 食べると おいしいね！'],N);},qMk(id,()=>qS(id)===2));});

QUESTS.s5_sea={t:'きれいな 海を とりもどせ',a:'5ばんどうろ（うみ）',w:'海の 見はり ミサキ',ch:4,st:['島に 流れついた 黒い かんを 4つ 拾う。（{b}／4）','ミサキに 渡す。'],rw:{hyperpotion:2,money:2500}};
qOn('sea5',mp=>{const id='s5_sea',N='海の 見はり ミサキ';qNpc(mp,sL('lady',{hair:0x2a6a9a,top:0xffffff,topD:0xd0e0f0}),61,-18.5,-Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['海の モンスターたちが、最近 島に 近づかないの。','どうも、黒い かんが 流れついて いる せいみたい。くさくて、わたしも 近づけないのよ……','島を まわる ついでに、4つ 拾って きてくれない？'],['ありがとう！ 鼻を つまんでね！']);return;}
  if(s===1){await say(['あと '+(4-qBits(id))+'つよ。島の うらがわも 見てみて！'],N);return;}
  if(s===2){await say(['うわっ、すごい におい！ ……「ウエノ特製」？ なにかしら、これ。','だれかが、毒を つめて 海に すてたのね。ゆるせない！'],N);await say(['でも、もう だいじょうぶ。ほら、トビウオンが はねてる！'],N);await qEnd(id);return;}
  await say(['海が きれいだと、海の 神さまも よろこぶって。おばあちゃんが 言ってた。'],N);},qMk(id,()=>qS(id)===2));
  sPick(mp,id,[[34,-10],[6,-14],[-26,-26],[-34,-22]],g=>{sTh('can')(g);},['黒い かんを 拾った。……くさい！'],['ぜんぶ 拾った！ ミサキに 渡そう。'],{th:{col:0xc07aff}});});

QUESTS.y_yu={t:'温泉の 湯が 出ない！',a:'ユノハマシティ',w:'湯守の ゴンロク',ch:4,st:['町の 3つの バルブを、言い伝えの 順番で 回す。','ゴンロクに 報告する。'],rw:{hyperpotion:3,revive:2}};
qOn('yunohama',mp=>{const id='y_yu',N='湯守の ゴンロク',O=['赤','青','緑'],V=[[-30,-71,0,0xd84040],[30,-24,1,0x4080e0],[31,-70,2,0x40a860]];
  qNpc(mp,sL('gramp',{band:true,top:0x4a6ab0,topD:0x2a4a90}),9.6,-52.6,-Math.PI/2,async()=>{const s=qS(id);
    if(!s){await qAsk(id,N,['たいへんじゃ！ 足湯の 湯が ぬるく なってきた！','町の はずれに ある 3つの バルブを、正しい 順番で 回さんと いかんのじゃが……','わしは 腰が いたくて 動けん。たのめるか？'],['順番は 言い伝えの 歌に ある。','「まず 空の 神が 炎を おとし、海の 神が 水で つつみ、さいごに 森の 神が 葉で ふたをした」','炎は 赤、水は 青、葉は 緑の バルブじゃ。']);return;}
    if(s===1){await say(['「空の 神が 炎を おとし、海の 神が 水で つつみ、さいごに 森の 神が 葉で ふたをした」','町の 北西に 赤、東に 青、北東に 緑の バルブが あるぞ。'],N);return;}
    if(s===2){await say(['おお！ 湯が もくもくと わいてきた！ 極楽、極楽！','……三つの 神が 力を あわせて、この 温泉は できたんじゃ。','どれが 欠けても、だめなんじゃよ。'],N);await qEnd(id);return;}
    await say(['湯かげん、ばっちりじゃ！ つかって いきなされ。'],N);},qMk(id,()=>qS(id)===2));
  V.forEach(([x,z,i,c])=>qThing(mp,x,z,{plain:1,m:sValve(c),show:()=>true,act:async()=>{if(qS(id)!==1){await say([O[i]+'い ハンドルの バルブだ。'.replace('緑い','緑の')].map(t=>t.replace('緑い','緑の')));return;}const o=qF(id);if(qHas(id,i)){await say(['もう 回して ある。']);return;}sfx('bump');if(i!==qBits(id)){o.b=0;await say(['ギギギ……プシューッ！','湯気が ふきだして、バルブが ぜんぶ もとに もどって しまった！']);return;}const n=qBit(id,i);await say(['ギギギ……ガコン！',n>=3?'地面の 下から、ゴゴゴ……と 湯の 音が する！':'バルブが しっかり 回った！（'+n+'／3）']);if(n>=3)qGo(id,2);}}));});

QUESTS.y_inn={t:'宿に のこされた 木ぼり',a:'ユノハマシティ',w:'宿の おかみ ツバキ',ch:4,ready:()=>!!sB().mirai,st:['ツバキに たのまれた、海べの ベンチの 下を さがす。','ツバキの ところへ もどる。'],rw:{candy:1,revive:2}};
qOn('yunohama',mp=>{const id='y_inn',N='宿の おかみ ツバキ';qNpc(mp,sL('lady',{hair:0x1a1a2a,top:0xb03a5a,topD:0x8a2a44}),21.6,-30.9,0,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['いらっしゃ……あら？ あなた、どこかで……','そうだわ！ 二年前に 泊まった お客さんに そっくりなの。目もとが、とくに。','その 人、海べの ベンチで 何かを ずっと ほっていてね。わすれ物を したみたいで、気に なっていたの。','よかったら、見て きて くれない？'],['南西の 海ぞいよ。ベンチの 下に、何か あるかも しれないわ。']);return;}
  if(s===1){await say(['その お客さん、夜に なると いつも 海の 向こうを 見ていたわ。','「弟に、みやげを 持って帰るって 約束 したんだ」って。'],N);return;}
  if(s===2){await say(['まあ、きれいな 木ぼり……。村の 家と、子どもが ふたり。','うらに 文字が あるわ。「たんじょうび おめでとう。すぐ 帰る。──兄より」'],N);setFace(player,'surprise');await say(['（……お兄ちゃんだ……！）']);await say(['やっぱり、あなたの お兄さん だったのね。','お父さんの 手がかりを 見つけたって、北の 山へ いそいで 行ってしまったの。','……これは、あなたが 持って いてあげて。'],N);setFace(player,'sad');await say(['兄の 木ぼりを うけとった。','（二年前、お兄ちゃんは たしかに ここに いたんだ。）','（待ってて。ぜったいに 見つけるから。）']);setFace(player,'normal');await qEnd(id);return;}
  await say(['お兄さんに 会えたら、ふたりで 泊まりに いらっしゃい。','いちばん いい 部屋を あけて おくわ。'],N);},qMk(id,()=>qS(id)===2));
  qThing(mp,-24,-8.6,{show:()=>qS(id)===1,m:g=>{sTh('bench')(g);},keep:()=>true,act:async()=>{await say(['ベンチの 下に、小さな 木ぼりの かざりが 落ちていた。','ずいぶん 前の ものの ようだ。ていねいに ほられている……']);sfx('get');qGo(id,2);}});});

QUESTS.r6_gear={t:'山男たちの わすれもの',a:'6ばんどうろ',w:'山男の ダイゴ',ch:4,st:['山道に おちた 3つの 道具を さがす。（{b}／3）','ダイゴに 渡す。'],rw:{hyperpotion:2,money:3000}};
qOn('route6',mp=>{const id='r6_gear',N='山男の ダイゴ';qNpc(mp,sL('man',{beard:true,top:0xb04a3a,topD:0x8a3020,cap:0x5a4a3a}),4.4,-10,-Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['ガハハ！ 山で 昼寝を していたら、突風で 荷物を ぜんぶ とばされて しまった！','ロープと、水とうと、だいじな 写真だ。','上の 段まで のぼるなら、ついでに さがして くれんか！'],['たのもしい！ 草むらの かげも 見てくれよ！']);return;}
  if(s===1){await say(['あと '+(3-qBits(id))+'つだ！ 写真だけは、どうしても 見つけたい！'],N);return;}
  if(s===2){await say(['おおっ、ぜんぶ ある！ この 写真、見てくれ。','マウントフジの ふもとで 会った 男と 撮ったんだ。無口だが、山の ことに くわしくてな。','「家族に 見せたい 景色が ある」と 言って、ひとりで のぼって 行った。……もう 三年も 前だ。'],N);setFace(player,'surprise');await say(['（この うしろ姿……。もしかして……）']);setFace(player,'normal');await qEnd(id);return;}
  await say(['山は 逃げん！ あせらず のぼれよ！'],N);},qMk(id,()=>qS(id)===2));
  sPick(mp,id,[[-20,-42],[18,-62],[-16,-82]],i=>0,i=>[['じょうぶな ロープを 見つけた！'],['へこんだ 水とうを 見つけた！'],['すこし 色あせた 写真を 見つけた！','山男の となりに、背の 高い 男の 人の うしろ姿が うつっている……']][i],['ぜんぶ そろった！ ダイゴに 渡そう。']);});

QUESTS.c_stone={t:'モリタの 石',a:'ひびきの どうくつ',w:'だれかの 落としもの',ch:4,secret:1,ready:()=>trainerDone('c_morita'),st:['「いつも いっしょ」と ほられた 石。持ち主を さがす。（8ばんどうろの 海べに いるらしい）'],rw:{candy:2,hyperpotion:3}};
qOn('cave',mp=>{const id='c_stone';qThing(mp,3,-99,{show:()=>qReady(id),m:sStone,col:0x8ad0c0,act:async()=>{await say(['丸く みがかれた、きれいな 石が 落ちている。','うらに 小さく「いつも いっしょ」と ほられている。','……モリタと 戦った 場所だ。もしかして、モリタの……？']);sfx('get');qStart(id);await say(['石を あずかって おくことに した。']);}});});
qOn('route8',mp=>{const id='c_stone',N='モリタ',c=qNpc(mp,kfLook('morita'),70,2,Math.PI,async()=>{const s=qS(id);kfFaceTo(c,player);
    if(s===1){kfHold();kfCam(c.grp.position.x,c.grp.position.z,0.72);setFace(c,'surprise');await say(['き、きさま！ なぜ ここに……！','……安心しろ。今は 戦う 気は ない。'],N);await say(['モリタに、どうくつで 拾った 石を わたした。']);setFace(c,'surprise');await say(['こ、これは……！ さがして いたのだ、ずっと……！'],N);setFace(c,'sad');await say(['……わたしの 最初の 相棒は、小さな コロイシ でな。','体の 弱い やつだった。もう ずっと 前に、旅立って しまった。','これは、あいつの かけらだ。'],N);
      await say(['強く なれば、もう だれも うしなわずに すむ。そう 思って、黒服に 入った。','だが キヨシさまの 前に 立つと、うしなう ことばかり 考えて、体が ふるえる……'],N);await say(['（……こわい 人だと 思ってたけど……）']);setFace(c,'normal');await say(['……礼は 言わん。だが、ひとつ 教えて やる。','あの方は、だれの 前にも 姿を 見せない。キヨシさまでさえ、フードの 中の 顔を 見た ことが ないそうだ。','……気を つけろ、小僧。'],N);await qEnd(id);kfEnd();return;}
    await say(s>=99?['……波の 音は、あいつの 転がる 音に 似ている。','行け。わたしに かまうな。']:['……ひとりに して くれ。さがし物を して いるだけだ。'],N);},()=>qS(id)===1?'?':'',()=>!!G.flags.towerDone);});

QUESTS.t_bird={t:'にげた ゆうびん鳥',a:'タカネシティ',w:'ゆうびん局の ハト子',ch:4,st:['町を 飛びまわる ゆうびん鳥を 追いかける。','ハト子に 報告する。'],rw:{ballultra:2,revive:2}};
qOn('takane',mp=>{const id='t_bird',N='ゆうびん局の ハト子',P=[[-24,-22],[24,-30],[-26,-62],[22,-68]].map(p=>qSpot(mp,p[0],p[1]));
  qNpc(mp,sL('lady',{cap:0xd84848,top:0x3a5ad0,topD:0x2a3aa0,hair:0x6a3a1a}),6,-15,-Math.PI/2,async()=>{const s=qS(id);
    if(!s){await qAsk(id,N,['まってー！ ……ああ、また にげられた！','配達の 鳥モンスターが、手紙を くわえたまま 町じゅうを 飛びまわって いるの！','つかまえるの、手伝って！'],['追いかけると にげるけど、つかれたら 止まる はず！','まずは、町の 西の ほうよ！']);return;}
    if(s===1){await say(['西、東、北西、北東……。いつも その 順番で にげるの！'],N);return;}
    if(s===2){await say(['つかまえてくれたのね！ よかった！','くわえていた 手紙……あら？ これ、お友だちの 巣箱あてだわ。','自分で とどけたかった だけ なのね。……もう、しかたない 子！'],N);await qEnd(id);return;}
    await say(['あの 子、いまでは うちの エースなのよ！'],N);},qMk(id,()=>qS(id)===2));
  let i=0,fly=false;const g=qMon(mp,'tsubametto',P[0][0],P[0][1],0,0.8,true);mp.qx.push({upd(){g.visible=qS(id)===1;},tick(t){if(qS(id)!==1||fly||G.mode!=='field')return;const p=player.grp.position,d=Math.hypot(p.x-g.position.x,p.z-g.position.z);if(i<P.length-1&&d<3.4){fly=true;i++;sfx('run');toast('バサバサッ！ にげられた！',1100);const a=[g.position.x,g.position.y,g.position.z],b=P[i],y=groundAt(b[0],b[1]);g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[2]);tween(2.0,k=>g.position.set(a[0]+(b[0]-a[0])*k,a[1]+(y-a[1])*k+Math.sin(k*Math.PI)*5,a[2]+(b[1]-a[2])*k)).then(()=>{fly=false;it.x=b[0];it.z=b[1];it.y=y;});}it.r=qS(id)===1&&i===P.length-1&&!fly?1.6:0;}});
  const it={x:P[0][0],z:P[0][1],r:0,act:async()=>{await say(['ゆうびん鳥は つかれて 羽を 休めている……','そっと 近づいて……','つかまえた！']);sfx('get');qGo(id,2);it.r=0;}};mp.inter.push(it);mp.qBird=it;});

QUESTS.t_dusk={t:'夕ぐれの やくそく',a:'タカネシティ',w:'タツヤ',ch:4,ready:()=>!!sB().takane,end:()=>!!G.flags.towerDone,st:['タツヤと 話す。'],rw:{candy:1}};
qOn('takane',mp=>{const id='t_dusk',N='タツヤ',on=()=>!!sB().takane&&trainerDone('yh_tatsuya')&&!G.flags.towerDone&&!qDone(id),c=qNpc(mp,kfTatsuya(),26,-44,Math.PI/2,async()=>{kfHold();kfFaceTo(c,player);kfCam(c.grp.position.x,c.grp.position.z,0.72);qF(id)||(G.flags.q[id]={s:1,b:0,n:0});
    setFace(c,'smile');await say(['おっ、来たな！ フウカさんに 勝ったんだろ？','やっぱ おまえ、さいきょー……の 次だな！'],N);setFace(c,'normal');await say(['……なあ。ちょっと すわれよ。'],N);await say(['ふたりは ならんで、山の 下を ながめた……']);kfDark(0.25);
    await say(['おれさ、小さい ころ おまえが うらやましかったんだ。','強い 父ちゃんと、やさしい 兄ちゃんが いてさ。','ふたりが いなくなった 日、おまえ 泣かなかったろ。……おれのほうが 泣いてた。'],N);const i=await choose(['ほんとは 泣いてた','……ありがとう']);setFace(c,'smile');await say(i===0?['そっか。……そうだよな。','次からは 言えよ。さいきょーの 幼なじみが いるんだからさ。']:['ばっ、ばか！ 礼なんか いいって！','……でも、まあ。どういたしまして だ。'],N);
    setFace(c,'normal');await say(['おれ、決めてるんだ。じいちゃんも、父ちゃんも、兄ちゃんも、ぜんぶ 見つける。','それで、みんなの 前で おまえに 勝つ！'],N);setFace(c,'smile');await say(['やくそく だからな！ さいきょー！'],N);kfDark(0);await qEnd(id);c.gone=true;await kfRun(mp,c,[[24,-37],[2,-37]],6);kfEnd();},()=>on()?'!':'',on);});

/* ===== 第5章 ===== */
QUESTS.r7_ken={t:'剣士の 二本勝負',a:'7ばんどうろ',w:'剣士 ムサシロウ',ch:5,st:['ムサシロウとの 二本勝負に 勝つ。'],rw:{hyperpotion:3,ballultra:3}};
qOn('route7',mp=>{const id='r7_ken',N='剣士 ムサシロウ',c=qNpc(mp,sL('man',{hair:0x1a1a22,top:0x2a3a6a,topD:0x1a2a4a,band:true,pants:0x3a3a4a}),-22,-26,Math.PI/2,async()=>{kfFaceTo(c,player);const s=qS(id);
  if(!s){if(!await qAsk(id,N,['……そこの 旅人。よい 目を している。','拙者は ムサシロウ。強き 者を さがして いる。','二本 つづけて 勝負 いたそう。とちゅうの 回復は なし。受けて 立つか？'],['では、参る！'],['……心の 準備も、強さの うちで ござる。']))return;}
  if(s>=99){await say(['まだまだ 修行が 足りぬ。刃は、守る ために ふるう ものだな。'],N);return;}
  if(!await sTrBattle(c,'sq_ken1'))return;kfHold();if(!trainerDone('sq_ken2'))await say(['見事！ だが、まだ 一本！','次が、拙者の 本気で ござる！'],N);if(!await sTrBattle(c,'sq_ken2'))return;await say(['……完敗で ござる。','先日、仮面を つけた 男にも やぶれた。その 剣さばき……いや、モンスターさばき。','かなしい ほど、まっすぐ だった。おぬしに、どこか 似て おったよ。'],N);await qEnd(id);},qMk(id));});

QUESTS.o_riddle={t:'古道具屋の なぞなぞ',a:'オオアミシティ',w:'古道具屋の ガラク',ch:5,st:['ガラクの なぞなぞに 3つ 答える。'],rw:{silverNugget:1,ballultra:2}};
qOn('oami',mp=>{const id='o_riddle',N='古道具屋の ガラク';qNpc(mp,sL('gramp',{hair:0x4a4a4a,top:0x8a6a3a,topD:0x6a4a2a,cap:0x3a2a1a}),28,-57,-Math.PI/2,async()=>{const s=qS(id);
  if(s>=99){await say(['かしこい 客は、いい 品を 引きよせる。また おいで。'],N);return;}
  if(!s&&!await qAsk(id,N,['ひっひっひ。わしの なぞなぞに 答えられたら、倉庫の お宝を ひとつ やろう。','まちがえても、はじめから やり直せば いい。やって みるか？'],['よし、いくぞ！']))return;
  const R=[['使うと へって、休むと ふえる。0に なると 動けない。なあに？',['お金','HP','バッジ'],1],['前に 進むほど、うしろに ふえていく もの。なあに？',['足あと','荷物','ボール'],0],['わけても わけても へらない。むしろ、わけると ふえる。なあに？',['おにぎり','ひみつ','よろこび'],2]];
  if(await choose(['ちょうせんする','またにする'])!==0)return;for(const [q,o,a] of R){await say([q],N);if(await choose(o)!==a){sfx('bump');await say(['ひっひっひ！ はずれ！','よーく 考えて、また おいで。'],N);return;}sfx('get');await say(['むむ、正解！'],N);}
  await say(['まいった！ さいごの 答えを 言えた 者は、ひさしぶりじゃ。','むかし、この 町の 塔が まだ 白かった ころ……正解した 若い 男が おってな。','「よろこびは、わければ ふえる」。そう 言って わらって おったのに。……時は ざんこくじゃな。'],N);await qEnd(id);},qMk(id));});

QUESTS.o_quit={t:'黒い 服を ぬぐ 日',a:'オオアミシティ',w:'元 黒服の ユキナ',ch:5,ready:()=>!!G.flags.towerDone,st:['ユキナを 追ってくる 黒服たちを 止める。'],rw:{candy:1,maxrevive:1}};
qOn('oami',mp=>{const id='o_quit',N='元 黒服の ユキナ',a=qNpc(mp,kfLook('kuro_f'),-15,-69,0,async()=>{kfFaceTo(a,player);if(!qS(id)){setFace(a,'sad');if(!await qAsk(id,N,['……っ！ お、お願い、だれにも 言わないで！','わたし、黒服を やめたいの。塔が 空っぽに なった すきに、ぬけだして……','でも、昔の 仲間が 追いかけて くるの。たすけて！'],['ありがとう……！ ……あっ、来た！'],['……そうよね。わたし、わるい ことを してきたもの……']))return;}
    kfHold();const x=a.grp.position.x,z=a.grp.position.z,b=kfCast(mp,'kuro_m',x+7,z+3,-Math.PI/2),d=kfCast(mp,'kuro_m',x+8.4,z+2,-Math.PI/2);await Promise.all([walkTo(b,x+2.4,z+1.5,5),walkTo(d,x+3.4,z+0.4,5)]);lookAt(player,b);await kfSay(b,'angry',['見つけたぞ、ユキナ！ 裏切り者は ゆるさねえ！'],'黒服の 男');await kfSay(a,'angry',['もう いやなの！ モンスターを 泣かせるのは！'],N);setFace(player,'angry');
    if(!await kfBattle(b,'sq_quit1'))return;if(!await kfBattle(d,'sq_quit2'))return;await kfSay(b,'sad',['……くそっ。……なあ、ユキナ。','外の 世界って、おれたちでも やり直せるのか？'],'黒服の 男');await kfSay(a,'smile',['……わからない。でも、やって みなきゃ。いっしょに 来る？'],N);await kfSay(b,'surprise',['…………。','……考えとく。行くぞ！'],'黒服の 男');await Promise.all([kfRun(mp,b,[[x+10,z+3]],4),kfRun(mp,d,[[x+10,z+2]],4)]);
    await kfSay(a,'smile',['ありがとう。あなたが いなかったら、わたし……','わたし、この 町の どうぐやで 働いて みる！ もう、黒い 服は いらないわ。'],N);await fade(1);a.gone=true;kfGone(mp,a);await fade(0);await qEnd(id);kfEnd();},qMk(id),()=>!!G.flags.towerDone&&!qDone(id));
  qNpc(mp,sL('lady',{hair:0x8a5ab0,top:0xf0c0d0,topD:0xd090a8,apron:0xffffff}),12,-25.4,0,()=>say(['いらっしゃいませ！ ……ふふ、にあう？','きのうね、あの ふたりが 面接に 来たの。黒い 服の まま！','みんなで わらっちゃった。'],'どうぐや見習い ユキナ'),null,()=>qDone(id));});

/* ===== 第6章 ===== */
QUESTS.r8_wing={t:'空を えがく 人',a:'8ばんどうろ',w:'画家の モネオ',ch:6,ready:()=>!!G.flags.towerDone,st:['ひこうタイプの モンスターを 連れて、モネオに 見せる。'],rw:{hyperpotion:4,money:4000}};
qOn('route8',mp=>{const id='r8_wing',N='画家の モネオ';qNpc(mp,sL('man',{hair:0x8a4a2a,cap:0x8a2a3a,top:0xf0ead8,topD:0xd0c8b0}),46,-6,Math.PI,async()=>{const s=qS(id);if(s>=99){await say(['この 絵の 題名は「帰り道」。','飛んでいく 鳥も、いつかは 帰る。そう 思いたくてね。'],N);return;}
  if(!s&&!await qAsk(id,N,['うーん、かけない！ 空は かけるのに、つばさが かけない！','ひこうタイプの モンスターを、近くで 見せて もらえないか？'],['ありがとう！ 連れて きたら 声を かけて！']))return;const m=qHasType('flying');if(!m){await say(['手持ちに 元気な ひこうタイプが いたら、見せて ほしいな。'],N);return;}
  await say([mName(m)+'は つばさを 大きく ひろげた！']);await say(['そうだ、これだ！ この 線だ！','……できた！ 海と、空と、帰っていく つばさ！'],N);await say(['前に ここで、黒い 鳥の 背中に 乗る 老人を 見たんだ。','つらそうな 顔で、でも、しっかり 前を 見ていた。……あの 人は、まだ あきらめて いないよ。'],N);await say(['（……おじいちゃん！）']);await qEnd(id);},qMk(id));});

QUESTS.bo_mask={t:'りゅうの 祭りの お面',a:'ぼうそうむら',w:'村の子 リュウタ',ch:6,st:['風で とばされた 3つの お面を さがす。（{b}／3）','リュウタに 渡す。'],rw:{ballultra:5,hyperpotion:3}};
qOn('bousou',mp=>{const id='bo_mask',N='村の子 リュウタ';qNpc(mp,sL('boy',{top:0x8a3ab0,topD:0x6a2a90,hair:0x1a1a2a}),-8,-22,0,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['うわーん！ 祭りの お面が、風で とんでっちゃった！','赤と、青と、金の りゅうの お面。3つ ないと、りゅうの 踊りが できないんだ！'],['ほんと！？ 村の はしっこの ほうに とんでいったよ！']);return;}
  if(s===1){await say(['あと '+(3-qBits(id))+'つ……。踊りの 練習して 待ってる！'],N);return;}
  if(s===2){await say(['ぜんぶ ある！ やったー！！','見てて！ これが 村に 伝わる、りゅうの 踊り！'],N);kfHold();kfDark(0.4);sfx('badge');await wait(700);await say(['ドン、ドン、ドドン！','子どもたちが お面を つけて、力強く 踊った。','三びきの りゅうが、暴れる 黒い 鳥を なだめる 物語だ……']);kfDark(0);await say(['さいごは ね、笛の 音で 黒い 鳥が 目を さますの！','マツナガの じいちゃんが 教えてくれたんだ！'],N);await qEnd(id);kfEnd();return;}
  await say(['来年は きみも いっしょに 踊ろうよ！'],N);},qMk(id,()=>qS(id)===2));
  [[-27,-62,0xd83a3a,'赤い'],[27,-60,0x3a6ad8,'青い'],[26,-18,0xe0b030,'金の']].forEach(([x,z,c,n],i)=>qThing(mp,x,z,{m:sMask(c),show:()=>qS(id)===1&&!qHas(id,i),act:async()=>{sfx('get');const k=qBit(id,i);await say([n+' りゅうの お面を 見つけた！',k>=3?'ぜんぶ そろった！ リュウタに 渡そう。':'（'+k+'／3）']);if(k>=3)qGo(id,2);}}));});

QUESTS.cr_boss={t:'岩山の ぬし',a:'とがった いわの やま',w:'山の 仙人',ch:6,st:['山の ふもとで、岩山の ぬしに いどむ。','山の 仙人に 報告する。'],rw:{candy:2,maxrevive:1}};
qOn('crag',mp=>{const id='cr_boss',N='山の 仙人';qNpc(mp,sL('gramp',{top:0xe8e4d8,topD:0xc8c0b0,dress:true}),-9,-8,Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['ほっほっ。若いのに、よく ここまで 来たのう。','この 山には、百年 生きた りゅうの「ぬし」が おる。','最近、強い 者が 来ないと すねて おってな。相手を して やって くれんか？'],['ぬしは この 段の、東の ほうに おる。……手ごわいぞ。準備を してから いどむのじゃ。']);return;}
  if(s===1){await say(['すねた りゅうほど やっかいな ものは ない。ほっほっ。'],N);return;}
  if(s===2){await say(['なんと、ぬしに 勝ちおったか！ あやつの うれしそうな 声、ひさしぶりに 聞いたわ。','よいか。強さとは、相手を たおす ことでは ない。','相手の 心に、火を ともす ことじゃ。'],N);await qEnd(id);return;}
  await say(['ぬしは、次に おまえさんが 来る 日を 数えて おるよ。'],N);},qMk(id,()=>qS(id)===2));
  const g=qMon(mp,'ootsunoryuu',14,-18,-0.6,2.6);mp.qx.push({upd(){g.visible=qS(id)===1;}});qThing(mp,g.position.x,g.position.z,{plain:1,fix:1,show:()=>qS(id)===1,act:async()=>{await say(['岩山の ぬしが、じろりと こちらを 見た……']);if(await choose(['いどむ','まだ やめておく'])!==0)return;kfHold();G.shakeT=1;await say(['グオオオオッ！！'],'岩山の ぬし');const r=await startBattle(newMon('ootsunoryuu',58),false);if(r!=='win'&&r!=='catch')return;await say(['ぬしは 満足そうに ひと声 ほえて、岩かげへ 帰っていった。']);qGo(id,2);}});});

QUESTS.k_pearl={t:'海の 神の しんじゅ',a:'カモガワシティ',w:'海の 巫女 ミナモ',ch:6,st:['海底の 町で、光る しんじゅを 3つ さがす。（{b}／3）','ミナモに 渡す。'],rw:{candy:2,ballultra:5}};
qOn('kamoSea',mp=>{const id='k_pearl',N='海の 巫女 ミナモ';qNpc(mp,sL('girl',{scale:0.95,hair:0x3a8ac0,top:0xe8f4ff,topD:0xb0d0e8}),5,-7,-Math.PI/2,async()=>{const s=qS(id);
  if(!s){await qAsk(id,N,['……あなた、地上の 人？','海の 神さまに ささげる しんじゅが、大きな ゆれで 町に ちらばって しまったの。','3つ そろわないと、お祈りが できない……。いっしょに さがして くれる？'],['ありがとう。貝の 中で、ほのかに 光って いるはずよ。']);return;}
  if(s===1){await say(['あと '+(3-qBits(id))+'つ……。町の はしの ほうも 見てみて。'],N);return;}
  if(s===2){await say(['そろった……！ 見ていて。'],N);kfHold();kfDark(0.55);await wait(800);await say(['3つの しんじゅが、ゆっくりと 光りはじめた……','海の おくから、低く やさしい 声が ひびいてくる。']);await say(['……海の 神さまが、泣いて いるみたい。','「笛の 音が、かなしい」って。……だれかが、心を とざしたまま 笛を ふいて いるの。'],N);kfDark(0);await say(['あなたなら、きっと とどけられる。……そんな 気が するわ。'],N);await qEnd(id);kfEnd();return;}
  await say(['海の 声は、しずかに あなたを 待っている。'],N);},qMk(id,()=>qS(id)===2));
  sPick(mp,id,[[-22,-28],[18,-52],[24,-32]],sPearl,['光る しんじゅを 見つけた！'],['3つ そろった！ ミナモに 渡そう。'],{th:{col:0xd8d0ff}});});

/* ===== 旅を とおして：父さんの 手帳 ===== */
const NOTE_PG=[
  ['1ばんどうろ',['「旅の 一日目。村を 出た。空が 高い。」','「いつか、息子たちにも この 道を 歩かせて やりたい。」']],
  ['2ばんどうろ',['「森の 神の 言い伝えを 調べる。古い 石碑に、葉の 翼の 絵。」','「親父は くわしく 話して くれない。『知らんで いい』の 一点ばりだ。」']],
  ['3ばんどうろ',['「テルイが 魚を つった。となりで、チビが 手を たたいて よろこんでいる。」','「この 川の 音を、おぼえて おこうと 思う。」']],
  ['4ばんどうろ',['「日照りの 村を 見た。畑は ひびわれ、モンスターも 人も つかれきって いた。」','「三柱の 神は 天気を かえると いう。もし 雨を よべたなら……。」']],
  ['ミライの おか',['「親父と けんかした。『人が 手を 出しては ならん』と。」','「見ているだけで、いいのか。わたしには 力が 足りない。」']],
  ['6ばんどうろ',['「山が 見える。マウントフジ。三神が はじめて あらわれた 場所。」','「あの 上なら、答えが あるかも しれない。」']],
  ['ひびきの どうくつ',['（水に ぬれて、文字が にじんでいる）','「……雨の 夜に 出た。あの子の 寝顔を 見たら、足が 止まりそうに なった……」']],
  ['7ばんどうろ',['「これが さいごの ページ。」','ページの 間に、家族の 写真が はさまっている。','写真の うらには「かならず 帰る」と 書いてある。']]];
QUESTS.note={t:'父さんの 手帳',a:'旅の 道ぞい',va:'1ばんどうろ',w:'父さん（コニシ）',ch:1,secret:1,st:['道に 落ちている 手帳の ページを さがす。1・2・3・4・6・7ばんどうろ、ミライの おか、ひびきの どうくつに ある。（{b}／8）','ぼうそうむらの マツナガに 手帳を 見せる。（村の 中を 歩いている）'],rw:{candy:3,maxrevive:2},
  more:k=>k==='r'?'':'<details class="msub"><summary>見つけた ページを 読む</summary>'+NOTE_PG.map((p,i)=>qHas('note',i)?'<div style="margin-top:6px"><b>'+(i+1)+'（'+esc(p[0])+'）</b><br>'+p[1].map(esc).join('<br>')+'</div>':'').join('')+'</details>'};
[['village',-9,-47],['hanasaki',-18,-70],['seseragi',-12,-38],['mirai',-12,-38],['miraiHill',-20,-14],['route6',14,-36],['cave',-24,-20],['route7',20,-80]].forEach(([m,x,z],i)=>qOn(m,mp=>qThing(mp,x,z,{m:sPaper,col:0xffd080,h:0.8,show:()=>!!G.party&&!qHas('note',i)&&!qDone('note'),act:async()=>{const first=!qS('note');sfx('get');await say(['草の かげに、古い 紙が 落ちている。',first?'……だれかの 手帳の ページの ようだ。':'父さんの 手帳の ページだ！']);if(first)qStart('note');await say(NOTE_PG[i][1]);if(first){setFace(player,'surprise');await say(['この 字……。はしに「コニシ」と 名前が ある。','（父さんの 手帳だ……！）','ほかの ページも、どこかに 落ちて いるかも しれない。']);setFace(player,'normal');}const n=qBit('note',i);await say(n>=8?['8ページ、ぜんぶ そろった！','父さんを 知る 人に 見せてみよう。……長老の 古い 友人が、ぼうそうむらに いると 聞いた。']:['（父さんの 手帳 '+n+'／8）']);if(n>=8)qGo('note',2);}})));
qOn('bousou',mp=>{const id='note',N='マツナガ',c=qNpc(mp,TRAINERS.bg_matsunaga.look,10.8,-43.6,0.2,async()=>{kfFaceTo(c,player);if(qS(id)!==2){await say(qDone(id)?['……父親の ことは、いつか 本人の 口から 聞くがよい。','おまえには、その 強さが ある。']:['外の 風は よいのう。りゅうも、たまには 羽を のばさねばな。'],N);return;}
  kfHold();kfCam(c.grp.position.x,c.grp.position.z,0.72);await say(['む……その 手帳。どれ、見せて みなさい。'],N);await say(['マツナガは、一枚ずつ ゆっくりと ページを めくった……']);setFace(c,'sad');await say(['……コニシか。なつかしい 字じゃ。','やさしい 男だった。やさしすぎて、世界じゅうの 涙を ひとりで とめようと した。'],N);const i=await choose(['父さんは 今 どこに？','父さんは 悪い人？']);await say(i===0?['……わからん。わしに 言えるのは、あの 夜 マウントフジへ 向かった、という ことだけじゃ。']:['……そうでは ない。だが、やさしい 心も、道に まよう ことが ある。','願いが 強い ほど、かなわなかった ときの 憎しみも 深く なる ものじゃ……'],N);setFace(c,'normal');await say(['この 先は、おまえの じいさまに 聞くと いい。','あやつは、ずっと ひとりで かかえて おる。……もう、おろして やっても いい ころじゃ。'],N);setFace(player,'angry');await say(['（おじいちゃんを 助けて、ちゃんと 話を 聞こう。）','（父さん。……かならず 帰るって、書いてたよね。）']);setFace(player,'normal');await qEnd(id);kfEnd();},()=>qS(id)===2?'?':'',()=>!!sB().bousou);});
