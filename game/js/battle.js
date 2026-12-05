// battle
/* ---------- battle ---------- */
const bLights={sun:new THREE.DirectionalLight(0xfff4e0,1.3),hemi:new THREE.HemisphereLight(0xbfe3ff,0x557733,0.75)};bLights.sun.position.set(6,12,8);bLights.sun.castShadow=true;bLights.sun.shadow.mapSize.set(1024,1024);Object.assign(bLights.sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});battleScene.add(bLights.sun,bLights.hemi);battleScene.background=new THREE.Color(0x9fd8ff);battleScene.fog=new THREE.Fog(0x9fd8ff,18,40);
{const t=outdoorGround.clone();t.needsUpdate=true;t.repeat.set(12,12);const gr=mk(new THREE.CircleGeometry(40,40),M(0xffffff,{map:t,flatShading:false}),0,0,0,battleScene,false);gr.rotation.x=-Math.PI/2;
for(let i=0;i<34;i++){const a=i/34*6.28+rnd(-0.05,0.05),r=rnd(13,18);const tr=makeTree(rnd(1,1.4));tr.position.set(Math.cos(a)*r,0,Math.sin(a)*r-3);battleScene.add(tr);}
[[1.9,-1.9,1.5],[-1.7,1.7,1.4]].forEach(([x,z,r])=>{mk(CY(r,r+0.1,0.12,32),M(0x8fbf5a,{flatShading:false}),x,0.06,z,battleScene,false);mk(new THREE.RingGeometry(r-0.12,r,32),M(0x6a9a3a,{side:THREE.DoubleSide}),x,0.125,z,battleScene,false).rotation.x=-Math.PI/2;});
const pts=[];for(let i=0;i<1500;i++){const a=rnd(0,6.28),r=rnd(2.3,11);const x=Math.cos(a)*r,z=Math.sin(a)*r-1;if(Math.hypot(x-1.9,z+1.9)<1.7||Math.hypot(x+1.7,z-1.7)<1.6)continue;pts.push([x,z]);}const I=new THREE.InstancedMesh(tallBlade,tallM,pts.length);pts.forEach(([x,z],i)=>{d3.position.set(x,0,z);d3.rotation.set(rnd(-0.2,0.2),rnd(0,6.28),0);d3.scale.set(1.2,rnd(0.5,1.1),1.2);d3.updateMatrix();I.setMatrixAt(i,d3.matrix);I.setColorAt(i,cc.setHSL(rnd(0.27,0.32),0.6,rnd(0.36,0.5)));});I.frustumCulled=false;battleScene.add(I);
for(let i=0;i<6;i++){const c=new THREE.Group();for(let j=0;j<4;j++)mk(SP(rnd(1,1.8),8,6),M(0xffffff,{flatShading:false,roughness:1}),j*1.4,rnd(-0.3,0.3),0,c,false);c.position.set(rnd(-16,16),rnd(9,13),rnd(-25,-18));battleScene.add(c);}}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const B={on:false,e:null,p:null,em:null,pm:null,es:{},ps:{},parts:[],ems:[],shake:0,freeze:0,camBase:V(-3.6,2.4,6.2),look:V(0.3,0.7,-0.6),cam:{w:0,pos:V(0,0,0),look:V(0,0,0),tp:V(0,0,0),tl:V(0,0,0)},lastPos:V(0,0,0),lastLook:V(0,0,0),fl:new THREE.PointLight(0xffffff,0,9,2),flD:5};battleScene.add(B.fl);
const EPOS=new THREE.Vector3(1.9,0.12,-1.9),PPOS=new THREE.Vector3(-1.7,0.12,1.7);
function bmsg(t,ms,speaker){$('bSpeaker').textContent=speaker||'';$('bmT').textContent=t;return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;$('bmsg').onpointerdown=null;B.adv=null;res();};B.adv=fin;$('bmsg').onpointerdown=e=>{e.preventDefault();fin();};setTimeout(fin,(ms||1100)/bspd());});}
function tpTag(t){if(!t||!TYPES[t])return '';return '<span class="tp" style="background:'+TYPES[t][1]+'">'+TYPES[t][0]+'</span>';}
function confTag(S){return S&&S.conf>0?'<span class="tp" style="background:#c070d0;border:1px solid #fff">こんらん</span>':'';}
function stTag(m){return m.st&&STATUS_NM[m.st]?'<span class="tp" style="background:'+STATUS_NM[m.st][1]+';border:1px solid #fff">'+STATUS_NM[m.st][0]+'</span>':'';}
function updB(anim){const e=B.e,p=B.p,es=stat(e),ps=stat(p);$('eN').innerHTML=(!B.tr&&G.dex.caught[e.id])?'<span class="cgt" title="捕まえたことがある"></span>':'';$('eN').append(mName(e));$('eN').insertAdjacentHTML('beforeend',tpTag(MON[e.id].t)+tpTag(MON[e.id].t2));$('eS').innerHTML=stTag(e)+confTag(B.es);$('eL').textContent='Lv'+e.lv;
$('pN').innerHTML='';$('pN').append(mName(p));$('pN').insertAdjacentHTML('beforeend',tpTag(MON[p.id].t)+tpTag(MON[p.id].t2));$('pS').innerHTML=stTag(p)+confTag(B.ps);$('pL').textContent='Lv'+p.lv;
const hb=(el,hp,mx)=>{const r=Math.max(0,hp/mx);el.style.width=(r*100)+'%';el.style.background=r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30';};hb($('eH'),e.hp,es.hp);hb($('pH'),p.hp,ps.hp);$('pHn').textContent=Math.max(0,Math.ceil(p.hp))+' / '+ps.hp;
const lo=p.lv**3,hi=(p.lv+1)**3;$('pX').style.width=Math.min(100,(p.exp-lo)/(hi-lo)*100)+'%';}
function mult(s){return s>=0?(2+s)/2:2/(2-s);}
