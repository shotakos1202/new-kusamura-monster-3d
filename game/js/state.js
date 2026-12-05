// state
/* ---------- game state ---------- */
const G={team:[],bag:{ball:0,potion:0},flags:{starter:null,firstWin:false,items:{}},map:null,mapName:'',mode:'title'};Object.defineProperty(G,'party',{get(){return G.team.find(m=>m.hp>0)||G.team[0]||null;}});
function levelStatRows(before,after){return [['HP','hp'],['こうげき','atk'],['ぼうぎょ','def'],['すばやさ','spd']].map(([label,k])=>({label,before:before[k],after:after[k],delta:after[k]-before[k]}));}
function levelStatText(before,after){return levelStatRows(before,after).map(r=>r.label+' '+r.before+'→'+r.after+' (+'+r.delta+')').join('　');}
function stat(m){const b=MON[m.id].b,L=m.lv;return{hp:Math.floor(b[0]*2*L/100)+L+10,atk:Math.floor(b[1]*2*L/100)+5,def:Math.floor(b[2]*2*L/100)+5,spd:Math.floor(b[3]*2*L/100)+5};}
// mName：ニックネームがあればその名前。nick＝ニックネーム、ot＝交換でもらった（経験値1.5倍）、fr＝なかよし度（0〜255）
function mName(m){return (m&&m.nick)||MON[m.id].n;}
function newMon(id,lv){const m={id,lv,exp:lv*lv*lv,fr:40};m.moves=MON[id].ls.filter(([l])=>l<=lv).map(x=>x[1]).slice(-4);m.hp=stat(m).hp;return m;}
