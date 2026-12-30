// quests：お願いごと（サブミッション）の 共通の しくみ。中身（セリフ・場所）は js/areas/side.js
// 進み具合は G.flags.q[id]={s:段階（1〜。99＝解決）, b:見つけた物の ビット, n:数}
/* QUESTS[id]={t:題名, a:場所, w:依頼した人, ch:章, ready:()=>受けられるか, end:()=>もう 受けられないか（受けていない ときだけ）, st:[段階ごとの「やること」], rw:{money,道具:個数}} */
const QUESTS={},QMAP={};
function qF(id){const F=G.flags;F.q=F.q||{};return F.q[id];}
function qS(id){const o=qF(id);return o?o.s:0;}
function qDone(id){return qS(id)>=99;}
function qReady(id){const Q=QUESTS[id];return !qS(id)&&!!(G.party&&(!Q.ready||Q.ready())&&!(Q.end&&Q.end()));}
function qBits(id){const o=qF(id);let n=0;for(let b=o&&o.b||0;b;b>>=1)n+=b&1;return n;}
function qStart(id){G.flags.q=G.flags.q||{};G.flags.q[id]={s:1,b:0,n:0};sfx('badge');toast('お願いごと：'+QUESTS[id].t,2200);qRefresh();}
function qGo(id,s){const o=qF(id);if(o)o.s=s;qRefresh();}
function qBit(id,i){const o=qF(id);o.b|=1<<i;qRefresh();return qBits(id);}
function qHas(id,i){const o=qF(id);return !!(o&&(o.b>>i&1));}
function qCount(){return Object.keys(QUESTS).filter(qDone).length;}
function qPrize(rw){return Object.entries(rw||{}).map(([k,n])=>k==='money'?n.toLocaleString()+'円':ITEMS[k].n+(n>1?'×'+n:'')).join('・ ');}
async function qPay(rw){for(const [k,n] of Object.entries(rw||{})){sfx('get');if(k==='money'){G.money+=n;await say([n.toLocaleString()+'円を もらった！']);}else{G.bag[k]=(G.bag[k]||0)+n;await say([ITEMS[k].n+'を '+n+'個 もらった！']);}}updHud();}
// たくさん 解決した ときの ごほうび
const Q_MILE=[[5,{superpotion:3}],[10,{candy:1,ballplus:5}],[15,{candy:2}],[20,{maxrevive:1,ballultra:5}],[25,{candy:3}],[30,{candy:3,rareCard:1}],[33,{candy:3,maxrevive:2}],[36,{candy:5,goldNugget:1}],[38,{candy:5,maxrevive:3}]];
async function qEnd(id){const o=qF(id);if(!o||o.s>=99)return;o.s=99;qRefresh();sfx('badge');await say(['お願いごと「'+QUESTS[id].t+'」を 解決した！']);await qPay(QUESTS[id].rw);
  const n=qCount();for(const [k,rw] of Q_MILE){const F=G.flags;F.qm=F.qm||{};if(n>=k&&!F.qm[k]){F.qm[k]=1;await say(['解決した お願いごとが '+k+'件に なった！','お願い帳の すみから、ごほうびの 引きかえ券が 出てきた！']);await qPay(rw);}}qRefresh();}
/* 受ける：話を 聞いて「引き受ける／あとで」。引き受けたら true */
async function qAsk(id,N,ask,yes,no){await say(ask,N);if(await choose(['引き受ける','あとで'])!==0){await say(no||['そうか……。気が 向いたら 声を かけてね。'],N);return false;}qStart(id);await say(yes,N);return true;}

