// items: 道具の一覧と効果（フィールドとバトルで共通）
// tab：heal（回復）／ball（ボール）／key（大事なもの）。price は買値（売値は半分）。badge は店に並ぶバッジ数。shop：その町の店だけ（バッジは いらない）、need：その道具を 持っていると 並ぶ
const ITEMS={
  potion:{n:'くすり',tab:'heal',price:300,badge:0,d:'モンスター1体の HP を 20 回復する。',heal:20},
  superpotion:{n:'いいくすり',tab:'heal',price:700,badge:2,d:'モンスター1体の HP を 60 回復する。',heal:60},
  hyperpotion:{n:'すげーくすり',tab:'heal',price:1500,badge:4,d:'モンスター1体の HP を 200 回復する。',heal:200},
  mint:{n:'スッキリミント',tab:'heal',price:500,badge:0,d:'どく・まひ・やけど・ねむり・こおり・こんらんを 治す。',cure:1},
  revive:{n:'げんきのつぶ',tab:'heal',price:1500,badge:1,d:'ひんしのモンスターを HP 半分で復活させる。',revive:0.5},
  maxrevive:{n:'げんきのけっしょう',tab:'heal',price:4000,badge:7,d:'ひんしのモンスターを HP 満タンで復活させる。',revive:1},
  candy:{n:'ふしぎなキャンディ',tab:'heal',price:0,d:'モンスター1体のレベルを 1 上げる。（店では買えない）',candy:1},
  ball:{n:'ボール',tab:'ball',price:200,badge:0,d:'野生のモンスターに投げて捕まえる。',ball:1},
  ballplus:{n:'ボールプラス',tab:'ball',price:600,badge:2,d:'ボールより 1.5倍 捕まえやすい。',ball:1.5},
  ballultra:{n:'ボールウルトラ',tab:'ball',price:1200,badge:5,d:'ボールより 2倍 捕まえやすい。',ball:2},
  /* デパート（dp）：ミライ デパートだけで 売る。mul＝捕まえやすさが 変わる ボール、treat＝なかよし度、use＝だれに 使うか えらばない */
  startball:{n:'スタートボール',tab:'ball',price:1200,dp:1,d:'戦いが 始まって すぐ（1ターン目）なら 4倍 捕まえやすい。2ターン目からは ふつうの ボールと 同じ。',ball:1,mul:e=>(B.tn||0)<1?4:1},
  aquaball:{n:'アクアボール',tab:'ball',price:1200,dp:1,d:'みずタイプと こおりタイプの モンスターなら 3倍 捕まえやすい。',ball:1,mul:e=>hasType(e,'water')||hasType(e,'ice')?3:1},
  friendball:{n:'なかよしボール',tab:'ball',price:1500,dp:1,d:'捕まえた モンスターが、はじめから よく なついて いる。',ball:1.5,fr:160},
  bento:{n:'まんぷく弁当',tab:'heal',price:4000,dp:1,use:1,d:'手持ち みんなの HPと 状態を 全回復する。ひんしの 子には きかない。バトル中は 使えない。'},
  cookie:{n:'ほしのクッキー',tab:'heal',price:300,dp:1,treat:6,d:'モンスターの おやつ。食べると 少し なかよしに なる。'},
  macaron:{n:'にじいろマカロン',tab:'heal',price:1200,dp:1,treat:20,d:'モンスターの おやつ。食べると とても なかよしに なる。'},
  cake:{n:'おいわいケーキ',tab:'heal',price:5000,dp:1,use:1,treat:25,d:'手持ち みんなで 食べる 大きな ケーキ。全員と とても なかよしに なる。'},
  incense:{n:'ひっそりのお香',tab:'key',price:800,dp:1,use:1,d:'しばらく 歩く 間（約200歩）、野生の モンスターが 出なく なる。'},
  copperShard:{n:'銅のかけら',tab:'treasure',price:600,sellOnly:true,d:'売ると300円になる 銅のかけら。'},
  silverShard:{n:'銀のかけら',tab:'treasure',price:1400,sellOnly:true,d:'売ると700円になる 銀のかけら。'},
  goldShard:{n:'金のかけら',tab:'treasure',price:3000,sellOnly:true,d:'売ると1500円になる 金のかけら。'},
  copperNugget:{n:'銅の塊',tab:'treasure',price:5000,sellOnly:true,d:'売ると2500円になる 銅の塊。'},
  silverNugget:{n:'銀の塊',tab:'treasure',price:10000,sellOnly:true,d:'売ると5000円になる 銀の塊。'},
  goldNugget:{n:'金の塊',tab:'treasure',price:20000,sellOnly:true,d:'売ると10000円になる 金の塊。'},
  rareCard:{n:'レアなくさモンカード',tab:'treasure',price:50000,sellOnly:true,d:'めったに見つからないカード。売ると25000円になる。'},
  hzCrown:{n:'はざまの かんむり',tab:'key',price:0,d:'はざまの塔 100階を 登りきった あかし。もっていると、もらえる 経験値が 1.5倍に なる。',key:1},
  boat:{n:'かんいボート',tab:'key',price:8000,one:1,only:'mirai',d:'折りたたみの ゴムボート。ボートの 乗り場から、海や 水路を こいで 進める。',key:1},
  jetpack:{n:'ジェットパック',tab:'key',price:50000,one:1,shop:'oami',d:'背中に つける 小さな ロケット。マップで 行ったことの ある 町を えらぶと、飛んで いける。',key:1},
  fuel:{n:'ジェットねんりょう',tab:'key',price:800,need:'jetpack',d:'ジェットパックで 1回 飛べる ねんりょう。'},
  pocketbox:{n:'どこでもボックス',tab:'key',price:0,d:'どこにいても、ボックスのモンスターを出し入れできる。',key:1},
};
const ITEM_ORDER=Object.keys(ITEMS);
function badgeCount(){return Object.keys(G.flags.badges||{}).length;}
// バッグの並び順（長押しで並べ替えた順。G.bagOrder に保存、無いものは元の順で後ろ）
function bagRank(k){const o=G.bagOrder||[],i=o.indexOf(k);return i<0?1000+ITEM_ORDER.indexOf(k):i;}
function bagList(tab){return ITEM_ORDER.filter(k=>ITEMS[k].tab===tab&&(G.bag[k]||0)>0).sort((a,b)=>bagRank(a)-bagRank(b));}
function bagSetOrder(ks){const all=ITEM_ORDER.slice().sort((a,b)=>bagRank(a)-bagRank(b));const rest=all.filter(k=>!ks.includes(k));const first=all.findIndex(k=>ks.includes(k));G.bagOrder=rest.slice(0,first).concat(ks,rest.slice(first));}
// 使えるかどうか（理由つき）
function canUseOn(k,m){if(G.mapName==='twFloor')return '塔では 使えない';const it=ITEMS[k];if(it&&it.treat){if(!(G.bag[k]>0))return 'もっていない';if(B.on)return 'バトル中は 食べない';return (m.fr==null?40:m.fr)>=255?'もう いちばんの なかよし':'';}if(!it||!(G.bag[k]>0))return 'もっていない';const mx=stat(m).hp;
  if(it.heal){if(m.hp<=0)return 'ひんしには使えない';if(m.hp>=mx)return '元気いっぱい';return '';}
  if(it.revive){return m.hp>0?'ひんしではない':'';}
  if(it.cure){if(m.hp<=0)return 'ひんしには使えない';return m.st||(B.on&&m===B.p&&B.ps.conf)?'':'おかしな所は ない';}
  if(it.candy){return m.lv>=100?'これ以上上がらない':'';}
  return 'ここでは使えない';}
