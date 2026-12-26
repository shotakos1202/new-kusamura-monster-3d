// cull.js：画面に うつらない 物を 描かない。見た目は 変えない
/* three.js r128 の InstancedMesh（草・木・石などの まとめ描き）は、はじめから「画面の外でも 必ず 描く」（frustumCulled=false）に なって いる。
   そのため 区画ごとに 分けて あっても、町 ぜんぶを 毎コマ 描いて いた。ここで 区画ごとの 正確な 範囲（箱）を 覚えて、画面にも 影にも うつらない 区画だけ とばす。
   毎コマ 書きかわる 物（雨・粒・花びらなど）は、書きかえを 見つけて、今までどおり いつも 描く */
const CULL={all:false,off:new URLSearchParams(location.search).has('nocull'),pad:1.2};
(()=>{const M4=new THREE.Matrix4(),B0=new THREE.Box3(),B1=new THREE.Box3(),add=THREE.Object3D.prototype.add,hit=THREE.Frustum.prototype.intersectsObject;
  THREE.Object3D.prototype.add=function(o){if(o&&o.isInstancedMesh&&arguments.length===1)o.frustumCulled=true;return add.apply(this,arguments);};
  /* 1つの まとまりが しめる 箱（まとまりの 中の 座標） */
  const local=o=>{const g=o.geometry,b=new THREE.Box3();if(!g.boundingBox)g.computeBoundingBox();B0.copy(g.boundingBox);for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);b.union(B1.copy(B0).applyMatrix4(M4));}return b;};
  const same=(a,b)=>{for(let i=0;i<16;i++)if(a[i]!==b[i])return false;return true;};
  THREE.Frustum.prototype.intersectsObject=function(o){if(CULL.all)return true;if(!o.isInstancedMesh)return hit.call(this,o);if(CULL.off)return true;
    let c=o.cullC;const v=o.instanceMatrix.version;if(!c)c=o.cullC={n:0,v:-1,k:-1,b:null,w:new THREE.Box3(),e:new Float64Array(16)};if(c.n>3)return true;
    if(c.v!==v||c.k!==o.count||c.g!==o.geometry){c.n++;c.v=v;c.k=o.count;c.g=o.geometry;c.b=local(o);c.e[15]=NaN;}
    if(c.b.isEmpty())return false;const e=o.matrixWorld.elements;if(!same(c.e,e)){c.e.set(e);c.w.copy(c.b).applyMatrix4(o.matrixWorld).expandByScalar(CULL.pad);/* 風で ゆれる ぶんの よゆう */}return this.intersectsBox(c.w);};})();
/* 暗転の あいだに、マップの 物を 1回だけ ぜんぶ 描いて おく（小さな 見えない 紙に）。
   歩いて 新しい 物が 見えた しゅんかんに、材質や 形の 準備で 止まるのを ふせぐ */
let warmT=null;function warmMap(){if(CULL.off)return;const hid=[];try{if(!warmT){warmT=new THREE.WebGLRenderTarget(16,16);warmT.texture.encoding=THREE.sRGBEncoding;}const old=R.getRenderTarget();/* 今は かくれて いて、近づくと 出てくる 物（落とし物・印・表情など）も。光は 数が 変わると 材質が 作り直しに なるので さわらない。まとめ描きの かくれた 物は 使わない 予備の 木 */fieldScene.traverse(o=>{if(o.visible)return;let ok=true;o.traverse(q=>{if(q.isLight||q.isInstancedMesh)ok=false;});if(ok)hid.push(o);});hid.forEach(o=>o.visible=true);CULL.all=true;R.setRenderTarget(warmT);R.render(fieldScene,cam);R.setRenderTarget(old);}catch(e){console.warn('準備描き',e);R.setRenderTarget(null);}CULL.all=false;hid.forEach(o=>o.visible=false);if(typeof PF!=='undefined'){PF.acc=PF.n=0;PF.slow=0;}}
