// data: data/*.json を読み込んで、ゲーム内の表（MON / MV / TYPES / EFF）を作る
const DATA_V='?v=1';
let TYPES={},EFF={},MV={},MV_NEW={},MON={},DEX=[],TYPE_ORDER=[];
const TYPE_COL={normal:'#a8a878',fire:'#f08030',water:'#6890f0',grass:'#78c850',elec:'#e0c020',ice:'#78c8d8',fighting:'#c03028',poison:'#a040a0',flying:'#a890f0',psychic:'#f85888',bug:'#a8b820',rock:'#b8a038',ghost:'#705898',dragon:'#7038f8',dark:'#705848'};
const STATUS_NM={brn:['やけど','#f08030'],par:['まひ','#d8b820'],psn:['どく','#a040a0'],slp:['ねむり','#8890a8'],frz:['こおり','#58b8e8']};
async function loadData(){
  const j=u=>fetch(u+DATA_V).then(r=>{if(!r.ok)throw new Error(u);return r.json();});
  const [md,mv,ty]=await Promise.all([j('data/monsters.json'),j('data/moves.json'),j('data/types.json')]);
  ty.types.forEach(t=>{TYPES[t.id]=[t.name,TYPE_COL[t.id]||'#888',t.short];TYPE_ORDER.push(t.id);});EFF=ty.chart||{};
  Object.entries(mv).forEach(([k,v])=>{MV[k]=Object.assign({id:k},v);if(v.new)MV_NEW[k]=MV[k];});
  md.monsters.filter(m=>m.id&&m.b&&m.name).forEach(m=>{
    const ls=(m.moves||[]).map(id=>[1,id]).concat(Object.entries(m.learn||{}).map(([l,id])=>[+l,id])).filter(x=>MV[x[1]]).sort((a,b)=>a[0]-b[0]);
    MON[m.id]={id:m.id,code:m.code,dex:m.dex,n:m.name,t:m.type,t2:m.type2||null,b:[m.b.hp,m.b.atk,m.b.def,m.b.spd],x:m.exp||60,cr:m.cr||0.4,ds:m.desc||'',ls,
      evo:m.evo&&m.evo.to&&m.evo.lv?{lv:m.evo.lv,to:m.evo.to}:null,model:m.model&&m.status!=='予備'?m.model:null,hab:m.habitat||{},stage:m.stage||1,shift:!!m.shift,fsize:m.fsize||null,bs:m.bsize||1,vs:m.vsize||1,reserve:m.status==='予備'};});
  // 進化先がコードで書かれていても id に直す
  const byCode={};Object.values(MON).forEach(m=>byCode[m.code]=m.id);Object.values(MON).forEach(m=>{if(m.evo&&!MON[m.evo.to])m.evo.to=byCode[m.evo.to]||null;if(m.evo&&!m.evo.to)m.evo=null;});
  DEX=Object.keys(MON).filter(k=>MON[k].dex&&!MON[k].reserve).sort((a,b)=>MON[a].dex-MON[b].dex);
}
const DATA_READY=loadData().catch(e=>{console.error(e);document.body.insertAdjacentHTML('beforeend','<div class="box" style="position:fixed;left:10%;right:10%;top:40%;padding:16px;z-index:99">データの読み込みに失敗しました。ページを再読み込みしてください。</div>');throw e;});
// タイプ相性（複合タイプは掛け算）
// タイプ：種類の id でも、個体（バトル中にタイプが変わる tsh を持つ）でもよい
function typesOf(x){const o=typeof x==='object'&&x?x:null,m=MON[o?o.id:x];if(o&&o.tsh)return [o.tsh,null];return [m.t,m.t2];}
function effOf(t,x){const [a,b]=typesOf(x),e=EFF[t]||{};return (e[a]||1)*(b?(e[b]||1):1);}
function hasType(x,t){const [a,b]=typesOf(x);return a===t||b===t;}
// 場所ごとの出現表（habitat から作る）
function wildTable(area){const out=[];Object.values(MON).forEach(m=>{const r=m.hab[area];if(r&&!m.reserve)out.push({id:m.id,lo:r[0],hi:r[1],rare:area==='1ばんどうろ'&&['hinokon','mizutama','happaru'].includes(m.id)});});return out;}

// 1ばんどうろの御三家は各3%（合計9%）。通常種だけ・希少種だけの場合も選べる。
function pickWildEntry(table,random=Math.random){
  if(!table.length)return null;
  const rare=table.filter(e=>e.rare),normal=table.filter(e=>!e.rare);
  const pool=rare.length&&normal.length?(random()<0.03*rare.length?rare:normal):table;
  return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
}
