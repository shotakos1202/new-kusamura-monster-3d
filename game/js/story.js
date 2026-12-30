// story
/* ---------- story events ---------- */
async function momTalk(){const mom=G.map.mom;if(G.flags.gameClear&&!G.flags.momTold)return fsMomTalk(G.map);if(G.flags.gameClear&&!G.bag.pocketbox){await say(['おじいちゃんが、渡したい ものが あるって 言ってたわよ。','家に 寄って あげてね。'],'ママ');return;}if(G.flags.villageAttack&&!G.flags.momRaid){G.flags.momRaid=1;mom.style='face';setFace(mom,'sad');await say(['……あなたが 無事で、本当に よかった。','おじいちゃんのこと……お願いね。','でも、約束して。あなたまで いなくならないで。'],'ママ');mom.style='glance';return;}if(!G.party){await say(['おじいちゃんが呼んでたわよ。','隣の緑の屋根の家ね。'],'ママ');return;}
G.lastHeal={map:'home',spawn:'mom'};if(G.team.some(m=>m.hp<stat(m).hp||m.st)){mom.style='face';await say(['あら、おかえり。','……まあ、疲れてるみたいね。','少し休んでいきなさい。'],'ママ');await healAll({map:'home',spawn:'mom'});await say(['モンスターたちは元気になった！','行ってらっしゃい。無理はしないでね。'],'ママ');mom.style='glance';}
else if(G.flags.ending){await say(['家族 みんなで ごはんを 食べるのって、やっぱり いいわね。','……でも、あなたは まだ 旅を 続けるんでしょう？ ふふ、行ってらっしゃい！'],'ママ');if(G.flags.gameClear)await say(['そういえば、ハナサキの イワイさんから 手紙が 来てたわよ。','「また 勝負しに 来い」ですって。ほかの ジムリーダーさんたちも、待ってるみたい。'],'ママ');}else await say(['あら、'+mName(G.party)+'と仲良くなったのね。','父さんと兄ちゃんも、昔はそうやって旅に出たのよ……。','気をつけて行ってらっしゃい！'],'ママ');}
async function elderTalk(){if(G.flags.ending)return urElder();if(!G.party){await say(['好きな1匹を選ぶがよい。そばに行って、Aで調べるんじゃ。'],'長老');return;}
await say(['……古い言い伝えが……','いや、なんでもない。今のおまえには、まだ早い話じゃ。','まずは1ばんどうろの草むらで、モンスターと戦ってみるのじゃ。','疲れたら、ママのところで休むとよい。'],'長老');}
async function guardTalk(c){if(!G.party){await say(['この先は1ばんどうろ。','草むらには、野生のモンスターが出るんだ。','モンスターを持っていないなら危ないよ！ 長老の家に行ってみな。']);return;}await say(['おっ、モンスターをもらったんだね！','草むらに入って戦ってみなよ。気をつけてね！']);}
async function blockExit(){const gd=G.map.guard,p=player.grp.position;G.mode='trans';player.st.v=[0,0];gd.talking=true;await say(['ちょっと待って！']);await walkTo(gd,p.x+0.15,p.z-0.95,3.2);lookAt(player,gd);
await say(['この先は1ばんどうろ。','草むらには、野生のモンスターが出るんだ。','モンスターを持っていないなら危ないよ！ 長老の家に行ってみな。']);gd.talking=false;await Promise.all([walkPlayer(p.x,p.z+2.2),wait(300).then(()=>walkTo(gd,2.4,-13.1,2))]);gd.st.faceT=-Math.PI/2;G.lastTrig=G.map.triggers.map(()=>false);G.mode='field';}
async function pickStarter(id){if(G.party){await say(['長老の大事なモンスターだ。']);return;}const m=MON[id];G.mode='trans';
await say([m.n+'　'+TYPES[m.t][0]+'タイプ','「'+m.ds+'」']);const r=await choose(['このモンスターにする','やめる']);if(r!==0){G.mode='field';return;}
{const st=newMon(id,5);st.fr=90;G.team.push(st);}G.flags.starter=id;const mdl=G.map.starters[id],el=G.map.elder;await tween(0.5,k=>{mdl.scale.setScalar(0.62*(1-k));mdl.position.y=0.98+k*0.6;});mdl.visible=false;sfx('get');updHud();
await say(['きみは '+m.n+'を手に入れた！'],'');el.talking=true;lookAt(player,el);await say([m.n+'か！ よい相棒になるじゃろう。'],'長老');el.talking=false;
await rivalBargeIn();el.talking=true;lookAt(player,el);await say(['モンスターは、戦うたびに強くなる。','村の北にある1ばんどうろの草むらへ、行ってみなさい。','そうじゃ、これも持っていくがよい。'],'長老');G.bag.ball+=5;G.bag.potion+=3;sfx('get');updHud();await say(['ボールを5個もらった！','くすりを3個もらった！'],'');await say(['ボールは、弱らせた野生のモンスターに投げると捕まえられる。','くすりは、モンスターの体力を回復するんじゃ。','バトル中は「バッグ」、歩いているときはメニュー（≡ボタン）の「バッグ」から使えるぞ。','……さあ、行っておいで。'],'長老');el.talking=false;
G.mode='field';}
// 相棒をもらった直後：タツヤが「さいきょー！」と乱入して、主人公に有利なタイプのモンスターを奪うようにもらっていく。
// 長老は呆れながら、主人公の父を懐かしむ（父の伏線。長老は全部知っているので、言えないことを抱えた間を作る）
async function rivalBargeIn(){const mp=G.map,el=mp.elder,mdl=mp.starters[rivalStarter()];if(!mdl||G.flags.rivalTook)return;
const t=addNPC(mp,TRAINERS.fo_tatsuya.look,0,3.4,Math.PI,null,null);t.talking=true;
await say(['さいきょーーっ！！'],'？？？');lookAt(player,t);el.st.faceT=faceAngle(el,t.grp.position);
await walkTo(t,mdl.position.x,-0.75,5.5);t.st.faceT=Math.PI;await wait(250);
await say(['さいきょー！ じいちゃん、オレはこいつにする！'],'タツヤ');
await tween(0.45,k=>{mdl.scale.setScalar(0.62*(1-k));mdl.position.y=0.98+k*0.6;});mdl.visible=false;sfx('get');G.flags.rivalTook=rivalStarter();
lookAt(t,player);await wait(450);t.talking=false;await walkTo(t,0,3.4,6);t.grp.visible=false;mp.npcs=mp.npcs.filter(n=>n!==t);
el.talking=true;await say(['やれやれ……順番も待てんのか、あの子は。'],'長老');
el.st.faceT=faceAngle(el,new THREE.Vector3(0,0,3.4));await wait(500);// 少し遠くを見る
await say(['……あの負けず嫌いは、お前の父さん以来じゃな。','あいつも昔は、ああやって目を輝かせておった……'],'長老');await wait(900);
lookAt(el,player);await wait(300);await say(['……負けず嫌いはええ。じゃが、勝つことだけに囚われてはならんぞ。'],'長老');el.talking=false;}
