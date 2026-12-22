// モンスターの読み込みと待機中の動き（monsters.js の glbMon / glbIdle）を、全モデルで実際に動かして確かめる。
// three.js が無い環境でも動くように、必要なところだけを持った簡易版の THREE を使う。
// 使い方: node tools/check_mon_anim.js   （エラーがあれば一覧を出して終了コード1）
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}clone(){return new this.constructor(this.x,this.y,this.z)}multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}setScalar(s){this.x=this.y=this.z=s;return this}}
class Col{constructor(h=0){this.h=h}getHex(){return this.h}set(h){this.h=h;return this}copy(c){this.h=c.h;return this}clone(){return new Col(this.h)}}
class Mat{constructor(o){Object.assign(this,o);this.userData={};}clone(){const m=new Mat({});Object.assign(m,this);m.userData={};m.emissive=this.emissive.clone();return m;}}
class O3{constructor(){this.name='';this.children=[];this.parent=null;this.position=new V3();this.rotation=new V3();this.scale=new V3(1,1,1);this.userData={};}add(c){c.parent=this;this.children.push(c);}traverse(f){f(this);this.children.forEach(c=>c.traverse(f));}
  clone(){const o=new this.constructor();o.name=this.name;o.isMesh=this.isMesh;o.material=this.material;o.position.copy(this.position);o.rotation.copy(this.rotation);o.scale.copy(this.scale);this.children.forEach(c=>o.add(c.clone()));return o;}}
global.THREE={Group:O3,Object3D:O3,Vector3:V3,AnimationMixer:function(){}};
const src=fs.readFileSync(path.join(R,'game/js/monsters.js'),'utf8');const a=src.indexOf('const KIND_OVR'),e=src.indexOf('function makeMon(');
const DATA=JSON.parse(fs.readFileSync(path.join(R,'data/monsters.json'),'utf8')).monsters;global.MON={};DATA.forEach(m=>{if(m.id)MON[m.id]={bs:m.bsize||1};});global.GLB={};
global.rimFx=m=>m;
eval(src.slice(a,e).replace(/^const /gm,'var ').replace(/^let /gm,'var '));
let bad=0,n=0;
for(const m of DATA){if(!m.id||!m.model)continue;const f=path.join(R,'assets/models/monsters',m.model+'.glb');if(!fs.existsSync(f))continue;n++;
  try{const b=fs.readFileSync(f),L=b.readUInt32LE(12),J=JSON.parse(b.slice(20,20+L));const mats=(J.materials||[]).map(x=>{const ef=x.emissiveFactor||[0,0,0];return new Mat({name:x.name||'',emissive:new Col(ef.some(v=>v>0)?1:0),emissiveIntensity:1});});
    const mk=i=>{const nd=J.nodes[i];const o=new O3();o.name=nd.name||'';if(nd.translation)o.position.set(...nd.translation);(nd.children||[]).forEach(c=>o.add(mk(c)));if(nd.mesh!=null)J.meshes[nd.mesh].primitives.forEach((p,k)=>{const me=new O3();me.isMesh=true;me.name=(J.meshes[nd.mesh].name||'')+(k?'_'+k:'');me.material=mats[p.material||0]||new Mat({name:'',emissive:new Col(0)});o.add(me);});return o;};
    const sc=new O3();J.scenes[J.scene||0].nodes.forEach(i=>sc.add(mk(i)));sc.userData.fit=1;sc.userData.anims=[];GLB[m.id]=sc;
    const g=glbMon(m.id),P=g.userData.P;for(let t=0;t<3;t+=0.25)glbIdle(P,t,1);
  }catch(err){bad++;console.log('NG',m.id,m.model,String(err&&err.stack||err).split('\n').slice(0,2).join(' / '));}}
console.log('モデル',n,'体を確認 / エラー',bad);process.exit(bad?1:0);