/* ---------- マップに 置く もの ---------- */
// いちばん 近い 立てる 場所（木や 家と 重なったら ずらす）。人は 道や 出入口を ふさがないように する
function qSpot(mp,x,z,body){const near=(a,b)=>mp.triggers.some(t=>a>t.r[0]-1.3&&a<t.r[1]+1.3&&b>t.r[2]-1.3&&b<t.r[3]+1.3)||mp.inter.some(i=>i.r&&Math.hypot(a-i.x,b-i.z)<1.5)||mp.npcs.some(n=>Math.hypot(a-n.x0,b-n.z0)<1.7);
  const free=(a,b)=>walkable(a,b,null)&&!isWater(a,b)&&!near(a,b)&&(!body||[[0.9,0],[-0.9,0],[0,0.9],[0,-0.9]].every(([p,q])=>walkable(a+p,b+q,null)));
  // 画面は 南から 見下ろすので、すぐ南に 木や 家が ある 所は さける。草むらの 中も さける
  const open=(a,b)=>!mp.circles.some(([cx,cz,q])=>cz>b&&cz<b+4.6&&Math.abs(cx-a)<1.9)&&!mp.blocks.some(q=>q[2]>b-0.2&&q[2]<b+4&&q[0]<a+0.9&&q[1]>a-0.9&&q[3]-q[2]>1.2)&&!(mp.grass||[]).some(w=>inA(w,a,b));
  for(const f of [(a,b)=>free(a,b)&&open(a,b),free])for(let r=0;r<9;r+=0.6)for(let i=0;i<(r?12:1);i++){const a=x+Math.cos(i*0.5236)*r,b=z+Math.sin(i*0.5236)*r;if(f(a,b))return [a,b];}return [x,z];}
const qMarkT={};function qMarkTex(k){if(qMarkT[k])return qMarkT[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=k==='!'?'#ffd447':k==='?'?'#6fe08a':'#cfd6e6';g.strokeStyle='#2a2440';g.lineWidth=5;g.beginPath();g.arc(32,32,26,0,6.3);g.fill();g.stroke();g.fillStyle='#2a2440';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k==='!'?'！':k==='?'?'？':'…',32,33);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return qMarkT[k]=t;}
/* お願いごとの 人。mark():'!'（受けられる）'?'（報告できる）'.'（途中）''。show():いるかどうか */
function qNpc(mp,look,x,z,ry,talk,mark,show,fix){const [a,b]=fix?[x,z]:qSpot(mp,x,z,true),c=addNPC(mp,look,a,b,ry,null,(c,dt)=>turnTo(c,c.kfRy,dt,5));c.kfRy=ry||0;c.onTalk=()=>talk(c);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:qMarkTex('!'),transparent:true,depthTest:false,toneMapped:false,fog:false}));s.scale.set(0.62,0.62,1);s.renderOrder=9;s.visible=false;mp.g.add(s);
  mp.qx.push({c,upd(){const on=!show||show();if(!on&&mp.npcs.includes(c)){mp.npcs=mp.npcs.filter(n=>n!==c);c.grp.visible=false;}else if(on&&!mp.npcs.includes(c)&&!c.gone){mp.npcs.push(c);c.grp.visible=true;}const k=on&&mark?mark():'';this.k=k;s.visible=!!k;if(k)s.material.map=qMarkTex(k);},tick(t){if(this.k){const p=c.grp.position;s.position.set(p.x,(p.y||0)+(c.qh||2.15)+Math.sin(t*3)*0.06,p.z);s.visible=G.mode==='field';}}});return c;}