// 使う（フィールド用）。戻り値はメッセージ、使えなければ null
function applyItem(k,m){const it=ITEMS[k];if(canUseOn(k,m))return null;const mx=stat(m).hp,nm=mName(m);G.bag[k]--;
  if(it.heal){const b=m.hp;m.hp=Math.min(mx,m.hp+it.heal);return nm+'の HP が '+Math.ceil(m.hp-b)+' 回復した！';}
  if(it.revive){m.hp=Math.max(1,Math.floor(mx*it.revive));m.st=null;return nm+'は 元気を とりもどした！';}
  if(it.cure){const s=m.st&&STATUS_NM[m.st]?STATUS_NM[m.st][0]:'こんらん';m.st=null;m.slp=0;if(B.on&&m===B.p)B.ps.conf=0;return nm+'の '+s+'が 治った！';}
  if(it.treat){const a=m.fr==null?40:m.fr;m.fr=Math.min(255,a+it.treat);return nm+(m.fr>=255?'は、きみのことが 大好きだ！':a<90&&m.fr>=90?'は、きみに なついて きた！':'は、おいしそうに 食べた！');}
  if(it.candy){const b=stat(m);m.lv++;m.exp=m.lv**3;const a=stat(m);m.hp=Math.min(a.hp,m.hp+a.hp-b.hp);
    // 空きがある技はここで覚え、表示だけ後で行う。入れ替えが必要なら選択を待つ。
    for(const [l,id] of MON[m.id].ls){
      if(l!==m.lv||m.moves.includes(id)||!MV[id])continue;
      const learned=m.moves.length<4;
      if(learned)m.moves.push(id);
      (G.learnQ=G.learnQ||[]).push({m,id,learned});
    }
    return nm+'は レベル'+m.lv+'に 上がった！'+(MON[m.id].evo&&m.lv>=MON[m.id].evo.lv?'（次のバトルに勝つと進化）':'');}
  return null;}
