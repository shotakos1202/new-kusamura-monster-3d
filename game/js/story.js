// story
/* ---------- story events ---------- */
async function momTalk(){const mom=G.map.mom;if(!G.party){await say(['おじいちゃんが呼んでたわよ。','隣の緑の屋根の家ね。'],'ママ');return;}
G.lastHeal={map:'home',spawn:'mom'};if(G.team.some(m=>m.hp<stat(m).hp||m.st)){mom.style='face';await say(['あら、おかえり。','……まあ、疲れてるみたいね。','少し休んでいきなさい。'],'ママ');await healAll({map:'home',spawn:'mom'});await say(['モンスターたちは元気になった！','行ってらっしゃい。無理はしないでね。'],'ママ');mom.style='glance';}
else await say(['あら、'+mName(G.party)+'と仲良くなったのね。','父さんと兄ちゃんも、昔はそうやって旅に出たのよ……。','気をつけて行ってらっしゃい！'],'ママ');}
async function elderTalk(){if(!G.party){await say(['好きな1匹を選ぶがよい。そばに行って、Aで調べるんじゃ。'],'長老');return;}
await say(['……古い言い伝えが……','いや、なんでもない。今のおまえには、まだ早い話じゃ。','まずは1番道路の草むらで、モンスターと戦ってみるのじゃ。','疲れたら、ママのところで休むとよい。'],'長老');}
async function guardTalk(c){if(!G.party){await say(['この先は1番道路。','草むらには、野生のモンスターが出るんだ。','モンスターを持っていないなら危ないよ！ 長老の家に行ってみな。']);return;}await say(['おっ、モンスターをもらったんだね！','草むらに入って戦ってみなよ。気をつけてね！']);}
async function blockExit(){const gd=G.map.guard,p=player.grp.position;G.mode='trans';player.st.v=[0,0];gd.talking=true;await say(['ちょっと待って！']);await walkTo(gd,p.x+0.15,p.z-0.95,3.2);lookAt(player,gd);
await say(['この先は1番道路。','草むらには、野生のモンスターが出るんだ。','モンスターを持っていないなら危ないよ！ 長老の家に行ってみな。']);gd.talking=false;await Promise.all([walkPlayer(p.x,p.z+2.2),wait(300).then(()=>walkTo(gd,2.4,-13.1,2))]);gd.st.faceT=-Math.PI/2;G.lastTrig=G.map.triggers.map(()=>false);G.mode='field';}
async function pickStarter(id){if(G.party){await say(['長老の大事なモンスターだ。']);return;}const m=MON[id];G.mode='trans';
await say([m.n+'　'+TYPES[m.t][0]+'タイプ','「'+m.ds+'」']);const r=await choose(['このモンスターにする','やめる']);if(r!==0){G.mode='field';return;}
{const st=newMon(id,5);st.fr=90;G.team.push(st);}G.flags.starter=id;const mdl=G.map.starters[id],el=G.map.elder;await tween(0.5,k=>{mdl.scale.setScalar(0.62*(1-k));mdl.position.y=0.98+k*0.6;});mdl.visible=false;sfx('get');updHud();
await say(['きみは '+m.n+'を手に入れた！'],'');el.talking=true;lookAt(player,el);await say([m.n+'か！ よい相棒になるじゃろう。','モンスターは、戦うたびに強くなる。','村の北にある1番道路の草むらへ、行ってみなさい。','そうじゃ、これも持っていくがよい。'],'長老');G.bag.ball+=5;G.bag.potion+=3;sfx('get');updHud();await say(['ボールを5個もらった！','くすりを3個もらった！'],'');await say(['ボールは、弱らせた野生のモンスターに投げると捕まえられる。','くすりは、モンスターの体力を回復するんじゃ。','バトル中は「バッグ」、歩いているときは左上の手持ちをタップ（Mキー）で使えるぞ。'],'長老');el.talking=false;
G.mode='field';}