// ふつうの しるし：受けられる→！、rep() が 真→？、途中→…
function qMk(id,rep){return ()=>qReady(id)?'!':qDone(id)||!qS(id)?'':rep&&rep()?'?':'.';}
/* 調べる もの。o:{show,act,m:見た目の 関数,col,plain}。見えないときは 調べられない */
function qThing(mp,x,z,o){const [a,b]=o.fix?[x,z]:qSpot(mp,x,z),y=groundAt(a,b),g=new THREE.Group();g.position.set(a,y,b);mp.g.add(g);if(o.m)o.m(g);
  const st=o.plain?null:mk(new THREE.OctahedronGeometry(0.13,0),M(o.col||0xffe070,{emissive:o.col||0xffc030,emissiveIntensity:0.9}),0,o.h||0.95,0,g,false);
  const it={x:a,z:b,y,r:0,act:()=>o.act(it)};mp.inter.push(it);mp.qx.push({it,o,x:a,z:b,upd(){const on=o.show();it.r=on?1.3:0;g.visible=on||!!o.keep&&o.keep();if(st)st.visible=on;},tick(t){if(st){st.rotation.y=t*2;st.position.y=(o.h||0.95)+Math.sin(t*2.6+a)*0.09;}}});return g;}
function qMon(mp,id,x,z,ry,size,fixed){const [a,b]=fixed?[x,z]:qSpot(mp,x,z),g=new THREE.Group();g.position.set(a,groundAt(a,b),b);g.rotation.y=ry||0;mp.g.add(g);loadModel(id).then(()=>{const m=makeMon(id),bb=new THREE.Box3().setFromObject(m),v=new THREE.Vector3();bb.getSize(v);const s=(size||0.9)/Math.max(0.1,v.y||1);if(isFinite(s))m.scale.setScalar(s);g.add(m);(mp.mons=mp.mons||[]).push(m);}).catch(()=>null);return g;}
function qRefresh(){const mp=G.map;if(mp&&mp.qx)mp.qx.forEach(q=>q.upd&&q.upd());}
// goMap から 呼ぶ。マップごとの お願いごとを 並べる
function qSetup(mp,name){if(!mp||mp.qx||mp.raid)return;mp.qx=[];(QMAP[name]||[]).forEach(f=>{try{f(mp);}catch(e){errLog(e,'quest '+name);}});if(!mp.qx.length)return;const u=mp.update;mp.update=(dt,t)=>{if(u)u(dt,t);mp.qx.forEach(q=>q.tick&&q.tick(t,dt));};qRefresh();}
function qOn(map,f){(QMAP[map]=QMAP[map]||[]).push(f);}
/* いっしょに 歩く：主人公の 通った あとを ついてくる */
function qFollow(mp,c){c.ghost=true;c.trail=[];c.behave=(n,dt)=>{const p=player.grp.position,q=c.trail,l=q[q.length-1];if(!l||Math.hypot(p.x-l[0],p.z-l[1])>0.35)q.push([p.x,p.z]);const np=n.grp.position;let d=Math.hypot(p.x-np.x,p.z-np.z);if(d>14){const s=q[Math.max(0,q.length-5)]||[p.x,p.z];np.x=s[0];np.z=s[1];q.splice(0,Math.max(0,q.length-5));return;}
  let mv=Math.min(7.5,1.5+d*1.7)*dt;while(q.length>4&&mv>0&&d>1.5){const [x,z]=q[0],dd=Math.hypot(x-np.x,z-np.z);if(dd<=mv){np.x=x;np.z=z;mv-=dd;q.shift();}else{np.x+=(x-np.x)/dd*mv;np.z+=(z-np.z)/dd*mv;turnTo(n,Math.atan2(x-np.x,z-np.z),dt,10);mv=0;}}};}