/* だれに 使うか えらばない 道具。使えたら 文、使えなければ {no:理由} */
function useItemAll(k){const it=ITEMS[k];if(!(G.bag[k]>0))return{no:'もっていない'};if(G.mapName==='twFloor')return{no:'塔では 使えない'};
  if(k==='incense'){if(G.flags.quiet>0)return{no:'まだ お香の かおりが のこって いる'};G.bag[k]--;G.flags.quiet=200;return{msg:'しずかな かおりが 広がった……'};}
  if(k==='bento'){if(!G.team.some(m=>m.hp>0&&(m.hp<stat(m).hp||m.st)))return{no:'みんな 元気いっぱい'};G.bag[k]--;G.team.forEach(m=>{if(m.hp>0){m.hp=stat(m).hp;m.st=null;}});return{msg:'みんなで お弁当を 食べて、すっかり 元気に なった！'};}
  if(k==='cake'){if(G.team.every(m=>(m.fr==null?40:m.fr)>=255))return{no:'みんな もう いちばんの なかよし'};G.bag[k]--;G.team.forEach(m=>{m.fr=Math.min(255,(m.fr==null?40:m.fr)+it.treat);});return{msg:'みんなで ケーキを 食べた。とても うれしそうだ！'};}
  return{no:'ここでは 使えない'};}
/* お香：歩いた きょり（m）で へる */
function quietWalk(d){const F=G.flags;if(!(F.quiet>0))return;F.quiet-=d*1.6;if(F.quiet<=0){F.quiet=0;toast('お香の かおりが 消えた',1800);}}
// 回復（ママ・回復施設）
async function healAll(where){await fade(1);G.team.forEach(m=>{m.hp=stat(m).hp;m.st=null;});sfx('healAll');updHud();await wait(600);await fade(0);if(where)G.lastHeal=where;}
// 古いセーブの持ち物の名前をそろえる
function bagFix(){ITEM_ORDER.forEach(k=>{if(G.bag[k]==null)G.bag[k]=0;});}
