// title
/* ---------- title & opening ---------- */
const NARR=['ここは、とよっちょむら。','自然とモンスターに囲まれた、小さな村。','ぼくの父さんは、ずっと前に姿を消した。','兄ちゃんは父さんを探しに旅に出たまま……','もう何年も帰ってこない。','そして今日――ぼくの旅が始まる。'];
let narrI=0,narrRes=null,narrBusy=false;
async function narrNext(){if(narrBusy)return;narrBusy=true;sfx('sel');const s=$('narrT');s.style.opacity=0;await wait(450);narrI++;if(narrI>=NARR.length){narrBusy=false;if(narrRes)narrRes();return;}s.textContent=NARR[narrI];s.style.opacity=1;await wait(300);narrBusy=false;}
$('narr').addEventListener('pointerdown',e=>{e.preventDefault();narrNext();});
let started=false;
const TEST_START=true;/* 試作テスト用：OPを飛ばし御三家3体を持った状態で始める */
async function quickStart(){$('title').style.display='none';G.team=['hinokon','mizutama','happaru'].map(id=>newMon(id,5));const devT=typeof devLoadTeam==='function'&&devLoadTeam();G.flags.starter='hinokon';G.flags.elderMet=true;G.flags.allStarters=true;G.bag.ball=10;G.bag.potion=5;
await fade(1);await goMap('village','north',true);showField(true);updHud();await fade(0);G.mode='field';toast(devT?'開発用に保存した手持ちで開始（右上「開発」で編集）':'試作テスト：御三家3体で開始（右上「開発」で手持ち編集）',2800);}
async function startGame(){if(started)return;started=true;try{await DATA_READY;}catch(e){started=false;return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}sfx('get');if(TEST_START){bgmName='';return quickStart();}bgmName='';bgm('inside');
$('title').style.display='none';G.mode='narr';const n=$('narr');n.style.display='flex';narrI=0;$('narrT').textContent=NARR[0];$('narrT').style.opacity=1;
await new Promise(r=>narrRes=r);await fade(1);n.style.display='none';await goMap('home','start',true);showField(true);await fade(0);G.mode='trans';
const mom=G.map.mom;await wait(600);mom.talking=true;await say(['……起きなさーい！ 朝ごはんできるわよー！'],'ママ');await wait(200);await walkPlayer(0.35,-1.55,0.55);lookAt(player,mom);await wait(250);
await say(['おはよう！ よく眠れた？','ちょっと待っててね、いま目玉焼き焼いてるところだから。'],'ママ');mom.style='face';await wait(600);
await say(['……あ、そうそう。','おじいちゃんが、あなたを呼んでたわよ。','朝ごはん食べたら、隣の緑の屋根の家に行ってらっしゃい。'],'ママ');mom.style='glance';mom.talking=false;G.mode='field';}
$('start').addEventListener('pointerdown',e=>{e.preventDefault();startGame();});