/* かけっこ：pts を 順番に 通る。limit 秒より 早ければ true */
function qRace(mp,pts,limit){return new Promise(res=>{const ms=pts.map(([x,z],i)=>{const g=new THREE.Group(),r=mk(new THREE.TorusGeometry(1.15,0.09,6,20),M(i===pts.length-1?0xff5a5a:0xffd447,{emissive:i===pts.length-1?0xd02020:0xe0a010,emissiveIntensity:0.8}),0,1.2,0,g,false);r.rotation.y=0;g.position.set(x,groundAt(x,z),z);mp.g.add(g);return g;});
  let i=0,t0=0;const tm=$('qTimer');const show=()=>ms.forEach((m,k)=>{m.visible=k>=i&&k<i+2;m.scale.setScalar(k===i?1:0.7);});show();G.noEnc=true;const q={tick(t,dt){if(G.mode==='field')t0+=dt;ms.forEach(m=>{m.rotation.y=Math.sin(t*2)*0.3;});tm.style.display=G.mode==='field'?'block':'none';tm.textContent='のこり '+Math.max(0,limit-t0).toFixed(1)+'秒　輪 '+i+'／'+pts.length;const p=player.grp.position;if(i<pts.length&&Math.hypot(p.x-pts[i][0],p.z-pts[i][1])<1.7){i++;sfx('get');show();}
    if(i>=pts.length||t0>=limit||G.map!==mp){G.noEnc=false;tm.style.display='none';ms.forEach(m=>mp.g.remove(m));mp.qx=mp.qx.filter(o=>o!==q);res(i>=pts.length&&t0<limit?t0:0);}}};mp.qx.push(q);mp.qRacing=q;});}
// 野生の モンスターに 勝つ／捕まえる（battle_flow の wildEncounter から）
function qWild(area,id,res){if(res!=='win'&&res!=='catch')return;Object.keys(QUESTS).forEach(k=>{const Q=QUESTS[k],o=qF(k);if(Q.wild&&o&&o.s===1&&Q.wild[0]===area){o.n=(o.n||0)+1;if(o.n>=Q.wild[1]){o.s=2;toast('「'+Q.t+'」\n達成！ 報告に もどろう',2400);}else toast('「'+Q.t+'」 '+o.n+'／'+Q.wild[1],1600);qRefresh();}});}
function qHasType(t){return G.team.find(m=>m.hp>0&&hasType(m,t));}

/* ---------- お願い帳（メニュー） ---------- */
function qStepText(id){const Q=QUESTS[id],o=qF(id);let s=Q.st[Math.min(o.s,Q.st.length)-1]||'';return s.replace('{b}',qBits(id)).replace('{n}',o.n||0);}
function qActive(){return Object.keys(QUESTS).filter(id=>qS(id)>0&&!qDone(id));}
function qRumor(){return Object.keys(QUESTS).filter(id=>qReady(id)&&(G.visited||{})[QUESTS[id].va||QUESTS[id].a]);}
function pQuest(el){const A=qActive(),R=qRumor(),D=Object.keys(QUESTS).filter(qDone);const card=(id,k)=>{const Q=QUESTS[id];return '<div class="note qc'+(k==='d'?' qd':'')+'"><div class="row" style="justify-content:space-between;gap:8px"><b>'+(k==='r'?'？？？':(k==='d'?'✓ ':'')+esc(Q.t))+'</b><span class="msub qa">'+esc(Q.a)+'</span></div>'+(k==='a'?'<div class="qs">'+esc(qStepText(id))+'</div><div class="msub">'+esc(Q.w)+'から　ごほうび：'+(Q.secret?'？？？':(qPrize(Q.rw).split('・ ').map(x=>'<span style="white-space:nowrap">'+esc(x)+'</span>').join('・ ')||'—'))+'</div>':k==='r'?'<div class="msub">'+esc(Q.a)+'に、困っている 人が いるようだ。</div>':'')+(Q.more?Q.more(k):'')+'</div>';};
  const sec=(t,L,k,none)=>'<div class="msub qh">'+t+'</div>'+(L.length?L.map(id=>card(id,k)).join(''):'<div class="msub qn">'+none+'</div>');
  el.innerHTML='<div class="row" style="justify-content:space-between"><b>解決した お願いごと</b><b>'+D.length+' 件</b></div>'+sec('いま 引き受けている こと',A,'a','頭の 上に「！」が ある 人に 話しかけてみよう。')+sec('うわさ',R,'r','いまは 聞こえてこない。旅を 進めると ふえるかも。')+(D.length?sec('解決した こと',D.reverse(),'d',''):'');}
