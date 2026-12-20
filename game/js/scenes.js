// scenes：シナリオワープの場面一覧（開発モードの「シナリオ」タブと、ストーリー管理ツール storytool.html で共通）
// 新しいシナリオやエリアを作ったら、ここに場面を足す。ch：章の見出し（その章の最初の場面だけ）／map：[マップ, 出入口]／lv：相棒のレベル（0＝相棒なし）／f：フラグ／heal：最後に回復した場所
const DEV_SCN=[
 {ch:'第1章 旅立ち',n:'長老に会う（相棒をもらう前）',map:['elder','door'],lv:0,f:{}},
 {n:'相棒を選ぶ（タツヤ乱入の前）',map:['elder','door'],lv:0,f:{elderMet:1}},
 {n:'1ばんどうろへ出発',map:['village','north'],lv:5,f:{elderMet:1,starter:1,rival:1}},
 {n:'ハナサキタウンに着いた',map:['hanasaki','south'],lv:9,f:{elderMet:1,starter:1,rival:1},heal:{map:'hanasakiC',spawn:'nurse'}},
 {n:'ハナサキジム（イワイ戦の前）',map:['hanasakiG','door'],lv:11,f:{elderMet:1,starter:1,rival:1},heal:{map:'hanasakiC',spawn:'nurse'}},
 {n:'2ばんどうろへ（バッジ1こ）',map:['hanasaki','north'],lv:12,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki']},heal:{map:'hanasakiC',spawn:'nurse'}},
 {n:'まよいのもり（タツヤ戦の前）',map:['forest','south'],lv:13,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki']},heal:{map:'hanasakiC',spawn:'nurse'}},
 {n:'まよいのもり（タツヤ戦のあと）',map:['forest','south'],lv:14,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki'],tr:['fo_tatsuya']},heal:{map:'hanasakiC',spawn:'nurse'}},
 {ch:'第2章',n:'セセラギシティに着いた',map:['seseragi','south'],lv:16,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki'],tr:['fo_tatsuya']},heal:{map:'sesC',spawn:'nurse'}},
 {n:'セセラギジム（シズク戦の前）',map:['sesG','door'],lv:18,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki'],tr:['fo_tatsuya']},heal:{map:'sesC',spawn:'nurse'}},
 {n:'セセラギかいがん（バッジ2こ）',map:['beach','east'],lv:20,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi'],tr:['fo_tatsuya']},heal:{map:'sesC',spawn:'nurse'}},
 {n:'4ばんどうろ（あせる仮面の男）',map:['seseragi','north'],lv:20,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi'],tr:['fo_tatsuya']},heal:{map:'sesC',spawn:'nurse'}},
 {n:'ミライジム（サトリ戦の前）',map:['miraiG','door'],lv:24,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi'],tr:['fo_tatsuya'],masked1:1},heal:{map:'miraiC',spawn:'nurse'}},
 {n:'ユノハマジム（ヒバナ戦の前）',map:['yunoG','door'],lv:31,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai'],tr:['fo_tatsuya'],masked1:1},heal:{map:'yunoC',spawn:'nurse'}},
 {n:'タカネジム（フウカ戦の前）',map:['takaneG','door'],lv:37,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai','yunohama'],tr:['fo_tatsuya'],masked1:1,caveWall:1},heal:{map:'takaneC',spawn:'nurse'}},
 {n:'オオアミジム（シラサト戦の前）',map:['oamiG','door'],lv:44,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai','yunohama','takane'],tr:['fo_tatsuya'],masked1:1,caveWall:1},heal:{map:'oamiC',spawn:'nurse'}},
 {n:'ぼうそうむらジム（マツナガ戦の前）',map:['bousouG','door'],lv:49,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai','yunohama','takane','oami'],tr:['fo_tatsuya'],masked1:1,caveWall:1,towerDone:1},heal:{map:'bousouC',spawn:'nurse'}},
 {n:'カモガワジム（わかしお戦の前）',map:['kamoG','door'],lv:54,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai','yunohama','takane','oami','bousou'],tr:['fo_tatsuya'],masked1:1,caveWall:1,towerDone:1,matsunagaTold:1},heal:{map:'kamoC',spawn:'nurse'}},
 {n:'マウントフジ ちゅうふく（地図だけ）',map:['fuji1','south'],lv:60,f:{elderMet:1,starter:1,rival:1,badges:['hanasaki','seseragi','mirai','yunohama','takane','oami','bousou','kamogawa'],tr:['fo_tatsuya'],masked1:1,caveWall:1,towerDone:1,matsunagaTold:1},heal:{map:'kamoC',spawn:'nurse'}},
];
