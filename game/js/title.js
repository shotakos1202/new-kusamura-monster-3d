// title
/* ---------- title & opening ---------- */
const NARR=['ここは、とよっちょむら。','自然とモンスターに囲まれた、小さな村。','ぼくの父さんは、ずっと前に姿を消した。','兄ちゃんは父さんを探しに旅に出たまま……','もう何年も帰ってこない。','そして今日――ぼくの旅が始まる。'];
let narrI=0,narrRes=null,narrBusy=false;
async function narrNext(){if(narrBusy)return;narrBusy=true;sfx('sel');const s=$('narrT');s.style.opacity=0;await wait(450);narrI++;if(narrI>=NARR.length){narrBusy=false;if(narrRes)narrRes();return;}s.textContent=NARR[narrI];s.style.opacity=1;await wait(300);narrBusy=false;}
$('narr').addEventListener('pointerdown',e=>{e.preventDefault();narrNext();});
let started=false;
const TEST_START=true;/* 試作テスト用：OPを飛ばし御三家3体を持った状態で始める */
async function quickStart(){$('title').style.display='none';G.team=['hinokon','mizutama','happaru'].map(id=>newMon(id,5));const devT=typeof devLoadTeam==='function'&&devLoadTeam();dexSyncTeam();G.area='';G.visited={};G.flags.starter='hinokon';G.flags.elderMet=true;G.flags.allStarters=true;G.bag.ball=10;G.bag.potion=5;bagFix();
await fade(1);await goMap('village','north',true);showField(true);updHud();await fade(0);G.mode='field';toast(devT?'開発用に保存した手持ちで開始（右上「開発」で編集）':'試作テスト：御三家3体で開始（右上「開発」で手持ち編集）',2800);}
async function startGame(cont,data){if(started)return;started=true;try{await DATA_READY;}catch(e){started=false;return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}sfx('get');if(cont&&data){bgmName='';return continueGame(data);}if(TEST_START){bgmName='';return quickStart();}bgmName='';bgm('inside');
$('title').style.display='none';G.mode='narr';const n=$('narr');n.style.display='flex';narrI=0;$('narrT').textContent=NARR[0];$('narrT').style.opacity=1;
await new Promise(r=>narrRes=r);await fade(1);n.style.display='none';await goMap('home','start',true);showField(true);await fade(0);G.mode='trans';
const mom=G.map.mom;await wait(600);mom.talking=true;await say(['……起きなさーい！ 朝ごはんできるわよー！'],'ママ');await wait(200);await walkPlayer(0.35,-1.55,0.55);lookAt(player,mom);await wait(250);
await say(['おはよう！ よく眠れた？','ちょっと待っててね、いま目玉焼き焼いてるところだから。'],'ママ');mom.style='face';await wait(600);
await say(['……あ、そうそう。','おじいちゃんが、あなたを呼んでたわよ。','朝ごはん食べたら、隣の緑の屋根の家に行ってらっしゃい。'],'ママ');mom.style='glance';mom.talking=false;G.mode='field';}
// タイトルのボタン：データを選んでから始める
let titleBusy=false;
async function titleGo(cont){if(started||titleBusy)return;titleBusy=true;try{if(cont){const a=await pickContinue();if(a){G.slot=a.slot;startGame(true,a.s);}}else{const i=await pickNew();if(i!=null){G.slot=i;startGame(false);}}}finally{titleBusy=false;}}
$('start').addEventListener('pointerdown',e=>{e.preventDefault();titleGo(false);});
$('cont').addEventListener('pointerdown',e=>{e.preventDefault();titleGo(true);});
// つづきから：中断データ（あれば）とデータ1〜3から選ぶ。1つしかなければそのまま始める
async function pickContinue(){const sus=readSuspend(),acts=[],opts=[];
if(sus){acts.push({s:sus,slot:sus.slot,sus:true});opts.push(slotLine('中断したところから（データ'+(sus.slot+1)+'）',sus));}
for(let i=0;i<SLOT_N;i++){const s=readSlot(i);if(s){acts.push({s,slot:i});opts.push(slotLine('データ'+(i+1),s));}}
if(!acts.length)return null;if(acts.length===1)return acts[0];
const c=await pickBox('<b>どのデータで 遊びますか？</b>',opts,'もどる');if(c<0)return null;const a=acts[c];
if(!a.sus&&sus){if(!(await confirmBox('中断したデータ（データ'+(sus.slot+1)+'の続き）は 消えます。<br>データ'+(a.slot+1)+'で 始めますか？','始める')))return null;clearSuspend();}return a;}
// はじめから：記録するデータを選ぶ（どれも空なら データ1）
async function pickNew(){const sl=[0,1,2].map(readSlot),sus=readSuspend();if(!sl.some(Boolean)&&!sus)return 0;
const c=await pickBox('<b>どのデータに 記録しますか？</b>',sl.map((s,i)=>slotLine('データ'+(i+1),s)),'もどる');if(c<0)return null;
const warn=[];if(sl[c])warn.push('データ'+(c+1)+'の記録は、次に レポートを書くと 上書きされます。');if(sus)warn.push('中断したデータ（データ'+(sus.slot+1)+'の続き）は 消えます。');
if(warn.length&&!(await confirmBox(warn.join('<br>')+'<br>はじめから 始めますか？','始める')))return null;if(sus)clearSuspend();return c;}
// つづきから：保存した場所から再開
async function continueGame(data){$('title').style.display='none';await fade(1);const ok=await loadGame(data);if(!ok){started=false;$('title').style.display='';await fade(0);return;}showField(true);updHud();await fade(0);G.mode='field';const s=data;toast((data.suspend?'中断したところから':'つづきから')+(s&&s.area?'\n'+s.area:''),1800);}
function titleRefresh(){$('cont').style.display=hasSave()?'':'none';$('opHelp').innerHTML=opHelpHTML('　');}
titleRefresh();
