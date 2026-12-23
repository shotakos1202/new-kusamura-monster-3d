// state
/* ---------- game state ---------- */
const G={team:[],bag:{ball:0,potion:0},flags:{starter:null,firstWin:false,items:{}},map:null,mapName:'',mode:'title'};Object.defineProperty(G,'party',{get(){return G.team.find(m=>m.hp>0)||G.team[0]||null;}});
function levelStatRows(before,after){return [['HP','hp'],['こうげき','atk'],['ぼうぎょ','def'],['すばやさ','spd']].map(([label,k])=>({label,before:before[k],after:after[k],delta:after[k]-before[k]}));}
let levelUpAdvance=null;
function showLevelUp(m,before,after){
  const layer=$('levelUpLayer'),card=$('levelUpCard'),colors=['#65d9a5','#ff927b','#f4ce72','#73c9ff'];
  card.innerHTML='<div class="luTitle" id="levelUpTitle">✦ LEVEL UP! ✦</div><div class="luName"></div><div class="luLv"><span>Lv. '+(m.lv-1)+'</span><span>→</span><strong>Lv. '+m.lv+'</strong></div>'+levelStatRows(before,after).map((r,i)=>'<div class="luRow" style="--luColor:'+colors[i]+';--luDelay:'+(i*65)+'ms"><b>'+r.label+'</b><span class="luOld">'+r.before+'</span><span class="luArrow">→</span><span class="luNew">'+r.after+'</span><span class="luDelta'+(r.delta===0?' zero':'')+'">+'+r.delta+'</span></div>').join('')+'<button type="button">つぎへ</button>';
  card.querySelector('.luName').textContent=mName(m);
  layer.hidden=false;
  return new Promise(resolve=>{
    const button=card.querySelector('button');
    let done=false;
    const finish=()=>{if(done)return;done=true;levelUpAdvance=null;layer.hidden=true;button.onclick=null;resolve();};
    levelUpAdvance=finish;
    button.onclick=finish;
  });
}
function stat(m){const b=MON[m.id].b,L=m.lv;return{hp:Math.floor((Math.floor(b[0]*2*L/100)+L+10)*(m.hpx||1)),atk:Math.floor(b[1]*2*L/100)+5,def:Math.floor(b[2]*2*L/100)+5,spd:Math.floor(b[3]*2*L/100)+5};}
// mName：ニックネームがあればその名前。nick＝ニックネーム、ot＝交換でもらった（経験値1.5倍）、fr＝なかよし度（0〜255）
function mName(m){return (m&&m.nick)||MON[m.id].n;}
/* hpx＝三神との 戦いの HP倍率、mdl＝図鑑とは ちがう 姿の モデル（邪神ミネゾーウ） */function newMon(id,lv,mdl){const m={id,lv,exp:lv*lv*lv,fr:40};if(mdl)m.mdl=mdl;m.moves=MON[id].ls.filter(([l])=>l<=lv).map(x=>x[1]).slice(-4);m.hp=stat(m).hp;return m;}
